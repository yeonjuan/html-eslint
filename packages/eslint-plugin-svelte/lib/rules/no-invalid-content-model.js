/**
 * @import {
 *   RuleModule,
 *   SvelteElement
 * } from "../types.js"
 */

import {
  noInvalidContentModel,
  NO_INVALID_CONTENT_MODEL_MESSAGE_IDS,
} from "@html-eslint/core";
import { createElementAdapter } from "../adapters/element/factory.js";
import { isNativeElement } from "./utils/content.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow elements and text where the content model of HTML doesn't allow them",
      category: "Best Practice",
      recommended: false,
      url: "https://html-eslint.org/docs/svelte/rules/no-invalid-content-model",
    },

    schema: [],
    messages: {
      [NO_INVALID_CONTENT_MODEL_MESSAGE_IDS.invalid]: "{{reason}}.",
    },
  },

  create(context) {
    const { checkElement } = noInvalidContentModel();

    return {
      SvelteElement(node) {
        if (!isNativeElement(node)) {
          return;
        }
        for (const { loc, messageId, data } of checkElement(
          createElementAdapter(node)
        )) {
          context.report({ loc, messageId, data });
        }
      },
    };
  },
};

export default rule;
