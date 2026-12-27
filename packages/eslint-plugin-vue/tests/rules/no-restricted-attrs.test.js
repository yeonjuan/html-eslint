import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-restricted-attrs.js";

const ruleTester = createRuleTester();

const options = [{ tagPatterns: ["^div$"], attrPatterns: ["^data-.*"] }];

ruleTester.run("no-restricted-attrs", rule, {
  valid: [
    { code: template('<div id="a" /><p data-a="b" />'), options },
    { code: template('<div @data-a="b" :[data]="a" v-bind="b" />'), options },
    // The root <template>
    {
      code: '<template lang="html"><p /></template>',
      options: [{ tagPatterns: [".*"], attrPatterns: ["lang"] }],
    },
  ],
  invalid: [
    {
      code: template('<div data-a="b" :data-c="d" />'),
      options,
      errors: [
        {
          messageId: "restricted",
          data: { attr: "data-a" },
          line: 2,
          column: 6,
        },
        {
          messageId: "restricted",
          data: { attr: "data-c" },
          line: 2,
          column: 18,
        },
      ],
    },
    // Props of components are case-sensitive
    {
      code: template('<MyButton fooBar="a" :fooBar="b" />'),
      options: [
        {
          tagPatterns: ["^MyButton$"],
          attrPatterns: ["^fooBar$"],
          message: "Use baz.",
        },
      ],
      errors: [
        { message: "Use baz.", line: 2, column: 11 },
        { message: "Use baz.", line: 2, column: 23 },
      ],
    },
  ],
});
