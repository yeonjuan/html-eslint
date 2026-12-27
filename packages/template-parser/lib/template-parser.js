/**
 * @import {
 *   Range,
 *   TemplateLiteral
 * } from "@html-eslint/types"
 * @import {SourceCode} from "eslint"
 * @import {TemplateHTMLVisitor} from "./types"
 */

const esHtmlParser = require("es-html-parser");
const { traverse } = require("./traverser");

/**
 * @param {TemplateLiteral} node
 * @param {SourceCode} sourceCode
 * @param {TemplateHTMLVisitor} [visitor]
 */
function parse(node, sourceCode, visitor) {
  // `value.raw` has CRLF normalized to LF, which would shift every range
  const html = sourceCode.text.slice(node.range[0] + 1, node.range[1] - 1);
  const quasis = node.quasis;
  const rangeOffset = node.range[0] + 1;
  const lineOffset = node.loc.start.line - 1;
  const expressions = node.expressions;
  /** @type {{ open: Range; close: Range }[]} */
  const templateInfos = [];
  quasis.forEach((element, index) => {
    if (expressions[index]) {
      const nextQuasisElement = quasis[index + 1];
      const start = element.range[1] - "${".length - rangeOffset;
      const end = nextQuasisElement.range[0] + "}".length - rangeOffset;
      templateInfos.push({
        open: [start, start + "${".length],
        close: [end - "}".length, end],
      });
    }
  });
  const { ast, tokens } = esHtmlParser.parse(html, {
    templateInfos: templateInfos,
    tokenAdapter: {
      finalizeLocation(token) {
        const startLine = token.loc.start.line + lineOffset;
        const columnOffset =
          startLine === node.loc.start.line ? node.loc.start.column + 1 : 0;

        return {
          start: {
            line: startLine,
            column: token.loc.start.column + columnOffset,
          },
          end: {
            line: token.loc.end.line + lineOffset,
            column: token.loc.end.column + columnOffset,
          },
        };
      },
      finalizeRange(token) {
        return [token.range[0] + rangeOffset, token.range[1] + rangeOffset];
      },
    },
  });
  if (visitor) {
    traverse(ast, visitor, null);
  }
  return { ast, html, tokens };
}

module.exports = {
  parse,
};
