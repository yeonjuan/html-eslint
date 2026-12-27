# `@html-eslint/eslint-plugin-vue`

ESLint plugin providing HTML linting rules for Vue components.

## Installation

```bash
npm install --save-dev eslint @html-eslint/eslint-plugin-vue vue-eslint-parser
```

## Configuration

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

## Documentation

- [Getting Started](https://html-eslint.org/docs/vue/getting-started)
- [Rules](https://html-eslint.org/docs/vue/rules)

## License

MIT
