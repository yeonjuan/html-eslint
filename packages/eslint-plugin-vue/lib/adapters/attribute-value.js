/**
 * @import {AttributeValueAdapter} from "@html-eslint/core"
 * @import {
 *   Range,
 *   SourceLocation
 * } from "@html-eslint/types"
 * @import {
 *   ESLintNode,
 *   Literal,
 *   SourceCode,
 *   TemplateLiteral,
 *   VExpressionContainer,
 *   VLiteral
 * } from "../types"
 */

import { AST_NODE_TYPES } from "../constants/node-types";

/**
 * @param {VLiteral | VExpressionContainer | ESLintNode} node
 * @returns {VLiteral | Literal | TemplateLiteral | null}
 */
function getStaticNode(node) {
  if (node.type === AST_NODE_TYPES.VLiteral) {
    return node;
  }
  const expression =
    node.type === AST_NODE_TYPES.VExpressionContainer ? node.expression : node;
  if (
    expression?.type === AST_NODE_TYPES.Literal ||
    (expression?.type === AST_NODE_TYPES.TemplateLiteral &&
      expression.expressions.length === 0)
  ) {
    return expression;
  }
  return null;
}

/** @implements {AttributeValueAdapter} */
export class VueAttributeValueAdapter {
  /**
   * @param {VLiteral | VExpressionContainer | ESLintNode} node
   * @param {SourceCode} sourceCode
   */
  constructor(node, sourceCode) {
    /** @private */
    this.staticNode = getStaticNode(node);
    /** @private */
    this.node = this.staticNode ?? node;
    /** @private */
    this.quoteLength =
      this.staticNode && /["'`]/.test(sourceCode.text[this.node.range[0]])
        ? 1
        : 0;
  }

  /** @returns {SourceLocation} */
  getLocation() {
    const { start, end } = this.node.loc;
    return {
      start: { line: start.line, column: start.column + this.quoteLength },
      end: { line: end.line, column: end.column - this.quoteLength },
    };
  }

  /** @returns {Range} */
  getRange() {
    const [start, end] = this.node.range;
    return [start + this.quoteLength, end - this.quoteLength];
  }

  hasExpression() {
    return !this.staticNode;
  }

  /** @returns {string | null} */
  getValue() {
    if (!this.staticNode) {
      return null;
    }
    if (this.staticNode.type === AST_NODE_TYPES.TemplateLiteral) {
      return this.staticNode.quasis[0].value.cooked;
    }
    const { value } = this.staticNode;
    return typeof value === "string" || typeof value === "number"
      ? String(value)
      : null;
  }

  /** @returns {boolean | null} */
  getBooleanValue() {
    return this.staticNode &&
      "value" in this.staticNode &&
      typeof this.staticNode.value === "boolean"
      ? this.staticNode.value
      : null;
  }
}
