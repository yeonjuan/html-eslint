---
title: no-trailing-spaces
description: Disallow trailing whitespace at the end of lines for cleaner code.
---

# no-trailing-spaces

This rule disallows trailing whitespace at the end of lines.

## How to use

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/no-trailing-spaces": "error",
  },
};
```

## Rule Details

Trailing spaces inside `<pre>`, `<xmp>` and `<textarea>` are not checked, because they are part of the content.
The rule also skips trailing spaces between the first and last backticks in each `<script>`, including backticks in comments, to preserve the content of JavaScript template literals.

Examples of **incorrect** code for this rule:

```html,incorrect
<div>••</div>
```

Examples of **correct** code for this rule:

```html,correct
<div></div>
```
