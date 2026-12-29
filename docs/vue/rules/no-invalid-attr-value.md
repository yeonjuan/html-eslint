---
title: vue/no-invalid-attr-value
description: Disallow invalid HTML attribute values in Vue templates.
---

# no-invalid-attr-value

This rule disallows attribute values which are invalid according to the HTML standard.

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
      "@html-eslint/vue/no-invalid-attr-value": "error",
    },
  },
];
```

## Rule Details

Attributes bound to a static value, such as `:type="'text'"`, are checked too.

Components, custom elements, and dynamic values are ignored.

### Options

- `allow`: An array of tag and attribute combinations to allow.
  - `tag` (required): The tag name to match (case-insensitive)
  - `attr` (required): The attribute name to match (case-insensitive)
  - `valuePattern` (optional): A regular expression for the values to allow. If omitted, all values are allowed.

```js
"@html-eslint/vue/no-invalid-attr-value": [
  "error",
  {
    allow: [
      { tag: "input", attr: "type", valuePattern: "^custom-.*$" },
    ],
  },
],
```

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <input type="invalid-type" />
  <button :type="'invalid'">Click</button>
  <img src="image.jpg" width="100px" />
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <input type="email" />
  <button :type="'submit'">Click</button>
  <img src="image.jpg" :width="100" />

  <!-- Dynamic values are ignored -->
  <input :type="type" />

  <!-- Components are ignored -->
  <MyButton type="primary" />
</template>
```

## Further Reading

- [HTML Spec](https://html.spec.whatwg.org)
