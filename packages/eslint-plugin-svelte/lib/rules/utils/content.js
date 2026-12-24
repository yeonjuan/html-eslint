/**
 * @import {ContentText} from "@html-eslint/core"
 * @import {SvelteElement} from "../../types"
 * @file Resolves which nodes are rendered as the children of an element.
 */

/** @typedef {(SvelteElement | ContentText | null)[]} RenderedNodes */

/** Blocks which render their children in place, if at all. */
const BLOCK_TYPES = [
  "SvelteIfBlock",
  "SvelteElseBlock",
  "SvelteEachBlock",
  "SvelteAwaitBlock",
  "SvelteAwaitPendingBlock",
  "SvelteAwaitThenBlock",
  "SvelteAwaitCatchBlock",
  "SvelteKeyBlock",
];

/** Nodes which render nothing in place. */
const EMPTY_TYPES = [
  "SvelteHTMLComment",
  "SvelteSnippetBlock",
  "SvelteConstTag",
  "SvelteDebugTag",
];

/**
 * Whether the node is an HTML element, not a component nor a custom element.
 *
 * @param {any} node
 * @returns {node is SvelteElement}
 */
export function isNativeElement(node) {
  return (
    node.type === "SvelteElement" &&
    node.kind === "html" &&
    /^[a-z][a-z0-9]*$/.test(node.name.name)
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
  if (node.type === "SvelteText") {
    return [{ text: node.value, loc: node.loc }];
  }
  if (EMPTY_TYPES.includes(node.type)) {
    return [];
  }
  if (BLOCK_TYPES.includes(node.type)) {
    const { children = [], pending, then, catch: caught } = node;
    const blocks = [node.else, pending, then, caught].filter(Boolean);
    return [null, ...[...children, ...blocks].flatMap(resolve)];
  }
  return [null];
}

/**
 * Returns the rendered children of an element. `null` stands for unknown
 * content.
 *
 * @param {SvelteElement} node
 * @returns {RenderedNodes}
 */
export function getRenderedNodes(node) {
  const { attributes } = /** @type {any} */ (node.startTag);
  const isBound = attributes.some(
    (/** @type {any} */ { type, key }) =>
      type === "SvelteDirective" &&
      ["innerHTML", "innerText", "textContent"].includes(key.name.name)
  );
  const children = node.children.flatMap(resolve);
  return isBound ? [null, ...children] : children;
}

/**
 * Returns the element the node is rendered in, or `null` if it is unknown.
 *
 * @param {SvelteElement} node
 * @returns {SvelteElement | null}
 */
export function getRenderedParent(node) {
  /** @type {any} */
  let { parent } = node;
  while (parent && BLOCK_TYPES.includes(parent.type)) {
    ({ parent } = parent);
  }
  return parent && isNativeElement(parent) ? parent : null;
}
