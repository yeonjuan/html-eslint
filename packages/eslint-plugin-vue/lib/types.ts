/** Type definitions for @html-eslint/eslint-plugin-vue */
import type eslint from "eslint";
import type { AST } from "vue-eslint-parser";

export type VElement = AST.VElement;
export type VAttribute = AST.VAttribute;
export type VDirective = AST.VDirective;
export type VDirectiveKey = AST.VDirectiveKey;
export type VIdentifier = AST.VIdentifier;
export type VLiteral = AST.VLiteral;
export type VExpressionContainer = AST.VExpressionContainer;
export type ESLintNode = AST.ESLintNode;
export type Literal = AST.ESLintLiteral;
export type TemplateLiteral = AST.ESLintTemplateLiteral;

export type RuleContext = eslint.Rule.RuleContext;
export type SourceCode = eslint.SourceCode;

export interface RuleModule {
  meta: eslint.Rule.RuleMetaData;
  create: (context: RuleContext) => eslint.Rule.RuleListener;
}

export interface TemplateVisitor {
  VAttribute?: (node: VAttribute | VDirective) => void;
  VElement?: (node: VElement) => void;
}
