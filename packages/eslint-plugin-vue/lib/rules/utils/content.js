/**
 * @import {ContentText} from "@html-eslint/core"
 * @import {
 *   SourceCode,
 *   VElement
 * } from "../../types"
 * @file Resolves which nodes are rendered as the children of an element.
 */

import { AST_NODE_TYPES } from "../../constants/node-types";
import { hasDirective, isHTMLElement } from "./template";

/** @typedef {VElement["children"]} Nodes */
/** @typedef {(VElement | ContentText | null)[]} RenderedNodes */

/**
 * @typedef {Object} Structure
 * @property {Map<VElement, Nodes>} children
 * @property {Map<Nodes[number], VElement>} parents
 */

const CONDITIONAL_DIRECTIVES = ["if", "else-if", "else", "for"];

/** Properties which set the content of the element. */
const CONTENT_PROPERTIES = ["innerhtml", "innertext", "textcontent"];

/** @type {WeakMap<object, Structure>} */
const structures = new WeakMap();

/**
 * Moves the nodes between an implicitly closed element and its end tag back
 * into the element.
 *
 * @param {Nodes} children
 * @param {number[]} endTags Positions of the end tags without a start tag
 * @param {string} text
 * @param {Structure} structure
 * @returns {Nodes}
 */
function restoreChildren(children, endTags, text, structure) {
  /** @type {Nodes} */
  const result = [];
  let index = 0;

  for (const endTag of endTags) {
    while (index < children.length && children[index].range[0] < endTag) {
      result.push(children[index++]);
    }
    const name = /^<\/([^\s/>]+)/.exec(text.slice(endTag, endTag + 50))?.[1];
    for (let i = result.length - 1; i >= 0; i--) {
      const node = result[i];
      if (
        node.type === AST_NODE_TYPES.VElement &&
        node.rawName === name &&
        !node.endTag &&
        !node.startTag.selfClosing &&
        !structure.children.has(node)
      ) {
        const moved = result.splice(i + 1);
        structure.children.set(node, [...node.children, ...moved]);
        moved.forEach((child) => structure.parents.set(child, node));
        break;
      }
    }
  }
  return [...result, ...children.slice(index)];
}

/**
 * `vue-eslint-parser` closes some elements implicitly, although Vue doesn't.
 * For example, `<p><div></div></p>` is parsed as `<p></p><div></div>` and an
 * error for `</p>`. This finds the elements nested as they are written.
 *
 * @param {SourceCode} sourceCode
 * @returns {Structure}
 */
function getStructure(sourceCode) {
  const { templateBody } =
    /**
     * @type {{
     *   templateBody: VElement & {
     *     errors: { code?: string; index: number }[];
     *   };
     * }}
     */ (/** @type {unknown} */ (sourceCode.ast));
  const cached = structures.get(templateBody);
  if (cached) {
    return cached;
  }
  /** @type {Structure} */
  const structure = { children: new Map(), parents: new Map() };
  structures.set(templateBody, structure);

  /**
   * @param {VElement} element
   * @param {number[]} endTags
   */
  function visit(element, endTags) {
    let rest = endTags;
    for (const child of element.children) {
      const [start, end] = child.range;
      const inside = rest.filter((index) => start < index && index < end);
      if (inside.length && child.type === AST_NODE_TYPES.VElement) {
        visit(child, inside);
        rest = rest.filter((index) => !inside.includes(index));
      }
    }
    if (rest.length) {
      structure.children.set(
        element,
        restoreChildren(element.children, rest, sourceCode.text, structure)
      );
    }
  }

  const endTags = templateBody.errors
    .filter(({ code }) => code === "x-invalid-end-tag")
    .map(({ index }) => index);
  if (endTags.length) {
    visit(templateBody, endTags);
  }
  return structure;
}

/** @param {VElement} node */
function isConditional(node) {
  return CONDITIONAL_DIRECTIVES.some((name) => hasDirective(node, name));
}

/**
 * Whether the node renders its children in place, if at all.
 *
 * @param {VElement} node
 */
function isTransparent(node) {
  return (
    node.name === "template" &&
    isConditional(node) &&
    !hasDirective(node, "slot")
  );
}

/** @param {VElement} node */
function hasUnknownContent(node) {
  return (
    hasDirective(node, "html") ||
    hasDirective(node, "text") ||
    node.startTag.attributes.some(
      ({ key }) =>
        key.type === AST_NODE_TYPES.VDirectiveKey &&
        key.argument?.type === AST_NODE_TYPES.VIdentifier &&
        CONTENT_PROPERTIES.includes(key.argument.name)
    )
  );
}

/**
 * @param {VElement} node
 * @param {SourceCode} sourceCode
 * @returns {VElement | null}
 */
function getParent(node, sourceCode) {
  /** @type {VElement} */
  let current = node;
  do {
    const parent =
      getStructure(sourceCode).parents.get(current) ?? current.parent;
    if (parent.type !== AST_NODE_TYPES.VElement) {
      return null;
    }
    current = parent;
  } while (isTransparent(current));
  return current;
}

/**
 * Returns the element the node is rendered in, or `null` if it is unknown.
 *
 * @param {VElement} node
 * @param {SourceCode} sourceCode
 * @returns {VElement | null}
 */
export function getRenderedParent(node, sourceCode) {
  const parent = getParent(node, sourceCode);
  return parent && isHTMLElement(parent) ? parent : null;
}

/**
 * Returns the rendered children of an element. `null` stands for unknown
 * content.
 *
 * @param {VElement} node
 * @param {SourceCode} sourceCode
 * @returns {RenderedNodes}
 */
export function getRenderedNodes(node, sourceCode) {
  const structure = getStructure(sourceCode);

  /**
   * @param {VElement} element
   * @returns {RenderedNodes}
   */
  function resolveChildren(element) {
    return (structure.children.get(element) ?? element.children).flatMap(
      resolve
    );
  }

  /**
   * @param {Nodes[number]} child
   * @returns {RenderedNodes}
   */
  function resolve(child) {
    if (child.type === AST_NODE_TYPES.VText) {
      return [{ text: child.value, loc: child.loc }];
    }
    if (child.type !== AST_NODE_TYPES.VElement) {
      return [null];
    }
    if (isTransparent(child)) {
      return [null, ...resolveChildren(child)];
    }
    if (isHTMLElement(child)) {
      return isConditional(child) ? [null, child] : [child];
    }
    return [null];
  }

  const children = resolveChildren(node);
  return hasUnknownContent(node) ? [null, ...children] : children;
}
