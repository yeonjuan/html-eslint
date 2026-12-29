/**
 * @import {AttributeValueAdapter} from "@html-eslint/core"
 * @import {Rule} from "eslint"
 * @import {
 *   ESLintNode,
 *   RuleContext,
 *   VExpressionContainer,
 *   VLiteral
 * } from "../../types"
 */

import { VueAttributeAdapter } from "../../adapters/attribute";
import { VueAttributeValueAdapter } from "../../adapters/attribute-value";
import { AST_NODE_TYPES } from "../../constants/node-types";
import { defineTemplateVisitor } from "./template";

/**
 * Returns the nodes which may be a static list of classes.
 *
 * @param {VLiteral | VExpressionContainer} value
 * @returns {(VLiteral | ESLintNode)[]}
 */
function getClassNodes(value) {
  if (value.type === AST_NODE_TYPES.VLiteral) {
    return [value];
  }
  const { expression } = value;
  if (expression?.type === AST_NODE_TYPES.ArrayExpression) {
    return expression.elements.filter((element) => element !== null);
  }
  return expression ? [/** @type {ESLintNode} */ (expression)] : [];
}

/**
 * Calls the function for every static list of classes in the `class` and
 * `:class` attributes.
 *
 * @param {RuleContext} context
 * @param {(classValue: AttributeValueAdapter) => void} check
 * @returns {Rule.RuleListener}
 */
export function defineClassVisitor(context, check) {
  const { sourceCode } = context;
  return defineTemplateVisitor(context, {
    VAttribute(node) {
      const key = new VueAttributeAdapter(node, sourceCode).getKey();
      if (key?.getValue() !== "class" || !node.value) {
        return;
      }
      for (const classNode of getClassNodes(node.value)) {
        const adapter = new VueAttributeValueAdapter(classNode, sourceCode);
        if (typeof adapter.getValue() !== "string") {
          continue;
        }
        // Positions in the parsed value differ from the ones in the source when
        // it has character references, escapes, or CRLF.
        adapter.getValue = () => sourceCode.text.slice(...adapter.getRange());
        check(adapter);
      }
    },
  });
}
