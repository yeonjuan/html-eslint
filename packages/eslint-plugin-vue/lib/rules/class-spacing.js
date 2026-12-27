/**
 * @import {RuleModule} from "../types.js"
 * @file Disallow extra spacing in class attribute values for Vue
 */

import { CLASS_SPACING_MESSAGE_IDS, classSpacing } from "@html-eslint/core";
import { defineClassVisitor } from "./utils/class.js";

/** @type {RuleModule} */
const rule = {
  meta: {
    type: "layout",
    docs: {
      description: "Disallow extra spacing in class attribute values",
      recommended: true,
      category: "Stylistic Issues",
      url: "https://html-eslint.org/docs/vue/rules/class-spacing",
    },
    fixable: "code",
    schema: [],
    messages: {
      [CLASS_SPACING_MESSAGE_IDS.extraSpacing]:
        "Unexpected extra spacing in class attribute value",
    },
  },

  create(context) {
    const { checkClassValue } = classSpacing();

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
