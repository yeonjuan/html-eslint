---
title: angular-template/no-invalid-content-model
description: "Disallow elements and text where the content model of HTML doesn't allow them in Angular templates."
---

# no-invalid-content-model

This rule disallows elements and text where the [content model](https://html.spec.whatwg.org/multipage/dom.html#content-models) of HTML doesn't allow them.

## Why?

Browsers repair invalid nesting while parsing HTML, so the result is not what was written. For example, a `<div>` ends the `<p>` it is in. It also breaks hydration of server rendered pages, and may confuse assistive technologies.

## How to use

```js
// eslint.config.js (flat config)
import angularTemplate from "@html-eslint/eslint-plugin-angular-template";
import templateParser from "@angular-eslint/template-parser";

export default [
  {
    files: ["**/*.html"],
    languageOptions: {
      parser: templateParser,
    },
    plugins: {
      "@html-eslint/angular-template": angularTemplate,
    },
    rules: {
      "@html-eslint/angular-template/no-invalid-content-model": "error",
    },
  },
];
```

## Rule Details

It reports:

- Elements and text which are not allowed in their parent.
- Children in the wrong order, and missing required children.
- Elements which are not allowed inside one of their ancestors, such as a link in a `<button>`.

What can't be determined statically is not reported:

- `{{ expression }}`, `<ng-content>`, `<ng-template>` and `[innerHTML]`.
- Components and custom elements, both as a child and as a parent.
- Restrictions of elements outside of the template.

Elements in `<ng-container>`, structural directives (e.g. `*ngIf`) and control flow blocks (e.g. `@if`) are checked, since they are rendered in place.

When some of the children are not known, the others are still reported if they are never allowed in the parent, but not for their order or for missing children.

Examples of **incorrect** code for this rule:

```html,incorrect
<p>
  <div>text</div>
</p>

<ul>
  @for (item of items; track item.id) {
    <div>{{ item.label }}</div>
  }
</ul>
```

Examples of **correct** code for this rule:

```html,correct
<ul>
  <ng-content></ng-content>
  <app-item></app-item>
  <li>item</li>
</ul>

<details>
  <ng-content select="summary"></ng-content>
  <p>text</p>
</details>
```

## Further Reading

- [HTML Standard - Content models](https://html.spec.whatwg.org/multipage/dom.html#content-models)
- [MDN - Content categories](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Content_categories)
