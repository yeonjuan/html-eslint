const useBaseline = require("./use-baseline");
const noDuplicateClass = require("./no-duplicate-class");
const classSpacing = require("./class-spacing");
const noObsoleteTags = require("./no-obsolete-tags");
const noIneffectiveAttrs = require("./no-ineffective-attrs");
const noObsoleteAttrs = require("./no-obsolete-attrs");
const noInvalidAttrValue = require("./no-invalid-attr-value");
const noInvalidContentModel = require("./no-invalid-content-model");
const noRestrictedAttrs = require("./no-restricted-attrs");
const noRestrictedAttrValues = require("./no-restricted-attr-values");
const requireAttrs = require("./require-attrs");
const requireLiContainer = require("./require-li-container");
const noRestrictedTags = require("./no-restricted-tags");
const idNamingConvention = require("./id-naming-convention");

const rules = {
  "use-baseline": useBaseline,
  "no-duplicate-class": noDuplicateClass,
  "class-spacing": classSpacing,
  "no-obsolete-tags": noObsoleteTags,
  "no-ineffective-attrs": noIneffectiveAttrs,
  "no-obsolete-attrs": noObsoleteAttrs,
  "no-invalid-attr-value": noInvalidAttrValue,
  "no-invalid-content-model": noInvalidContentModel,
  "no-restricted-attrs": noRestrictedAttrs,
  "no-restricted-attr-values": noRestrictedAttrValues,
  "require-attrs": requireAttrs,
  "require-li-container": requireLiContainer,
  "no-restricted-tags": noRestrictedTags,
  "id-naming-convention": idNamingConvention,
};

module.exports = rules;
