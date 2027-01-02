const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/require-explicit-size");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");
const allowSrcPatterns = ["^https://images\\.example\\.org/"];

ruleTester.run("require-explicit-size", rule, {
  valid: [
    {
      code: '<img src="https://images.example.org/photo.jpg">',
      options: [{ allowSrcPatterns }],
    },
    {
      code: '<iframe src="https://images.example.org/embed"></iframe>',
      options: [{ allowSrcPatterns }],
    },
    {
      code: "<div></div>",
    },
    {
      code: `<img width="200px" height="300px">`,
    },
    {
      code: `<iframe width="200px" height="300px">`,
    },
    {
      code: `<img class="size" width="200px">`,
      options: [
        {
          allowClass: ["size"],
        },
      ],
    },
    {
      code: `<img class="other size" width="200px">`,
      options: [
        {
          allowClass: ["size"],
        },
      ],
    },
    {
      code: `<img id="foo">`,
      options: [
        {
          allowId: ["foo"],
        },
      ],
    },
    {
      code: `<img id="foo">`,
      options: [
        {
          allowId: ["bar", "foo"],
        },
      ],
    },
  ],
  invalid: [
    {
      code: '<img src="https://images.example.org/photo.jpg">',
      errors: [{ messageId: "missingHeight" }, { messageId: "missingWidth" }],
    },
    {
      code: '<img src="https://images.example.org/photo.jpg" width="100">',
      options: [{ allowSrcPatterns: [] }],
      errors: [{ messageId: "missingHeight" }],
    },
    {
      code: '<img src="/photo.jpg" height="100">',
      options: [{ allowSrcPatterns }],
      errors: [{ messageId: "missingWidth" }],
    },
    {
      code: '<img src="https://images.example.org.other/photo.jpg" width="100">',
      options: [{ allowSrcPatterns }],
      errors: [{ messageId: "missingHeight" }],
    },
    {
      code: "<img>",
      options: [{ allowSrcPatterns: [".*"] }],
      errors: [{ messageId: "missingHeight" }, { messageId: "missingWidth" }],
    },
    {
      code: `<img width="200px">`,
      errors: [
        {
          messageId: "missingHeight",
        },
      ],
    },
    {
      code: `<img height="200px">`,
      errors: [
        {
          messageId: "missingWidth",
        },
      ],
    },
    {
      code: `<img src="a.png" width="400">`,
      errors: [{ message: "Missing `height` attribute for <img>" }],
    },
    {
      code: `<img src="a.png" height="300">`,
      errors: [{ message: "Missing `width` attribute for <img>" }],
    },
    {
      code: `<iframe></iframe>`,
      errors: [
        {
          messageId: "missingHeight",
        },
        {
          messageId: "missingWidth",
        },
      ],
    },
    {
      code: `<img class="foo" width="200px">`,
      errors: [
        {
          messageId: "missingHeight",
        },
      ],
      options: [
        {
          allowClass: ["size"],
        },
      ],
    },
  ],
});

templateRuleTester.run("[template] require-explicit-size", rule, {
  valid: [
    {
      code: 'html`<img src="https://images.example.org/photo.jpg">`',
      options: [{ allowSrcPatterns }],
    },
    {
      code: "html`<div></div>`",
    },
    {
      code: 'html`<img width="200px" height="200px">`',
    },
    {
      code: 'html`<img width="200px" class="size">`',
      options: [
        {
          allowClass: ["size"],
        },
      ],
    },
    {
      code: 'html`<img id="size">`',
      options: [
        {
          allowId: ["size"],
        },
      ],
    },
    {
      code: "html`<img width=${width} height=${height}>`",
    },
  ],
  invalid: [
    {
      code: `html\`<img width="200px">\``,
      errors: [
        {
          messageId: "missingHeight",
        },
      ],
    },
    {
      code: `html\`<iframe width="200px">\``,
      errors: [
        {
          messageId: "missingHeight",
        },
      ],
    },
  ],
});
