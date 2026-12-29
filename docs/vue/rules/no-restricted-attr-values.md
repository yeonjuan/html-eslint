---
title: vue/no-restricted-attr-values
description: Disallow specified attribute values in Vue templates.
---

# no-restricted-attr-values

This rule disallows the use of specified attribute values in Vue templates.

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
      "@html-eslint/vue/no-restricted-attr-values": [
        "error",
        {
          attrPatterns: ["^class$"],
          attrValuePatterns: ["^foo$"],
          message: "Do not use the foo class.",
        },
      ],
    },
  },
];
```

## Rule Details

Static attributes and attributes bound to a static value are checked. Dynamic values are ignored.

### Options

This rule takes an array of option objects.

- `attrPatterns`: An array of regular expression patterns for attribute names.
- `attrValuePatterns`: An array of regular expression patterns for attribute values.
- `message` (optional): A custom error message to be shown when the rule is triggered.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <div class="foo"></div>
  <div :class="'foo'"></div>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <div class="bar"></div>
  <div :class="foo"></div>
</template>
```
