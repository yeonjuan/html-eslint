import createRuleTester, { template } from "../rule-tester.js";
import rule from "../../lib/rules/require-li-container.js";

const ruleTester = createRuleTester();

ruleTester.run("require-li-container", rule, {
  valid: [
    template("<ul><li>a</li></ul><ol><li>a</li></ol><menu><li>a</li></menu>"),
    template(
      '<ul><template v-for="i in a" :key="i"><li>a</li></template></ul>'
    ),
    // The container is unknown
    template("<li>a</li>"),
    '<template v-if="a"><li>a</li></template>',
    template('<li v-if="a">a</li>'),
    template("<MyList><li>a</li></MyList><my-list><li>a</li></my-list>"),
    template("<MyList><template #items><li>a</li></template></MyList>"),
    template('<component :is="tag"><li>a</li></component>'),
    template('<transition-group tag="ul"><li>a</li></transition-group>'),
    template("<div><transition><li>a</li></transition></div>"),
    template("<div><Li>a</Li></div>"),
  ],
  invalid: [
    {
      code: template('<div><li v-for="i in a">a</li></div>'),
      errors: [{ messageId: "invalid", line: 2, column: 6 }],
    },
    {
      code: template(
        '<div><template v-if="a"><template v-for="i in a"><li>a</li></template></template></div>'
      ),
      errors: [{ messageId: "invalid", line: 2, column: 50 }],
    },
  ],
});
