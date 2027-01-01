/**
 * @import {
 *   Comment,
 *   CommentContent,
 *   Tag,
 *   Text
 * } from "@html-eslint/types"
 * @import {RuleModule} from "../types"
 * @typedef {Object} Option
 * @property {string[]} [Option.skip]
 * @property {boolean} [Option.skipComments]
 */

const { RULE_CATEGORY } = require("../constants");
const { isOverlapWithTemplates, isPreformattedTag } = require("./utils/node");
const { getSourceCode } = require("./utils/source-code");
const { createVisitors } = require("./utils/visitors");
const { getRuleUrl } = require("./utils/rule");

const MESSAGE_IDS = {
  UNEXPECTED: "unexpected",
};

/** @type {RuleModule<[Option]>} */
module.exports = {
  meta: {
    type: "code",

    docs: {
      description: "Disallow unnecessary consecutive spaces",
      category: RULE_CATEGORY.STYLE,
      recommended: false,
      url: getRuleUrl("no-extra-spacing-text"),
    },

    fixable: true,
    schema: [
      {
        type: "object",
        properties: {
          skip: {
            type: "array",
            items: {
              type: "string",
            },
          },
          skipComments: {
            type: "boolean",
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      [MESSAGE_IDS.UNEXPECTED]:
        "Tabs and/or multiple consecutive spaces not allowed here",
    },
  },

  create(context) {
    const options = context.options[0] || {};
    /** @type {string[]} */
    const skipTags = options.skip || [];
    const skipComments = options.skipComments || false;
    const sourceCode = getSourceCode(context);
    /** @type {Tag[]} */
    const tagStack = [];

    /**
     * Whether the node being visited is inside a preformatted tag or one of the
     * `skip` tags, at any depth (e.g. `<pre><code>...</code></pre>`).
     *
     * @returns {boolean}
     */
    function isInSkipTag() {
      return tagStack.some(
        (tag) => isPreformattedTag(tag) || skipTags.includes(tag.name)
      );
    }

    /** @param {CommentContent | Text} node */
    function stripConsecutiveSpaces(node) {
      const text = node.value;
      const matcher = /(^|[^\n \t])([ \t]+\r?\n|\t[\t ]*|[ \t]{2,})/g;

      while (true) {
        const offender = matcher.exec(text);
        if (offender === null) {
          break;
        }

        const space = offender[2];
        const indexStart = node.range[0] + matcher.lastIndex - space.length;
        const indexEnd = indexStart + space.length;

        const hasOverlap = isOverlapWithTemplates(node.parts, [
          indexStart,
          indexEnd,
        ]);

        if (hasOverlap) {
          return;
        }

        context.report({
          node: node,
          loc: {
            start: sourceCode.getLocFromIndex(indexStart),
            end: sourceCode.getLocFromIndex(indexEnd),
          },
          messageId: MESSAGE_IDS.UNEXPECTED,
          fix(fixer) {
            return fixer.replaceTextRange(
              [indexStart, indexEnd],
              space.match(/\r?\n$/)?.[0] ?? ` `
            );
          },
        });
      }
    }

    return createVisitors(context, {
      Comment(node) {
        // An unclosed comment (`<!-- foo`) has no value
        if (!node.value || skipComments || isInSkipTag()) {
          return;
        }
        stripConsecutiveSpaces(node.value);
      },
      Text(node) {
        if (isInSkipTag()) {
          return;
        }
        stripConsecutiveSpaces(node);
      },
      Tag(node) {
        tagStack.push(node);
      },
      "Tag:exit"() {
        tagStack.pop();
      },
    });
  },
};
