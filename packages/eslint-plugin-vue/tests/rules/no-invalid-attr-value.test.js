import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-invalid-attr-value.js";

const ruleTester = createRuleTester();

/**
 * @param {string} code
 * @param {[column: number, endColumn: number]} columns
 * @param {object[]} [options]
 */
function invalid(code, [column, endColumn], options = []) {
  return {
    code: template(code),
    options,
    errors: [{ messageId: "invalid", line: 2, column, endLine: 2, endColumn }],
  };
}

ruleTester.run("no-invalid-attr-value", rule, {
  valid: [
    template('<input type="email" autocomplete="email" />'),
    template("<button type='submit'>Submit</button>"),
    template('<form method="post"></form>'),
    template('<img src="image.jpg" loading="lazy" :width="100" />'),
    template("<button :type=\"'submit'\">Submit</button>"),
    // Dynamic values
    template('<input :type="type" />'),
    template("<input :type=\"ok ? 'text' : 'foo'\" />"),
    template('<input :type="`${type}`" />'),
    template("<input :[name]=\"'foo'\" v-bind=\"{ type: 'foo' }\" />"),
    template("<input :type />"),
    template('<input :disabled="false" />'),
    // Not attributes
    template("<input :type.prop=\"'foo'\" @type=\"'foo'\" />"),
    // Components
    template('<Button type="primary" /><Input type="foo" />'),
    template('<component :is="view" dir="foo" /><slot dir="foo" />'),
    template('<my-button type="primary" />'),
    // The root <template>
    '<template dir="foo"><p /></template>',
    {
      code: template('<input type="custom-foo" />'),
      options: [
        { allow: [{ tag: "input", attr: "type", valuePattern: "^custom-" }] },
      ],
    },
  ],
  invalid: [
    invalid('<input type="foo" />', [14, 17]),
    invalid("<input type='foo' />", [14, 17]),
    invalid("<input type=foo />", [13, 16]),
    invalid("<input :type=\"'foo'\" />", [16, 19]),
    invalid('<input v-bind:type="`foo`" />', [22, 25]),
    invalid('<img width="100px" />', [13, 18]),
    invalid('<button v-if="a" type="invalid">Click</button>', [24, 31]),
    invalid(
      '<input type="foo" />',
      [14, 17],
      [{ allow: [{ tag: "input", attr: "type", valuePattern: "^custom-" }] }]
    ),
  ],
});
