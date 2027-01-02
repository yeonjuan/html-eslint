import createRuleTester from "../rule-tester.js";
import rule from "../../lib/rules/class-spacing.js";

const ruleTester = createRuleTester();

ruleTester.run("class-spacing", rule, {
  valid: [
    {
      code: `<button class="foo"></button>`,
    },
    {
      code: `<button class="foo bar"></button>`,
    },
    {
      code: `<button class="foo bar baz"></button>`,
    },
    {
      code: `<button class=""></button>`,
    },
    {
      code: `<button class></button>`,
    },
    {
      code: `<button id=" foo "></button>`,
    },
    {
      code: `<button class:active={isActive}></button>`,
    },
    {
      code: `<div class="container"></div>`,
    },
    {
      code: `<div class={["foo", "bar"]}></div>`,
    },
    {
      code: "<div class={`foo bar`}></div>",
    },
    {
      code: "<div class={`container`}></div>",
    },
    {
      code: "<div class={[`foo`, `bar`]}></div>",
    },
    {
      code: `<div class={"foo {bar}"}></div>`,
    },
    {
      code: `<div class="
"></div>`,
    },
    {
      code: `<div class="foo
      bar"></div>`,
    },
    {
      code: `<div class="
foo
 bar
baz
"></div>`,
    },
    {
      code: '<div class="foo\r\n      bar"></div>',
    },
  ],
  invalid: [
    {
      code: "<div class={`foo\r\n  bar\r\n  baz  qux`}></div>",
      output: "<div class={`foo\r\n  bar\r\n  baz qux`}></div>",
      errors: [{ messageId: "extraSpacing", line: 3, column: 7 }],
    },
    {
      code: '<div class={"before:content-[\\u201C]  foo"}></div>',
      output: '<div class={"before:content-[\\u201C] foo"}></div>',
      errors: [{ messageId: "extraSpacing" }],
    },
    {
      code: '<p class="foo\r\n bar  baz\r\n qux  quux"></p>',
      output: '<p class="foo\r\n bar baz\r\n qux quux"></p>',
      errors: [
        { messageId: "extraSpacing", line: 2, column: 6 },
        { messageId: "extraSpacing", line: 3, column: 6 },
      ],
    },
    {
      code: `<button class=" foo"></button>`,
      output: `<button class="foo"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<button class="foo "></button>`,
      output: `<button class="foo"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<button class=" foo "></button>`,
      output: `<button class="foo"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<button class="  foo"></button>`,
      output: `<button class="foo"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<button class="foo  "></button>`,
      output: `<button class="foo"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<button class="foo  bar"></button>`,
      output: `<button class="foo bar"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<button class="foo   bar"></button>`,
      output: `<button class="foo bar"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<button class="foo  bar  baz"></button>`,
      output: `<button class="foo bar baz"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<button class="  foo  bar  "></button>`,
      output: `<button class="foo bar"></button>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<div class=" container  wrapper "></div>`,
      output: `<div class="container wrapper"></div>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<div class={["foo  bar"]}></div>`,
      output: `<div class={["foo bar"]}></div>`,
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: "<div class={` foo`}></div>",
      output: "<div class={`foo`}></div>",
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: "<div class={`foo `}></div>",
      output: "<div class={`foo`}></div>",
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: "<div class={`foo  bar`}></div>",
      output: "<div class={`foo bar`}></div>",
      errors: [
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: "<div class={[`foo  bar`, ` baz `]}></div>",
      output: "<div class={[`foo bar`, `baz`]}></div>",
      errors: [
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: "<div class={[` foo `, `  bar  `]}></div>",
      output: "<div class={[`foo`, `bar`]}></div>",
      errors: [
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
        {
          messageId: "extraSpacing",
        },
      ],
    },
    {
      code: `<div class="foo 
bar"></div>`,
      output: `<div class="foo
bar"></div>`,
      errors: [
        {
          messageId: "extraSpacing",
          column: 16,
        },
      ],
    },
    {
      code: `<div class="
foo  bar
"></div>`,
      output: `<div class="
foo bar
"></div>`,
      errors: [
        {
          messageId: "extraSpacing",
          column: 5,
          line: 2,
        },
      ],
    },
  ],
});
