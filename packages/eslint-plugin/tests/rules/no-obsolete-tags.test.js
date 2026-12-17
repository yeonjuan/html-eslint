const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/no-obsolete-tags");
const { OBSOLETE_TAGS } = require("../../lib/constants");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

ruleTester.run("no-obsolete-tags", rule, {
  valid: [
    {
      code: `
<html>
<body>
<h1>one heading</h1>
</body>
</html>
`,
    },
    {
      // regression https://github.com/yeonjuan/html-eslint/issues/732
      // obsolete tag names inside textarea/title are raw text, not elements
      code: `<title>Use <center> and <li></title>`,
    },
    {
      // regression https://github.com/yeonjuan/html-eslint/issues/732
      code: `<textarea><center></center></textarea>`,
    },
  ],
  invalid: [
    ...OBSOLETE_TAGS.filter((tag) => tag !== "frame").map((tag) => ({
      code: `<${tag}></${tag}>`,
      errors: [
        {
          message: `Unexpected use of obsolete tag <${tag}>`,
        },
      ],
    })),
    {
      code: `
<frameset cols="25%,*,25%">
    <frame name="left" src="/html/intro"/>
</frameset>`,
      errors: [
        {
          messageId: "unexpected",
        },
        {
          messageId: "unexpected",
        },
      ],
    },
  ],
});

templateRuleTester.run("[template] no-obsolete-tags", rule, {
  valid: [
    {
      code: `
html\`<html>
<body>
<h1>one heading</h1>
</body>
</html>\`;
`,
    },
  ],
  invalid: [
    ...OBSOLETE_TAGS.filter((tag) => tag !== "frame").map((tag) => ({
      code: `html\`<${tag}></${tag}>\`;`,
      errors: [
        {
          message: `Unexpected use of obsolete tag <${tag}>`,
        },
      ],
    })),
  ],
});
