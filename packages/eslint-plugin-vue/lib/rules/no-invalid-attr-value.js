/**
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 * @file Disallow invalid attribute values according to HTML standards for Vue
 */

import {
  noInvalidAttrValue,
  NO_INVALID_ATTR_VALUE_MESSAGE_IDS,
} from "@html-eslint/core";
import { VueElementAdapter } from "../adapters/element.js";
import { defineTemplateVisitor, isHTMLElement } from "./utils/template.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow invalid attribute values according to HTML standards",
      recommended: true,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/vue/rules/no-invalid-attr-value",
    },
    schema: [
      {
        type: "object",
        properties: {
          allow: {
            type: "array",
            items: {
              type: "object",
              properties: {
                tag: {
                  type: "string",
                },
                attr: {
                  type: "string",
                },
                valuePattern: {
                  type: "string",
                },
              },
              required: ["tag", "attr"],
              additionalProperties: false,
            },
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      [NO_INVALID_ATTR_VALUE_MESSAGE_IDS.invalid]:
        "Invalid value '{{value}}' for attribute '{{attr}}' on <{{element}}>. {{suggestion}}",
    },
  },

  create(context) {
    const options = context.options[0] || {};
    const { checkAttributes } = noInvalidAttrValue(options);

    /** @param {VElement} node */
    function checkElement(node) {
      if (!isHTMLElement(node)) {
        return;
      }
      const adapter = new VueElementAdapter(node, context.sourceCode);
      const result = checkAttributes(adapter);

      for (const { loc, messageId, data } of result) {
        context.report({
          loc,
          messageId,
          data,
        });
      }
    }

    return defineTemplateVisitor(context, {
      VElement: checkElement,
    });
  },
};

export default rule;
