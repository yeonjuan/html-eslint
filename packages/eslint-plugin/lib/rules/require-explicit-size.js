/**
 * @import {RuleModule} from "../types"
 * @typedef {Object} Option
 * @property {string[]} [Option.allowClass]
 * @property {string[]} [Option.allowId]
 * @property {string[]} [Option.allowSrcPatterns]
 */

const { RULE_CATEGORY } = require("../constants");
const { findAttr, getNameOf } = require("./utils/node");
const { createVisitors } = require("./utils/visitors");
const { getRuleUrl } = require("./utils/rule");

const MESSAGE_IDS = {
  MISSING_HEIGHT: "missingHeight",
  MISSING_WIDTH: "missingWidth",
};

const TARGET_ELEMENTS = ["img", "iframe"];

/** @type {RuleModule<[Option]>} */
module.exports = {
  meta: {
    type: "code",

    docs: {
      description:
        "Enforces that some elements (img, iframe) have explicitly defined width and height attributes.",
      category: RULE_CATEGORY.BEST_PRACTICE,
      recommended: false,
      url: getRuleUrl("require-explicit-size"),
    },

    fixable: null,
    schema: [
      {
        type: "object",
        properties: {
          allowClass: {
            type: "array",
            items: {
              type: "string",
            },
          },
          allowId: {
            type: "array",
            items: {
              type: "string",
            },
          },
          allowSrcPatterns: {
            type: "array",
            items: {
              type: "string",
            },
          },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      [MESSAGE_IDS.MISSING_HEIGHT]: "Missing `height` attribute for <{{name}}>",
      [MESSAGE_IDS.MISSING_WIDTH]: "Missing `width` attribute for <{{name}}>",
    },
  },

  create(context) {
    const allowClass = context.options?.[0]?.allowClass || [];
    const allowId = context.options?.[0]?.allowId || [];
    const allowSrcPatterns = (context.options?.[0]?.allowSrcPatterns || []).map(
      (pattern) => new RegExp(pattern, "u")
    );

    const allowClassSet = new Set(allowClass);
    const allowIdSet = new Set(allowId);
    return createVisitors(context, {
      Tag(node) {
        if (!TARGET_ELEMENTS.some((element) => element === getNameOf(node))) {
          return;
        }
        const classAttr = findAttr(node, "class");
        if (
          classAttr?.value?.value
            .split(" ")
            .some((cls) => allowClassSet.has(cls))
        ) {
          return;
        }
        const idAttr = findAttr(node, "id");
        if (idAttr?.value?.value.split(" ").some((id) => allowIdSet.has(id))) {
          return;
        }

        if (allowSrcPatterns.length) {
          const src = findAttr(node, "src")?.value?.value;
          if (src && allowSrcPatterns.some((pattern) => pattern.test(src))) {
            return;
          }
        }

        const width = findAttr(node, "width");
        const height = findAttr(node, "height");

        if (!height || !height.value) {
          context.report({
            node: node.openStart,
            messageId: MESSAGE_IDS.MISSING_HEIGHT,
            data: {
              name: node.name,
            },
          });
        }

        if (!width?.value) {
          context.report({
            node: node.openStart,
            messageId: MESSAGE_IDS.MISSING_WIDTH,
            data: {
              name: node.name,
            },
          });
        }
      },
    });
  },
};
