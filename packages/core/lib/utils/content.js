/** @import {ElementAdapter} from "../types" */

/** Attributes which mean nothing without a value. */
const VALUED_ATTRIBUTES = new Set(["type", "rel", "for", "id", "size"]);

/** Attributes and properties which set the content of the element. */
const CONTENT_ATTRIBUTES = new Set([
  "children",
  "dangerouslysetinnerhtml",
  "innerhtml",
  "innertext",
  "textcontent",
]);

/**
 * Converts a name used by a framework to the name of the HTML attribute.
 *
 * @param {string} key
 */
function normalizeKey(key) {
  const name = key.toLowerCase().replace(/^attr\./, "");
  return name === "htmlfor" ? "for" : name;
}

/** @param {ElementAdapter} adapter */
export function hasContentAttribute(adapter) {
  return adapter.getAttributes().some((attribute) => {
    const key = attribute.getKey();
    return (
      !!key &&
      // Lit sets properties with a leading dot.
      CONTENT_ATTRIBUTES.has(normalizeKey(key.getValue()).replace(/^\./, ""))
    );
  });
}

/**
 * @param {ElementAdapter} adapter
 * @param {string} name
 * @returns {ElementAdapter | null}
 */
function findAncestor(adapter, name) {
  let parent = adapter.getContentParent();
  while (parent && parent.getElementName() !== name) {
    parent = parent.getContentParent();
  }
  return parent;
}

/**
 * Returns the value of an attribute which can't be resolved statically, chosen
 * so that it doesn't cause an error.
 *
 * @param {ElementAdapter} adapter
 * @param {string} key
 * @returns {string | null}
 */
function assumeAttribute(adapter, key) {
  const name = adapter.getElementName();
  // Not interactive
  if (name === "input" && key === "type") {
    return "hidden";
  }
  // Allowed outside of <head>
  if ((name === "link" || name === "meta") && key === "itemprop") {
    return "";
  }
  // Not restricted to text
  if (name === "time" && key === "datetime") {
    return "";
  }
  // Only a list box is allowed in <canvas>
  if (name === "select" && key === "multiple") {
    return findAncestor(adapter, "canvas") ? "" : null;
  }
  if (key === "id") {
    const label = findAncestor(adapter, "label");
    return label && getContentAttribute(label, "for");
  }
  return null;
}

/**
 * Returns the value of an attribute which content models depend on.
 *
 * @param {ElementAdapter} adapter
 * @param {string} key
 * @returns {string | null}
 */
export function getContentAttribute(adapter, key) {
  const attributes = adapter.getAttributes();
  let isUnknown = false;

  for (const [index, attribute] of attributes.entries()) {
    const attributeKey = attribute.getKey();
    if (!attributeKey || attributeKey.hasExpression()) {
      isUnknown = isUnknown || !!attributeKey || attribute.isSpread();
      continue;
    }
    if (normalizeKey(attributeKey.getValue()) !== key) {
      continue;
    }
    // A spread overrides the attributes before it.
    if (attributes.slice(index + 1).some((attr) => attr.isSpread())) {
      return assumeAttribute(adapter, key);
    }
    const value = attribute.getValue();
    if (value?.getBooleanValue() === false) {
      return null;
    }
    if (value?.getBooleanValue() === true) {
      return "";
    }
    if (value?.hasExpression() || (!value && VALUED_ATTRIBUTES.has(key))) {
      return assumeAttribute(adapter, key);
    }
    return value?.getValue() ?? "";
  }

  // `rel` allows <link> outside of <head> as `itemprop` does.
  if (
    key === "itemprop" &&
    adapter.getElementName() === "link" &&
    hasUnknownValue(adapter, "rel")
  ) {
    return "";
  }
  return isUnknown ? assumeAttribute(adapter, key) : null;
}

/**
 * @param {ElementAdapter} adapter
 * @param {string} key
 */
function hasUnknownValue(adapter, key) {
  const attribute = adapter
    .getAttributes()
    .find((attr) => normalizeKey(attr.getKey()?.getValue() ?? "") === key);
  if (!attribute) {
    return false;
  }
  const value = attribute.getValue();
  return !value || value.hasExpression();
}
