import createRuleTester from "../rule-tester.js";
import rule from "../../lib/rules/no-invalid-content-model.js";

createRuleTester().run("no-invalid-content-model", rule, {
  valid: [
    {
      code: `<ul><li>x</li></ul>`,
    },
    {
      code: `<details>{@render children()}</details>`,
    },
    {
      code: `<details>{@html content}<p>x</p></details>`,
    },
    {
      code: `<details><slot /></details>`,
    },
    {
      code: `<ul><slot name="items" /></ul>`,
    },
    {
      code: `<ul>{#each items as item}<li>{item}</li>{:else}<li>empty</li>{/each}</ul>`,
    },
    {
      code: `<details>{#if a}<summary>a</summary>{:else}<summary>b</summary>{/if}<p>x</p></details>`,
    },
    {
      code: `<ul><Item /><svelte:element this={tag} /><my-item></my-item></ul>`,
    },
    {
      code: `<details><Summary /><p>x</p></details>`,
    },
    {
      // The component may render it elsewhere
      code: `<button><Tooltip><a href="/">x</a></Tooltip></button>`,
    },
    {
      // A snippet is not rendered where it is defined
      code: `<ul>{#snippet row()}<div>x</div>{/snippet}{@render row()}</ul>`,
    },
    {
      // It is rendered in an unknown element
      code: `<li>x</li>`,
    },
    {
      // It may be rendered in <dl>
      code: `<div><dt>x</dt><dd>y</dd></div>`,
    },
    {
      code: `<svelte:head><title>x</title></svelte:head>`,
    },
    {
      code: `<details bind:innerHTML={html} contenteditable></details>`,
    },
    {
      code: `<button><input {type} /><input {...props} /></button>`,
    },
    {
      // The spread may override the attributes before it
      code: `<button><input type="text" {...props} /></button>`,
    },
    {
      code: `<ul><!-- comment --></ul>`,
    },
  ],
  invalid: [
    {
      code: `<ul><div>x</div></ul>`,
      errors: [
        {
          message: "<div> is not allowed in <ul>.",
          line: 1,
          column: 5,
          endColumn: 10,
        },
      ],
    },
    {
      code: `<ul>text</ul>`,
      errors: [{ message: "Text is not allowed in <ul>." }],
    },
    {
      code: `<details><p>x</p></details>`,
      errors: [
        {
          message:
            "<p> is not allowed at this position in <details>, expected <summary>.",
        },
      ],
    },
    {
      // Never allowed, whatever the dynamic children are
      code: `<ul>{@render children()}<div>x</div></ul>`,
      errors: [{ message: "<div> is not allowed in <ul>." }],
    },
    {
      code: `<ul>{#if a}<div>x</div>{:else if b}<p>x</p>{:else}<b>x</b>{/if}</ul>`,
      errors: [
        { message: "<div> is not allowed in <ul>." },
        { message: "<p> is not allowed in <ul>." },
        { message: "<b> is not allowed in <ul>." },
      ],
    },
    {
      code: `<ul>{#await a}<div>x</div>{:then b}<p>x</p>{:catch c}<b>x</b>{/await}{#key k}<i>x</i>{/key}</ul>`,
      errors: [
        { message: "<div> is not allowed in <ul>." },
        { message: "<p> is not allowed in <ul>." },
        { message: "<b> is not allowed in <ul>." },
        { message: "<i> is not allowed in <ul>." },
      ],
    },
    {
      code: `<button>{#if a}<span><a href="/">x</a></span>{/if}</button>`,
      errors: [{ message: "<a> is not allowed inside <button>." }],
    },
    {
      code: `<Foo><picture></picture></Foo>`,
      errors: [{ message: "<picture> is missing <img>." }],
    },
  ],
});
