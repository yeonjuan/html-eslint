import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/use-baseline.js";

const ruleTester = createRuleTester();

ruleTester.run("use-baseline", rule, {
  valid: [
    template('<input type="number" /><p id="a" />'),
    template('<input :type="type" />'),
    template('<MyInput popovertarget="a" /><my-input popovertarget="a" />'),
    { code: template("<slot />"), options: [{ available: 2001 }] },
    {
      code: template('<button popovertarget="a">a</button>'),
      options: [{ available: "newly" }],
    },
  ],
  invalid: [
    {
      code: template('<input type="week" /><input :type="\'week\'" />'),
      errors: [
        { messageId: "notBaselineElementAttribute", line: 2, column: 14 },
        { messageId: "notBaselineElementAttribute", line: 2, column: 37 },
      ],
    },
    {
      code: template('<p contenteditable="plaintext-only" />'),
      errors: [
        { messageId: "notBaselineGlobalAttribute", line: 2, column: 21 },
      ],
    },
    {
      code: template("<dialog />"),
      options: [{ available: 2001 }],
      errors: [{ messageId: "noBaselineElement", line: 2, column: 1 }],
    },
  ],
});
