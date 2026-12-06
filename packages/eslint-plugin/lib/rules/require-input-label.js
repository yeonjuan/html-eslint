/**
 * @import {
 *   AnyNode,
 *   Document,
 *   Tag
 * } from "@html-eslint/types"
 * @import {RuleModule} from "../types"
 * @typedef {{ targets: Set<string>; hasTemplateTarget: boolean }} LabelForTargets
 */

const { RULE_CATEGORY } = require("../constants");
const { createVisitors } = require("./utils/visitors");
const {
  findParent,
  isTag,
  getNameOf,
  hasNonWhitespaceValue,
  hasTemplate,
} = require("./utils/node");
const { getRuleUrl } = require("./utils/rule");

const MESSAGE_IDS = {
  MISSING: "missingLabel",
};

const INPUT_TAGS = new Set(["input", "textarea", "select"]);

const LABEL_ATTRIBUTES = new Set(["aria-labelledby", "aria-label"]);

const SELF_LABELING_INPUT_TYPES = new Set(["button", "reset", "submit"]);

/**
 * @param {Document} root
 * @returns {LabelForTargets}
 */
function collectLabelForTargets(root) {
  /** @type {Set<string>} */
  const targets = new Set();
  let hasTemplateTarget = false;

  /** @param {AnyNode} node */
  function walk(node) {
    if (!node || typeof node !== "object") {
      return;
    }
    if (isTag(node) && getNameOf(node) === "label") {
      for (const attr of node.attributes) {
        if (attr.key.value.toLowerCase() !== "for") {
          continue;
        }
        if (attr.value && hasTemplate(attr.value)) {
          hasTemplateTarget = true;
        } else if (attr.value?.value?.trim()) {
          targets.add(attr.value.value);
        }
      }
    }

    if (!("children" in node)) {
      return;
    }
    const { children } = node;

    for (const child of children) {
      walk(child);
    }
  }

  walk(root);
  return { targets, hasTemplateTarget };
}

/** @type {RuleModule<[]>} */
module.exports = {
  meta: {
    type: "code",

    docs: {
      description:
        "Enforces use of label for form elements(`input`, `textarea`, `select`)",
      category: RULE_CATEGORY.ACCESSIBILITY,
      recommended: false,
      url: getRuleUrl("require-input-label"),
    },
    fixable: null,
    schema: [],
    messages: {
      [MESSAGE_IDS.MISSING]: "Missing an associated label",
    },
  },
  create(context) {
    /** @type {LabelForTargets[]} */
    const stack = [];
    return createVisitors(context, {
      Document(node) {
        stack.push(collectLabelForTargets(node));
      },
      "Document:exit"() {
        stack.pop();
      },
      Tag(node) {
        const { targets: labelForTargets, hasTemplateTarget } = stack[
          stack.length - 1
        ] ?? { targets: new Set(), hasTemplateTarget: false };
        const tagName = getNameOf(node);
        if (!INPUT_TAGS.has(tagName)) {
          return;
        }

        /** @type {Tag["attributes"][number] | undefined} */
        let idAttr;
        /** @type {string | undefined} */
        let typeValue;
        /** @type {Tag["attributes"][number] | undefined} */
        let valueAttr;
        /** @type {Tag["attributes"][number] | undefined} */
        let altAttr;
        /** @type {Tag["attributes"][number] | undefined} */
        let titleAttr;

        for (const attr of node.attributes) {
          const key = attr.key.value.toLowerCase();

          if (LABEL_ATTRIBUTES.has(key) && hasNonWhitespaceValue(attr)) {
            return;
          }

          switch (key) {
            case "id":
              idAttr = attr;
              break;
            case "type":
              typeValue = attr.value?.value?.toLowerCase();
              break;
            case "value":
              valueAttr = attr;
              break;
            case "alt":
              altAttr = attr;
              break;
            case "title":
              titleAttr = attr;
              break;
          }
        }

        if (tagName === "input") {
          if (typeValue === "hidden") {
            return;
          }

          if (
            SELF_LABELING_INPUT_TYPES.has(typeValue ?? "") &&
            hasNonWhitespaceValue(valueAttr)
          ) {
            return;
          }

          if (
            typeValue === "image" &&
            (hasNonWhitespaceValue(altAttr) ||
              hasNonWhitespaceValue(titleAttr) ||
              hasNonWhitespaceValue(valueAttr))
          ) {
            return;
          }
        }

        const label = findParent(node, (parent) => {
          return isTag(parent) && getNameOf(parent) === "label";
        });

        if (label) {
          return;
        }

        if (idAttr?.value && hasTemplate(idAttr.value)) {
          return;
        }

        const idValue = idAttr?.value?.value;

        if (idValue && (hasTemplateTarget || labelForTargets.has(idValue))) {
          return;
        }

        context.report({
          node,
          messageId: "missingLabel",
        });
      },
    });
  },
};
