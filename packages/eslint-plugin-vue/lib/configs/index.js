/** Configuration presets for @html-eslint/eslint-plugin-vue */

import rules from "../rules/index.js";

const allRules = Object.keys(rules).reduce((acc, ruleName) => {
  acc[`@html-eslint/vue/${ruleName}`] = "error";
  return acc;
}, /** @type {Record<string, "error" | "warn">} */ ({}));

export { allRules };
