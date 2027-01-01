const { Linter } = require("eslint");
const htmlParser = require("@html-eslint/parser");
const htmlPlugin = require("@html-eslint/eslint-plugin");
const SCOPE = "@html-eslint";

/**
 * @param {string} code
 * @param {object} config
 * @param {boolean} checkStyle
 */
module.exports = function lint(code, config, checkStyle = false) {
  const linter = new Linter();
  const rules = { ...config.rules };

  if (!checkStyle) {
    Object.entries(htmlPlugin.rules).forEach(([name, rule]) => {
      if (rule.meta.docs?.category === "Style") {
        rules[`${SCOPE}/${name}`] = "off";
      }
    });
  }

  return linter.verify(
    code,
    {
      files: ["**/*.html"],
      plugins: { [SCOPE]: htmlPlugin },
      languageOptions: { parser: htmlParser },
      linterOptions: { reportUnusedDisableDirectives: "off" },
      rules,
    },
    { filename: "page.html" }
  );
};
