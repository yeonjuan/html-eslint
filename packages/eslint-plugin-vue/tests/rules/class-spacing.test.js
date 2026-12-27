import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/class-spacing.js";

const ruleTester = createRuleTester();

ruleTester.run("class-spacing", rule, {
  valid: [
    template('<p class="foo bar" id=" foo " title="a  b">a</p>'),
    template('<p class="" /><p class /><p :class /><p :class="" />'),
    template('<p class="foo\n  bar\n" />'),
    template('<p class="foo\r\n  bar" />'),
    template("<p :class=\"['foo', `bar`, , ok && 'baz']\" />"),
    template('<p :class="{ \' foo \': ok }" /><p :class="`foo  ${a}`" />'),
    template('<p :class="1" @class="\' a \'" />'),
  ],
  invalid: [
    {
      code: template('<p class="  foo  bar " />'),
      output: template('<p class="foo bar" />'),
      errors: [
        { messageId: "extraSpacing", line: 2, column: 11, endColumn: 13 },
        { messageId: "extraSpacing", line: 2, column: 17, endColumn: 18 },
        { messageId: "extraSpacing", line: 2, column: 21, endColumn: 22 },
      ],
    },
    {
      code: template(
        "<p :class=\"' foo'\" /><p v-bind:class=\"['a  b', `c `]\" />"
      ),
      output: template(
        "<p :class=\"'foo'\" /><p v-bind:class=\"['a b', `c`]\" />"
      ),
      errors: [
        { messageId: "extraSpacing", line: 2, column: 13 },
        { messageId: "extraSpacing", line: 2, column: 43 },
        { messageId: "extraSpacing", line: 2, column: 50 },
      ],
    },
    // Positions differ from the parsed value
    {
      code: template('<p class="[&amp;>a]:b  c" />'),
      output: template('<p class="[&amp;>a]:b c" />'),
      errors: [{ messageId: "extraSpacing", line: 2, column: 23 }],
    },
    {
      code: template('<p class="foo\r\n bar  baz\r\n qux  quux" />'),
      output: template('<p class="foo\r\n bar baz\r\n qux quux" />'),
      errors: [
        { messageId: "extraSpacing", line: 3, column: 6 },
        { messageId: "extraSpacing", line: 4, column: 6 },
      ],
    },
    // Components pass the class to their root element
    {
      code: template('<MyButton class="foo " />'),
      output: template('<MyButton class="foo" />'),
      errors: [{ messageId: "extraSpacing", line: 2, column: 21 }],
    },
  ],
});
