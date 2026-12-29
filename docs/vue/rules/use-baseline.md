---
title: vue/use-baseline
description: Enforce baseline browser-compatible features in Vue templates.
---

# use-baseline

This rule checks whether HTML elements and attributes are [baseline](https://github.com/web-platform-dx/web-features) features, to avoid features which are not widely supported by browsers.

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
      "@html-eslint/vue/use-baseline": "error",
    },
  },
];
```

## Rule Details

Components, custom elements, and dynamic values are ignored.

### Options

- `available` (default: `"widely"`): The required availability.
  - `"widely"`: Features that are widely available
  - `"newly"`: Features that are newly available
  - `number`: Features that became available by the year (e.g., `2019`)

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <div contenteditable="plaintext-only"></div>
  <input type="week" />
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <div id="foo"></div>
  <input type="number" />
  <CustomComponent popovertarget="foo" />
</template>
```
