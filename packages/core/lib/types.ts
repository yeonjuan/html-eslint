import type { Range, SourceLocation } from "@html-eslint/types";

export interface ElementAdapter {
  getElementName(): string;
  getAttributes(): AttributeAdapter[];
  getLocation(): SourceLocation;
  getRange(): Range;
  getOpenStartLocation(): SourceLocation;
  getOpenStartRange(): Range;
  /**
   * Describes the nearest enclosing element, or `null` when there is none (e.g.
   * the element is at the document root). `isCustomElement` is `true` when that
   * ancestor is a custom component/element (or could not be statically
   * resolved, e.g. a JSX/Svelte/Angular component boundary) whose eventual
   * rendered output can't be verified, so structural rules should treat it
   * leniently.
   */
  getParentContainer(): { name: string; isCustomElement: boolean } | null;
  /** The underlying AST node, to compare elements by identity. */
  getNode(): object;
  /**
   * The element whose content this element is rendered in, or `null` when that
   * can't be resolved statically. Unlike `getParentContainer()`, it doesn't
   * look through anything which may render the element elsewhere or not at
   * all.
   */
  getContentParent(): ElementAdapter | null;
  /**
   * The rendered children. `null` stands for any number of nodes which can't be
   * resolved statically. When only some of the children are rendered, such as
   * the branches of a condition, `null` precedes all of them.
   */
  getContentChildren(): Array<ElementAdapter | ContentText | null>;
}

export interface ContentText {
  text: string;
  loc: SourceLocation;
}

export interface AttributeAdapter {
  getKey(): AttributeKeyAdapter | null;
  getValue(): AttributeValueAdapter | null;
  getLocation(): SourceLocation;
  /**
   * Whether the attribute spreads an unknown set of attributes (e.g. JSX
   * `{...props}`, Svelte `{...props}`).
   */
  isSpread(): boolean;
}

export interface AttributeValueAdapter {
  getValue(): string | null;
  hasExpression(): boolean;
  /**
   * Value of a statically written boolean (e.g. JSX/Svelte `attr={true}`),
   * `null` when the value is not a boolean.
   */
  getBooleanValue(): boolean | null;
  getLocation(): SourceLocation;
  getRange(): Range;
}

export interface AttributeKeyAdapter {
  getValue(): string;
  hasExpression(): boolean;
  getLocation(): SourceLocation;
  getRange(): Range;
}

export interface NoInvalidAttrValueOptions {
  allow?: Array<{
    tag: string;
    attr: string;
    valuePattern?: string;
  }>;
}

export type NoInvalidAttrValueResult = Array<{
  messageId: "invalid";
  loc: SourceLocation;
  data: {
    value: string;
    attr: string;
    element: string;
    suggestion: string;
  };
}>;

export type NoInvalidContentModelResult = Array<{
  messageId: "invalid";
  loc: SourceLocation;
  data: {
    reason: string;
  };
}>;

export interface UseBaselineOptions {
  available: "widely" | "newly" | number;
}

export type UseBaselineResult = Array<
  | {
      messageId: "noBaselineElement";
      loc: SourceLocation;
      data: {
        element: string;
        availability: string;
      };
    }
  | {
      messageId: "notBaselineElementAttribute";
      loc: SourceLocation;
      data: {
        element: string;
        attr: string;
        availability: string;
      };
    }
  | {
      messageId: "notBaselineGlobalAttribute";
      loc: SourceLocation;
      data: {
        attr: string;
        availability: string;
      };
    }
>;

export type NoIneffectiveAttrsResult = Array<{
  messageId: "ineffective";
  loc: SourceLocation;
  data: {
    message: string;
  };
}>;

export type NoObsoleteTagsResult = Array<{
  messageId: "unexpected";
  loc: SourceLocation;
  data: {
    tag: string;
  };
}>;

export type NoObsoleteAttrsResult = Array<{
  messageId: "obsolete";
  loc: SourceLocation;
  data: {
    attr: string;
    element: string;
    suggestion: string;
  };
}>;

export type ClassSpacingResult = Array<{
  messageId: "extraSpacing";
  range: Range;
  loc: SourceLocation;
}>;

export type NoDuplicateClassResult = Array<{
  messageId: "duplicateClass";
  range: Range;
  loc: SourceLocation;
  data: {
    className: string;
  };
}>;

export interface NoRestrictedAttrsOptions extends Array<{
  tagPatterns: string[];
  attrPatterns: string[];
  message?: string;
}> {}

export type NoRestrictedAttrsResult = Array<
  | {
      messageId: "restricted";
      loc: SourceLocation;
      data: { attr: string };
    }
  | {
      message: string;
      loc: SourceLocation;
      data: { attr: string };
    }
>;

export interface NoRestrictedTagsOptions extends Array<{
  tagPatterns: string[];
  message?: string;
}> {}

export type NoRestrictedTagsResult = Array<
  | {
      messageId: "restricted";
      loc: SourceLocation;
      data: { tag: string };
    }
  | {
      message: string;
      loc: SourceLocation;
      data: { tag: string };
    }
>;

export interface NoRestrictedAttrValuesOptions extends Array<{
  attrPatterns: string[];
  attrValuePatterns: string[];
  message?: string;
}> {}

export type NoRestrictedAttrValuesResult = Array<
  | {
      messageId: "restricted";
      loc: SourceLocation;
      data: { attrValuePatterns: string };
    }
  | {
      message: string;
      loc: SourceLocation;
      data: { attrValuePatterns: string };
    }
>;

export interface RequireAttrsCondition {
  attr: string;
  value?: string;
  kind: "present" | "absent" | "equal" | "not-equal";
}

export interface RequireAttrsOption {
  tag: string;
  attr: string;
  value?: string | boolean;
  message?: string;
  conditions?: RequireAttrsCondition[];
}

export type RequireAttrsOptions = RequireAttrsOption[];

export type RequireAttrsFix = { range: [number, number]; text: string };

export type RequireAttrsResult = Array<
  (
    | { messageId: "missing"; data: { attr: string; tag: string } }
    | { messageId: "unexpected"; data: { attr: string; expected: string } }
    | { message: string; data: { attr: string; tag?: string } }
  ) & { loc: SourceLocation; fix?: RequireAttrsFix }
>;

export type RequireLiContainerResult = Array<{
  messageId: "invalid";
  loc: SourceLocation;
}>;

export type IdNamingConventionConvention =
  "camelCase" | "snake_case" | "PascalCase" | "kebab-case" | "regex";

export interface IdNamingConventionPatternOption {
  pattern: string;
  flags?: string;
}

export type IdNamingConventionOptions = [
  IdNamingConventionConvention?,
  IdNamingConventionPatternOption?,
];

export type IdNamingConventionResult = Array<{
  messageId: "wrong";
  loc: SourceLocation;
  data: {
    actual: string;
    convention: string;
  };
}>;
