/**
 * @import {
 *   ContentText,
 *   ElementAdapter
 * } from "@html-eslint/core"
 * @import {
 *   Range,
 *   SourceLocation
 * } from "@html-eslint/types"
 * @import {AngularElement} from "../../types"
 */

const { AST_NODE_TYPES } = require("../../constants/node-types");
const { createAttributeAdapter } = require("../attribute/factory");
const {
  getRenderedNodes,
  getRenderedParent,
} = require("../../rules/utils/content");

/** @implements {ElementAdapter} */
class AngularElementElementAdapter {
  /** @param {AngularElement} node */
  constructor(node) {
    this.node = node;
  }

  /** Angular prefixes the names of SVG and MathML elements (`:svg:path`). */
  getElementName() {
    return this.node.name.replace(/^:[^:]+:/, "");
  }

  getLocation() {
    return /** @type {SourceLocation} */ (this.node.loc);
  }

  getRange() {
    const { start, end } = this.node.sourceSpan;
    return /** @type {Range} */ ([start.offset, end.offset]);
  }

  getOpenStartLocation() {
    // eslint-disable-next-line prefer-destructuring
    const loc = /** @type {import("@html-eslint/types").SourceLocation} */ (
      this.node.loc
    );
    return {
      start: {
        line: loc.start.line,
        column: loc.start.column,
      },
      end: {
        line: loc.start.line,
        column: loc.start.column + this.getElementName().length + 1,
      },
    };
  }

  getOpenStartRange() {
    const [start] = this.getRange();
    return /** @type {Range} */ ([
      start,
      start + this.getElementName().length + 1,
    ]);
  }

  getAttributes() {
    const attributes = this.node.attributes.map((attribute) =>
      createAttributeAdapter(attribute)
    );
    const inputs = this.node.inputs.map((input) =>
      createAttributeAdapter(input)
    );
    return [...attributes, ...inputs];
  }

  /** @returns {{ name: string; isCustomElement: boolean } | null} */
  getParentContainer() {
    /** @type {any} */
    let current = this.node.parent;
    while (current && current.type !== AST_NODE_TYPES.Element) {
      current = current.parent;
    }
    if (!current) {
      // No enclosing element - e.g. this is the root of a template meant
      // to be projected into a list elsewhere (e.g. via `<ng-content>`).
      return { name: "", isCustomElement: true };
    }
    if (current.name.includes("-")) {
      // Angular components/directives (by convention) and built-in
      // elements like <ng-container>/<ng-template> whose rendered output
      // can't be statically verified.
      return { name: "", isCustomElement: true };
    }
    return { name: current.name, isCustomElement: false };
  }

  getNode() {
    return this.node;
  }

  /** @returns {ElementAdapter | null} */
  getContentParent() {
    const parent = getRenderedParent(this.node);
    return parent && new AngularElementElementAdapter(parent);
  }

  /** @returns {(ElementAdapter | ContentText | null)[]} */
  getContentChildren() {
    return getRenderedNodes(this.node).map((child) =>
      child && "type" in child ? new AngularElementElementAdapter(child) : child
    );
  }
}

module.exports = {
  AngularElementElementAdapter,
};
