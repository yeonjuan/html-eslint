const createRuleTester = require("../rule-tester");
const rule = require("../../lib/rules/no-invalid-content-model");

createRuleTester().run("no-invalid-content-model", rule, {
  valid: [
    {
      code: `<ul><li>x</li></ul>`,
    },
    {
      code: `<p>x {/* comment */} <a href="/">y</a></p>`,
    },
    {
      code: `<details>{children}</details>`,
    },
    {
      code: `<details>{children}<p>x</p></details>`,
    },
    {
      code: `<details {...props} />`,
    },
    {
      // Line breaks and comments are not passed as children
      code: `<details {...props}>
      </details>`,
    },
    {
      code: `<details {...props}>{/* comment */}</details>`,
    },
    {
      code: `<details children={content} />`,
    },
    {
      code: `<picture dangerouslySetInnerHTML={{ __html: html }} />`,
    },
    {
      code: `<ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>`,
    },
    {
      code: `<ul>{renderItems()}</ul>`,
    },
    {
      code: `<ul><Item /><Foo.Bar /><my-item /></ul>`,
    },
    {
      code: `<details><Summary /><p>x</p></details>`,
    },
    {
      code: `<details>{open && <summary>x</summary>}<p>x</p></details>`,
    },
    {
      code: `<details>{open ? <summary>a</summary> : <summary>b</summary>}</details>`,
    },
    {
      code: `<details><>{""}<summary>x</summary></><p>x</p></details>`,
    },
    {
      // Only one of them is rendered
      code: `<label>{a ? <input /> : <select />}</label>`,
    },
    {
      // The component may render it elsewhere
      code: `<button><Tooltip><a href="/">x</a></Tooltip></button>`,
    },
    {
      // The component decides where a prop is rendered
      code: `<p><Foo icon={<div />} /></p>`,
    },
    {
      // The function may wrap it
      code: `<ul>{render(<div />)}</ul>`,
    },
    {
      code: `<ul>{wrap(() => <div />)}</ul>`,
    },
    {
      // It is rendered in an unknown element
      code: `const Item = () => <li>x</li>;`,
    },
    {
      // It may be rendered in <dl>
      code: `const Row = () => <div><dt>x</dt><dd>y</dd></div>;`,
    },
    {
      // <head> is added by the framework
      code: `const Layout = () => <html><body>{children}</body></html>;`,
    },
    {
      // React moves them to <head>
      code: `<div><title>x</title><meta name="a" content="b" /></div>`,
    },
    {
      code: `<button><input type={type} /></button>`,
    },
    {
      code: `<button><input {...props} /></button>`,
    },
    {
      // The spread may override the attributes before it
      code: `<button><input type="text" {...props} /><video controls {...props} /></button>`,
    },
    {
      code: `<label htmlFor="a"><input id="b" {...props} /></label>`,
    },
    {
      // It may be a list box, which is allowed in <canvas>
      code: `<canvas><select {...props}></select></canvas>`,
    },
    {
      // It may be a drop-down box, which may have a <button>
      code: `<select multiple {...props}><button></button></select>`,
    },
    {
      code: `<button><video controls={false} /></button>`,
    },
    {
      code: `<label htmlFor="a"><input id={id} /></label>`,
    },
    {
      code: `<label htmlFor="a"><input id="a" /></label>`,
    },
    {
      code: `<time {...props}><b>x</b></time>`,
    },
    {
      code: `<ul>{null}{undefined}{false}{" "}<li /></ul>`,
    },
    {
      code: `<svg><title>x</title><a><text>x</text></a></svg>`,
    },
  ],
  invalid: [
    {
      code: `<p><div>x</div></p>`,
      errors: [
        {
          message: "<div> is not allowed in <p>.",
          line: 1,
          column: 5,
          endColumn: 8,
        },
      ],
    },
    {
      code: `<ul>text</ul>`,
      errors: [{ message: "Text is not allowed in <ul>." }],
    },
    {
      code: `<ul>{"text"}</ul>`,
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
      code: `<ul>{children}<div>x</div></ul>`,
      errors: [{ message: "<div> is not allowed in <ul>." }],
    },
    {
      code: `<ul>{items.map((item) => <div key={item} />)}</ul>`,
      errors: [{ message: "<div> is not allowed in <ul>." }],
    },
    {
      code: `<ul>{items?.map((item) => { if (item) { return <div />; } return <li />; })}</ul>`,
      languageOptions: {
        ecmaVersion: 2020,
        parserOptions: { ecmaVersion: 2020 },
      },
      errors: [{ message: "<div> is not allowed in <ul>." }],
    },
    {
      code: `<ul>{a && <div />}{b ? <p /> : null}<><b /></></ul>`,
      errors: [
        { message: "<div> is not allowed in <ul>." },
        { message: "<p> is not allowed in <ul>." },
        { message: "<b> is not allowed in <ul>." },
      ],
    },
    {
      code: `<ul><Fragment key="a"><p /></Fragment><React.Fragment><b /></React.Fragment></ul>`,
      errors: [
        { message: "<p> is not allowed in <ul>." },
        { message: "<b> is not allowed in <ul>." },
      ],
    },
    {
      code: `<p><a href={href}>{x && <div />}</a></p>`,
      errors: [{ message: "<div> is not allowed in <a>." }],
    },
    {
      code: `<a href={href}>{items.map((x) => <button>{x}</button>)}</a>`,
      errors: [{ message: "<button> is not allowed inside <a>." }],
    },
    {
      code: `<Foo><p><div /></p></Foo>`,
      errors: [{ message: "<div> is not allowed in <p>." }],
    },
    {
      code: `<Foo icon={<p><div /></p>} />`,
      errors: [{ message: "<div> is not allowed in <p>." }],
    },
    {
      code: `<button><video controls /></button>`,
      errors: [{ message: "<video> is not allowed inside <button>." }],
    },
    {
      // The spread can't override the attributes after it
      code: `<button><video {...props} controls /></button>`,
      errors: [{ message: "<video> is not allowed inside <button>." }],
    },
    {
      // A space is passed as children
      code: `<details {...props}> </details>`,
      errors: [{ message: "<details> is missing <summary>." }],
    },
    {
      code: `<label htmlFor="a"><input id="b" /></label>`,
      errors: [{ message: "<input> is not allowed inside <label>." }],
    },
  ],
});
