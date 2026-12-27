const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/prefer-script-in-head");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

/**
 * @param {string} body
 * @param {string} [head]
 */
const page = (body, head = "") =>
  `<html><head>${head}</head><body>${body}</body></html>`;

/** @param {string} mode */
const error = (mode) => ({ messageId: "moveToHead", data: { mode } });

ruleTester.run("prefer-script-in-head", rule, {
  valid: [
    {
      code: page(
        "",
        `<script defer src="a.js"></script><script async src="b.js"></script><script type="module" src="c.js"></script>`
      ),
    },
    // Blocking scripts
    { code: page(`<script src="a.js"></script>`) },
    { code: page(`<script>run()</script>`) },
    // `defer` and `async` have no effect on classic inline scripts
    { code: page(`<script defer>run()</script>`) },
    { code: page(`<script async>run()</script>`) },
    // Not JavaScript
    { code: page(`<script defer type="text/template" src="a"></script>`) },
    { code: page(`<script type="application/json">{}</script>`) },
    { code: page(`<script type="importmap">{}</script>`) },
    // Scripts that don't run, or are not HTML scripts
    {
      code: page(
        `<template><script type="module" src="a.js"></script></template>`
      ),
    },
    {
      code: page(`<noscript><script defer src="a.js"></script></noscript>`),
    },
    { code: page(`<svg><script defer src="a.js"></script></svg>`) },
    // Partial documents
    { code: `<div><script defer src="a.js"></script></div>` },
    { code: `<script type="module" src="a.js"></script>` },
  ],
  invalid: [
    {
      code: page(`<script defer src="a.js"></script>`),
      errors: [
        {
          ...error("defer"),
          line: 1,
          column: 26,
          endColumn: 51,
          suggestions: [
            {
              messageId: "suggestMove",
              output: page("", `<script defer src="a.js"></script>`),
            },
          ],
        },
      ],
    },
    {
      code: page(`<script type="module">import "./a.js";</script>`),
      errors: [
        {
          ...error("module"),
          suggestions: [
            {
              messageId: "suggestMove",
              output: page(
                "",
                `<script type="module">import "./a.js";</script>`
              ),
            },
          ],
        },
      ],
    },
    {
      code: page(
        `<script DEFER type="Text/JavaScript" src="a.js"></script><script defer type src="b.js"></script>`
      ),
      errors: [
        {
          ...error("defer"),
          suggestions: [
            {
              messageId: "suggestMove",
              output: page(
                `<script defer type src="b.js"></script>`,
                `<script DEFER type="Text/JavaScript" src="a.js"></script>`
              ),
            },
          ],
        },
        error("defer"),
      ],
    },
    // Keeps the order and the lines
    {
      code: `<html>
  <head>
    <title>a</title>
    <style>
      a { color: red; }
    </style>
  </head>
  <body>
    <h1>Hello</h1>
    <div>
      <script type="module" src="a.js"></script>
    </div>
    <script src="legacy.js"></script>
    <script defer src="b.js"></script>
  </body>
</html>`,
      errors: [
        {
          ...error("module"),
          suggestions: [
            {
              messageId: "suggestMove",
              output: `<html>
  <head>
    <title>a</title>
    <style>
      a { color: red; }
    </style>
    <script type="module" src="a.js"></script>
  </head>
  <body>
    <h1>Hello</h1>
    <div>
    </div>
    <script src="legacy.js"></script>
    <script defer src="b.js"></script>
  </body>
</html>`,
            },
          ],
        },
        error("defer"),
      ],
    },
    // CRLF
    {
      code: `<html>\r\n<head>\r\n  <title>a</title>\r\n</head>\r\n<body>\r\n  <script defer src="a.js"></script>\r\n</body>\r\n</html>`,
      errors: [
        {
          ...error("defer"),
          suggestions: [
            {
              messageId: "suggestMove",
              output: `<html>\r\n<head>\r\n  <title>a</title>\r\n  <script defer src="a.js"></script>\r\n</head>\r\n<body>\r\n</body>\r\n</html>`,
            },
          ],
        },
      ],
    },
    // Something else on the line
    {
      code: `<html><head></head><body>\n<p>a</p> <script defer src="a.js"></script>\n<script defer src="b.js"></script> b\n</body></html>`,
      errors: [
        {
          ...error("defer"),
          suggestions: [
            {
              messageId: "suggestMove",
              output: `<html><head><script defer src="a.js"></script></head><body>\n<p>a</p> \n<script defer src="b.js"></script> b\n</body></html>`,
            },
          ],
        },
        error("defer"),
      ],
    },
    // No suggestion while an earlier deferred script stays in the body
    {
      code: page(
        `\n<!-- eslint-disable-next-line -->\n<script defer src="a.js"></script>\n<script defer src="b.js"></script>\n`
      ),
      errors: [error("defer")],
    },
    // After `</body>`
    {
      code: `<html><head></head><body></body><script defer src="a.js"></script></html>`,
      errors: [
        {
          ...error("defer"),
          suggestions: [
            {
              messageId: "suggestMove",
              output: `<html><head><script defer src="a.js"></script></head><body></body></html>`,
            },
          ],
        },
      ],
    },
    // Omitted `<html>`
    {
      code: `<head></head><body><script defer src="a.js"></script></body>`,
      errors: [
        {
          ...error("defer"),
          suggestions: [
            {
              messageId: "suggestMove",
              output: `<head><script defer src="a.js"></script></head><body></body>`,
            },
          ],
        },
      ],
    },
    // No `<head>` to move to
    {
      code: `<html><body><script defer src="a.js"></script></body></html>`,
      errors: [error("defer")],
    },
    {
      code: `<html><head><title>a</title><body><script defer src="a.js"></script></body></html>`,
      errors: [error("defer")],
    },
    // `async`
    {
      code: page(`<script async src="a.js"></script>`),
      errors: [
        {
          ...error("async"),
          suggestions: [
            {
              messageId: "suggestMoveDefer",
              output: page("", `<script defer src="a.js"></script>`),
            },
          ],
        },
      ],
    },
    {
      code: page(
        `<script async defer src="a.js"></script><script type="module" src="b.js" async></script>`
      ),
      errors: [
        {
          ...error("async"),
          suggestions: [
            {
              messageId: "suggestMoveWithoutAsync",
              output: page(
                `<script type="module" src="b.js" async></script>`,
                `<script defer src="a.js"></script>`
              ),
            },
          ],
        },
        {
          ...error("async"),
          suggestions: [
            {
              messageId: "suggestMoveWithoutAsync",
              output: page(
                `<script async defer src="a.js"></script>`,
                `<script type="module" src="b.js"></script>`
              ),
            },
          ],
        },
      ],
    },
    // Modules can't be moved before the import map
    {
      code: page(
        `<script type="importmap">{}</script><script type="module" src="a.js"></script><script type="module" async src="b.js"></script>`
      ),
      errors: [error("module"), error("async")],
    },
  ],
});

templateRuleTester.run("[template] prefer-script-in-head", rule, {
  valid: [
    { code: "html`<div><script defer src='a.js'></script></div>`" },
    {
      code: "html`<html><head></head><body><script defer type=${type} src='a.js'></script></body></html>`",
    },
    {
      code: "`<html><head></head><body><script defer src='a.js'></script></body></html>`",
    },
  ],
  invalid: [
    {
      code: "html`<html><head></head><body><script defer src=${src}></script></body></html>`",
      errors: [
        {
          ...error("defer"),
          suggestions: [
            {
              messageId: "suggestMove",
              output:
                "html`<html><head><script defer src=${src}></script></head><body></body></html>`",
            },
          ],
        },
      ],
    },
    {
      code: "const a = /* html */ `<html><head></head><body>${a}<script type='module' src='a.js'></script></body></html>`",
      errors: [
        {
          ...error("module"),
          suggestions: [
            {
              messageId: "suggestMove",
              output:
                "const a = /* html */ `<html><head><script type='module' src='a.js'></script></head><body>${a}</body></html>`",
            },
          ],
        },
      ],
    },
  ],
});
