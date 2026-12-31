---
title: require-closing-tags
description: Require closing tags for all elements to ensure valid HTML structure.
---

# require-closing-tags

This rule enforces closing tags.

## How to use

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/require-closing-tags": "error",
  },
};
```

## Rule Details

Examples of **incorrect** code for this rule:

<!-- prettier-ignore -->
```html,incorrect
<div>
```

Examples of **correct** code for this rule:

<!-- prettier-ignore -->
```html,correct
<div></div>
```

Foreign elements such as `svg` and `math` can self-close:

<!-- prettier-ignore -->
```html,correct
<svg viewBox="0 0 24 24" />
<math />
```

### Options

This rule has an object option for [Void Elements](https://html.spec.whatwg.org/multipage/syntax.html#void-elements) and custom element patterns.

- `"selfClosing": "never"`: (default) disallow using self closing tag on [Void Elements](https://html.spec.whatwg.org/multipage/syntax.html#void-elements).

- `"selfClosing": "always"`: enforce using self closing tag on [Void Elements](https://html.spec.whatwg.org/multipage/syntax.html#void-elements).

- `"selfClosingCustomPatterns": []`: (default) disallow self-closing for custom tags.

- `"selfClosingCustomPatterns": ["-"]`: enforce self-closing for tags matching any of an array of strings representing regular expression pattern (e.g. tags including `-` in the name).

#### selfClosing : "never"

Examples of **incorrect** code for the `{ "selfClosing": "never"}` option:

<!-- prettier-ignore -->
```html,incorrect
<img />
<base />
```

Examples of **correct** code for the `{ "selfClosing": "never"}` option:

<!-- prettier-ignore -->
```html,correct
<img>
<base>
```

#### selfClosing : "always"

Examples of **incorrect** code for the `{ "selfClosing": "always" }` option:

<!-- prettier-ignore -->
```html,incorrect
<img>
<base>
```

Examples of **correct** code for the `{ "selfClosing": "always" }` option:

<!-- prettier-ignore -->
```html,correct
<img />
<base />
```

#### selfClosingCustomPatterns: ["-"]

Examples of **incorrect** code for the `{ "selfClosingCustomPatterns": ["-"] }` option:

<!-- prettier-ignore -->
```html,incorrect
<custom-tag> </custom-tag>
```

Examples of **correct** code for the `{ "selfClosingCustomPatterns": ["-"] }` option:

<!-- prettier-ignore -->
```html,correct
<custom-tag>children</custom-tag>
<custom-tag />
```

#### selfClosingCustomPatterns: []

Examples of **incorrect** code for the `{ "selfClosingCustomPatterns": [] }` option:

<!-- prettier-ignore -->
```html,incorrect
<custom-tag />
```

Examples of **correct** code for the `{ "selfClosingCustomPatterns": [] }` option:

<!-- prettier-ignore -->
```html,correct
<custom-tag> </custom-tag>
```

## Further Reading

- [Void Elements](https://html.spec.whatwg.org/multipage/syntax.html#void-elements)
