/**
 * @import {Tag} from "@html-eslint/types"
 * @import {RuleModule} from "../types"
 */

const {
  noInvalidContentModel,
  NO_INVALID_CONTENT_MODEL_MESSAGE_IDS,
} = require("@html-eslint/core");
const { RULE_CATEGORY } = require("../constants");
const { createElementAdapter } = require("../adapters/factory");
const { createVisitors } = require("./utils/visitors");
const { getRuleUrl } = require("./utils/rule");

/** @type {RuleModule<[]>} */
module.exports = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow elements and text where the content model of HTML doesn't allow them",
      category: RULE_CATEGORY.BEST_PRACTICE,
      recommended: false,
      url: getRuleUrl("no-invalid-content-model"),
    },
    fixable: null,
    schema: [],
    messages: {
      [NO_INVALID_CONTENT_MODEL_MESSAGE_IDS.invalid]: "{{reason}}.",
    },
  },

  create(context) {
    const { checkElement } = noInvalidContentModel();

    return createVisitors(context, {
      Tag(node) {
        for (const { loc, messageId, data } of checkElement(
          createElementAdapter(node)
        )) {
          context.report({ loc, messageId, data });
        }
      },
    });
  },
};
