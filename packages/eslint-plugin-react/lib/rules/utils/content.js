/**
 * @import {ContentText} from "@html-eslint/core"
 * @import {JSXElement} from "../../types"
 * @file Resolves which nodes are rendered as the children of an element.
 */

const { AST_NODE_TYPES } = require("../../constants/node-types");

/** @typedef {(JSXElement | ContentText | null)[]} RenderedNodes */

/** React moves these to `<head>` wherever they are rendered. */
const HOISTED_ELEMENTS = ["title", "meta", "link"];

/** Expressions which evaluate to the expression inside of them. */
const WRAPPER_TYPES = [
  AST_NODE_TYPES.ChainExpression,
  AST_NODE_TYPES.TSAsExpression,
  AST_NODE_TYPES.TSNonNullExpression,
  AST_NODE_TYPES.TSSatisfiesExpression,
];

/** Statements which may contain a `return` of the same function. */
const STATEMENT_TYPES = [
  AST_NODE_TYPES.BlockStatement,
  AST_NODE_TYPES.IfStatement,
  AST_NODE_TYPES.ReturnStatement,
  AST_NODE_TYPES.SwitchCase,
  AST_NODE_TYPES.SwitchStatement,
];

/**
 * Whether the node is an HTML element, not a component nor a custom element.
 *
 * @param {any} node
 * @returns {node is JSXElement}
 */
function isNativeElement(node) {
  return (
    node.type === AST_NODE_TYPES.JSXElement &&
    node.openingElement.name.type === AST_NODE_TYPES.JSXIdentifier &&
    /^[a-z][a-z0-9]*$/.test(node.openingElement.name.name)
  );
}

/**
 * Whether the node is `<>`, `<Fragment>` or `<React.Fragment>`.
 *
 * @param {any} node
 */
function isFragment(node) {
  if (node.type === AST_NODE_TYPES.JSXFragment) {
    return true;
  }
  if (node.type !== AST_NODE_TYPES.JSXElement) {
    return false;
  }
  const { name } = node.openingElement;
  return (
    name.name === "Fragment" ||
    (name.type === AST_NODE_TYPES.JSXMemberExpression &&
      name.object.name === "React" &&
      name.property.name === "Fragment")
  );
}

/**
 * Whether the node is `items.map(callback)`.
 *
 * @param {any} node
 * @param {any} callback
 */
function isMapCall(node, callback) {
  return (
    node.type === AST_NODE_TYPES.CallExpression &&
    node.callee.type === AST_NODE_TYPES.MemberExpression &&
    !node.callee.computed &&
    ["map", "flatMap"].includes(node.callee.property.name) &&
    node.arguments[0] === callback &&
    (callback?.type === AST_NODE_TYPES.ArrowFunctionExpression ||
      callback?.type === AST_NODE_TYPES.FunctionExpression)
  );
}

/**
 * @param {any} statement
 * @returns {any[]}
 */
function getReturnedNodes(statement) {
  switch (statement?.type) {
    case AST_NODE_TYPES.BlockStatement:
      return statement.body.flatMap(getReturnedNodes);
    case AST_NODE_TYPES.IfStatement:
      return [statement.consequent, statement.alternate].flatMap(
        getReturnedNodes
      );
    case AST_NODE_TYPES.SwitchStatement:
      return statement.cases.flatMap((/** @type {any} */ { consequent }) =>
        consequent.flatMap(getReturnedNodes)
      );
    case AST_NODE_TYPES.ReturnStatement:
      return statement.argument ? [statement.argument] : [];
    default:
      return [];
  }
}

/**
 * @param {any} node
 * @returns {RenderedNodes}
 */
function resolve(node) {
  if (isFragment(node)) {
    return node.children.flatMap(resolve);
  }
  if (WRAPPER_TYPES.includes(node.type)) {
    return resolve(node.expression);
  }
  switch (node.type) {
    case AST_NODE_TYPES.JSXElement: {
      if (!isNativeElement(node)) {
        return [null];
      }
      const isHoisted = HOISTED_ELEMENTS.includes(
        /** @type {any} */ (node).openingElement.name.name
      );
      return isHoisted ? [] : [node];
    }
    case AST_NODE_TYPES.JSXText:
      return [{ text: node.value, loc: node.loc }];
    case AST_NODE_TYPES.JSXExpressionContainer:
      return resolve(node.expression);
    case AST_NODE_TYPES.JSXEmptyExpression:
      return [];
    case AST_NODE_TYPES.Literal:
      return typeof node.value === "string" || typeof node.value === "number"
        ? [{ text: String(node.value), loc: node.loc }]
        : [];
    case AST_NODE_TYPES.ConditionalExpression:
      return [null, ...resolve(node.consequent), ...resolve(node.alternate)];
    case AST_NODE_TYPES.LogicalExpression:
      return [
        null,
        ...(node.operator === "&&" ? [] : resolve(node.left)),
        ...resolve(node.right),
      ];
    case AST_NODE_TYPES.ArrayExpression:
      return node.elements.flatMap((/** @type {any} */ element) =>
        element ? resolve(element) : []
      );
    case AST_NODE_TYPES.CallExpression: {
      const [callback] = node.arguments;
      if (!isMapCall(node, callback)) {
        return [null];
      }
      const returned =
        callback.body.type === AST_NODE_TYPES.BlockStatement
          ? getReturnedNodes(callback.body)
          : [callback.body];
      return [null, ...returned.flatMap(resolve)];
    }
    default:
      return [null];
  }
}

/**
 * Whether JSX drops the node, so that it isn't passed as `children`: comments
 * and whitespace which contains a line break.
 *
 * @param {any} node
 */
function isIgnoredChild(node) {
  return (
    (node.type === AST_NODE_TYPES.JSXExpressionContainer &&
      node.expression.type === AST_NODE_TYPES.JSXEmptyExpression) ||
    (node.type === AST_NODE_TYPES.JSXText &&
      /^[ \t\r\n]*$/.test(node.value) &&
      /[\r\n]/.test(node.value))
  );
}

/**
 * Returns the rendered children of an element. `null` stands for unknown
 * content.
 *
 * @param {JSXElement} node
 * @returns {RenderedNodes}
 */
function getRenderedNodes(node) {
  const { children, openingElement } = /** @type {any} */ (node);
  if (
    children.every(isIgnoredChild) &&
    openingElement.attributes.some(
      (/** @type {any} */ { type }) =>
        type === AST_NODE_TYPES.JSXSpreadAttribute
    )
  ) {
    // The spread props may have `children`.
    return [null];
  }
  if (openingElement.name.name === "head") {
    return children.flatMap((/** @type {any} */ child) =>
      isNativeElement(child) ? [child] : resolve(child)
    );
  }
  return children.flatMap(resolve);
}

/**
 * Returns the element the node is rendered in, or `null` if it is unknown.
 *
 * @param {JSXElement} node
 * @returns {JSXElement | null}
 */
function getRenderedParent(node) {
  /** @type {any} */
  let current = node;
  for (;;) {
    let { parent } = current;
    if (!parent) {
      return null;
    }
    if (isNativeElement(parent)) {
      return parent;
    }
    if (STATEMENT_TYPES.includes(parent.type)) {
      while (parent && STATEMENT_TYPES.includes(parent.type)) {
        ({ parent } = parent);
      }
    }
    if (
      parent.type === AST_NODE_TYPES.ArrowFunctionExpression ||
      parent.type === AST_NODE_TYPES.FunctionExpression
    ) {
      if (!isMapCall(parent.parent, parent)) {
        return null;
      }
      current = parent.parent;
      continue;
    }
    if (
      !isFragment(parent) &&
      !WRAPPER_TYPES.includes(parent.type) &&
      parent.type !== AST_NODE_TYPES.JSXExpressionContainer &&
      parent.type !== AST_NODE_TYPES.ConditionalExpression &&
      parent.type !== AST_NODE_TYPES.LogicalExpression &&
      parent.type !== AST_NODE_TYPES.ArrayExpression
    ) {
      return null;
    }
    current = parent;
  }
}

module.exports = {
  isNativeElement,
  getRenderedNodes,
  getRenderedParent,
};
