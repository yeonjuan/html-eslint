---
title: no-extra-spacing-text
description: Disallow unnecessary consecutive spaces in text content.
---

# no-extra-spacing-text

This rule disallows multiple consecutive spaces or tabs in text and comments.

## How to use

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/no-extra-spacing-text": "error",
  },
};
```

## Rule Details

[Whitespace in HTML is largely ignored](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Whitespace), so the purpose of this rule is to prevent unnecessary whitespace in text and comments, such as:

- Tab characters.
- Sequences of two or more consecutive whitespace characters.
- Whitespace at the end of a line.

When used with `--fix`, the rule will replace invalid whitespace with a single space.

Note:

- This rule ignores whitespace at the start of lines in order to not conflict with indentation rules. See [@html-eslint/indent](./indent).
- This rule strips whitespace from the end of lines, as does [@html-eslint/no-trailing-spaces](./no-trailing-spaces).
- Whitespace inside `<pre>`, `<xmp>` and `<textarea>` is not checked, because it is part of the content.
- This rule does **not** affect whitespace around attributes. See [@html-eslint/no-extra-spacing-attrs](./no-extra-spacing-attrs).

Examples of **incorrect** code for this rule:

```html,incorrect
<div foo   =   "   bar   "   >
  foo     bar
</div>
```

Examples of **correct** code for this rule:

```html,correct
<div foo="bar">
  foo bar
</div>
```

### Options

This rule has an object option:

- `"skip"`: skips whitespace-checking within the specified elements.
- `"skipComments"`: skips whitespace-checking within comments.

```ts
//...
"@html-eslint/no-extra-spacing-text": ["error", {
  "skip": Array<string>,
  "skipComments": boolean
}]
```

#### skip

You can specify a list of tag names in the `skip` option.
Whitespace-checking is not performed inside the specified tags, including nested elements (e.g. `<code><span>...</span></code>`).

Examples of **correct** code for the `{ "skip": ["code"] }` option:

<!-- prettier-ignore -->
```html
<div>
  Only short whitespace here.

  <code>    Any    kind    of   whitespace    here!    </code>
</div>
```

#### skipComments

When `true`, whitespace-checking is not performed within comments.
This is useful for comments used to visually separate sections of markup.

Examples of **correct** code for the `{ "skipComments": true }` option:

```html,correct
<!--=================
=        Title       =
==================-->
```
