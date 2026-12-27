import { Linter } from "eslint";
import * as vueParser from "vue-eslint-parser";
import plugin from "../lib/index.js";
import { VueElementAdapter } from "../lib/adapters/element.js";

const code = "<template>\n<center>a</center>\n</template>";

/**
 * @param {string} code
 * @param {string} filename
 * @param {object} [languageOptions]
 */
function lint(code, filename, languageOptions = {}) {
  return new Linter().verify(
    code,
    [
      {
        files: ["**/*.vue", "**/*.js"],
        languageOptions,
        ...plugin.configs.recommended,
      },
    ],
    filename
  );
}

describe("eslint-plugin-vue", () => {
  test("configs should enable the rules", () => {
    expect(
      lint(code, "a.vue", { parser: vueParser }).map(({ ruleId }) => ruleId)
    ).toEqual(["@html-eslint/vue/no-obsolete-tags"]);
    expect(plugin.configs.all.plugins["@html-eslint/vue"]).toBe(plugin);
  });

  test("should report *.vue files parsed without vue-eslint-parser", () => {
    const messages = lint("const a = 1;", "a.vue");
    expect(messages).toHaveLength(Object.keys(plugin.rules).length);
    expect(messages[0].message).toContain("Use `vue-eslint-parser`");
  });

  test("should ignore other files parsed without vue-eslint-parser", () => {
    expect(lint("const a = 1;", "a.js")).toEqual([]);
  });
});

describe("VueElementAdapter", () => {
  /** @param {string} html */
  function createAdapter(html) {
    const text = `<template>${html}</template>`;
    const { ast } = vueParser.parseForESLint(text, { ecmaVersion: 2022 });
    const [node] = ast.templateBody.children;
    return { text, node, adapter: new VueElementAdapter(node, { text }) };
  }

  test("should describe the element", () => {
    const { text, node, adapter } = createAdapter('<p id="a">b</p>');
    expect(text.slice(...adapter.getRange())).toBe('<p id="a">b</p>');
    expect(text.slice(...adapter.getOpenStartRange())).toBe("<p");
    expect(adapter.getLocation()).toBe(node.loc);
    expect(adapter.getNode()).toBe(node);
  });

  test("should report the structure as unknown", () => {
    const { adapter } = createAdapter("<li>a</li>");
    expect(adapter.getParentContainer()?.isCustomElement).toBe(true);
    expect(adapter.getContentParent()).toBe(null);
    expect(adapter.getContentChildren()).toEqual([null]);
  });

  test("should describe the attributes", () => {
    const { text, adapter } = createAdapter(
      `<input type=a id="b" :hidden="true" :[c]="d" v-bind="e" @f="g" />`
    );
    const attributes = adapter.getAttributes();
    expect(
      attributes.map((attribute) => {
        const key = attribute.getKey();
        const value = attribute.getValue();
        return [
          key && text.slice(...key.getRange()),
          value && text.slice(...value.getRange()),
          value && value.getBooleanValue(),
          attribute.isSpread(),
        ];
      })
    ).toEqual([
      ["type", "a", null, false],
      ["id", "b", null, false],
      ["hidden", "true", true, false],
      [null, null, null, true],
      [null, null, null, true],
      [null, null, null, false],
    ]);
    expect(attributes[0].getLocation().start.column).toBe(17);
  });
});
