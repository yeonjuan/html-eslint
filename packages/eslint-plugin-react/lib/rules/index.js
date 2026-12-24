const noInvalidAttrValue = require("./no-invalid-attr-value");
const noInvalidContentModel = require("./no-invalid-content-model");
const useBaseline = require("./use-baseline");
const noIneffectiveAttrs = require("./no-ineffective-attrs");
const noObsoleteTags = require("./no-obsolete-tags");
const noObsoleteAttrs = require("./no-obsolete-attrs");
const classnameSpacing = require("./classname-spacing");
const noDuplicateClassname = require("./no-duplicate-classname");
const noRestrictedAttrs = require("./no-restricted-attrs");
const noRestrictedAttrValues = require("./no-restricted-attr-values");
const requireAttrs = require("./require-attrs");
const requireLiContainer = require("./require-li-container");
const noRestrictedTags = require("./no-restricted-tags");
const idNamingConvention = require("./id-naming-convention");
// import new rule here ↑

const rules = {
  "no-invalid-attr-value": noInvalidAttrValue,
  "no-invalid-content-model": noInvalidContentModel,
  "use-baseline": useBaseline,
  "no-ineffective-attrs": noIneffectiveAttrs,
  "no-obsolete-tags": noObsoleteTags,
  "no-obsolete-attrs": noObsoleteAttrs,
  "classname-spacing": classnameSpacing,
  "no-duplicate-classname": noDuplicateClassname,
  "no-restricted-attrs": noRestrictedAttrs,
  "no-restricted-attr-values": noRestrictedAttrValues,
  "require-attrs": requireAttrs,
  "require-li-container": requireLiContainer,
  "no-restricted-tags": noRestrictedTags,
  "id-naming-convention": idNamingConvention,
  // export new rule here ↑
};

module.exports = rules;
