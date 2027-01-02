const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/no-trailing-spaces");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

const script = "<script>  \nconst a = 1;  \n\n\n\nconst b = 2;  \n</script>";

ruleTester.run("no-tailing-spaces", rule, {
  valid: [
    {
      code: "<div></div>",
    },
    {
      code: "<div></div>\n",
    },
    {
      code: "<div></div>\r\n",
    },
    {
      code: "<div>\n  text\n  </div>\n",
    },
    {
      code: "<pre>\nline one  \nline two\n</pre>\n",
    },
    {
      code: "<textarea>\nline one  \nline two\n</textarea>\n",
    },
    {
      code: "<xmp>\nline one  \nline two\n</xmp>\n",
    },
    {
      code: "<div>\n<PRE>  \n<code>line one  \n</code>\n</PRE>\n</div>\n",
    },
    ...["\n", "\r\n"].map((lineEnding) => ({
      code: script.replaceAll("\n", lineEnding),
    })),
  ],
  invalid: [
    {
      code: '<div></div>  \n<script\n  type="module"  \n>  \nconst a = 1;  \n</script>  \n<div></div>',
      output:
        '<div></div>\n<script\n  type="module"\n>  \nconst a = 1;  \n</script>\n<div></div>',
      errors: [
        { messageId: "trailingSpace", line: 1, column: 12, endColumn: 14 },
        { messageId: "trailingSpace", line: 3, column: 16, endColumn: 18 },
        { messageId: "trailingSpace", line: 6, column: 10, endColumn: 12 },
      ],
    },
    {
      code: "<pre>\nline one  \n</pre>  \n",
      output: "<pre>\nline one  \n</pre>\n",
      errors: [
        {
          messageId: "trailingSpace",
          line: 3,
          column: 7,
          endColumn: 9,
        },
      ],
    },
    {
      code: "<div></div>  ",
      output: "<div></div>",
      errors: [
        {
          messageId: "trailingSpace",
          column: 12,
          endColumn: 14,
          line: 1,
        },
      ],
    },
    {
      code: "<div></div>  \n",
      output: "<div></div>\n",
      errors: [
        {
          messageId: "trailingSpace",
          column: 12,
          endColumn: 14,
          line: 1,
        },
      ],
    },
    {
      code: "<div>  \n  text\n  </div>",
      output: "<div>\n  text\n  </div>",
      errors: [
        {
          messageId: "trailingSpace",
          column: 6,
          endColumn: 8,
          line: 1,
        },
      ],
    },
    {
      code: `<div>${"  "}
    text
</div>${"  "}
`,
      output: `<div>
    text
</div>
`,
      errors: [
        {
          messageId: "trailingSpace",
        },
        {
          messageId: "trailingSpace",
        },
      ],
    },
  ],
});

templateRuleTester.run("[template] no-tailing-spaces", rule, {
  valid: [
    {
      code: `html\`<div>
      \${(() => {
        return ""      \t\t
      })()}
</div>\``,
    },
    {
      code: `html\`<div>
      \${(() => {
    
      })()      }
</div>\``,
    },
    {
      code: `  
html\`<div>
</div>\``,
    },
    {
      code: `  
/* html */\`<div>
</div>\``,
    },
    {
      code: "html`<pre>\nline one  \nline two</pre>`",
    },
    {
      code: "html`<textarea>\nline one  \nline two</textarea>`",
    },
    ...["\n", "\r\n"].map((lineEnding) => ({
      code: "html`" + script.replaceAll("\n", lineEnding) + "`",
    })),
  ],
  invalid: [
    {
      code: "html`<div></div>  \r\n<script>  \r\nconst a = 1;  \r\n</script>  \r\n<div></div>`",
      output:
        "html`<div></div>\r\n<script>  \r\nconst a = 1;  \r\n</script>\r\n<div></div>`",
      errors: [
        { messageId: "trailingSpace", line: 1, column: 17, endColumn: 19 },
        { messageId: "trailingSpace", line: 4, column: 10, endColumn: 12 },
      ],
    },
    {
      code: "html`<pre>\nline one  \n</pre>  \n<div></div>`",
      output: "html`<pre>\nline one  \n</pre>\n<div></div>`",
      errors: [
        {
          messageId: "trailingSpace",
          line: 3,
          column: 7,
          endColumn: 9,
        },
      ],
    },
    {
      code: `  
html\`<div>  
</div>\``,
      output: `  
html\`<div>
</div>\``,
      errors: [
        {
          messageId: "trailingSpace",
        },
      ],
    },
    {
      code: "html`<div>  \n  text\n  </div>`",
      output: "html`<div>\n  text\n  </div>`",
      errors: [
        {
          messageId: "trailingSpace",
          line: 1,
          column: 11,
          endColumn: 13,
        },
      ],
    },
    {
      code: "html`<div>\n  text\n  </div>   `",
      output: "html`<div>\n  text\n  </div>`",
      errors: [
        {
          messageId: "trailingSpace",
          line: 3,
          column: 9,
          endColumn: 12,
        },
      ],
    },
    {
      code: `html\`<div id=\${foo}   
>
text
</div>\``,
      output: `html\`<div id=\${foo}
>
text
</div>\``,
      errors: [
        {
          messageId: "trailingSpace",
          line: 1,
          column: 20,
          endColumn: 23,
        },
      ],
    },
    {
      code: `
html\`<div id=\${foo}   
>
text
</div>\``,
      output: `
html\`<div id=\${foo}
>
text
</div>\``,
      errors: [
        {
          messageId: "trailingSpace",
          line: 2,
          column: 20,
          endColumn: 23,
        },
      ],
    },
    {
      code: `
/* html */\`<div id=\${foo}   
>
text
</div>\``,
      output: `
/* html */\`<div id=\${foo}
>
text
</div>\``,
      errors: [
        {
          messageId: "trailingSpace",
          line: 2,
          column: 26,
          endColumn: 29,
        },
      ],
    },
  ],
});
