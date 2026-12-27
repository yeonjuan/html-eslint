/**
 * @import {Rule} from "eslint"
 * @import {
 *   RuleContext,
 *   TemplateVisitor,
 *   VElement
 * } from "../../types"
 */

import { AST_NODE_TYPES, HTML_NAMESPACE } from "../../constants/node-types";

/** Built-in Vue elements which are written in lowercase. */
const VUE_ELEMENTS = new Set(["component", "slot"]);

/**
 * Registers a visitor for the `<template>` of a Vue file, which isn't a part of
 * the AST traversed by ESLint.
 *
 * @param {RuleContext} context
 * @param {TemplateVisitor} visitor
 * @returns {Rule.RuleListener}
 */
export function defineTemplateVisitor(context, visitor) {
  const { parserServices } = context.sourceCode;
  if (parserServices?.defineTemplateBodyVisitor) {
    return parserServices.defineTemplateBodyVisitor(visitor);
  }
  if (!context.filename.endsWith(".vue")) {
    return {};
  }
  return {
    Program() {
      context.report({
        loc: { line: 1, column: 0 },
        message:
          "Use `vue-eslint-parser` as the parser of `*.vue` files. See https://html-eslint.org/docs/vue/getting-started",
      });
    },
  };
}

/** @param {VElement} node */
function isVueComponentByIs(node) {
  return node.startTag.attributes.some(
    (attribute) =>
      !attribute.directive &&
      attribute.key.name === "is" &&
      attribute.value?.value.startsWith("vue:")
  );
}

/**
 * Whether the node is rendered as the HTML element of its name. It isn't for
 * components, custom elements, SVG and MathML elements, and the root
 * `<template>` of the file.
 *
 * @param {VElement} node
 */
export function isHTMLElement(node) {
  return (
    node.namespace === HTML_NAMESPACE &&
    /^[a-z][a-z0-9]*$/.test(node.rawName) &&
    !VUE_ELEMENTS.has(node.name) &&
    node.parent.type !== AST_NODE_TYPES.VDocumentFragment &&
    !isVueComponentByIs(node)
  );
}
