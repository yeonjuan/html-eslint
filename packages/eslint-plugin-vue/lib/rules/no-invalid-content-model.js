/**
 * @import {
 *   RuleModule,
 *   VElement
 * } from "../types.js"
 */

import {
  noInvalidContentModel,
  NO_INVALID_CONTENT_MODEL_MESSAGE_IDS,
} from "@html-eslint/core";
import { VueElementAdapter } from "../adapters/element.js";
import { defineTemplateVisitor, isHTMLElement } from "./utils/template.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow elements and text where the content model of HTML doesn't allow them",
      category: "Best Practice",
      recommended: false,
      url: "https://html-eslint.org/docs/vue/rules/no-invalid-content-model",
    },

    schema: [],
    messages: {
      [NO_INVALID_CONTENT_MODEL_MESSAGE_IDS.invalid]: "{{reason}}.",
    },
  },

  create(context) {
    const { checkElement } = noInvalidContentModel();

    return defineTemplateVisitor(context, {
      VElement(node) {
        if (!isHTMLElement(node)) {
          return;
        }
        for (const { loc, messageId, data } of checkElement(
          new VueElementAdapter(node, context.sourceCode)
        )) {
          context.report({ loc, messageId, data });
        }
      },
    });
  },
};

export default rule;
