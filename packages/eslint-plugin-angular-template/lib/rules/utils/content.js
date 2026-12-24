/**
 * @import {ContentText} from "@html-eslint/core"
 * @import {AngularElement} from "../../types"
 * @file Resolves which nodes are rendered as the children of an element.
 */

const { AST_NODE_TYPES } = require("../../constants/node-types");

/** @typedef {(AngularElement | ContentText | null)[]} RenderedNodes */

/** Blocks which render their children in place, if at all. */
const BLOCK_PATTERN = /^(?:If|ForLoop|Switch|Deferred)Block/;

/**
 * Whether the node is an HTML element, not a component nor a custom element.
 *
 * @param {any} node
 * @returns {node is AngularElement}
 */
function isNativeElement(node) {
  return (
    node.type === AST_NODE_TYPES.Element && /^[a-z][a-z0-9]*$/.test(node.name)
  );
}

/**
 * Whether the node renders its children in place, if at all.
 *
 * @param {any} node
 */
function isTransparent(node) {
  return (
    BLOCK_PATTERN.test(node.type) ||
    (node.type === AST_NODE_TYPES.Element && node.name === "ng-container") ||
    // An element with a structural directive, not <ng-template>
    (node.type === AST_NODE_TYPES.Template && node.templateAttrs.length > 0)
  );
}

/**
 * @param {any} node
 * @returns {RenderedNodes}
 */
function resolve(node) {
  if (isNativeElement(node)) {
    return [node];
  }
  if (isTransparent(node)) {
    const nested = [
      node.children,
      node.branches,
      node.groups,
      node.cases,
      node.empty,
      node.placeholder,
      node.loading,
      node.error,
    ];
    return [null, ...nested.flat().filter(Boolean).flatMap(resolve)];
  }
  if (node.type === AST_NODE_TYPES.Text) {
    return [{ text: node.value, loc: node.loc }];
  }
  return node.type === "LetDeclaration" ? [] : [null];
}

/**
 * Returns the rendered children of an element. `null` stands for unknown
 * content.
 *
 * @param {AngularElement} node
 * @returns {RenderedNodes}
 */
function getRenderedNodes(node) {
  return node.children.flatMap(resolve);
}

/**
 * Returns the element the node is rendered in, or `null` if it is unknown.
 *
 * @param {AngularElement} node
 * @returns {AngularElement | null}
 */
function getRenderedParent(node) {
  /** @type {any} */
  let { parent } = node;
  while (parent && isTransparent(parent)) {
    ({ parent } = parent);
  }
  return parent && isNativeElement(parent) ? parent : null;
}

module.exports = {
  isNativeElement,
  getRenderedNodes,
  getRenderedParent,
};
