/** @import {RuleModule} from "../types" */

const {
  noInvalidContentModel,
  NO_INVALID_CONTENT_MODEL_MESSAGE_IDS,
} = require("@html-eslint/core");
const { createElementAdapter } = require("../adapters/element/factory");
const { isNativeElement } = require("./utils/content");

/** @type {RuleModule<[]>} */
module.exports = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow elements and text where the content model of HTML doesn't allow them",
      category: "Best Practice",
      recommended: false,
      url: "https://html-eslint.org/docs/angular-template/rules/no-invalid-content-model",
    },
    fixable: null,
    schema: [],
    messages: {
      [NO_INVALID_CONTENT_MODEL_MESSAGE_IDS.invalid]: "{{reason}}.",
    },
  },

  create(context) {
    const { checkElement } = noInvalidContentModel();

    return {
      Element(node) {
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
