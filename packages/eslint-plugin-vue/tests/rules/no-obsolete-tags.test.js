import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/no-obsolete-tags.js";

const ruleTester = createRuleTester();

ruleTester.run("no-obsolete-tags", rule, {
  valid: [
    template("<div><h1>Heading</h1><p>{{ message }}</p></div>"),
    template('<component :is="view" /><slot name="font" />'),
    template("<template v-if='ok'><p>a</p></template>"),
    // Components
    template('<Center>Content</Center><Font size="large">Text</Font>'),
    template("<font is='vue:my-font'>Text</font>"),
    // Custom elements
    template("<custom-center>Content</custom-center>"),
    // SVG
    template("<svg><font /></svg>"),
    // Without <template>
    "<script setup>\nconst center = 1;\n</script>",
    '<template lang="pug">\ncenter text\n</template>',
    // The HTML in strings of the script
    "<template><p /></template>\n<script>\nexport default { a: '<center></center>' };\n</script>",
  ],
  invalid: [
    {
      code: template("<center>Text</center>"),
      errors: [
        {
          message: "Unexpected use of obsolete tag <center>",
          line: 2,
          column: 1,
        },
      ],
    },
    {
      code: template('<font v-if="a" color="red">Text</font>'),
      errors: [{ messageId: "unexpected", line: 2, column: 1 }],
    },
    {
      code: template(`<ul>
  <template v-for="i in list" :key="i">
    <li><big>{{ i }}</big></li>
  </template>
</ul>`),
      errors: [
        { messageId: "unexpected", data: { tag: "big" }, line: 4, column: 9 },
      ],
    },
    {
      code: template(
        "<MyComponent><template #a><tt>a</tt></template></MyComponent>"
      ),
      errors: [
        { messageId: "unexpected", data: { tag: "tt" }, line: 2, column: 27 },
      ],
    },
    {
      code: `<script setup lang="js">\nconst a = 1;\n</script>\n\n${template("<strike>a</strike>")}`,
      errors: [{ messageId: "unexpected", line: 6, column: 1 }],
    },
  ],
});
