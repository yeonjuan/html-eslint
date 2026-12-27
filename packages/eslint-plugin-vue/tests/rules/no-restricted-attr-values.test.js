import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-restricted-attr-values.js";

const ruleTester = createRuleTester();

const options = [{ attrPatterns: ["^class$"], attrValuePatterns: ["^foo$"] }];

ruleTester.run("no-restricted-attr-values", rule, {
  valid: [
    { code: template('<p class="bar" id="foo" /><p :class="foo" />'), options },
  ],
  invalid: [
    {
      code: template('<p class="foo" /><MyButton :class="\'foo\'" />'),
      options,
      errors: [
        { messageId: "restricted", line: 2, column: 11 },
        { messageId: "restricted", line: 2, column: 37 },
      ],
    },
    {
      code: template('<p class="foo" />'),
      options: [{ ...options[0], message: "No foo." }],
      errors: [{ message: "No foo.", line: 2, column: 11 }],
    },
  ],
});
