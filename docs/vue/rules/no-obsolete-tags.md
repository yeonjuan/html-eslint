---
title: vue/no-obsolete-tags
description: Disallow obsolete HTML elements in Vue templates.
---

# no-obsolete-tags

This rule disallows the use of obsolete elements in Vue templates.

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
      "@html-eslint/vue/no-obsolete-tags": "error",
    },
  },
];
```

## Rule Details

Obsolete elements such as `<center>` and `<font>` are discouraged. Use CSS or a modern element instead.

Components, custom elements, and dynamic values are ignored.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <center>Centered text</center>
  <font color="red">Red text</font>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <div style="text-align: center">Centered text</div>
  <span style="color: red">Red text</span>

  <!-- Components are ignored -->
  <Center>Centered text</Center>
</template>
```

## Further Reading

- [HTML Spec: Non-conforming features](https://html.spec.whatwg.org/#non-conforming-features)
