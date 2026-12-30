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

/**
 * A condition: the right side of a `define`, and the conditions of other statements. A chain of one operator, such
 * as `a and b and c`, is one node with many parts. Parentheses add no node; they only keep what is inside them a
 * node of its own.
 */
export type ConditionNode =
  | LiteralNode
  | ReferenceNode
  | EvidenceValueNode
  | AndNode
  | OrNode
  | NotNode
  | UndecidedNode
  | LimitNode
  | UnsupportedNode;

/** `true` or `false`. */
export interface LiteralNode {
  readonly kind: 'literal';
  readonly span: Span;
  readonly value: boolean;
}

/** A name on its own, such as `"Has reported GERD"`. */
export interface ReferenceNode {
  readonly kind: 'reference';
  readonly span: Span;
  readonly name: TextNode;
}

/** `"Name".value`. `member` is the word after the dot as written; the compiler accepts only `value` (R-CQL-3). */
export interface EvidenceValueNode {
  readonly kind: 'evidenceValue';
  readonly span: Span;
  readonly name: TextNode;
  readonly member: TextNode;
}

export interface AndNode {
  readonly kind: 'and';
  readonly span: Span;
  readonly parts: readonly ConditionNode[];
}

export interface OrNode {
  readonly kind: 'or';
  readonly span: Span;
  readonly parts: readonly ConditionNode[];
}

export interface NotNode {
  readonly kind: 'not';
  readonly span: Span;
  readonly operand: ConditionNode;
}

/** `undecided "Name"` inside a condition. */
export interface UndecidedNode {
  readonly kind: 'undecided';
  readonly span: Span;
  readonly name: TextNode;
}

/** A limit, such as `"Gestational age".quantity >= 38 weeks` (clinical vocabulary design 5.4). */
export interface LimitNode {
  readonly kind: 'limit';
  readonly span: Span;
  /** The reading or event. */
  readonly name: TextNode;
  /** A reading's `.quantity` or an event's `.elapsed`. */
  readonly reads: 'quantity' | 'elapsed';
  readonly operator: '<' | '<=' | '>' | '>=' | 'in';
  /** A quantity after a comparison; an interval after `in`. */
  readonly value: QuantityNode | IntervalNode;
}

/** A quantity as written. Nothing is converted here. */
export interface QuantityNode {
  readonly kind: 'quantity';
  readonly span: Span;
  /** The exact decimal text, so `38` and `38.0` stay different. */
  readonly value: string;
  /** `quoted` is true for a UCUM unit such as `'mg'` and false for a word such as `weeks`. Null with no unit. */
  readonly unit: { readonly span: Span; readonly value: string; readonly quoted: boolean } | null;
}

/** `Interval[low, high]`; a round bracket leaves that end out. */
export interface IntervalNode {
  readonly kind: 'interval';
  readonly span: Span;
  readonly low: QuantityNode;
  readonly high: QuantityNode;
  readonly lowClosed: boolean;
  readonly highClosed: boolean;
}

/** Something the grammar reads but a condition cannot hold. It always comes with an error diagnostic. */
export interface UnsupportedNode {
  readonly kind: 'unsupported';
  readonly span: Span;
}
