---
title: vue/getting-started
description: Getting started guide for @html-eslint/eslint-plugin-vue - installation and configuration.
---

# Getting Started

`@html-eslint/eslint-plugin-vue` is an ESLint plugin that checks the HTML in the `<template>` of Vue single-file components against the HTML standard. It can be used together with [eslint-plugin-vue](https://eslint.vuejs.org), which checks the Vue-specific parts.

## Contents

- [Installation](#installation)
- [Configuration](#configuration)
- [Disabling Rules in Templates](#disabling-rules-in-templates)
- [Limitations](#limitations)

## Installation

- npm

```console,Terminal
npm install --save-dev eslint @html-eslint/eslint-plugin-vue vue-eslint-parser
```

- yarn

```console,Terminal
yarn add -D eslint @html-eslint/eslint-plugin-vue vue-eslint-parser
```

## Configuration

### Manual Configuration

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
      "@html-eslint/vue/no-obsolete-tags": "error",
    },
  },
];
```

### Using Preset Configurations

The plugin provides two preset configurations:

- `recommended` - Enables all available rules with error severity
- `all` - Enables all available rules with error severity (currently identical to `recommended`)

```js
// eslint.config.js
import htmlVue from "@html-eslint/eslint-plugin-vue";
import vueParser from "vue-eslint-parser";

export default [
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
    },
    ...htmlVue.configs.recommended,
  },
];
```

### TypeScript

To lint components with `<script lang="ts">`, set the parser of the script in `parserOptions`:

```js
languageOptions: {
  parser: vueParser,
  parserOptions: {
    parser: "@typescript-eslint/parser",
  },
},
```

## Disabling Rules in Templates

ESLint doesn't recognize HTML comments such as `<!-- eslint-disable-next-line -->`. To use them in templates, set up `eslint-plugin-vue`, which supports them with its processor and the [vue/comment-directive](https://eslint.vuejs.org/rules/comment-directive.html) rule.

## Limitations

- Templates in other languages, such as `<template lang="pug">`, are not checked.
- Components, custom elements, and dynamic values such as `:type="type"` are ignored.
