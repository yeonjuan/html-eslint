import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-invalid-content-model.js";

const ruleTester = createRuleTester();

/**
 * @param {string} code
 * @param {[message: string, column: number][]} errors
 */
function invalid(code, ...errors) {
  return {
    code: template(code),
    errors: errors.map(([message, column]) => ({ message, line: 2, column })),
  };
}

ruleTester.run("no-invalid-content-model", rule, {
  valid: [
    template('<ul><li v-for="i in a" :key="i">{{ i }}</li></ul>'),
    template('<ul><template v-for="i in a"><li>a</li></template></ul>'),
    template(
      "<ul><Item /><my-item /><slot /><slot name='a'><li /></slot></ul>"
    ),
    template('<ul><component :is="a" /><li is="vue:item" /></ul>'),
    template("<ul><!-- comment --></ul>"),
    template(
      '<details><summary v-if="a">a</summary><summary v-else>b</summary><p>a</p></details>'
    ),
    template(
      "<details>{{ a }}</details><details><Summary /><p>a</p></details>"
    ),
    // Unknown content
    template('<details v-html="a" /><details v-text="a" />'),
    template('<details :innerHTML="a" /><details .textContent="a" />'),
    // The component may render it elsewhere
    template('<button><Tooltip><a href="/">a</a></Tooltip></button>'),
    template(
      '<button><teleport to="body"><a href="/">a</a></teleport></button>'
    ),
    template("<ul><Foo><template #a><div /></template></Foo></ul>"),
    // The parent is unknown
    template("<li>a</li>"),
    template("<div><dt>a</dt><dd>b</dd></div>"),
    // Unknown attributes
    template('<button><input :type="a" /><input v-bind="a" /></button>'),
    // An end tag which was not written
    template("<div><p>a<div>b</div></div>"),
    template("<div>a</b></div>"),
    template("<p>a</p><p>b</p><div>c</div>"),
  ],
  invalid: [
    invalid("<ul><div>a</div></ul>", ["<div> is not allowed in <ul>.", 5]),
    invalid("<ul>text</ul>", ["Text is not allowed in <ul>.", 5]),
    invalid("<ul>{{ a }}<div>a</div></ul>", [
      "<div> is not allowed in <ul>.",
      12,
    ]),
    invalid(
      '<ul><template v-if="a"><div>a</div></template><b v-else>b</b></ul>',
      ["<div> is not allowed in <ul>.", 24],
      ["<b> is not allowed in <ul>.", 47]
    ),
    invalid(
      '<button><template v-if="a"><span><a href="/">a</a></span></template></button>',
      ["<a> is not allowed inside <button>.", 34]
    ),
    invalid("<Foo><picture /></Foo>", ["<picture> is missing <img>.", 6]),
    // Elements which the parser closes implicitly
    invalid("<p>a<div>b</div>c</p>", ["<div> is not allowed in <p>.", 5]),
    invalid(
      '<section><p><ul><li>a</li></ul><div v-if="a">b</div></p><ul /></section>',
      ["<ul> is not allowed in <p>.", 13],
      ["<div> is not allowed in <p>.", 32]
    ),
    invalid("<p>a<p>b</p></p>", ["<p> is not allowed in <p>.", 5]),
    invalid("<ul><li>a<li>b</li></li></ul>", [
      "<li> is not allowed in <li>.",
      10,
    ]),
  ],
});
