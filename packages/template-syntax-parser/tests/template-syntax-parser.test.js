const { parse } = require("../lib/template-syntax-parser");
/**
 * @import {AST} from "eslint"
 * @import {TemplateSyntaxParserConfig} from "../lib/types"
 */

const HANDLEBAR = {
  syntax: {
    "{{{": "}}}",
    "{{": "}}",
  },
};
const ERB = {
  syntax: {
    "<%": " %>",
  },
};
const TWIG = {
  syntax: [
    {
      open: "{{",
      close: "}}",
    },
    {
      open: "{%",
      close: "%}",
    },
    {
      open: "{#",
      close: "#}",
      isComment: true,
    },
  ],
};

describe("basic", () => {
  /** @type {[string, TemplateSyntaxParserConfig, AST.Range[]][]} */
  const TEST_CASES = [
    ["", HANDLEBAR, []],
    ["<div></div>", HANDLEBAR, []],
    ["{{  ", HANDLEBAR, []],
    ["{{value}}", HANDLEBAR, [[0, 9]]],
    [
      "{{value}} {{{value}}}",
      HANDLEBAR,
      [
        [0, 9],
        [10, 21],
      ],
    ],
    [
      "<div><% hello %></div><% hello %>",
      ERB,
      [
        [5, 16],
        [22, 33],
      ],
    ],
    [
      "<div>{{ {{ }} }}",
      {
        syntax: HANDLEBAR.syntax,
        skipRanges: [[8, 13]],
      },
      [[5, 16]],
    ],
    [
      "{#<div>{{a}}</div>#}",
      {
        syntax: TWIG.syntax,
      },
      [[0, 20]],
    ],
    [
      "<div>{{aa}}{# bb {{ cc }} #}</div>",
      {
        syntax: TWIG.syntax,
      },
      [
        [5, 11],
        [11, 28],
      ],
    ],
  ];
  test.each(TEST_CASES)("parse(%s, %o)", (code, config, expected) => {
    expect(
      parse(code, config).syntax.map((s) => [s.open[0], s.close[1]])
    ).toStrictEqual(expected);
  });
});

describe("isComment", () => {
  test("marks comment syntax", () => {
    expect(
      parse("<div>{{aa}}{# bb {{ cc }} #}</div>", TWIG).syntax.map(
        (s) => s.isComment
      )
    ).toStrictEqual([undefined, true]);
  });
});

describe("error", () => {
  test("nested", () => {
    expect(() => parse("{{{ {{ }} }}}", HANDLEBAR)).toThrow();
  });
  test("unclosed", () => {
    expect(() => parse("{{{ {{", HANDLEBAR)).toThrow();
  });
});
