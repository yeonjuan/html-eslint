---
title: vue/no-obsolete-attrs
description: Disallow obsolete HTML attributes in Vue templates.
---

# no-obsolete-attrs

This rule disallows the use of obsolete attributes in Vue templates and suggests alternatives.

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
      "@html-eslint/vue/no-obsolete-attrs": "error",
    },
  },
];
```

## Rule Details

Common obsolete attributes include presentational attributes like `align`, `bgcolor`, and `border`. Attributes bound to a static value are checked too.

Components, custom elements, and dynamic values are ignored.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <table align="center" bgcolor="#ffffff"></table>
  <img src="image.jpg" :border="0" />
  <a name="anchor">Link</a>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <table style="background-color: #ffffff"></table>
  <img src="image.jpg" style="border: 0" />
  <a id="anchor">Link</a>

  <!-- Components are ignored -->
  <MyTable align="center" />
</template>
```

## Further Reading

- [HTML Spec: Non-conforming features](https://html.spec.whatwg.org/#non-conforming-features)
