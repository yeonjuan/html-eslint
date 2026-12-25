const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/require-img-alt");
const { TEMPLATE_ENGINE_SYNTAX } = require("@html-eslint/parser");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

ruleTester.run("require-img-alt", rule, {
  valid: [
    {
      code: `
<img src="./image.png" alt="image description"/>
`,
    },
    {
      code: `
<img src="./image.png" alt=""/>
`,
    },
    {
      code: `
<img src="./image.png" ALT="image description"/>
`,
    },
    {
      code: `
<IMG SRC="./image.png" Alt=""/>
`,
    },
    {
      code: `
<img src="./image.png" [alt]="image description"/>
`,
      options: [{ substitute: ["[alt]"] }],
    },
    {
      code: `
<img src="./image.png" [attr.alt]="image description"/>
`,
      options: [{ substitute: ["[alt]", "[attr.alt]"] }],
    },
    {
      code: `
<html>
  <body>
    <img src="./image.png" alt="image description">
  </body>
</html>
`,
    },
    {
      code: `
<html>
  <body>
    <img src="./image.png" alt="">
  </body>
</html>
`,
    },
  ],
  invalid: [
    {
      // regression https://github.com/yeonjuan/es-html-parser/pull/41
      code: `<!-- Header ---><img src="a.png">`,
      errors: [
        {
          messageId: "missingAlt",
          suggestions: [
            {
              messageId: "insertAlt",
              output: `<!-- Header ---><img src="a.png" alt="">`,
            },
          ],
        },
      ],
    },
    {
      // regression https://github.com/yeonjuan/es-html-parser/pull/44
      code: `<title>a </ b</title><img src="a.png">`,
      errors: [
        {
          messageId: "missingAlt",
          suggestions: [
            {
              messageId: "insertAlt",
              output: `<title>a </ b</title><img src="a.png" alt="">`,
            },
          ],
        },
      ],
    },
    {
      code: `
<img src="./image.png"/>
`,
      errors: [
        {
          messageId: "missingAlt",
          suggestions: [
            {
              messageId: "insertAlt",
              output: `
<img src="./image.png" alt=""/>
`,
            },
          ],
        },
      ],
    },
    {
      code: `
<html>
  <body>
    <img src="./image.png">
  </body>
</html>
`,
      errors: [
        {
          messageId: "missingAlt",
          line: 4,
          column: 5,
          endLine: 4,
          endColumn: 28,
          suggestions: [
            {
              messageId: "insertAlt",
              output: `
<html>
  <body>
    <img src="./image.png" alt="">
  </body>
</html>
`,
            },
          ],
        },
      ],
    },
    {
      code: `
<html>
  <body>
    <img src="./image.png">
  </body>
</html>
`,
      options: [{ substitute: ["[alt]"] }],
      errors: [
        {
          messageId: "missingAlt",
          line: 4,
          column: 5,
          endLine: 4,
          endColumn: 28,
        },
      ],
    },
    {
      code: `<img {{ attrs({alt: 'image description'}) }}>`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
      errors: [
        {
          messageId: "missingAlt",
          line: 1,
          column: 1,
          suggestions: [],
        },
      ],
    },
    {
      code: `<img {% if alt %}alt="{{ alt }}"{% endif %}>`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
      errors: [
        {
          messageId: "missingAlt",
          line: 1,
          column: 1,
          suggestions: [],
        },
      ],
    },
    {
      code: `<img src="{{ src }}">`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
      errors: [
        {
          messageId: "missingAlt",
          line: 1,
          column: 1,
          suggestions: [
            {
              messageId: "insertAlt",
              output: `<img src="{{ src }}" alt="">`,
            },
          ],
        },
      ],
    },
  ],
});

templateRuleTester.run("[template] require-img-alt", rule, {
  valid: [
    {
      code: `html\`<img src="./image.png" alt="image description"/>\``,
    },
    {
      code: `html\`<img src="./image.png" alt="\${alt}"/>\``,
    },
    {
      code: `html\`<img src="./image.png" alt=""/>\``,
    },
  ],
  invalid: [
    {
      code: `html\`<img src="./image.png"/>\``,
      errors: [
        {
          messageId: "missingAlt",
          line: 1,
          column: 6,
          endLine: 1,
          endColumn: 30,
          suggestions: [
            {
              messageId: "insertAlt",
              output: `html\`<img src="./image.png" alt=""/>\``,
            },
          ],
        },
      ],
    },
  ],
});
