const { parseForESLint } = require("../lib/parser");
const { TEMPLATE_ENGINE_SYNTAX } = require("../lib/index");

describe("parseForESLint", () => {
  describe("template comments with frontmatter", () => {
    it("shifts the comment range and loc by the frontmatter offset", () => {
      const code = `---
name: value
---
{# note #}
<div></div>
`;
      const result = parseForESLint(code, {
        templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        frontmatter: true,
      });

      const [comment] = result.ast.comments;
      expect(code.slice(...comment.range)).toBe(" note ");
      expect(comment.range).toEqual([22, 28]);
      expect(comment.loc).toEqual({
        start: { line: 4, column: 2 },
        end: { line: 4, column: 8 },
      });
    });
  });

  describe("regression https://github.com/yeonjuan/html-eslint/issues/732", () => {
    it.each(["textarea", "title"])(
      "parses <%s> content as a text node, not child elements",
      (tag) => {
        const code = `<${tag}><ul><li>item</li></ul></${tag}>`;
        const result = parseForESLint(code);

        const document = result.ast.body[0];
        const tagNode = document.children[0];

        expect(tagNode.type).toBe("Tag");
        expect(tagNode.name).toBe(tag);
        expect(tagNode.children).toHaveLength(1);
        expect(tagNode.children[0].type).toBe("Text");
      }
    );
  });

  describe("template comment line/column counting", () => {
    const LINE_SEPARATOR = String.fromCharCode(0x2028);
    const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

    /**
     * Es-html-parser counts a carriage-return-line-feed pair as a single line
     * break, and also treats a bare carriage return, line separator, or
     * paragraph separator as a line break. The comment loc computed for
     * template comments must agree with that.
     */
    it.each([
      ["CRLF", "\r\n"],
      ["bare CR", "\r"],
      ["line separator", LINE_SEPARATOR],
      ["paragraph separator", PARAGRAPH_SEPARATOR],
    ])("treats %s as a single line break", (_label, lineBreak) => {
      const code = `<div></div>${lineBreak}{# note #}${lineBreak}<img>`;
      const result = parseForESLint(code, {
        templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
      });

      const [comment] = result.ast.comments;
      expect(comment.loc).toEqual({
        start: { line: 2, column: 2 },
        end: { line: 2, column: 8 },
      });
    });
  });
});
