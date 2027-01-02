/**
 * @import {AttributeValueAdapter} from "@html-eslint/core"
 * @import {
 *   Range,
 *   SourceLocation
 * } from "@html-eslint/types"
 * @import {SvelteAttribute} from "../../types"
 */

/**
 * Adapter for an empty value (`alt=""`), which has no node in the AST.
 *
 * @implements {AttributeValueAdapter}
 */
export class SvelteEmptyAttributeValueAdapter {
  /** @param {SvelteAttribute} node */
  constructor(node) {
    this.node = node;
  }

  /** @returns {SourceLocation} */
  getLocation() {
    const { line, column } = this.node.loc.end;
    return {
      start: { line, column: column - 1 },
      end: { line, column: column - 1 },
    };
  }

  /**
   * The position between the quotes.
   *
   * @returns {Range}
   */
  getRange() {
    const end = this.node.range[1] - 1;
    return [end, end];
  }

  hasExpression() {
    return false;
  }

  getValue() {
    return "";
  }

  getBooleanValue() {
    return null;
  }
}
