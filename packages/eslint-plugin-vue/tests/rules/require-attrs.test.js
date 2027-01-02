import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/require-attrs.js";

const ruleTester = createRuleTester();

const alt = [{ tag: "img", attr: "alt", value: "text" }];
const doubleQuotes = [{ tag: "img", attr: "alt", value: 'say "hi"' }];
const singleQuote = [{ tag: "img", attr: "alt", value: "it's" }];
const bothQuotes = [{ tag: "img", attr: "alt", value: `it's "hi"` }];
const disabled = [{ tag: "input", attr: "disabled", value: true }];
const enabled = [{ tag: "input", attr: "disabled", value: false }];

/**
 * @param {string} code
 * @param {string | null} output
 * @param {object[]} options
 * @param {object} error
 */
function invalid(code, output, options, error) {
  return {
    code: template(code),
    output: output && template(output),
    options,
    errors: [{ line: 2, ...error }],
  };
}

ruleTester.run("require-attrs", rule, {
  valid: [
    {
      code: template('<img alt="text" /><img :alt="\'text\'" />'),
      options: alt,
    },
    { code: template('<img :alt="text" /><img :alt />'), options: alt },
    { code: template('<img v-bind="attrs" /><img :[a]="b" />'), options: alt },
    { code: template("<Img /><p />"), options: alt },
    {
      code: template('<input disabled /><input :disabled="true" />'),
      options: disabled,
    },
    { code: template('<input :disabled="false" />'), options: enabled },
    {
      code: template('<svg viewBox="0 0 1 1" /><svg :viewBox="viewBox" />'),
      options: [{ tag: "svg", attr: "viewBox" }],
    },
  ],
  invalid: [
    invalid(`<img />`, `<img alt='say "hi"' />`, doubleQuotes, {
      messageId: "missing",
      column: 1,
    }),
    invalid(`<img />`, null, bothQuotes, {
      messageId: "missing",
      column: 1,
    }),
    invalid(`<img alt />`, `<img alt='say "hi"' />`, doubleQuotes, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid(`<img alt />`, null, bothQuotes, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid(`<img alt=foo />`, `<img alt='say "hi"' />`, doubleQuotes, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid(`<img alt=foo />`, null, bothQuotes, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid(`<img alt="foo" />`, `<img alt='say "hi"' />`, doubleQuotes, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid(`<img alt='foo' />`, `<img alt="it's" />`, singleQuote, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid(`<img alt="foo" />`, null, bothQuotes, {
      messageId: "unexpected",
      column: 6,
    }),
    // A string in an expression is inside two kinds of quotes
    invalid(`<img :alt="'foo'" />`, null, doubleQuotes, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid(`<img :alt="'foo'" />`, null, singleQuote, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid('<img :alt="`foo`" />', '<img :alt="`it\'s`" />', singleQuote, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid("<img />", null, [{ tag: "img", attr: "alt" }], {
      messageId: "missing",
      column: 1,
    }),
    invalid(
      "<img @alt='a' />",
      null,
      [{ tag: "img", attr: "alt", message: "No." }],
      {
        message: "No.",
        column: 1,
      }
    ),
    invalid("<img />", '<img alt="text" />', alt, {
      messageId: "missing",
      column: 1,
    }),
    invalid('<img alt="foo" />', '<img alt="text" />', alt, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid("<img alt=foo />", '<img alt="text" />', alt, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid("<img alt />", '<img alt="text" />', alt, {
      messageId: "unexpected",
      column: 6,
    }),
    invalid("<img :alt=\"'foo'\" />", "<img :alt=\"'text'\" />", alt, {
      messageId: "unexpected",
      column: 6,
    }),
    // A string can't replace a number
    invalid('<img :alt="1" />', null, alt, {
      messageId: "unexpected",
      column: 6,
    }),
    // The fixes for `false` are written with `v-bind`
    invalid("<input />", '<input :disabled="false" />', enabled, {
      messageId: "missing",
      column: 1,
    }),
    invalid("<input disabled />", '<input :disabled="false" />', enabled, {
      messageId: "unexpected",
      column: 8,
    }),
    invalid(
      '<input :disabled="true" />',
      '<input :disabled="false" />',
      enabled,
      { messageId: "unexpected", column: 8 }
    ),
    invalid(
      '<input :disabled="false" />',
      '<input :disabled="true" />',
      disabled,
      { messageId: "unexpected", column: 8 }
    ),
  ],
});
