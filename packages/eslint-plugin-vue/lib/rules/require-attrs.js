/**
 * @import {RequireAttrsFix} from "@html-eslint/core"
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 */

import {
  quoteAttrValue,
  requireAttrs,
  REQUIRE_ATTRS_MESSAGE_IDS,
  swapAttrQuotes,
} from "@html-eslint/core";
import { AST_NODE_TYPES } from "../constants/node-types.js";
import { VueElementAdapter } from "../adapters/element.js";
import {
  defineTemplateVisitor,
  isPascalCaseComponent,
} from "./utils/template.js";

/**
 * Converts a fix, which may be written in the syntax of JSX (`attr={false}`),
 * to the syntax of Vue. There is no fix when the quotes in the new value can't
 * be kept apart from the ones around it.
 *
 * @param {RequireAttrsFix} fix
 * @param {VElement} node
 * @param {string} sourceText
 * @returns {RequireAttrsFix | null}
 */
function toVueFix({ range, text }, node, sourceText) {
  const attribute = node.startTag.attributes.find(
    (attr) => attr.range[0] <= range[0] && range[1] <= attr.range[1]
  );
  if (!attribute) {
    return { range, text: text.replace(/^ (.+)=\{false\}$/, ' :$1="false"') };
  }
  if (!attribute.value) {
    return text === "={false}" && !attribute.directive
      ? { range: attribute.range, text: `:${attribute.key.rawName}="false"` }
      : { range, text };
  }
  if (attribute.value.type === AST_NODE_TYPES.VLiteral) {
    const isUnquoted = attribute.value.range[0] === range[0];
    if (!isUnquoted) {
      return swapAttrQuotes({ range, text }, sourceText);
    }
    const quoted = quoteAttrValue(text);
    return quoted ? { range, text: quoted } : null;
  }
  // A string can't replace a number in an expression.
  const { expression } = attribute.value;
  if (
    expression?.type === AST_NODE_TYPES.Literal &&
    typeof expression.value === "number"
  ) {
    return null;
  }
  // A string in an expression is inside the quotes of the attribute and its own.
  const quotes = [
    sourceText[attribute.value.range[0]],
    sourceText[range[0] - 1],
  ];
  return quotes.some((quote) => /["'`]/.test(quote) && text.includes(quote))
    ? null
    : { range, text };
}

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Require specified attributes",
      recommended: false,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/vue/rules/require-attrs",
    },
    fixable: "code",
    schema: {
      type: "array",
      items: {
        type: "object",
        properties: {
          tag: { type: "string" },
          attr: { type: "string" },
          value: { type: ["string", "boolean"] },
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
    const { checkElement } = requireAttrs(context.options);

    /** @param {VElement} node */
    function check(node) {
      if (isPascalCaseComponent(node)) {
        return;
      }
      const adapter = new VueElementAdapter(node, context.sourceCode);
      for (const item of checkElement(adapter)) {
        const fix =
          item.fix && toVueFix(item.fix, node, context.sourceCode.text);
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

    return defineTemplateVisitor(context, {
      VElement: check,
    });
  },
};

export default rule;
