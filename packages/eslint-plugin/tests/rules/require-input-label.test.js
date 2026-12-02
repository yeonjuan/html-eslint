const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/require-input-label");
const { TEMPLATE_ENGINE_SYNTAX } = require("@html-eslint/parser");

const ruleTester = createRuleTester();
const templateRuleTester = createRuleTester("espree");

ruleTester.run("require-input-label", rule, {
  valid: [
    {
      code: `<label for="foo">Foo</label><input id="foo">`,
    },
    {
      code: `<label for="foo">Foo</label><textarea id="foo"></textarea>`,
    },
    {
      code: `<label class="name" for="foo">Foo</label><input id="foo">`,
    },
    {
      code: `<input type="hidden">`,
    },
    {
      code: `<label>name: <input></label>`,
    },
    {
      code: `<textarea aria-labelledby="foo" />`,
    },
    {
      code: `<textarea aria-label="foo" />`,
    },
    // self-labeling button/submit/reset via value attribute
    { code: `<input type="button" value="Click me">` },
    { code: `<input type="submit" value="Submit">` },
    { code: `<input type="reset" value="Reset">` },
    // self-labeling image via alt, title, or value
    { code: `<input type="image" alt="Submit">` },
    { code: `<input type="image" title="Submit">` },
    { code: `<input type="image" value="Submit">` },
    {
      code: `<label for="{{ field_id }}">Name</label><input id="foo" type="text">`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
    },
    {
      code: `<input id="{{ field_id }}" type="text">`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
    },
    {
      code: `<input id="foo_{{ suffix }}" type="text">`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
    },
  ],
  invalid: [
    {
      code: `<input type="text">`,
      errors: [
        {
          messageId: "missingLabel",
        },
      ],
    },
    {
      code: `<textarea></textarea>`,
      errors: [
        {
          messageId: "missingLabel",
        },
      ],
    },
    {
      code: `<label>name: </label><input type="text">`,
      errors: [
        {
          messageId: "missingLabel",
        },
      ],
    },
    // id alone (without <label for>) is not sufficient
    {
      code: `<input id="foo">`,
      errors: [{ messageId: "missingLabel", line: 1, column: 1 }],
    },
    {
      code: `<label for="">Foo</label><input id="foo">`,
      errors: [{ messageId: "missingLabel", line: 1, column: 26 }],
    },
    // self-labeling types without their labeling attribute
    {
      code: `<input type="button">`,
      errors: [{ messageId: "missingLabel", line: 1, column: 1 }],
    },
    {
      code: `<input type="submit">`,
      errors: [{ messageId: "missingLabel", line: 1, column: 1 }],
    },
    {
      code: `<input type="reset">`,
      errors: [{ messageId: "missingLabel", line: 1, column: 1 }],
    },
    {
      code: `<input type="button" value="">`,
      errors: [{ messageId: "missingLabel", line: 1, column: 1 }],
    },
    {
      code: `<input type="image">`,
      errors: [{ messageId: "missingLabel", line: 1, column: 1 }],
    },
    {
      code: `<label for="{{ field_id }}">Name</label><input type="text">`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
      errors: [{ messageId: "missingLabel", line: 1, column: 41 }],
    },
    {
      code: `<input {{ attrs({id: 'foo'}) }} type="text">`,
      languageOptions: {
        parserOptions: {
          templateEngineSyntax: TEMPLATE_ENGINE_SYNTAX.TWIG,
        },
      },
      errors: [{ messageId: "missingLabel", line: 1, column: 1 }],
    },
  ],
});

templateRuleTester.run("[template] require-input-label", rule, {
  valid: [
    {
      code: `html\`<label for="foo">Foo</label><input id="foo">\``,
    },
    {
      code: `html\`<label>name: <input></label>\``,
    },
    {
      // label and input in same nested doc → valid
      code: 'html`${html`<label for="foo">Foo</label><input id="foo">`}`',
    },
    { code: 'html`<input type="button" value="Click me">`' },
    { code: 'html`<input type="image" alt="Submit">`' },
    { code: "html`<input id=${id}>`" },
    { code: 'html`<label for=${id}>Name</label><input id="foo">`' },
  ],
  invalid: [
    {
      code: `html\`<input type="text">\``,
      errors: [
        {
          messageId: "missingLabel",
        },
      ],
    },
    {
      // label in outer doc, input in inner doc → inner input not labeled
      code: 'html`<label for="foo">Foo</label>${html`<input id="foo">`}`',
      errors: [
        {
          messageId: "missingLabel",
        },
      ],
    },
    {
      // label in inner doc, input in outer doc → outer input not labeled
      code: 'html`<input id="foo">${html`<label for="foo">Foo</label>`}`',
      errors: [
        {
          messageId: "missingLabel",
        },
      ],
    },
    {
      code: 'html`<input type="button">`',
      errors: [{ messageId: "missingLabel" }],
    },
    {
      code: 'html`<input type="image">`',
      errors: [{ messageId: "missingLabel" }],
    },
    {
      // templated label in outer doc, input in inner doc → inner input not labeled
      code: 'html`<label for=${id}>Name</label>${html`<input id="foo">`}`',
      errors: [{ messageId: "missingLabel" }],
    },
  ],
});
