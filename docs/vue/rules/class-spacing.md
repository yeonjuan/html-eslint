---
title: vue/class-spacing
description: Disallow extra spacing in class attribute values in Vue templates.
---

# class-spacing

This rule disallows extra spacing in `class` attribute values.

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
      "@html-eslint/vue/class-spacing": "error",
    },
  },
];
```

## Rule Details

It reports leading and trailing spaces, and multiple spaces between class names. Static `class` attributes, and strings and arrays of strings bound with `:class` are checked. Dynamic values and object syntax are ignored.

This rule is auto-fixable using the `--fix` option.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <button class=" foo"></button>
  <button class="foo  bar "></button>
  <button :class="['foo ', bar]"></button>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <button class="foo bar"></button>
  <button :class="['foo', bar]"></button>
  <button :class="`foo  ${bar}`"></button>
</template>
```
