/**
 * @import {IdNamingConventionOptions} from "@html-eslint/core"
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 */

import {
  idNamingConvention,
  ID_NAMING_CONVENTIONS,
  ID_NAMING_CONVENTION_MESSAGE_IDS,
} from "@html-eslint/core";
import { VueElementAdapter } from "../adapters/element.js";
import { defineTemplateVisitor } from "./utils/template.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce consistent naming of id attributes",
      recommended: false,
      category: "Style",
      url: "https://html-eslint.org/docs/vue/rules/id-naming-convention",
    },
    schema: [
      {
        enum: Object.values(ID_NAMING_CONVENTIONS),
      },
      {
        type: "object",
        properties: {
          pattern: { type: "string" },
          flags: { type: "string" },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      [ID_NAMING_CONVENTION_MESSAGE_IDS.wrong]:
        "The id '{{actual}}' is not matched with the {{convention}}.",
    },
  },

  create(context) {
    const { checkAttributes } = idNamingConvention(
      /** @type {IdNamingConventionOptions} */ (context.options)
    );

    /** @param {VElement} node */
    function checkElement(node) {
      const adapter = new VueElementAdapter(node, context.sourceCode);
      const result = checkAttributes(adapter);
      for (const item of result) {
        context.report({
          loc: item.loc,
          messageId: item.messageId,
          data: item.data,
        });
      }
    }

    return defineTemplateVisitor(context, {
      VElement: checkElement,
    });
  },
};

export default rule;
