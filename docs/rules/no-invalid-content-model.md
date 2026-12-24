---
title: no-invalid-content-model
description: "Disallow elements and text where the content model of HTML doesn't allow them."
---

# no-invalid-content-model

This rule disallows elements and text where the [content model](https://html.spec.whatwg.org/multipage/dom.html#content-models) of HTML doesn't allow them.

## Why?

Browsers repair invalid nesting while parsing HTML, so the result is not what was written. For example, a `<div>` ends the `<p>` it is in. It also breaks hydration of server rendered pages, and may confuse assistive technologies.

## How to use

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/no-invalid-content-model": "error",
  },
};
```

## Rule Details

It reports:

- Elements and text which are not allowed in their parent.
- Children in the wrong order, and missing required children.
- Elements which are not allowed inside one of their ancestors, such as a link in a `<button>`.

What can't be determined statically is not reported:

- Template syntax such as `{{ content }}` or `{% if %}`, and expressions in template literals.
- `<slot>`, since its content is provided from outside.
- Elements whose end tag is omitted (e.g. `<li>a<li>b`), since the parser doesn't know where they end.
- Restrictions of elements outside of the file, for partials.

When some of the children are not known, the others are still reported if they are never allowed in the parent, but not for their order or for missing children.

Examples of **incorrect** code for this rule:

```html,incorrect
<p>
  <div>text</div>
</p>

<ul>
  <div>item</div>
</ul>

<details>
  <p>There is no summary.</p>
</details>

<button><a href="/">link</a></button>
```

Examples of **correct** code for this rule:

```html,correct
<div>
  <p>text</p>
</div>

<ul>
  <li>item</li>
</ul>

<details>
  <summary>summary</summary>
  <p>text</p>
</details>
```

## Further Reading

- [HTML Standard - Content models](https://html.spec.whatwg.org/multipage/dom.html#content-models)
- [MDN - Content categories](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Content_categories)
