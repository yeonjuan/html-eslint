/**
 * @import {AttributeValueAdapter} from "@html-eslint/core"
 * @import {SourceCode} from "eslint"
 * @import {
 *   Literal,
 *   TemplateLiteral
 * } from "../../types"
 */

const {
  createAttributeValueAdapter,
} = require("../../adapters/attribute-value/factory");

/** @param {string} text */
function getWhitespace(text) {
  return text.replace(/\r\n?/g, "\n").replace(/\S/g, "");
}

/**
 * Creates an adapter that reads the class value from the source text, because
 * positions in the parsed value are off when it has CRLF, escapes, or character
 * references. Returns null if the value is not static or has escaped
 * whitespace.
 *
 * @param {Literal | TemplateLiteral} node
 * @param {SourceCode} sourceCode
 * @returns {AttributeValueAdapter | null}
 */
function createClassValueAdapter(node, sourceCode) {
  const adapter = createAttributeValueAdapter(node);
  const value = adapter.getValue();
  const source = sourceCode.text.slice(...adapter.getRange());
  if (value === null || getWhitespace(value) !== getWhitespace(source)) {
    return null;
  }
  adapter.getValue = () => source;
  return adapter;
}

module.exports = {
  createClassValueAdapter,
};
