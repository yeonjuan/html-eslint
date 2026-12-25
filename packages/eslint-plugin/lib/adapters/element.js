/**
 * @import {
 *   ContentText,
 *   ElementAdapter
 * } from "@html-eslint/core"
 * @import {
 *   AttributeValue,
 *   ScriptTag,
 *   StyleTag,
 *   Tag,
 *   Text
 * } from "@html-eslint/types"
 */

const { NODE_TYPES } = require("@html-eslint/parser");
const { VOID_ELEMENTS } = require("../constants");
const {
  getNameOf,
  isScript,
  isStyle,
  isTag,
  isText,
} = require("../rules/utils/node");
const { HTMLAttributeAdapter } = require("./attribute");

/**
 * Whether the children of the tag are what they look like. The parser doesn't
 * close tags whose end tag is omitted, so the following siblings end up inside
 * of them.
 *
 * @param {Tag} tag
 */
function isClosed(tag) {
  return (
    !!tag.close ||
    tag.openEnd?.value === "/>" ||
    VOID_ELEMENTS.includes(getNameOf(tag))
  );
}

/**
 * @param {Text} node
 * @returns {(ContentText | null)[]}
 */
function getTextContent(node) {
  const templates = node.parts.filter((part) => part.type !== NODE_TYPES.Part);
  let text = "";
  let start = node.range[0];
  for (const { range } of templates) {
    text += node.value.slice(start - node.range[0], range[0] - node.range[0]);
    start = Math.max(start, range[1]);
  }
  text += node.value.slice(start - node.range[0]);
  return [...(templates.length ? [null] : []), { text, loc: node.loc }];
}

/** @implements {ElementAdapter} */
class HTMLElementAdapter {
  /** @param {Tag | ScriptTag | StyleTag} node */
  constructor(node) {
    this.node = node;
  }

  getLocation() {
    return this.node.loc;
  }

  getRange() {
    return this.node.range;
  }

  getElementName() {
    return getNameOf(this.node);
  }

  getOpenStartLocation() {
    return this.node.openStart.loc;
  }

  getOpenStartRange() {
    return this.node.openStart.range;
  }

  getAttributes() {
    return this.node.attributes.map(
      (attribute) => new HTMLAttributeAdapter(attribute)
    );
  }

  getParentContainer() {
    const { parent } = this.node;
    if (!parent || parent.type === NODE_TYPES.Document) {
      return null;
    }
    if (parent.type === NODE_TYPES.Tag) {
      return { name: getNameOf(parent), isCustomElement: false };
    }
    // e.g. a Fragment root when parsing a JS/Lit template literal - the
    // real parent can't be determined statically.
    return { name: "", isCustomElement: true };
  }

  getNode() {
    return this.node;
  }

  /** @returns {ElementAdapter | null} */
  getContentParent() {
    const { parent } = this.node;
    return parent && isTag(parent) && isClosed(parent)
      ? new HTMLElementAdapter(parent)
      : null;
  }

  /** @returns {(ElementAdapter | ContentText | null)[]} */
  getContentChildren() {
    if (!isTag(this.node)) {
      return [];
    }
    if (!isClosed(this.node)) {
      return [null];
    }
    /** @type {(ElementAdapter | ContentText | null)[]} */
    const children = [];
    for (const child of this.node.children) {
      if (isText(child)) {
        children.push(...getTextContent(child));
      } else if (isTag(child)) {
        children.push(new HTMLElementAdapter(child));
        if (!isClosed(child)) {
          children.push(null);
        }
      } else if (isScript(child) || isStyle(child)) {
        children.push(new HTMLElementAdapter(child));
      }
    }
    return children;
  }
}

module.exports = {
  HTMLElementAdapter,
};
