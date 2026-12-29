import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-restricted-tags.js";

const ruleTester = createRuleTester();

const options = [{ tagPatterns: ["^button$", "^OldModal$", "^template$"] }];

ruleTester.run("no-restricted-tags", rule, {
  valid: [{ code: template("<Button>a</Button><p>a</p>"), options }],
  invalid: [
    {
      code: template("<button>a</button><OldModal />"),
      options,
      errors: [
        {
          messageId: "restricted",
          data: { tag: "button" },
          line: 2,
          column: 1,
        },
        {
          messageId: "restricted",
          data: { tag: "OldModal" },
          line: 2,
          column: 19,
        },
      ],
    },
    {
      code: template("<div />"),
      options: [{ tagPatterns: ["^div$"], message: "No div." }],
      errors: [{ message: "No div.", line: 2, column: 1 }],
    },
  ],
});
