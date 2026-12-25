const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/no-invalid-content-model");

createRuleTester().run("no-invalid-content-model", rule, {
  valid: [
    {
      code: `<!DOCTYPE html><html><head><title>x</title></head><body><main><p>x <a href="/">y</a></p></main></body></html>`,
    },
    {
      code: `<ul>
  <!-- comment -->
  <li>x</li>
  <script></script>
</ul>`,
    },
    {
      code: `<a href="/"><div>x</div></a>`,
    },
    {
      code: `<table><caption>x</caption><tr><td>x</td></tr></table>`,
    },
    {
      code: `<picture><source srcset="x"><img src="x"></picture>`,
    },
    {
      code: `<svg><title>x</title><a><foreignObject><div></div></foreignObject></a></svg>`,
    },
    {
      code: `<TABLE><TR><TD></TD></TR></TABLE>`,
    },
    {
      // The tags of <head> and <body> may be omitted
      code: `<html><title>x</title><p>x</p></html>`,
    },
    {
      // require-title reports it
      code: `<head><meta charset="utf-8"></head>`,
    },
    {
      // The end tag of <li> may be omitted
      code: `<ul><li>a<li>b</ul>`,
    },
    {
      // The end tags of <dt> and <dd> may be omitted
      code: `<div><dl><dt>a<dd>b</dl></div>`,
    },
    {
      // The end tag of <p> may be omitted
      code: `<p>a<p>b<div>c</div>`,
    },
    {
      // A partial which may be included in <dl>
      code: `<div><dt>x</dt><dd>x</dd></div>`,
    },
    {
      // A partial which may be included in <ul>
      code: `<li>x</li>`,
    },
    {
      // The content of a slot is not known
      code: `<ul><slot></slot></ul>`,
    },
    {
      code: `<details>{{ content }}</details>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
    },
    {
      code: `<ul>{% for a in b %}<li>{{ a }}</li>{% endfor %}</ul>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
    },
    {
      code: `<head>{% if a %}<title>a</title>{% else %}<title>b</title>{% endif %}</head>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
    },
    {
      code: `<table>{% block a %}{% endblock %}<tbody></tbody>{{ x }}<caption></caption></table>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
    },
    {
      code: `<button><input type="{{ type }}"></button>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
    },
    {
      code: `<p><link rel="{{ rel }}" href="x"></p>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
    },
    {
      code: `<label for="a"><input id="{{ id }}"></label>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
    },
  ],
  invalid: [
    {
      code: `<p>x <div>y</div></p>`,
      errors: [
        {
          message: "<div> is not allowed in <p>.",
          line: 1,
          column: 6,
          endColumn: 10,
        },
      ],
    },
    {
      code: `<ul>text<div></div></ul>`,
      errors: [
        { message: "Text is not allowed in <ul>." },
        { message: "<div> is not allowed in <ul>." },
      ],
    },
    {
      code: `<p><a href="/"><div></div></a></p>`,
      errors: [{ message: "<div> is not allowed in <a>." }],
    },
    {
      code: `<details>
  <p>x</p>
</details>`,
      errors: [
        {
          message:
            "<p> is not allowed at this position in <details>, expected <summary>.",
          line: 2,
        },
      ],
    },
    {
      code: `<picture></picture>`,
      errors: [{ message: "<picture> is missing <img>.", line: 1, column: 1 }],
    },
    {
      code: `<table><tbody></tbody><caption></caption></table>`,
      errors: [
        {
          message:
            "<caption> is not allowed at this position in <table>, expected <tbody> or <tfoot>.",
        },
      ],
    },
    {
      code: `<head><title>a</title><title>b</title></head>`,
      errors: [{ message: "<head> must not have more than 1 <title>." }],
    },
    {
      code: `<button><span><a href="/">x</a></span></button>`,
      errors: [{ message: "<a> is not allowed inside <button>." }],
    },
    {
      // Only the nearest ancestor is reported
      code: `<a href="/"><button><label>x</label></button></a>`,
      errors: [
        { message: "<button> is not allowed inside <a>." },
        { message: "<label> is not allowed inside <button>." },
      ],
    },
    {
      code: `<label><input><select></select></label>`,
      errors: [{ message: "<select> is not allowed inside <label>." }],
    },
    {
      // Static children are checked next to templates
      code: `<ul>text {{ x }}<div></div></ul>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
      errors: [
        { message: "Text is not allowed in <ul>." },
        { message: "<div> is not allowed in <ul>." },
      ],
    },
    {
      code: `<ul>{% if a %}<div></div>{% endif %}</ul>`,
      languageOptions: {
        parserOptions: { templateEngineSyntax: { "{{": "}}", "{%": "%}" } },
      },
      errors: [{ message: "<div> is not allowed in <ul>." }],
    },
  ],
});

createRuleTester("espree").run(
  "no-invalid-content-model (template literals)",
  rule,
  {
    valid: [
      {
        code: `html\`<ul>\${items}</ul>\``,
      },
      {
        code: `html\`<details>\${content}<p></p></details>\``,
      },
      {
        code: `html\`<ul>\${items.map((item) => html\`<li>\${item}</li>\`)}</ul>\``,
      },
      {
        // The template may be rendered in <dl>
        code: `html\`<div><dt></dt></div>\``,
      },
      {
        code: `html\`<button><video ?controls=\${c}></video></button>\``,
      },
      {
        code: `html\`<details .innerHTML=\${content}></details>\``,
      },
    ],
    invalid: [
      {
        code: `html\`<p>\${text}<div></div></p>\``,
        errors: [{ message: "<div> is not allowed in <p>." }],
      },
      {
        code: `html\`<picture></picture>\``,
        errors: [{ message: "<picture> is missing <img>." }],
      },
    ],
  }
);
