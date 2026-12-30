import type { Span } from './span';

/**
 * The typed tree of a PPL program. Every node has a `span`, whose `end` is the position just after its last
 * character. Statement kinds that are not built yet are left out of `statements` (they arrive up to P1.8b).
 */

/** A string or a name, with its escapes decoded. The span covers the quotes. */
export interface TextNode {
  readonly span: Span;
  readonly value: string;
}

export interface NumberNode {
  readonly span: Span;
  readonly value: number;
}

/** `lines A to B`. */
export interface LineRangeNode {
  readonly span: Span;
  readonly from: NumberNode;
  readonly to: NumberNode;
}

export interface ProgramNode {
  readonly span: Span;
  /** The `ppl N` line. */
  readonly languageVersion: NumberNode;
  readonly library: LibraryNode;
  readonly statements: readonly StatementNode[];
}

/** The `library` line with the `nonclinical` and `rationale` that may directly follow it. */
export interface LibraryNode {
  readonly span: Span;
  /** A dotted name is kept as written, such as `Prism.Demo.X`. */
  readonly name: TextNode;
  readonly version: TextNode | null;
  readonly nonclinical: { readonly span: Span } | null;
  readonly rationale: TextNode | null;
}

export type StatementNode = CodesystemNode | ValuesetNode | ExpansionNode | CitationNode | CoversNode;

export interface CodesystemNode {
  readonly kind: 'codesystem';
  readonly span: Span;
  readonly name: TextNode;
  readonly id: TextNode;
  /** Kept here; the compiler refuses it until a later specification (R-LANG-11). */
  readonly version: TextNode | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly TextNode[];
}

export interface ValuesetNode {
  readonly kind: 'valueset';
  readonly span: Span;
  readonly name: TextNode;
  readonly id: TextNode;
  readonly version: TextNode | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly TextNode[];
}

export interface ExpansionNode {
  readonly kind: 'expansion';
  readonly span: Span;
  /** The value set this expansion is for. */
  readonly valueset: TextNode;
  /** The code systems it covers. */
  readonly covers: readonly TextNode[];
  /** Empty for `codes none`. */
  readonly codes: readonly ExpansionCodeNode[];
  readonly rationale: TextNode | null;
  readonly cites: readonly TextNode[];
}

export interface ExpansionCodeNode {
  readonly span: Span;
  readonly code: TextNode;
  readonly system: TextNode;
}

export interface CitationNode {
  readonly kind: 'citation';
  readonly span: Span;
  readonly name: TextNode;
  /** Null when the clause is missing, which is reported as MISSING_CLAUSE. */
  readonly file: TextNode | null;
  readonly sha256: TextNode | null;
  readonly lines: LineRangeNode | null;
  readonly quotes: readonly QuoteNode[];
  readonly rationale: TextNode | null;
}

/** `quote line N '…'`. */
export interface QuoteNode {
  readonly span: Span;
  readonly line: NumberNode;
  readonly text: TextNode;
}

/** `covers '<file>' lines A to B`: the source lines the program accounts for. */
export interface CoversNode {
  readonly kind: 'covers';
  readonly span: Span;
  readonly file: TextNode;
  readonly lines: LineRangeNode;
  readonly notRules: readonly NotARuleNode[];
}

/** `not a rule lines A to B '<reason>'`. */
export interface NotARuleNode {
  readonly span: Span;
  readonly lines: LineRangeNode;
  readonly reason: TextNode;
}
