/**
 * @import {RequireAttrsFix} from "@html-eslint/core"
 * @import {
 *   RuleModule,
 *   SvelteElement
 * } from "../types.js"
 */

import { requireAttrs, REQUIRE_ATTRS_MESSAGE_IDS } from "@html-eslint/core";
import { createElementAdapter } from "../adapters/element/factory.js";
import { AST_NODE_TYPES } from "../constants/node-types";

/**
 * Adds quotes when the fix replaces an unquoted value (e.g. `rel=noopener`),
 * because the new value may contain spaces.
 *
 * @param {RequireAttrsFix} fix
 * @param {SvelteElement} node
 * @returns {RequireAttrsFix}
 */
function toSvelteFix({ range, text }, node) {
  const isUnquoted = node.startTag.attributes.some(
    (attr) =>
      attr.type === AST_NODE_TYPES.SvelteAttribute &&
      attr.value[0]?.type === AST_NODE_TYPES.SvelteLiteral &&
      attr.value[0].range[0] === range[0] &&
      attr.value[0].range[1] === attr.range[1]
  );
  return { range, text: isUnquoted ? `"${text}"` : text };
}

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Require specified attributes",
      recommended: false,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/svelte/rules/require-attrs",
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

    /** @param {SvelteElement} node */
    function checkSvelteElement(node) {
      const adapter = createElementAdapter(node);
      const result = checkElement(adapter);
      for (const item of result) {
        context.report({
          loc: item.loc,
          ...("messageId" in item
            ? { messageId: item.messageId }
            : { message: item.message }),
          data: item.data,
          fix: item.fix
            ? (
                (fix) => (fixer) =>
                  fixer.replaceTextRange(fix.range, fix.text)
              )(toSvelteFix(item.fix, node))
            : null,
        });
      }
    }

    return {
      SvelteElement: checkSvelteElement,
    };
  },
};

export default rule;
