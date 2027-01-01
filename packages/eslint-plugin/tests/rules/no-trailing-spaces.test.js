const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/no-trailing-spaces");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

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
    {
      code: "<script>\nconst a = `x  \ny`;\n</script>",
    },
  ],
  invalid: [
    {
      code: "<body>\r\n<script>\r\n// before  \r\nconst a = `  \r\nx`  \r\n</script>\r\n<script>\r\nconst b = 1;  \r\n</script>\r\n</body>",
      output:
        "<body>\r\n<script>\r\n// before\r\nconst a = `  \r\nx`\r\n</script>\r\n<script>\r\nconst b = 1;\r\n</script>\r\n</body>",
      errors: [
        { messageId: "trailingSpace", line: 3 },
        { messageId: "trailingSpace", line: 5, column: 3 },
        { messageId: "trailingSpace", line: 8 },
      ],
    },
    {
      code: "<script>\n// a single `  \n</script>",
      output: "<script>\n// a single `\n</script>",
      errors: [{ messageId: "trailingSpace", line: 2 }],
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
  ],
  invalid: [
    {
      code: "const page = html`<script>\r\nconst a = \\`  \r\nx\\`  \r\n</script>`;",
      output:
        "const page = html`<script>\r\nconst a = \\`  \r\nx\\`\r\n</script>`;",
      errors: [{ messageId: "trailingSpace", line: 3, column: 4 }],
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
