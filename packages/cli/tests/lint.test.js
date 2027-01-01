const lint = require("../lib/lint");

test("reports an enabled rule", () => {
  const config = {
    rules: {
      "@html-eslint/require-img-alt": "warn",
      "@html-eslint/require-lang": "off",
    },
  };

  expect(lint("<html><img></html>", config)).toEqual([
    expect.objectContaining({
      ruleId: "@html-eslint/require-img-alt",
      severity: 1,
    }),
  ]);
});

test("checks style rules only when requested", () => {
  const config = {
    rules: {
      "@html-eslint/no-trailing-spaces": 2,
    },
  };
  const code = "<div></div> \n";

  expect(lint(code, config)).toEqual([]);
  expect(lint(code, config, true)).toEqual([
    expect.objectContaining({
      ruleId: "@html-eslint/no-trailing-spaces",
      severity: 2,
    }),
  ]);
});

test("passes options to rules", () => {
  const config = {
    rules: {
      "@html-eslint/require-img-alt": ["error", { substitute: ["title"] }],
    },
  };

  expect(lint('<img title="Description">\n<img>', config)).toEqual([
    expect.objectContaining({
      ruleId: "@html-eslint/require-img-alt",
      severity: 2,
      line: 2,
    }),
  ]);
});
