const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/require-doctype");

const ruleTester = createRuleTester();

ruleTester.run("require-doctype", rule, {
  valid: [
    {
      code: `
<!DOCTYPE html>
<html>
</html>
`,
    },
    {
      code: `
<div></div>
      `,
    },
  ],
  invalid: [
    {
      code: `<html>
</html>
`,
      output: `<!DOCTYPE html>
<html>
</html>
`,

      errors: [
        {
          messageId: "missing",
        },
      ],
    },
    {
      code: `</p><html></html>`,
      output: `<!DOCTYPE html>
</p><html></html>`,
      errors: [
        {
          messageId: "missing",
        },
      ],
    },
    {
      code: `---
layout: default
---
<!-- comment -->
<html>
</html>
`,
      output: `---
layout: default
---
<!DOCTYPE html>
<!-- comment -->
<html>
</html>
`,
      languageOptions: {
        parserOptions: {
          frontmatter: true,
        },
      },
      errors: [
        {
          messageId: "missing",
        },
      ],
    },
  ],
});
