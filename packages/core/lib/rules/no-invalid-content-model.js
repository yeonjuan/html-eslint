/**
 * @import {ElementAdapter as StandardElement} from "html-standard"
 * @import {
 *   ElementAdapter,
 *   NoInvalidContentModelResult
 * } from "../types"
 */

import { element } from "html-standard";
import { getContentAttribute, hasContentAttribute } from "../utils/content";

/**
 * @type {{
 *   invalid: "invalid";
 * }}
 */
export const NO_INVALID_CONTENT_MODEL_MESSAGE_IDS = {
  invalid: "invalid",
};

/**
 * @param {ElementAdapter} adapter
 * @returns {ReturnType<ElementAdapter["getContentChildren"]>}
 */
function getChildren(adapter) {
  const children = adapter
    .getContentChildren()
    // The content of a slot is provided from outside.
    .map((child) =>
      child && !("text" in child) && child.getElementName() === "slot"
        ? null
        : child
    );
  return hasContentAttribute(adapter) ? [null, ...children] : children;
}

/**
 * @param {ElementAdapter} adapter
 * @returns {StandardElement<object>}
 */
function toStandardElement(adapter) {
  return {
    node: adapter.getNode(),
    name: adapter.getElementName(),
    attributes: { get: (key) => getContentAttribute(adapter, key) },
    children: () =>
      getChildren(adapter).map((child) => {
        if (child === null) {
          return null;
        }
        return "text" in child ? child.text : toStandardElement(child);
      }),
    *ancestors() {
      for (
        let parent = adapter.getContentParent();
        parent;
        parent = parent.getContentParent()
      ) {
        yield toStandardElement(parent);
      }
    },
  };
}

export function noInvalidContentModel() {
  return {
    /**
     * @param {ElementAdapter} adapter
     * @returns {NoInvalidContentModelResult}
     */
    checkElement(adapter) {
      const name = adapter.getElementName();
      const { content } = element(toStandardElement(adapter));
      /** @type {NoInvalidContentModelResult} */
      const result = [];

      const [contextError] = content.validateInContext().errors;
      if (contextError) {
        result.push({
          messageId: NO_INVALID_CONTENT_MODEL_MESSAGE_IDS.invalid,
          loc: adapter.getOpenStartLocation(),
          data: { reason: contextError.reason },
        });
      }

      // The tags of <head> and <body> may be omitted.
      if (name === "html") {
        return result;
      }

      const children = getChildren(adapter);
      for (const { index, reason } of content.validate().errors) {
        const child = index === null ? null : children[index];
        // The only content <head> requires is <title>, which is often provided
        // from elsewhere. There is a separate rule for it.
        if (!child && name === "head") {
          continue;
        }
        result.push({
          messageId: NO_INVALID_CONTENT_MODEL_MESSAGE_IDS.invalid,
          loc: !child
            ? adapter.getOpenStartLocation()
            : "text" in child
              ? child.loc
              : child.getOpenStartLocation(),
          data: { reason },
        });
      }
      return result;
    },
  };
}
