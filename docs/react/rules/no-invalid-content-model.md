---
title: react/no-invalid-content-model
description: "Disallow elements and text where the content model of HTML doesn't allow them in React/JSX."
---

# no-invalid-content-model

This rule disallows elements and text where the [content model](https://html.spec.whatwg.org/multipage/dom.html#content-models) of HTML doesn't allow them.

## Why?

Browsers repair invalid nesting while parsing HTML, so the result is not what was written. For example, a `<div>` ends the `<p>` it is in. It also breaks hydration of server rendered pages, and may confuse assistive technologies.

## How to use

```js
// eslint.config.js (flat config)
import htmlReact from "@html-eslint/eslint-plugin-react";

export default [
  {
    files: ["**/*.jsx", "**/*.tsx"],
    plugins: {
      "@html-eslint/react": htmlReact,
    },
    rules: {
      "@html-eslint/react/no-invalid-content-model": "error",
    },
  },
];
```

## Rule Details

It reports:

- Elements and text which are not allowed in their parent.
- Children in the wrong order, and missing required children.
- Elements which are not allowed inside one of their ancestors, such as a link in a `<button>`.

What can't be determined statically is not reported:

- `{children}`, function calls and other expressions, and spread props which may have `children`.
- Components and custom elements, both as a child and as a parent.
- Restrictions of elements outside of the JSX expression.

JSX inside of `&&`, `||`, `??`, a ternary, a fragment or the callback of `map()` is checked, since it is rendered in place.

When some of the children are not known, the others are still reported if they are never allowed in the parent, but not for their order or for missing children.

Examples of **incorrect** code for this rule:

```jsx
<p>
  <div>text</div>
</p>

<ul>
  {children}
  <div>item</div>
</ul>

<ul>
  {items.map((item) => (
    <div key={item.id}>{item.label}</div>
  ))}
</ul>
```

Examples of **correct** code for this rule:

```jsx
<ul>
  {children}
  <CustomItem />
  <li>item</li>
</ul>

<details>
  {summary}
  <p>text</p>
</details>
```

## Further Reading

- [HTML Standard - Content models](https://html.spec.whatwg.org/multipage/dom.html#content-models)
- [MDN - Content categories](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Content_categories)
