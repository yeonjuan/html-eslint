---
title: vue/no-ineffective-attrs
description: Disallow HTML attributes that have no effect in their context in Vue templates.
---

# no-ineffective-attrs

This rule disallows HTML attributes that have no effect in their context. They may indicate errors or unnecessary code.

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
      "@html-eslint/vue/no-ineffective-attrs": "error",
    },
  },
];
```

## Rule Details

Components, custom elements, and elements with `v-bind="attrs"` are ignored.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <!-- multiple has no effect on checkbox inputs -->
  <input type="checkbox" multiple />

  <!-- target needs href to work -->
  <a target="_blank">Open</a>

  <!-- form* attributes only work with type="submit" -->
  <button type="button" formaction="/submit">Submit</button>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <input type="email" multiple />
  <a :href="url" target="_blank">Open</a>
  <button type="submit" formaction="/submit">Submit</button>

  <!-- Dynamic values are ignored -->
  <input :type="type" multiple />
</template>
```

## Further Reading

- [HTML Spec](https://html.spec.whatwg.org)
