/**
 * @import {RuleModule} from "../types.js"
 * @file Disallow duplicate class names for Vue
 */

import {
  noDuplicateClass,
  NO_DUPLICATE_CLASS_MESSAGE_IDS,
} from "@html-eslint/core";
import { defineClassVisitor } from "./utils/class.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow duplicate class names",
      recommended: false,
      category: "Best Practice",
      url: "https://html-eslint.org/docs/vue/rules/no-duplicate-class",
    },
    fixable: "code",
    schema: [],
    messages: {
      [NO_DUPLICATE_CLASS_MESSAGE_IDS.duplicateClass]:
        "The class '{{className}}' is duplicated.",
    },
  },

  create(context) {
    const { checkClassValue } = noDuplicateClass();

    return defineClassVisitor(context, (classValue) => {
      for (const { range, ...descriptor } of checkClassValue(classValue)) {
        context.report({
          ...descriptor,
          fix: (fixer) => fixer.removeRange(range),
        });
      }
    });
  },
};

export default rule;
