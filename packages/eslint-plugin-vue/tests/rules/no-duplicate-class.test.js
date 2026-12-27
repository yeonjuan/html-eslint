import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-duplicate-class.js";

const ruleTester = createRuleTester();

ruleTester.run("no-duplicate-class", rule, {
  valid: [
    template('<p class="foo bar" id="a a" />'),
    template("<p :class=\"['foo', 'bar']\" /><p :class=\"`a a ${b}`\" />"),
    template('<p :class="foo" /><p class />'),
  ],
  invalid: [
    {
      code: template('<p class="btn primary btn" />'),
      output: template('<p class="btn primary " />'),
      errors: [
        {
          messageId: "duplicateClass",
          data: { className: "btn" },
          line: 2,
          column: 23,
          endColumn: 26,
        },
      ],
    },
    {
      code: template("<p :class=\"'a a'\" /><p :class=\"['b b']\" />"),
      output: template("<p :class=\"'a '\" /><p :class=\"['b ']\" />"),
      errors: [
        { messageId: "duplicateClass", line: 2, column: 15 },
        { messageId: "duplicateClass", line: 2, column: 36 },
      ],
    },
    {
      code: template('<p class="[&amp;>a]:b c c" />'),
      output: template('<p class="[&amp;>a]:b c " />'),
      errors: [{ messageId: "duplicateClass", line: 2, column: 25 }],
    },
  ],
});
