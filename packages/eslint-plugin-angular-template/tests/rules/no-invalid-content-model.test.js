const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/no-invalid-content-model");

createRuleTester().run("no-invalid-content-model", rule, {
  valid: [
    {
      code: `<ul><li>x</li></ul>`,
    },
    {
      code: `<details>{{ content }}</details>`,
    },
    {
      code: `<details><ng-content></ng-content></details>`,
    },
    {
      code: `<ul><ng-content select="li"></ng-content></ul>`,
    },
    {
      code: `<ul><li *ngFor="let item of items">{{ item }}</li></ul>`,
    },
    {
      code: `<ul><ng-container *ngFor="let item of items"><li>x</li></ng-container></ul>`,
    },
    {
      code: `<ul><ng-container [ngTemplateOutlet]="items"></ng-container></ul>`,
    },
    {
      code: `<ul>@for (item of items; track item) { <li>{{ item }}</li> } @empty { <li>x</li> }</ul>`,
    },
    {
      code: `<details>@if (a) { <summary>a</summary> } @else { <summary>b</summary> }<p>x</p></details>`,
    },
    {
      code: `<ul>@let a = 1;<li>{{ a }}</li></ul>`,
    },
    {
      code: `<ul><app-item></app-item></ul>`,
    },
    {
      code: `<details [innerHTML]="content"></details>`,
    },
    {
      // A template is not rendered where it is defined
      code: `<ul><ng-template #item><div>x</div></ng-template></ul>`,
    },
    {
      // The component may render it elsewhere
      code: `<button><app-tooltip><a href="/">x</a></app-tooltip></button>`,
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
      code: `<button><input [type]="type" /></button>`,
    },
    {
      code: `<label for="a"><input [id]="id" /></label>`,
    },
    {
      code: `<p><svg><title>x</title></svg></p>`,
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
          endColumn: 9,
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
      code: `<ul><ng-content></ng-content><div>x</div></ul>`,
      errors: [{ message: "<div> is not allowed in <ul>." }],
    },
    {
      code: `<ul><div *ngIf="a">x</div><ng-container><p>x</p></ng-container></ul>`,
      errors: [
        { message: "<div> is not allowed in <ul>." },
        { message: "<p> is not allowed in <ul>." },
      ],
    },
    {
      code: `<ul>@if (a) { <div>x</div> } @else { <p>x</p> } @for (b of c; track b) { <b>x</b> } @empty { <i>x</i> }</ul>`,
      errors: [
        { message: "<div> is not allowed in <ul>." },
        { message: "<p> is not allowed in <ul>." },
        { message: "<b> is not allowed in <ul>." },
        { message: "<i> is not allowed in <ul>." },
      ],
    },
    {
      code: `<ul>@switch (a) { @case (1) { <div>x</div> } @default { <p>x</p> } } @defer { <b>x</b> } @placeholder { <i>x</i> }</ul>`,
      errors: [
        { message: "<div> is not allowed in <ul>." },
        { message: "<p> is not allowed in <ul>." },
        { message: "<b> is not allowed in <ul>." },
        { message: "<i> is not allowed in <ul>." },
      ],
    },
    {
      code: `<button>@if (a) { <span><a href="/">x</a></span> }</button>`,
      errors: [{ message: "<a> is not allowed inside <button>." }],
    },
    {
      code: `<app-foo><picture></picture></app-foo>`,
      errors: [{ message: "<picture> is missing <img>." }],
    },
  ],
});
