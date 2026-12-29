/**
 * @import {Rule} from "eslint"
 * @import {
 *   RuleContext,
 *   TemplateVisitor,
 *   VElement
 * } from "../../types"
 */

import { AST_NODE_TYPES, HTML_NAMESPACE } from "../../constants/node-types";

/** Built-in Vue elements and components which may be written in lowercase. */
const VUE_ELEMENTS = new Set([
  "component",
  "slot",
  "suspense",
  "teleport",
  "transition",
]);

/** Directives which make a `<template>` not rendered as an element. */
const TEMPLATE_DIRECTIVES = ["if", "else-if", "else", "for", "slot"];

/** @param {VElement} node */
function isRootTemplate(node) {
  return node.parent.type === AST_NODE_TYPES.VDocumentFragment;
}

/**
 * Registers a visitor for the content of the `<template>` of a Vue file, which
 * isn't a part of the AST traversed by ESLint.
 *
 * @param {RuleContext} context
 * @param {TemplateVisitor} visitor
 * @returns {Rule.RuleListener}
 */
export function defineTemplateVisitor(context, visitor) {
  const { parserServices } = context.sourceCode;
  if (parserServices?.defineTemplateBodyVisitor) {
    const { VElement: visitElement } = visitor;
    return parserServices.defineTemplateBodyVisitor({
      ...visitor,
      ...(visitElement && {
        /** @param {VElement} node */
        VElement(node) {
          if (!isRootTemplate(node)) {
            visitElement(node);
          }
        },
      }),
    });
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

/**
 * @param {VElement} node
 * @param {string} name
 */
export function hasDirective(node, name) {
  return node.startTag.attributes.some(
    ({ key }) =>
      key.type === AST_NODE_TYPES.VDirectiveKey && key.name.name === name
  );
}

/** @param {VElement} node */
export function isPascalCaseComponent(node) {
  return node.namespace === HTML_NAMESPACE && /[A-Z]/.test(node.rawName);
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
 * components, custom elements, SVG and MathML elements, and `<template>` used
 * for the syntax of Vue.
 *
 * @param {VElement} node
 */
export function isHTMLElement(node) {
  return (
    node.namespace === HTML_NAMESPACE &&
    /^[a-z][a-z0-9]*$/.test(node.rawName) &&
    !VUE_ELEMENTS.has(node.name) &&
    !isRootTemplate(node) &&
    !isVueComponentByIs(node) &&
    !(
      node.name === "template" &&
      TEMPLATE_DIRECTIVES.some((name) => hasDirective(node, name))
    )
  );
}
