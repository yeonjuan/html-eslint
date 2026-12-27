---
title: prefer-script-in-head
description: >-
  Enforce placing non-blocking scripts in the head tag, so that browsers can
  discover and fetch them earlier.
---

# prefer-script-in-head

> Enforce placing `defer`, `async` and `module` scripts in `<head>`

**Fixable:** This rule is automatically fixable using the `--fix` flag on the command line.

## How to use

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/prefer-script-in-head": "error",
  },
};
```

## Rule Details

Scripts used to be placed at the end of the `<body>` so that they don't block parsing. Scripts with `defer`, `async` or `type="module"` are fetched without blocking the parser, so they can be placed in the `<head>`, where the browser discovers them earlier.

Examples of **incorrect** code for this rule:

```html,incorrect
<html>
  <head>
    <title>Page</title>
  </head>
  <body>
    <h1>Hello</h1>
    <script type="module" src="app.js"></script>
    <script defer src="vendor.js"></script>
    <script async src="analytics.js"></script>
  </body>
</html>
```

Examples of **correct** code for this rule:

```html,correct
<html>
  <head>
    <title>Page</title>
    <script type="module" src="app.js"></script>
    <script defer src="vendor.js"></script>
    <script async src="analytics.js"></script>
  </head>
  <body>
    <h1>Hello</h1>
    <script src="legacy.js"></script>
  </body>
</html>
```

The rule does not report:

- Scripts that block parsing, including inline scripts with `defer` or `async`. These attributes have no effect without `src`, unless the script is a module.
- Scripts in `<template>`, `<noscript>`, `<svg>` and `<math>`.
- Scripts in files or templates without a `<body>`, such as partials.

### Automatic fixes

`defer` and `module` scripts are moved to the end of the `<head>`. They still run after the document is parsed, in the same order.

The rule only offers an editor suggestion when moving the script can change how the page works:

- An `async` script can run before the `<body>` is parsed once it is in the `<head>`. The suggestion also replaces `async` with `defer`, or removes `async` when the script is a module or already has `defer`.
- A script after a template expression, such as a Handlebars or PHP tag, may be rendered conditionally.

There is no fix when the `<head>` or its end tag is missing, or for modules when the `<body>` has an import map, which should come before the modules. In that case, move the import map to the `<head>` first.

## Further Reading

- [MDN: `<script>` element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
