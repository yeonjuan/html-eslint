/**
 * @import {
 *   RequireAttrsFix,
 *   RequireAttrsOptions
 * } from "@html-eslint/core"
 * @import {
 *   ScriptTag,
 *   StyleTag,
 *   Tag
 * } from "@html-eslint/types"
 * @import {RuleModule} from "../types"
 */

const { RULE_CATEGORY } = require("../constants");
const { createVisitors } = require("./utils/visitors");
const { getRuleUrl } = require("./utils/rule");
const { hasTemplate } = require("./utils/node");
const { getSourceCode } = require("./utils/source-code");
const {
  quoteAttrValue,
  requireAttrs,
  REQUIRE_ATTRS_MESSAGE_IDS,
  swapAttrQuotes,
} = require("@html-eslint/core");
const { createElementAdapter } = require("../adapters/factory");

/**
 * Adds quotes when the fix replaces an unquoted value (e.g. `rel=noopener`),
 * because the new value may contain spaces, and changes the quotes when the new
 * value contains them. There is no fix when the new value contains both kinds
 * of quotes.
 *
 * @param {RequireAttrsFix} fix
 * @param {Tag | StyleTag | ScriptTag} node
 * @param {string} sourceText
 * @returns {RequireAttrsFix | null}
 */
function toHTMLFix({ range, text }, node, sourceText) {
  const isValueless = node.attributes.some(
    (attr) => !attr.value && attr.key?.range[1] === range[0]
  );
  if (isValueless) {
    // Reuse the `=` of an attribute without a value (`rel=`).
    const [equals] = sourceText.slice(range[1]).match(/^\s*=/) || [""];
    return { range: [range[0], range[1] + equals.length], text };
  }
  const isUnquoted = node.attributes.some(
    (attr) => !attr.startWrapper && attr.value?.range[0] === range[0]
  );
  if (!isUnquoted) {
    return swapAttrQuotes({ range, text }, sourceText);
  }
  const quoted = quoteAttrValue(text);
  return quoted ? { range, text: quoted } : null;
}

/** @type {RuleModule<RequireAttrsOptions>} */
module.exports = {
  meta: {
    type: "problem",

    docs: {
      description: "Require specified attributes",
      category: RULE_CATEGORY.BEST_PRACTICE,
      recommended: false,
      url: getRuleUrl("require-attrs"),
    },
    fixable: "code",
    schema: {
      type: "array",
      items: {
        type: "object",
        properties: {
          tag: { type: "string" },
          attr: { type: "string" },
          value: { type: "string" },
          message: { type: "string" },
          conditions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                attr: { type: "string" },
                value: { type: "string" },
                kind: {
                  enum: ["present", "absent", "equal", "not-equal"],
                },
              },
              required: ["attr", "kind"],
              additionalProperties: false,
            },
          },
        },
        required: ["tag", "attr"],
        additionalProperties: false,
      },
    },
    messages: {
      [REQUIRE_ATTRS_MESSAGE_IDS.missing]:
        "Missing '{{attr}}' attribute on '{{tag}}' tag",
      [REQUIRE_ATTRS_MESSAGE_IDS.unexpected]:
        "Unexpected '{{attr}}' attribute value. '{{expected}}' is expected",
    },
  },

  create(context) {
    const sourceCode = getSourceCode(context);
    const { checkElement } = requireAttrs(context.options || [], {
      ignoreAttrCase: true,
    });

    /** @param {Tag | StyleTag | ScriptTag} node */
    function check(node) {
      const adapter = createElementAdapter(node);
      const result = checkElement(adapter);
      const isFixable = !node.attributes.some(
        (attr) => attr.key && hasTemplate(attr.key)
      );
      for (const item of result) {
        const fix =
          item.fix && isFixable
            ? toHTMLFix(item.fix, node, sourceCode.text)
            : null;
        context.report({
          loc: item.loc,
          ...("messageId" in item
            ? { messageId: item.messageId }
            : { message: item.message }),
          data: item.data,
          fix: fix
            ? (fixer) => fixer.replaceTextRange(fix.range, fix.text)
            : null,
        });
      }
    }

    return createVisitors(context, {
      Tag: check,
      StyleTag: check,
      ScriptTag: check,
    });
  },
};
