---
title: vue/require-attrs
description: Require specified attributes on elements in Vue templates.
---

# require-attrs

This rule requires specified attributes to be present on matching elements.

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
      "@html-eslint/vue/require-attrs": ["error", { tag: "img", attr: "alt" }],
    },
  },
];
```

## Rule Details

An attribute bound to a dynamic value counts as present, but its value is not checked. Components are ignored.

Elements with `v-bind="attrs"` are skipped unless the attribute is written after it, since it may add or override the attribute.

### Options

This rule takes an array of option objects.

- `tag`: The tag name to check.
- `attr`: The name of the required attribute.
- `value` (optional): The value the attribute must have.
  - A string requires that exact value.
  - `true` requires a bare attribute (`disabled`) or `:disabled="true"`.
  - `false` requires `:disabled="false"`.
- `message` (optional): A custom error message.
- `conditions` (optional): An array of conditions that must all be met for the attribute to be required.
  - `attr`: The name of the attribute to test.
  - `kind`: `"present"`, `"absent"`, `"equal"`, or `"not-equal"`.
  - `value`: The value to compare with, for `"equal"` and `"not-equal"`.

When `value` is set, this rule is auto-fixable using the `--fix` option.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <img src="image.jpg" />
  <img v-bind:src="src" />
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <img src="image.jpg" alt="" />
  <img :src="src" :alt="alt" />
  <img v-bind="attrs" />
</template>
```
