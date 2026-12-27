import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-obsolete-attrs.js";

const ruleTester = createRuleTester();

ruleTester.run("no-obsolete-attrs", rule, {
  valid: [
    template('<a href="/page">Link</a>'),
    template('<img src="image.jpg" alt="Image" />'),
    template('<table><tr><th scope="col">Header</th></tr></table>'),
    // Components
    template('<Table align="center" /><Link charset="UTF-8" />'),
    template('<table is="vue:my-table" align="center"></table>'),
    template('<component :is="view" align="center" />'),
    template('<slot align="center" />'),
    // Custom elements
    template('<custom-table align="center" />'),
    // Not attributes
    template('<table @align="onAlign" v-align="1" :align.prop="\'center\'" />'),
    template('<table v-bind="{ align: \'center\' }" :[align]="1" />'),
    // Dynamic values
    template('<table :align="align" :border="`${width}px`" :bgcolor="" />'),
  ],
  invalid: [
    {
      code: template('<a charset="UTF-8">Link</a>'),
      errors: [
        {
          messageId: "obsolete",
          line: 2,
          column: 4,
          data: {
            attr: "charset",
            element: "a",
            suggestion:
              "Use an HTTP `Content-Type` header on the linked resource instead.",
          },
        },
      ],
    },
    {
      code: template('<table bgcolor="#cccccc" border="1"></table>'),
      errors: [
        { messageId: "obsolete", line: 2, column: 8 },
        { messageId: "obsolete", line: 2, column: 26 },
      ],
    },
    {
      code: template('<table :align="\'center\'" v-bind:border="1"></table>'),
      errors: [
        { messageId: "obsolete", line: 2, column: 9 },
        { messageId: "obsolete", line: 2, column: 33 },
      ],
    },
    {
      code: template('<table :align.attr="`center`"></table>'),
      errors: [{ messageId: "obsolete", line: 2, column: 9 }],
    },
  ],
});
