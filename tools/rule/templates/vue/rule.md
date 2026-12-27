---
title: vue/{ruleName}
description: FILL ME
---

# {ruleName}

## How to use

```js,eslint.config.js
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
      "@html-eslint/vue/{ruleName}": "error",
    },
  },
];
```

## Rule Details
