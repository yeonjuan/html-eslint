---
title: require-explicit-size
description: Require explicit width and height attributes on img and iframe elements.
---

# require-explicit-size

This rule enforces that certain elements such as `img` and `iframe`, have explicitly defined width and height attributes.

## How to use

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/require-explicit-size": "error",
  },
};
```

## Rule Details

Examples of **incorrect** code for this rule:

```html,incorrect
<img src="/my-image.png">
<img src="/my-image.png" width="400">
<iframe src="/page"></iframe>
```

Examples of **correct** code for this rule:

```html,correct
<img src="/my-image.png" width="400" height="300">
<iframe src="/page" width="400" height="300"></iframe>
```

### Options

This rule has an object option:

- `"allowClass"`: An array of class names. If an element has one of these classes, it will be exempt from this rule.
- `"allowId"`: An array of IDs. If an element has one of these IDs, it will be exempt from this rule.
- `"allowSrcPatterns"`: An array of regular expression strings. An `img` or `iframe` is exempt if its non-empty `src` value matches any pattern.

```ts
"@html-eslint/require-explicit-size": ["error", {
  "allowClass": string[];
  "allowId": string[];
  "allowSrcPatterns": string[];
}]
```

Examples of **correct** code for the `{ "allowClass": ["foo"], "allowId": ["bar"] }` option:

```html,correct
<img class="foo">
<iframe id="bar"></iframe>
```

To exempt images hosted on `https://images.example.org/` while still checking local images, anchor the pattern to the start of the URL and include the slash after the hostname:

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/require-explicit-size": [
      "error",
      { allowSrcPatterns: ["^https://images\\.example\\.org/"] },
    ],
  },
};
```

## Further Reading

- [smashingmagazine - Setting Height And Width On Images Is Important Again](https://www.smashingmagazine.com/2020/03/setting-height-width-images-important-again/)
