/** Exports all rules for @html-eslint/eslint-plugin-svelte */

import classSpacing from "./class-spacing.js";
import useBaseline from "./use-baseline.js";
import noObsoleteTags from "./no-obsolete-tags.js";
import noObsoleteAttrs from "./no-obsolete-attrs.js";
import noIneffectiveAttrs from "./no-ineffective-attrs.js";
import noDuplicateClass from "./no-duplicate-class.js";
import noInvalidAttrValue from "./no-invalid-attr-value.js";
import noInvalidContentModel from "./no-invalid-content-model.js";
import noRestrictedAttrs from "./no-restricted-attrs.js";
import noRestrictedAttrValues from "./no-restricted-attr-values.js";
import requireAttrs from "./require-attrs.js";
import requireLiContainer from "./require-li-container.js";
import noRestrictedTags from "./no-restricted-tags.js";
import idNamingConvention from "./id-naming-convention.js";
// import new rule here ↑

const rules = {
  "class-spacing": classSpacing,
  "use-baseline": useBaseline,
  "no-obsolete-tags": noObsoleteTags,
  "no-obsolete-attrs": noObsoleteAttrs,
  "no-ineffective-attrs": noIneffectiveAttrs,
  "no-duplicate-class": noDuplicateClass,
  "no-invalid-attr-value": noInvalidAttrValue,
  "no-invalid-content-model": noInvalidContentModel,
  "no-restricted-attrs": noRestrictedAttrs,
  "no-restricted-attr-values": noRestrictedAttrValues,
  "require-attrs": requireAttrs,
  "require-li-container": requireLiContainer,
  "no-restricted-tags": noRestrictedTags,
  "id-naming-convention": idNamingConvention,
  // export new rule here ↑
};

export default rules;
