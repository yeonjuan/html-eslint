const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/require-li-container");

const ruleTester = createRuleTester();

ruleTester.run("require-li-container", rule, {
  valid: [
    {
      code: `
<ul>
      <li>list</li>
</ul>
`,
    },
    {
      code: `
<ol>
      <li>list</li>
</ol>
`,
    },
    {
      code: `
<menu>
      <li>list</li>
</menu>
`,
    },
    {
      // regression https://github.com/yeonjuan/html-eslint/issues/732
      // <li> inside textarea/title is raw text, not an element
      code: `<textarea><ul><li>item</li></ul></textarea>`,
    },
    {
      // regression https://github.com/yeonjuan/html-eslint/issues/732
      code: `<title>foo <li> bar</title>`,
    },
  ],
  invalid: [
    {
      code: `
<div>
      <li>list</li>
</div>
`,

      errors: [
        {
          messageId: "invalid",
        },
      ],
    },
    {
      code: `
<li>list</li>
`,

      errors: [
        {
          messageId: "invalid",
        },
      ],
    },
  ],
});
