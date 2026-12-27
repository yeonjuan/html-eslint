/**
 * @import {
 *   ContentText,
 *   ElementAdapter
 * } from "@html-eslint/core"
 * @import {
 *   Range,
 *   SourceLocation
 * } from "@html-eslint/types"
 * @import {
 *   SourceCode,
 *   VElement
 * } from "../types"
 */

import { VueAttributeAdapter } from "./attribute";

/** @implements {ElementAdapter} */
export class VueElementAdapter {
  /**
   * @param {VElement} node
   * @param {SourceCode} sourceCode
   */
  constructor(node, sourceCode) {
    /** @private */
    this.node = node;
    /** @private */
    this.sourceCode = sourceCode;
  }

  getElementName() {
    return this.node.rawName;
  }

  getAttributes() {
    return this.node.startTag.attributes.map(
      (attribute) => new VueAttributeAdapter(attribute, this.sourceCode)
    );
  }

  /** @returns {SourceLocation} */
  getLocation() {
    return this.node.loc;
  }

  /** @returns {Range} */
  getRange() {
    return this.node.range;
  }

  /** @returns {SourceLocation} */
  getOpenStartLocation() {
    return this.node.startTag.loc;
  }

  /** @returns {Range} */
  getOpenStartRange() {
    const [start] = this.node.startTag.range;
    return [start, start + 1 + this.node.rawName.length];
  }

  /** @returns {object} */
  getNode() {
    return this.node;
  }

  // No rule for Vue checks the structure yet, so it's reported as unknown.

  getParentContainer() {
    return { name: "", isCustomElement: true };
  }

  /** @returns {ElementAdapter | null} */
  getContentParent() {
    return null;
  }

  /** @returns {(ElementAdapter | ContentText | null)[]} */
  getContentChildren() {
    return [null];
  }
}
