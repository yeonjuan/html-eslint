const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/require-button-type");
const { TEMPLATE_ENGINE_SYNTAX } = require("@html-eslint/parser");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

ruleTester.run("require-button-type", rule, {
  valid: [
    {
      code: `<button type="submit">Submit Button</button>`,
    },
    {
      code: `<button type="button">Button</button>`,
    },
    {
      code: `<button type="reset">Reset Button</button>`,
    },
    {
      code: `<BUTTON TYPE="BUTTON">Button</BUTTON>`,
    },
    {
      code: `<button type="Submit">Submit Button</button>`,
    },
    {
      code: `<button type="{{ type }}">Button</button>`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
    },
  ],
  invalid: [
    {
      code: `<button>Missing type</button>`,
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: `<button type="submit">Missing type</button>`,
    },
    {
      code: `<button/>`,
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: `<button type="submit"/>`,
    },
    {
      code: `<button id="foo">Missing type</button>`,
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: `<button type="submit" id="foo">Missing type</button>`,
    },
    {
      code: `<button type>Empty type</button>`,
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: `<button type="submit">Empty type</button>`,
    },
    {
      code: `<button id="foo" TYPE class="bar">Empty type</button>`,
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: `<button id="foo" TYPE="submit" class="bar">Empty type</button>`,
    },
    {
      code: `<button type="invalid">Invalid type</button>`,
      errors: [
        {
          message: '"invalid" is an invalid value for button type attribute.',
          line: 1,
          column: 9,
          suggestions: [
            {
              messageId: "replaceToSubmit",
              output: `<button type="submit">Invalid type</button>`,
            },
            {
              messageId: "replaceToButton",
              output: `<button type="button">Invalid type</button>`,
            },
            {
              messageId: "replaceToReset",
              output: `<button type="reset">Invalid type</button>`,
            },
          ],
        },
      ],
    },
    {
      code: `<button {{ attrs({type: 'button'}) }}>Button</button>`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: null,
    },
    {
      code: `<button {% if submit %}type="submit"{% endif %}>Button</button>`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: null,
    },
    {
      code: `<button {{attrs}}>Button</button>`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.HANDLEBAR,
        },
      },
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: null,
    },
    {
      code: `<button <%= tag.attributes(type: "button") %>>Button</button>`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.ERB,
        },
      },
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: null,
    },
    {
      code: `<button id="{{ id }}">Missing type</button>`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 1,
        },
      ],
      output: `<button type="submit" id="{{ id }}">Missing type</button>`,
    },
  ],
});

templateRuleTester.run("[template] require-button-type", rule, {
  valid: [
    {
      code: 'html`<button type="submit">Submit Button</button>`',
    },
    {
      code: 'html`<button type="${type}">Submit Button</button>`',
    },
  ],
  invalid: [
    {
      code: "html`<button>Missing type</button>`",
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 6,
        },
      ],
      output: 'html`<button type="submit">Missing type</button>`',
    },
    {
      code: "html`<button ${attrs}>Button</button>`",
      errors: [
        {
          messageId: "missing",
          line: 1,
          column: 6,
        },
      ],
      output: null,
    },
  ],
});
