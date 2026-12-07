const { getOptions } = require("../lib/options");
const { parseForESLint } = require("../lib/parser");
const TEMPLATE_ENGINE_SYNTAX = require("../lib/template-engine-syntax-preset");

describe("options", () => {
  describe("getOptions", () => {
    it("keeps isComment when normalizing array-form templateEngineSyntax", () => {
      const { syntaxItems } = getOptions("", {
        templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
      });

      const commentItem = syntaxItems.find((item) => item.open === "{#");
      expect(commentItem.isComment).toBe(true);
    });
  });

  describe("regression https://github.com/yeonjuan/html-eslint/issues/743", () => {
    it("parses a template comment that contains another template expression", () => {
      const code = "{# {{ x }} #}";

      expect(() =>
        parseForESLint(code, {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        })
      ).not.toThrow();
    });
  });
});
