const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/no-script-style-type");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

ruleTester.run("no-script-style-type", rule, {
  valid: [
    {
      code: '<script src="https://script.js"></script>"',
    },
    {
      code: '<script type="module" src="https://script.js"></script>',
    },
    {
      code: '<link rel="stylesheet" href="https://styles.css" />',
    },
    {
      code: '<link type="text/css" rel="stylesheets" href="https://styles.css" />',
    },
    {
      code: '<link type="text/css" rel="alternate\u00a0stylesheet" href="https://styles.css" />',
    },
    {
      code: '<link type="text/less" rel="Stylesheet" href="https://styles.less" />',
    },
  ],
  invalid: [
    {
      code: '<script type="text/javascript" src="https://script.js"></script>',
      output: '<script  src="https://script.js"></script>',
      errors: [
        {
          messageId: "unnecessary",
        },
      ],
    },
    {
      code: '<style type="text/css"></style>',
      output: "<style ></style>",
      errors: [
        {
          messageId: "unnecessary",
        },
      ],
    },
    {
      code: '<link type="text/css" rel="stylesheet" href="https://styles.css" />',
      output: '<link  rel="stylesheet" href="https://styles.css" />',
      errors: [
        {
          messageId: "unnecessary",
        },
      ],
    },
    {
      code: '<link type="text/css" rel="Stylesheet" href="https://styles.css" />',
      output: '<link  rel="Stylesheet" href="https://styles.css" />',
      errors: [
        {
          messageId: "unnecessary",
          line: 1,
          column: 7,
        },
      ],
    },
    {
      code: '<link type="text/css" rel="alternate stylesheet" title="Dark" href="https://dark.css" />',
      output:
        '<link  rel="alternate stylesheet" title="Dark" href="https://dark.css" />',
      errors: [
        {
          messageId: "unnecessary",
          line: 1,
          column: 7,
        },
      ],
    },
    {
      code: '<link type="text/css" rel=" stylesheet\tpreload " href="https://styles.css" />',
      output: '<link  rel=" stylesheet\tpreload " href="https://styles.css" />',
      errors: [
        {
          messageId: "unnecessary",
          line: 1,
          column: 7,
        },
      ],
    },
  ],
});

templateRuleTester.run("[template] no-script-style-type", rule, {
  valid: [
    {
      code: 'html`<script src="https://script.js"></script>"`',
    },
    {
      code: 'html`<link type="text/css" rel="stylesheets" href="https://styles.css" />`',
    },
  ],
  invalid: [
    {
      code: 'html`<link type="text/css" rel="alternate Stylesheet" title="Dark" href="https://dark.css" />`',
      output:
        'html`<link  rel="alternate Stylesheet" title="Dark" href="https://dark.css" />`',
      errors: [
        {
          messageId: "unnecessary",
          line: 1,
          column: 12,
        },
      ],
    },
    {
      code: 'html`<script type="text/javascript" src="https://script.js"></script>`',
      output: 'html`<script  src="https://script.js"></script>`',
      errors: [
        {
          messageId: "unnecessary",
        },
      ],
    },
  ],
});
