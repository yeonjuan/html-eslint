import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-ineffective-attrs.js";

const ruleTester = createRuleTester();

ruleTester.run("no-ineffective-attrs", rule, {
  valid: [
    template('<input type="email" multiple />'),
    template('<input :type="type" multiple />'),
    template('<a :href="url" target="_blank">a</a>'),
    template('<button :type="\'submit\'" formaction="/a">a</button>'),
    // The attributes may be in the spread
    template('<a v-bind="attrs" target="_blank">a</a>'),
    template('<a :[name]="value" target="_blank">a</a>'),
    // Components
    template('<Input type="checkbox" multiple /><my-input multiple />'),
  ],
  invalid: [
    {
      code: template('<input type="checkbox" multiple />'),
      errors: [{ messageId: "ineffective", line: 2, column: 24 }],
    },
    {
      code: template("<input :type=\"'text'\" :multiple=\"'a'\" />"),
      errors: [{ messageId: "ineffective", line: 2, column: 24 }],
    },
    {
      code: template('<a target="_blank" @click="open">a</a>'),
      errors: [
        {
          message: 'The "target" attribute has no effect without an "href".',
          line: 2,
          column: 4,
        },
      ],
    },
  ],
});
