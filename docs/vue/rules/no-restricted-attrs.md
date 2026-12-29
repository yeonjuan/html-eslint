---
title: vue/no-restricted-attrs
description: Disallow specified attributes in Vue templates.
---

# no-restricted-attrs

This rule disallows the use of specified attributes in Vue templates.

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
      "@html-eslint/vue/no-restricted-attrs": [
        "error",
        {
          tagPatterns: ["^div$", "^img$"],
          attrPatterns: ["^data-.*"],
          message: "Do not use data-* attributes.",
        },
      ],
    },
  },
];
```

## Rule Details

Static attributes and attributes bound with `v-bind` are checked. The options are also applied to components and custom elements, by the name written in the template.

### Options

This rule takes an array of option objects.

- `tagPatterns`: An array of regular expression patterns for tag names.
- `attrPatterns`: An array of regular expression patterns for attribute names.
- `message` (optional): A custom error message to be shown when the rule is triggered.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <div data-name="foo"></div>
  <img :data-name="name" />
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <div id="foo"></div>
  <p data-name="foo"></p>
</template>
```
