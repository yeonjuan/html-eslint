/**
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 * @file Disallow HTML attributes that have no effect in their context for Vue
 */

import {
  noIneffectiveAttrs,
  NO_INEFFECTIVE_ATTRS_MESSAGE_IDS,
} from "@html-eslint/core";
import { VueElementAdapter } from "../adapters/element.js";
import { defineTemplateVisitor, isHTMLElement } from "./utils/template.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow HTML attributes that have no effect in their context",
      recommended: true,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/vue/rules/no-ineffective-attrs",
    },
    schema: [],
    messages: {
      [NO_INEFFECTIVE_ATTRS_MESSAGE_IDS.ineffective]: "{{ message }}",
    },
  },

  create(context) {
    const { checkAttributes } = noIneffectiveAttrs();

    /** @param {VElement} node */
    function checkElement(node) {
      if (!isHTMLElement(node)) {
        return;
      }
      const adapter = new VueElementAdapter(node, context.sourceCode);
      // The attributes which make the others effective may be in the spread.
      if (adapter.getAttributes().some((attribute) => attribute.isSpread())) {
        return;
      }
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
