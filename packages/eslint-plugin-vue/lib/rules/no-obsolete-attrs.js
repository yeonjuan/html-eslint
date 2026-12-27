/**
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 * @file Disallow use of obsolete attributes in HTML5 for Vue
 */

import {
  noObsoleteAttrs,
  NO_OBSOLETE_ATTRS_MESSAGE_IDS,
} from "@html-eslint/core";
import { VueElementAdapter } from "../adapters/element.js";
import { defineTemplateVisitor, isHTMLElement } from "./utils/template.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow use of obsolete attributes in HTML5",
      recommended: true,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/vue/rules/no-obsolete-attrs",
    },
    schema: [],
    messages: {
      [NO_OBSOLETE_ATTRS_MESSAGE_IDS.obsolete]:
        "The {{attr}} attribute on <{{element}}> is obsolete. {{suggestion}}",
    },
  },

  create(context) {
    const { checkAttributes } = noObsoleteAttrs();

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
