const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/no-multiple-empty-lines");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

const script = "<script>\nconst a = 1;  \n\n\n\nconst b = 2;\n</script>";

ruleTester.run("no-multiple-empty-lines", rule, {
  valid: [
    {
      code: `
<html>
<body>
<div></div>
</body>
</html>
`,
    },
    {
      code: `<html>\n<body>\n\n<div></div>\n\n</body></html>`,
      options: [{ max: 1 }],
    },
    {
      code: `<html>\r\n<body>\r\n<div></div>\r\n</body></html>`,
      options: [{ max: 1 }],
    },
    {
      code: `<html></html>`,
      options: [{ max: 1 }],
    },
    {
      code: `<div id="foo"></div>\n\n\n<div id="bar"></div>`,
    },
    {
      code: `<pre>\nline one\n\n\n\nline two\n</pre>`,
      options: [{ max: 1 }],
    },
    {
      code: `<textarea>\nline one\n\n\n\nline two\n</textarea>`,
      options: [{ max: 1 }],
    },
    ...["\n", "\r\n"].map((lineEnding) => ({
      code: script.replaceAll("\n", lineEnding),
    })),
  ],
  invalid: [
    {
      code: '<div></div>\n\n\n\n<script\n\n\n\n  type="module">\n\n\n\nconst a = 1;\n</script>\n\n\n\n<div></div>',
      output:
        '<div></div>\n\n\n<script\n\n\n  type="module">\n\n\n\nconst a = 1;\n</script>\n\n\n<div></div>',
      errors: [
        { messageId: "unexpected", line: 1, endLine: 5 },
        { messageId: "unexpected", line: 5, endLine: 9 },
        { messageId: "unexpected", line: 14, endLine: 18 },
      ],
    },
    {
      code: `<pre>\nline one\n\n\nline two\n</pre>\n\n\n<div></div>`,
      output: `<pre>\nline one\n\n\nline two\n</pre>\n\n<div></div>`,
      options: [{ max: 1 }],
      errors: [
        {
          message: "More than 1 blank lines not allowed.",
          line: 6,
          column: 1,
        },
      ],
    },
    {
      code: `<div id="foo"></div>\n\n\n\n<div id="bar"></div>`,
      output: `<div id="foo"></div>\n\n\n<div id="bar"></div>`,
      errors: [
        {
          message: "More than 2 blank lines not allowed.",
        },
      ],
    },
    {
      code: `<div id="foo"></div>\r\n\r\n\r\n\r\n<div id="bar"></div>`,
      output: `<div id="foo"></div>\r\n\r\n\r\n<div id="bar"></div>`,
      errors: [
        {
          message: "More than 2 blank lines not allowed.",
        },
      ],
    },
    {
      code: `<html><body>\n\n\n\n\n<div></div></body></html>`,
      output: `<html><body>\n\n\n<div></div></body></html>`,
      errors: [
        {
          message: "More than 2 blank lines not allowed.",
        },
      ],
    },
    {
      code: `<html><body>\n\n\n\n\n<div></div></body></html>`,
      output: `<html><body>\n<div></div></body></html>`,
      options: [{ max: 0 }],
      errors: [
        {
          message: "More than 0 blank lines not allowed.",
        },
      ],
    },
    {
      code: `<html><body>\n\n<div></div></body></html>`,
      output: `<html><body>\n<div></div></body></html>`,
      options: [{ max: 0 }],
      errors: [
        {
          message: "More than 0 blank lines not allowed.",
        },
      ],
    },
    {
      code: `<html><body>\n\n\n<div></div>\n\n\n</body></html>`,
      output: `<html><body>\n\n<div></div>\n\n</body></html>`,
      options: [{ max: 1 }],
      errors: [
        {
          message: "More than 1 blank lines not allowed.",
        },
        {
          message: "More than 1 blank lines not allowed.",
        },
      ],
    },
  ],
});

templateRuleTester.run("[template] no-multiple-empty-lines", rule, {
  valid: [
    {
      code: `
html\`<html>
<body>
<div></div>
</body>
</html>\`
`,
    },
    {
      code: `
const html = \`



\`
`,
    },
    {
      code: `
html\`
<body>
\${(() => {
  
  


  return "<div></div>"
})()}
</body>
\`
`,
    },
    {
      code: "html`<pre>\nline one\n\n\n\nline two</pre>`",
      options: [{ max: 1 }],
    },
    ...["\n", "\r\n"].map((lineEnding) => ({
      code: "html`" + script.replaceAll("\n", lineEnding) + "`",
    })),
  ],
  invalid: [
    {
      code: "html`<div></div>\r\n\r\n\r\n\r\n<script>\r\n\r\n\r\n\r\nconst a = 1;\r\n</script>\r\n\r\n\r\n\r\n<div></div>`",
      output:
        "html`<div></div>\r\n\r\n\r\n<script>\r\n\r\n\r\n\r\nconst a = 1;\r\n</script>\r\n\r\n\r\n<div></div>`",
      errors: [
        { messageId: "unexpected", line: 1, endLine: 5 },
        { messageId: "unexpected", line: 10, endLine: 14 },
      ],
    },
    {
      code: `
html\`<html>
<body>
<div>



</div>
</body>
</html>\`
`,
      output: `
html\`<html>
<body>
<div>


</div>
</body>
</html>\`
`,
      errors: [
        {
          message: "More than 2 blank lines not allowed.",
        },
      ],
    },
    {
      code: `
const html = /* html */\`
<div style=\${"aa"}>
    <div></div>




</div>\`
`,
      output: `
const html = /* html */\`
<div style=\${"aa"}>
    <div></div>


</div>\`
`,
      errors: [
        {
          message: "More than 2 blank lines not allowed.",
        },
      ],
    },
  ],
});
