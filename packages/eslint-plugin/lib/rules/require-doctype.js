/** @import {RuleModule} from "../types" */

const { RULE_CATEGORY } = require("../constants");
const { getRuleUrl } = require("./utils/rule");
const { getSourceCode } = require("./utils/source-code");

const MESSAGE_IDS = {
  MISSING: "missing",
};

/** @type {RuleModule<[]>} */
module.exports = {
  meta: {
    type: "code",

    docs: {
      description: "Require `<!DOCTYPE HTML>` in HTML",
      category: RULE_CATEGORY.BEST_PRACTICE,
      recommended: true,
      url: getRuleUrl("require-doctype"),
    },

    fixable: true,
    schema: [],
    messages: {
      [MESSAGE_IDS.MISSING]: "Missing `<!DOCTYPE HTML>`",
    },
  },

  create(context) {
    let hasDocType = false;
    let start = 0;
    return {
      Document(node) {
        // A stray closing tag has a token but no node, a comment a node but no token.
        const [firstToken] = getSourceCode(context).ast.tokens;
        start = Math.min(
          ...[node.children[0], firstToken]
            .filter(Boolean)
            .map(({ range }) => range[0])
        );
      },
      Doctype() {
        hasDocType = true;
      },
      Tag(node) {
        if (node.name !== "html") {
          return;
        }
        if (!hasDocType) {
          context.report({
            node,
            messageId: MESSAGE_IDS.MISSING,
            fix(fixer) {
              return fixer.insertTextBeforeRange(
                [start, start],
                "<!DOCTYPE html>\n"
              );
            },
          });
        }
      },
    };
  },
};
