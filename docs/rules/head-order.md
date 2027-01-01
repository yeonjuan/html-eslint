---
title: head-order
description: >-
  Enforce optimal ordering of elements in the head tag for better performance
  and SEO.
---

# head-order

> Enforce optimal ordering of elements in `<head>`

The order of elements in the `<head>` tag can affect the (perceived) performance of a web page. This rule enforces the optimal ordering of `<head>` elements based on [capo.js](https://github.com/rviscomi/capo.js).

**Fixable:** This rule is automatically fixable using the `--fix` flag on the command line. When the fix would change the order of stylesheets (`<link rel="stylesheet">`, `<style>`) and synchronous `<script>` elements relative to each other, it is offered as a suggestion instead, because that order decides which styles win and what a script sees when it runs.

## How to use

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/head-order": "error",
  },
};
```

## Options

This rule has an optional object option with the following properties:

- `ignores`: An array of ignore pattern objects. Each object can have the following optional properties:
  - `tagPattern`: Regex pattern for tag names (e.g., `"^script$"`, `"^link$"`)
  - `attrKeyPattern`: Regex pattern for attribute keys (e.g., `"^rel$"`, `"^data-"`)
  - `attrValuePattern`: Regex pattern for attribute values (e.g., `"analytics"`, `"^https://cdn"`)
- `enforceMetaOrder` (default `false`): Also enforce the order of the elements in the **META** category: `<meta http-equiv="Content-Security-Policy">`, then `<meta charset>`, then `<meta name="viewport">`, then `<base>`, then the other critical `http-equiv` meta tags.

All specified patterns within an ignore object must match (AND condition) for an element to be ignored.

```js,.eslintrc.js
module.exports = {
  rules: {
    "@html-eslint/head-order": [
      "error",
      {
        ignores: [
          // Ignore all script tags
          { tagPattern: "^script$" },
          // Ignore link tags with rel="preconnect" containing "cdn" in the value
          {
            tagPattern: "^link$",
            attrKeyPattern: "^rel$",
            attrValuePattern: "cdn",
          },
        ],
      },
    ],
  },
};
```

## Rule Details

This rule enforces that elements within the `<head>` tag follow the optimal loading order for web performance. Elements are categorized and should appear in this order (from highest to lowest priority):

1. **META** (weight: 10) - Critical meta tags (`<base>`, `<meta charset>`, `<meta name="viewport">`, critical `http-equiv` meta tags)
2. **TITLE** (weight: 9) - The `<title>` element
3. **PRECONNECT** (weight: 8) - `<link rel="preconnect">`
4. **ASYNC_SCRIPT** (weight: 7) - `<script src="..." async>`
5. **IMPORT_STYLES** (weight: 6) - `<style>` elements with `@import`
6. **SYNC_SCRIPT** (weight: 5) - Synchronous `<script>` elements (inline or blocking external scripts)
7. **SYNC_STYLES** (weight: 4) - `<link rel="stylesheet">` and inline `<style>` (without `@import`)
8. **PRELOAD** (weight: 3) - `<link rel="preload">`
9. **DEFER_SCRIPT** (weight: 2) - `<script src="..." defer>` and `<script type="module">`
10. **PREFETCH_PRERENDER** (weight: 1) - `<link rel="prefetch">`, `<link rel="dns-prefetch">`, `<link rel="prerender">`
11. **OTHER** (weight: 0) - Everything else

Examples of **incorrect** code for this rule:

```html
<!-- ✗ BAD: title should come before preconnect -->
<head>
  <meta charset="UTF-8" />
  <link rel="preconnect" href="https://example.com" />
  <title>Page Title</title>
</head>
```

```html
<!-- ✗ BAD: meta charset should come before title -->
<head>
  <title>Page Title</title>
  <meta charset="UTF-8" />
</head>
```

```html
<!-- ✗ BAD: stylesheet should come before preload -->
<head>
  <meta charset="UTF-8" />
  <title>Page Title</title>
  <link rel="preload" href="font.woff" as="font" />
  <link rel="stylesheet" href="styles.css" />
</head>
```

Examples of **correct** code for this rule:

```html
<!-- ✓ GOOD: optimal order -->
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Page Title</title>
  <link rel="preconnect" href="https://example.com" />
  <script src="script.js" async></script>
  <style>
    @import url("styles.css");
  </style>
  <script>
    console.log("sync script");
  </script>
  <link rel="stylesheet" href="styles.css" />
  <link rel="preload" href="font.woff" as="font" />
  <script src="deferred.js" defer></script>
  <link rel="prefetch" href="next-page.html" />
</head>
```

```html
<!-- ✓ GOOD: base comes before title (both are META category) -->
<head>
  <base href="/" />
  <meta charset="UTF-8" />
  <title>Page Title</title>
</head>
```

### With `ignores` option

#### Example 1: Ignore all script tags

```html
<!-- ✓ GOOD: all scripts are ignored, other elements follow optimal order -->
<head>
  <meta charset="UTF-8" />
  <title>Page Title</title>
  <link rel="stylesheet" href="styles.css" />
  <script src="analytics.js" defer></script>
  <!-- script position is ignored -->
  <script src="app.js"></script>
  <!-- script position is ignored -->
</head>
```

With configuration:

```js,.eslintrc.js
{
  ignores: [{ tagPattern: "^script$" }];
}
```

#### Example 2: Ignore scripts with specific src (AND condition)

```html
<!-- ✓ GOOD: only analytics scripts are ignored -->
<head>
  <meta charset="UTF-8" />
  <title>Page Title</title>
  <script src="async.js" async></script>
  <!-- follows optimal order -->
  <script src="analytics.js"></script>
  <!-- ignored: matches both tagPattern AND attrValuePattern -->
</head>
```

With configuration:

```js,.eslintrc.js
{
  ignores: [{ tagPattern: "^script$", attrValuePattern: "analytics" }];
}
```

#### Example 3: Multiple ignore patterns

```html
<!-- ✓ GOOD: analytics scripts and cdn preconnect links are ignored -->
<head>
  <meta charset="UTF-8" />
  <title>Page Title</title>
  <link rel="stylesheet" href="styles.css" />
  <script src="analytics.js"></script>
  <!-- ignored -->
  <link rel="preconnect" href="https://cdn.example.com" />
  <!-- ignored -->
</head>
```

With configuration:

```js,.eslintrc.js
{
  ignores: [
    { tagPattern: "^script$", attrValuePattern: "analytics" },
    { tagPattern: "^link$", attrValuePattern: "cdn" },
  ];
}
```

### With `enforceMetaOrder` option

By default, the elements of the **META** category can be in any order. With `enforceMetaOrder: true`, the rule also enforces this order inside the category:

1. `<meta http-equiv="Content-Security-Policy">` - a late CSP meta tag disables the preload scanner
2. `<meta charset>` (or `<meta http-equiv="content-type">`) - the character encoding must be declared in the first 1024 bytes
3. `<meta name="viewport">` - prevents layout shifts on mobile
4. `<base>` - affects every relative URL after it
5. Other critical `http-equiv` meta tags

```html
<!-- ✗ BAD: charset should come before viewport -->
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta charset="UTF-8" />
  <title>Page Title</title>
</head>
```

```html
<!-- ✓ GOOD -->
<head>
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'" />
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <base href="/" />
  <title>Page Title</title>
</head>
```

With configuration:

```js,.eslintrc.js
{
  enforceMetaOrder: true;
}
```

## Why?

The order of elements in the `<head>` affects how quickly a browser can start rendering a page and how soon users can interact with it:

- **Critical metadata** (`charset`, `viewport`) should come first so the browser knows how to interpret the document
- **Title** should come early for accessibility and SEO
- **Preconnect** links should come before resources that use those connections
- **Async scripts** can start downloading early without blocking rendering
- **Synchronous scripts and styles** should be positioned to minimize render-blocking
- **Preloads** should come after render-critical resources
- **Deferred scripts** and **prefetch** resources have lower priority

Following this order can improve Core Web Vitals metrics like First Contentful Paint (FCP) and Largest Contentful Paint (LCP).

## Further Reading

- [capo.js - Get your `<head>` in order](https://github.com/rviscomi/capo.js)
- [CT.css - Let's take a look at your `<head>`](https://csswizardary.com/ct/)
- [Vitaly Friedman - Nordic.js 2022](https://youtu.be/uqLl-Yew2o8?t=2873)
