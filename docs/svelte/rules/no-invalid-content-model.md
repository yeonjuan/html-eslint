---
title: svelte/no-invalid-content-model
description: "Disallow elements and text where the content model of HTML doesn't allow them in Svelte components."
---

# no-invalid-content-model

This rule disallows elements and text where the [content model](https://html.spec.whatwg.org/multipage/dom.html#content-models) of HTML doesn't allow them.

## Why?

Browsers repair invalid nesting while parsing HTML, so the result is not what was written. For example, a `<div>` ends the `<p>` it is in. It also breaks hydration of server rendered pages, and may confuse assistive technologies.

## How to use

```js
// eslint.config.js (flat config)
import svelteParser from "svelte-eslint-parser";
import htmlSvelte from "@html-eslint/eslint-plugin-svelte";

export default [
  {
    files: ["**/*.svelte"],
    plugins: {
      "@html-eslint/svelte": htmlSvelte,
    },
    languageOptions: {
      parser: svelteParser,
    },
    rules: {
      "@html-eslint/svelte/no-invalid-content-model": "error",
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

- `{expression}`, `{@html}`, `{@render}` and `<slot>`.
- Components, custom elements and special elements such as `<svelte:element>`, both as a child and as a parent.
- Restrictions of elements outside of the component.

Elements in `{#if}`, `{#each}`, `{#await}` and `{#key}` are checked, since they are rendered in place.

When some of the children are not known, the others are still reported if they are never allowed in the parent, but not for their order or for missing children.

Examples of **incorrect** code for this rule:

```html,incorrect
<p>
  <div>text</div>
</p>

<ul>
  {#each items as item}
    <div>{item}</div>
  {/each}
</ul>
```

Examples of **correct** code for this rule:

```html,correct
<ul>
  {@render children()}
  <CustomItem />
  <li>item</li>
</ul>

<details>
  <slot name="summary" />
  <p>text</p>
</details>
```

## Further Reading

- [HTML Standard - Content models](https://html.spec.whatwg.org/multipage/dom.html#content-models)
- [MDN - Content categories](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Content_categories)
