/**
 * @import {AttributeAdapter} from "@html-eslint/core"
 * @import {SvelteAttribute} from "../../types"
 */

import { createAttributeKeyAdapter } from "../attribute-key/factory";
import { createAttributeValueAdapter } from "../attribute-value/factory";
import { SvelteEmptyAttributeValueAdapter } from "../attribute-value/svelte-empty";

/** @implements {AttributeAdapter} */
export class SvelteAttributeAttributeAdapter {
  /** @param {SvelteAttribute} node */
  constructor(node) {
    this.node = node;
  }

  getKey() {
    return createAttributeKeyAdapter(this.node.key);
  }

  getValue() {
    if (this.node.value.length === 1) {
      const first = this.node.value[0];

      return createAttributeValueAdapter(first);
    }
    // `alt` and `alt=""` both have no value nodes, but only `alt` is boolean.
    if (this.node.value.length === 0 && !this.node.boolean) {
      return new SvelteEmptyAttributeValueAdapter(this.node);
    }
    return null;
  }

  isSpread() {
    return false;
  }

  getLocation() {
    return this.node.loc;
  }
}
