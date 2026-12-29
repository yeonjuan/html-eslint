---
title: vue/no-duplicate-class
description: Disallow duplicate class names in Vue templates.
---

# no-duplicate-class

This rule disallows duplicate class names in `class` attributes.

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
      "@html-eslint/vue/no-duplicate-class": "error",
    },
  },
];
```

## Rule Details

Static `class` attributes, and strings and arrays of strings bound with `:class` are checked. Dynamic values and object syntax are ignored. The `class` and `:class` attributes are not compared with each other.

This rule is auto-fixable using the `--fix` option.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <div class="btn primary btn"></div>
  <div :class="'btn btn'"></div>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <div class="btn primary"></div>
  <div :class="['btn', primary]"></div>
</template>
```
