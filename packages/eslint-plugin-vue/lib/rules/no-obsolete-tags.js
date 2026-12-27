/**
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 * @file Disallow use of obsolete elements in HTML5 for Vue
 */

import {
  noObsoleteTags,
  NO_OBSOLETE_TAGS_MESSAGE_IDS,
} from "@html-eslint/core";
import { VueElementAdapter } from "../adapters/element.js";
import { defineTemplateVisitor, isHTMLElement } from "./utils/template.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow use of obsolete elements in HTML5",
      recommended: true,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/vue/rules/no-obsolete-tags",
    },
    schema: [],
    messages: {
      [NO_OBSOLETE_TAGS_MESSAGE_IDS.unexpected]:
        "Unexpected use of obsolete tag <{{tag}}>",
    },
  },

  create(context) {
    const { checkElement } = noObsoleteTags();

    /** @param {VElement} node */
    function check(node) {
      if (!isHTMLElement(node)) {
        return;
      }
      const adapter = new VueElementAdapter(node, context.sourceCode);
      const result = checkElement(adapter);
      for (const { loc, messageId, data } of result) {
        context.report({
          loc,
          messageId,
          data,
        });
      }
    }

    return defineTemplateVisitor(context, {
      VElement: check,
    });
  },
};

export default rule;
