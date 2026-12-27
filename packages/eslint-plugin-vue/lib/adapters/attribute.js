/**
 * @import {
 *   AttributeAdapter,
 *   AttributeKeyAdapter
 * } from "@html-eslint/core"
 * @import {
 *   Range,
 *   SourceLocation
 * } from "@html-eslint/types"
 * @import {
 *   SourceCode,
 *   VAttribute,
 *   VDirective,
 *   VIdentifier
 * } from "../types"
 */

import { AST_NODE_TYPES } from "../constants/node-types";
import { isHTMLElement } from "../rules/utils/template";
import { VueAttributeValueAdapter } from "./attribute-value";

/** @implements {AttributeKeyAdapter} */
class VueAttributeKeyAdapter {
  /**
   * @param {VIdentifier} node
   * @param {boolean} isCaseSensitive
   */
  constructor(node, isCaseSensitive) {
    /** @private */
    this.node = node;
    /** @private */
    this.isCaseSensitive = isCaseSensitive;
  }

  getValue() {
    return this.isCaseSensitive ? this.node.rawName : this.node.name;
  }

  hasExpression() {
    return false;
  }

  /** @returns {SourceLocation} */
  getLocation() {
    return this.node.loc;
  }

  /** @returns {Range} */
  getRange() {
    return this.node.range;
  }
}

/**
 * Returns the name of the HTML attribute the node sets, or `null` if it doesn't
 * set one (e.g. `@click`, `:value.prop`) or the name is dynamic (e.g.
 * `:[name]`).
 *
 * @param {VAttribute | VDirective} node
 * @returns {VIdentifier | null}
 */
function getAttributeName(node) {
  if (!node.directive) {
    return node.key;
  }
  const { name, argument, modifiers } = node.key;
  if (
    name.name !== "bind" ||
    argument?.type !== AST_NODE_TYPES.VIdentifier ||
    modifiers.some((modifier) => modifier.name === "prop")
  ) {
    return null;
  }
  return argument;
}

/** @implements {AttributeAdapter} */
export class VueAttributeAdapter {
  /**
   * @param {VAttribute | VDirective} node
   * @param {SourceCode} sourceCode
   */
  constructor(node, sourceCode) {
    /** @private */
    this.node = node;
    /** @private */
    this.name = getAttributeName(node);
    /** @private */
    this.sourceCode = sourceCode;
  }

  getKey() {
    return (
      this.name &&
      // Props of components and attributes of SVG elements
      new VueAttributeKeyAdapter(
        this.name,
        !isHTMLElement(this.node.parent.parent)
      )
    );
  }

  getValue() {
    return this.name && this.node.value
      ? new VueAttributeValueAdapter(this.node.value, this.sourceCode)
      : null;
  }

  /** `v-bind="attrs"` and `:[name]="value"` may set any attribute. */
  isSpread() {
    return (
      this.node.directive &&
      this.node.key.name.name === "bind" &&
      this.node.key.argument?.type !== AST_NODE_TYPES.VIdentifier
    );
  }

  /** @returns {SourceLocation} */
  getLocation() {
    return this.node.loc;
  }
}
