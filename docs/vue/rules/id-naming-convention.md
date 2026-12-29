---
title: vue/id-naming-convention
description: Enforce consistent naming convention for id attributes in Vue templates.
---

# id-naming-convention

This rule enforces a consistent naming convention for `id` attribute values.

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
      "@html-eslint/vue/id-naming-convention": "error",
    },
  },
];
```

## Rule Details

Dynamic values are ignored.

### Options

- `"snake_case"` (default): Enforce snake_case format.
- `"camelCase"`: Enforce camelCase format.
- `"PascalCase"`: Enforce PascalCase format.
- `"kebab-case"`: Enforce kebab-case format.
- `"regex", { "pattern": "^my-regex$", "flags": "i" }`: Enforce a format defined by a custom regex. The `flags` option is optional.

## Examples

Examples of **incorrect** code for this rule:

```html,incorrect
<template>
  <div id="fooBar"></div>
  <div :id="'foo-bar'"></div>
</template>
```

Examples of **correct** code for this rule:

```html,correct
<template>
  <div id="foo_bar"></div>
  <div :id="dynamicId"></div>
</template>
```

## Further Reading

- [Wiki - Naming convention](<https://en.wikipedia.org/wiki/Naming_convention_(programming)>)
