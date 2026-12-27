/**
 * @import {
 *   AnyNode,
 *   Attribute,
 *   ScriptTag,
 *   Tag
 * } from "@html-eslint/types"
 * @import {AST} from "eslint"
 * @import {
 *   RuleFixer,
 *   RuleModule
 * } from "../types"
 */

const { RULE_CATEGORY } = require("../constants");
const {
  findAttr,
  getNameOf,
  hasTemplate,
  isScript,
  isTag,
} = require("./utils/node");
const { createVisitors } = require("./utils/visitors");
const { getRuleUrl } = require("./utils/rule");
const { getSourceCode } = require("./utils/source-code");

const MESSAGE_IDS = {
  MOVE_TO_HEAD: "moveToHead",
  SUGGEST_MOVE: "suggestMove",
  SUGGEST_MOVE_DEFER: "suggestMoveDefer",
  SUGGEST_MOVE_WITHOUT_ASYNC: "suggestMoveWithoutAsync",
};

// Scripts in these elements don't run, or are not HTML scripts.
const IGNORED_CONTAINERS = new Set(["template", "noscript", "svg", "math"]);

const JAVASCRIPT_TYPE_PATTERN =
  /^(?:(?:application|text)\/(?:x-)?(?:java|ecma)script)?$/u;

/**
 * @param {ScriptTag} node
 * @returns {string | null} The normalized type, or `null` when it is unknown
 */
function getScriptType(node) {
  const value = findAttr(node, "type")?.value;
  if (!value) {
    return "";
  }
  return hasTemplate(value) ? null : value.value.trim().toLowerCase();
}

/**
 * @param {ScriptTag} node
 * @returns {"module" | "async" | "defer" | null} How the script is loaded, or
 *   `null` when it blocks parsing, is not JavaScript or is unknown
 */
function getLoadingMode(node) {
  const type = getScriptType(node);
  const isModule = type === "module";
  if (!isModule) {
    if (type === null || !JAVASCRIPT_TYPE_PATTERN.test(type)) {
      return null;
    }
    // `async` and `defer` have no effect on classic inline scripts.
    if (!findAttr(node, "src")) {
      return null;
    }
  }
  if (findAttr(node, "async")) {
    return "async";
  }
  if (isModule) {
    return "module";
  }
  return findAttr(node, "defer") ? "defer" : null;
}

/** @type {RuleModule<[]>} */
module.exports = {
  meta: {
    type: "code",

    docs: {
      description:
        "Enforce placing `defer`, `async` and `module` scripts in `<head>`",
      category: RULE_CATEGORY.BEST_PRACTICE,
      recommended: false,
      url: getRuleUrl("prefer-script-in-head"),
    },

    fixable: null,
    hasSuggestions: true,
    schema: [],
    messages: {
      [MESSAGE_IDS.MOVE_TO_HEAD]:
        "Non-blocking `<script>` ({{mode}}) should be placed in `<head>`.",
      [MESSAGE_IDS.SUGGEST_MOVE]: "Move the script to `<head>`.",
      [MESSAGE_IDS.SUGGEST_MOVE_DEFER]:
        "Move the script to `<head>` and use `defer` instead of `async`.",
      [MESSAGE_IDS.SUGGEST_MOVE_WITHOUT_ASYNC]:
        "Move the script to `<head>` and remove `async`.",
    },
  },

  create(context) {
    const sourceText = getSourceCode(context).getText();

    /**
     * Collect the scripts that are in the body, in document order.
     *
     * @param {Tag} body
     * @returns {ScriptTag[]}
     */
    function collectScripts(body) {
      /** @type {ScriptTag[]} */
      const scripts = [];

      /** @param {AnyNode[]} nodes */
      function visit(nodes) {
        for (const node of nodes) {
          if (isScript(node)) {
            scripts.push(node);
          } else if (isTag(node) && !IGNORED_CONTAINERS.has(getNameOf(node))) {
            visit(node.children);
          }
        }
      }

      visit(body.children);
      const { parent } = body;
      if (isTag(parent) && getNameOf(parent) === "html") {
        // Browsers put the elements after `</body>` in the body.
        visit(parent.children.slice(parent.children.indexOf(body) + 1));
      }
      return scripts;
    }

    /**
     * @param {Tag} body
     * @returns {Tag | undefined} The `<head>` with an end tag
     */
    function findClosedHead(body) {
      /** @type {AnyNode[]} */
      // @ts-ignore
      const siblings = body.parent.children;
      // @ts-ignore
      return siblings.find(
        (node) => isTag(node) && getNameOf(node) === "head" && node.close
      );
    }

    /**
     * @param {ScriptTag} script
     * @returns {AST.Range} The range of the script, with its line when there is
     *   nothing else on it
     */
    function getRemovalRange(script) {
      const [start, end] = script.range;
      const before = /\r?\n[ \t]*$/u.exec(sourceText.slice(0, start));
      const isLineEnd = /^[ \t]*(?:\r?\n|$)/u.test(sourceText.slice(end));
      return before && isLineEnd ? [before.index, end] : [start, end];
    }

    /**
     * @param {ScriptTag} script
     * @param {Attribute} attr
     * @param {string} replacement
     * @returns {string} The script text with the attribute replaced
     */
    function replaceAttr(script, attr, replacement) {
      const before = sourceText.slice(script.range[0], attr.range[0]);
      const after = sourceText.slice(attr.range[1], script.range[1]);
      return (replacement ? before : before.trimEnd()) + replacement + after;
    }

    /**
     * @param {Tag} head
     * @param {ScriptTag} script
     * @param {string} scriptText
     */
    function createMove(head, script, scriptText) {
      const headClose = /** @type {NonNullable<Tag["close"]>} */ (head.close);
      /** @param {RuleFixer} fixer */
      return (fixer) => {
        const contentStart = head.openEnd.range[1];
        const content = sourceText
          .slice(contentStart, headClose.range[0])
          .trimEnd();
        // Put the script on its own line when the last element is on its own.
        const separator = /(\r?\n[ \t]*)[^\n]+$/u.exec(content)?.[1] || "";
        return [
          fixer.insertTextAfterRange(
            [contentStart, contentStart + content.length],
            separator + scriptText
          ),
          fixer.removeRange(getRemovalRange(script)),
        ];
      };
    }

    /**
     * @param {Tag | undefined} head
     * @param {ScriptTag} script
     * @param {boolean} hasImportMap
     * @param {boolean} isFirstDeferred
     */
    function getSuggestions(head, script, hasImportMap, isFirstDeferred) {
      const isModule = getScriptType(script) === "module";
      // Import maps should come before the modules that use them.
      if (!head || (isModule && hasImportMap)) {
        return [];
      }

      const asyncAttr = findAttr(script, "async");
      if (asyncAttr) {
        const dropAsync = isModule || findAttr(script, "defer");
        return [
          {
            messageId: dropAsync
              ? MESSAGE_IDS.SUGGEST_MOVE_WITHOUT_ASYNC
              : MESSAGE_IDS.SUGGEST_MOVE_DEFER,
            fix: createMove(
              head,
              script,
              replaceAttr(script, asyncAttr, dropAsync ? "" : "defer")
            ),
          },
        ];
      }

      // Deferred scripts run in document order. Moving a later one before the
      // first one would change the order.
      if (!isFirstDeferred) {
        return [];
      }
      return [
        {
          messageId: MESSAGE_IDS.SUGGEST_MOVE,
          fix: createMove(
            head,
            script,
            sourceText.slice(script.range[0], script.range[1])
          ),
        },
      ];
    }

    return createVisitors(context, {
      Tag(body) {
        if (getNameOf(body) !== "body") {
          return;
        }
        const scripts = collectScripts(body);
        const head = findClosedHead(body);
        const hasImportMap = scripts.some(
          (script) => getScriptType(script) === "importmap"
        );
        let isFirstDeferred = true;

        for (const script of scripts) {
          const mode = getLoadingMode(script);
          if (!mode) {
            continue;
          }
          context.report({
            loc: {
              start: script.openStart.loc.start,
              end: script.openEnd.loc.end,
            },
            messageId: MESSAGE_IDS.MOVE_TO_HEAD,
            data: { mode },
            suggest: getSuggestions(
              head,
              script,
              hasImportMap,
              isFirstDeferred
            ),
          });
          if (mode !== "async") {
            isFirstDeferred = false;
          }
        }
      },
    });
  },
};
