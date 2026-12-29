import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/id-naming-convention.js";

const ruleTester = createRuleTester();

ruleTester.run("id-naming-convention", rule, {
  valid: [
    template('<p id="foo_bar" />'),
    template('<p :id="fooBar" /><p :id="`foo-${i}`" /><p id />'),
    { code: template('<p id="fooBar" />'), options: ["camelCase"] },
    {
      code: template('<p id="CuStOm" />'),
      options: ["regex", { pattern: "^[a-z]+$", flags: "i" }],
    },
  ],
  invalid: [
    {
      code: template('<p id="foo-bar" />'),
      errors: [
        {
          messageId: "wrong",
          data: { actual: "foo-bar", convention: "snake_case" },
          line: 2,
          column: 4,
        },
      ],
    },
    {
      code: template("<p :id=\"'foo-bar'\" />"),
      options: ["PascalCase"],
      errors: [{ messageId: "wrong", line: 2, column: 4 }],
    },
  ],
});
