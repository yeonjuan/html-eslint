/**
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 * @file Require `<li>` to be in `<ul>`, `<ol>` or `<menu>` for Vue
 */

import {
  requireLiContainer,
  REQUIRE_LI_CONTAINER_MESSAGE_IDS,
} from "@html-eslint/core";
import { VueElementAdapter } from "../adapters/element.js";
import { defineTemplateVisitor, isHTMLElement } from "./utils/template.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce `<li>` to be in `<ul>`, `<ol>` or `<menu>`.",
      recommended: true,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/vue/rules/require-li-container",
    },
    schema: [],
    messages: {
      [REQUIRE_LI_CONTAINER_MESSAGE_IDS.invalid]:
        "Invalid container of `<li>`. <li>` should be in `<ul>`, `<ol>` or `<menu>`.",
    },
  },

  create(context) {
    const { checkElement } = requireLiContainer();

    /** @param {VElement} node */
    function check(node) {
      if (node.name !== "li" || !isHTMLElement(node)) {
        return;
      }
      const adapter = new VueElementAdapter(node, context.sourceCode);
      const result = checkElement(adapter);
      for (const { loc, messageId } of result) {
        context.report({
          loc,
          messageId,
        });
      }
    }

    return defineTemplateVisitor(context, {
      VElement: check,
    });
  },
};

export default rule;
