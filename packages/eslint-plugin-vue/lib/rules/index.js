/** Exports all rules for @html-eslint/eslint-plugin-vue */

import noObsoleteTags from "./no-obsolete-tags.js";
import noObsoleteAttrs from "./no-obsolete-attrs.js";
import noInvalidAttrValue from "./no-invalid-attr-value.js";
// import new rule here ↑

const rules = {
  "no-obsolete-tags": noObsoleteTags,
  "no-obsolete-attrs": noObsoleteAttrs,
  "no-invalid-attr-value": noInvalidAttrValue,
  // export new rule here ↑
};

export default rules;
