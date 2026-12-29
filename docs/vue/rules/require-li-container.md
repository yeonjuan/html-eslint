---
title: vue/require-li-container
description: Require li elements to be inside ul, ol, or menu elements in Vue templates.
---

# require-li-container

This rule enforces that `<li>` elements are children of `<ul>`, `<ol>` or `<menu>`.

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
      "@html-eslint/vue/require-li-container": "error",
    },
  },
];
```

## Rule Details

A `<li>` in a component or at the root of the template is allowed, since its container is unknown.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <div>
    <li>item 1</li>
    <li v-for="item in items" :key="item.id">item</li>
  </div>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <ul>
    <template v-for="item in items" :key="item.id">
      <li>item</li>
    </template>
  </ul>

  <CustomList>
    <li>item</li>
  </CustomList>
</template>
```

## Further Reading

- [MDN - li](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li)
