/** Rule tester for @html-eslint/eslint-plugin-vue */

import { RuleTester } from "eslint";
import * as vueParser from "vue-eslint-parser";

export default function createRuleTester() {
  return new RuleTester({
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
      },
    },
  });
}

/**
 * Wraps the code in the `<template>` of a Vue file. The code starts at line 2.
 *
 * @param {string} code
 */
export function template(code) {
  return `<template>\n${code}\n</template>`;
}
