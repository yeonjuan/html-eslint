---
title: vue/no-invalid-content-model
description: "Disallow elements and text where the content model of HTML doesn't allow them in Vue templates."
---

# no-invalid-content-model

This rule disallows elements and text where the [content model](https://html.spec.whatwg.org/multipage/dom.html#content-models) of HTML doesn't allow them.

## Why?

Browsers repair invalid nesting while parsing HTML, so the result is not what was written. For example, a `<div>` ends the `<p>` it is in. It also causes hydration mismatches in server rendered pages, and may confuse assistive technologies.

## How to use

```js
// eslint.config.js
import htmlVue from "@html-eslint/eslint-plugin-vue";
import vueParser from "vue-eslint-parser";

export default [
  {
    files: ["**/*.vue"],
    plugins: {
      "@html-eslint/vue": htmlVue,
    },
    languageOptions: {
      parser: vueParser,
    },
    rules: {
      "@html-eslint/vue/no-invalid-content-model": "error",
    },
  },
];
```

## Rule Details

It reports:

- Elements and text which are not allowed in their parent.
- Children in the wrong order, and missing required children.
- Elements which are not allowed inside one of their ancestors, such as a link in a `<button>`.

Elements in `<template v-if>` and `<template v-for>` are checked, since they are rendered in place.

What can't be determined statically is not reported, such as interpolations, `v-html`, `<slot>`, components, custom elements, and the elements outside of the component.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <p>
    <div>text</div>
  </p>

  <ul>
    <template v-for="item in items" :key="item.id">
      <div>item</div>
    </template>
  </ul>

  <button><a href="/">link</a></button>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <ul>
    <slot />
    <CustomItem />
    <li v-for="item in items" :key="item.id">item</li>
  </ul>

  <details>
    <summary>summary</summary>
    <p>text</p>
  </details>
</template>
```

## Further Reading

- [HTML Standard - Content models](https://html.spec.whatwg.org/multipage/dom.html#content-models)
- [MDN - Content categories](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Content_categories)
