/** Exports all rules for @html-eslint/eslint-plugin-vue */

import noObsoleteTags from "./no-obsolete-tags.js";
import noObsoleteAttrs from "./no-obsolete-attrs.js";
import noInvalidAttrValue from "./no-invalid-attr-value.js";
import classSpacing from "./class-spacing.js";
import noDuplicateClass from "./no-duplicate-class.js";
import idNamingConvention from "./id-naming-convention.js";
import noIneffectiveAttrs from "./no-ineffective-attrs.js";
import noRestrictedAttrs from "./no-restricted-attrs.js";
import noRestrictedAttrValues from "./no-restricted-attr-values.js";
import noRestrictedTags from "./no-restricted-tags.js";
import requireAttrs from "./require-attrs.js";
import requireLiContainer from "./require-li-container.js";
import useBaseline from "./use-baseline.js";
import noInvalidContentModel from "./no-invalid-content-model.js";
// import new rule here ↑

const rules = {
  "no-obsolete-tags": noObsoleteTags,
  "no-obsolete-attrs": noObsoleteAttrs,
  "no-invalid-attr-value": noInvalidAttrValue,
  "class-spacing": classSpacing,
  "no-duplicate-class": noDuplicateClass,
  "id-naming-convention": idNamingConvention,
  "no-ineffective-attrs": noIneffectiveAttrs,
  "no-restricted-attrs": noRestrictedAttrs,
  "no-restricted-attr-values": noRestrictedAttrValues,
  "no-restricted-tags": noRestrictedTags,
  "require-attrs": requireAttrs,
  "require-li-container": requireLiContainer,
  "use-baseline": useBaseline,
  "no-invalid-content-model": noInvalidContentModel,
  // export new rule here ↑
};

export default rules;
