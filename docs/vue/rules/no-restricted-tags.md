---
title: vue/no-restricted-tags
description: Disallow specified tags in Vue templates.
---

# no-restricted-tags

This rule disallows the use of specified tags in Vue templates.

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
      "@html-eslint/vue/no-restricted-tags": [
        "error",
        {
          tagPatterns: ["^marquee$", "^OldButton$"],
          message: "Use another element.",
        },
      ],
    },
  },
];
```

## Rule Details

Components can be restricted too, by the name written in the template.

### Options

This rule takes an array of option objects.

- `tagPatterns`: An array of regular expression patterns for tag names.
- `message` (optional): A custom error message to be shown when the rule is triggered.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <marquee>Text</marquee>
  <OldButton>Click</OldButton>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <p>Text</p>
  <NewButton>Click</NewButton>
</template>
```
