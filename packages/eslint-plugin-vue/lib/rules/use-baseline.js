/**
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 * @typedef {Object} Option
 * @property {"widely" | "newly" | number} Option.available
 */

import { useBaseline, USE_BASELINE_MESSAGE_IDS } from "@html-eslint/core";
import { VueElementAdapter } from "../adapters/element.js";
import { defineTemplateVisitor, isHTMLElement } from "./utils/template.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce the use of baseline features",
      recommended: true,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/vue/rules/use-baseline",
    },
    schema: [
      {
        type: "object",
        properties: {
          available: {
            anyOf: [
              {
                enum: ["widely", "newly"],
              },
              {
                // baseline year
                type: "integer",
                minimum: 2000,
                maximum: new Date().getFullYear(),
              },
            ],
          },
        },
        additionalProperties: false,
      },
    ],

    messages: {
      [USE_BASELINE_MESSAGE_IDS.noBaselineElement]:
        "Element '{{element}}' is not a {{availability}} available baseline feature.",
      [USE_BASELINE_MESSAGE_IDS.notBaselineElementAttribute]:
        "Attribute '{{attr}}' on '{{element}}' is not a {{availability}} available baseline feature.",
      [USE_BASELINE_MESSAGE_IDS.notBaselineGlobalAttribute]:
        "Attribute '{{attr}}' is not a {{availability}} available baseline feature.",
    },
  },

  create(context) {
    const options = context.options[0] || { available: "widely" };
    const ruleCore = useBaseline(options);

    /**
     * Check an element node for baseline features
     *
     * @param {VElement} node
     */
    function checkElement(node) {
      if (!isHTMLElement(node)) {
        return;
      }
      const adapter = new VueElementAdapter(node, context.sourceCode);
      const result = ruleCore.checkAttributes(adapter);

      for (const { loc, messageId, data } of result) {
        context.report({
          messageId,
          data,
          loc,
        });
      }
    }

    return defineTemplateVisitor(context, {
      VElement: checkElement,
    });
  },
};

export default rule;
