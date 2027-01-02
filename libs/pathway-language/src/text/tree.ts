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

/**
 * A name that refers to a definition. `from` is there only when the short name of a shared file is written before
 * it, as in `Obstetrics."At term"` (R-FILE-10). `value` is then the whole reference as text, and never the name
 * alone, so a lookup among this program's own names does not find this program's "At term". It would find a name
 * spelled exactly like the whole reference, which R-FILE-25 makes an error (P6.28). The span covers it all.
 */
export interface NameRef extends TextNode {
  readonly from?: { readonly shortName: TextNode; readonly name: TextNode };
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
  /** In a part, the library it is a part of, which has no version, `nonclinical` or `rationale` here. */
  readonly library: LibraryNode;
  /** `part "Name" of Library`. Absent in the main file of a plan (R-FILE-2). */
  readonly part?: { readonly span: Span; readonly name: TextNode };
  /** `parts "A", "B"`. Absent when it is not written (R-FILE-1). */
  readonly parts?: { readonly span: Span; readonly names: readonly TextNode[] };
  /** In written order. Absent when there is none (R-FILE-9). */
  readonly includes?: readonly IncludeNode[];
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

/** `include Prism.Obstetrics version '3' called OB`: a shared file (R-FILE-9). */
export interface IncludeNode {
  readonly span: Span;
  /** A dotted name is kept as written. */
  readonly library: TextNode;
  /** Null when it is missing, which is reported as MISSING_CLAUSE. */
  readonly version: TextNode | null;
  /** The name after `called`, or else the last part of the library's name. */
  readonly shortName: TextNode;
}

export type StatementNode =
  | CodesystemNode
  | ValuesetNode
  | ExpansionNode
  | CitationNode
  | CoversNode
  | PeriodNode
  | EvidenceNode
  | ApplicabilityNode
  | DefineNode
  | UndecidedItemNode
  | FindingNode
  | RecommendationNode
  | RouteNode<'root' | 'group'>
  | SequenceNode
  | ReadingNode
  | ReadingAtNode
  | EventNode
  | KnownNode
  | OnlyOneNode;

export interface CodesystemNode {
  readonly kind: 'codesystem';
  readonly span: Span;
  readonly name: TextNode;
  readonly id: TextNode;
  /** Kept here; the compiler refuses it until a later specification (R-LANG-11). */
  readonly version: TextNode | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

export interface ValuesetNode {
  readonly kind: 'valueset';
  readonly span: Span;
  readonly name: TextNode;
  readonly id: TextNode;
  readonly version: TextNode | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

export interface ExpansionNode {
  readonly kind: 'expansion';
  readonly span: Span;
  /** The value set this expansion is for. */
  readonly valueset: NameRef;
  /** The code systems it covers. */
  readonly covers: readonly NameRef[];
  /** Empty for `codes none`. */
  readonly codes: readonly ExpansionCodeNode[];
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

export interface ExpansionCodeNode {
  readonly span: Span;
  readonly code: TextNode;
  readonly system: NameRef;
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

/** `period "Name"`: a timeframe that the care plan describes (R-PREG-1). */
export interface PeriodNode {
  readonly kind: 'period';
  readonly span: Span;
  readonly name: TextNode;
  /** `one for each <field>`: the field by which a record names its own timeframe (R-PREG-4). */
  readonly oneForEach: { readonly span: Span; readonly field: TextNode } | null;
  /** In written order, which has a meaning: the first that is on file is used (R-PREG-2). */
  readonly starts: readonly PeriodStartNode[];
  readonly ends: { readonly span: Span; readonly event: NameRef } | null;
  /** Null only when the clause is missing, which is reported as MISSING_CLAUSE. */
  readonly lastsAtMost: { readonly span: Span; readonly quantity: QuantityNode } | null;
  readonly checkVisits: { readonly span: Span } | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** `starts on "E"`, `starts 40 weeks before "E"`, `starts 2 days after "E"` or `starts <field> before "E"`. */
export interface PeriodStartNode {
  readonly span: Span;
  readonly where: 'on' | 'before' | 'after';
  /** The written length. Null for `on`, and when `field` gives the length. */
  readonly length: QuantityNode | null;
  /** The quantity field of the event's record that gives the length. */
  readonly field: TextNode | null;
  readonly event: NameRef;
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
  readonly name: NameRef;
}

/** `"Name".value`. `member` is the word after the dot as written; the compiler accepts only `value` (R-CQL-3). */
export interface EvidenceValueNode {
  readonly kind: 'evidenceValue';
  readonly span: Span;
  readonly name: NameRef;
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
  readonly name: NameRef;
}

/** A limit, such as `"Gestational age".quantity >= 38 weeks` (clinical vocabulary design 5.4). */
export interface LimitNode {
  readonly kind: 'limit';
  readonly span: Span;
  /** The reading or event. */
  readonly name: NameRef;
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

// ---- Evidence (P1.7) -------------------------------------------------------------------------

/** A word of the language as written, such as `same` or `latest`. */
export interface WordNode<W extends string = string> {
  readonly span: Span;
  readonly value: W;
}

/** `policy`, `records` or `corrections`: an id and its version. */
export interface VersionedNode {
  readonly span: Span;
  readonly id: TextNode;
  readonly version: TextNode;
}

/** `admit …`. A rule that is not written is null; `kind none` is an empty list. */
export interface AdmitNode {
  readonly span: Span;
  readonly episode: WordNode<'same' | 'any' | 'earlier'> | null;
  readonly encounter: WordNode<'same' | 'any'> | null;
  readonly kinds: { readonly span: Span; readonly values: readonly TextNode[] } | null;
}

/** `current within 5 weeks`. */
export interface CurrentWithinNode {
  readonly span: Span;
  readonly quantity: QuantityNode;
}

/** `counts from 5 days after "Event"` or `not within 12 weeks after "Event"` (time addendum, R-EARLY-1). */
export interface AfterEventNode {
  readonly span: Span;
  readonly quantity: QuantityNode;
  readonly event: NameRef;
  /** True when the clause ends in `counts when missing`. */
  readonly countsWhenMissing: boolean;
}

/** `during current "P"` or `during earlier "P" through 12 weeks after` (R-PREG-5). */
export interface DuringNode {
  readonly span: Span;
  readonly which: 'current' | 'earlier';
  readonly period: NameRef;
  readonly through: QuantityNode | null;
}

export type RecordClass = 'established' | 'refuted' | 'indeterminate';

/** `use agreed`, `use latest`, `use first`, or `use latest only when A follows B, …` (R-DIS-1, R-DIS-8). */
export interface UseNode {
  readonly span: Span;
  readonly choice: WordNode<'agreed' | 'latest' | 'first'>;
  /** Absent without `only when`; never empty. */
  readonly onlyWhen?: readonly UsePairNode[];
}

/** `established follows indeterminate`: a later record of class `later` replaces an earlier one of class `earlier`. */
export interface UsePairNode {
  readonly span: Span;
  readonly later: WordNode<RecordClass>;
  readonly earlier: WordNode<RecordClass>;
}

/** `ask clinician '…' answers '…', '…'`, with `settles …` whenever it is written. */
export interface AskNode {
  readonly span: Span;
  readonly question: TextNode;
  readonly answers: readonly TextNode[];
  readonly settles: { readonly span: Span; readonly causes: readonly WordNode[] } | null;
}

/** The clauses that select records. `reading` and `event` have them too. A clause that is not written is null. */
export interface SelectionNode {
  readonly policy: VersionedNode | null;
  readonly records: VersionedNode | null;
  readonly sources: { readonly span: Span; readonly values: readonly TextNode[] } | null;
  /** The value set after `concept in`. */
  readonly concept: NameRef | null;
  readonly corrections: VersionedNode | null;
  readonly admit: AdmitNode | null;
  readonly currentWithin: CurrentWithinNode | null;
  readonly countsFrom: AfterEventNode | null;
  /** One for each event, in written order. */
  readonly notWithin: readonly AfterEventNode[];
  /** Absent when it is not written. */
  readonly during?: DuringNode;
  readonly use: UseNode | null;
  readonly ask: AskNode | null;
}

/** `established when assertion = 'Affirmed'`, or `established when undecided "Name"`. */
export type CriterionNode =
  | { readonly kind: 'equals'; readonly span: Span; readonly field: TextNode; readonly value: TextNode }
  | { readonly kind: 'undecided'; readonly span: Span; readonly name: NameRef };

export interface EvidenceNode extends SelectionNode {
  readonly kind: 'evidence';
  readonly span: Span;
  readonly name: TextNode;
  /** `evidence "X": undecided "Y"`: the name after `undecided`. Such evidence has no clauses of its own. */
  readonly undecided: NameRef | null;
  readonly established: CriterionNode | null;
  readonly refuted: CriterionNode | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

// ---- Rules, findings, recommendations, undecided items (P1.8) ---------------------------------

/** `applicability "Name": <condition>` (R-LANG-8). */
export interface ApplicabilityNode {
  readonly kind: 'applicability';
  readonly span: Span;
  readonly name: TextNode;
  readonly condition: ConditionNode;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** `define "Name": <condition>`. */
export interface DefineNode {
  readonly kind: 'define';
  readonly span: Span;
  readonly name: TextNode;
  readonly condition: ConditionNode;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

export type UndecidedType = 'Boolean' | 'Conditions' | 'Evidence' | 'Urgency' | 'Safety';

/** `undecided "Name": Type explains '…'` (spec 5.3). */
export interface UndecidedItemNode {
  readonly kind: 'undecided';
  readonly span: Span;
  readonly name: TextNode;
  readonly type: WordNode<UndecidedType>;
  readonly explains: TextNode | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** `finding "Name": <condition>` (spec 5.4). */
export interface FindingNode {
  readonly kind: 'finding';
  readonly span: Span;
  readonly name: TextNode;
  readonly condition: ConditionNode;
  readonly label: TextNode | null;
  readonly heading: TextNode | null;
  /** The name after `urgency undecided`; urgency has no decided form yet (R-UND-9). */
  readonly urgency: { readonly span: Span; readonly undecided: NameRef } | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** A `requires` or `excluded when` list. `none` is a list that is empty on purpose; a missing clause is null. */
export type ConditionListNode =
  | { readonly kind: 'none'; readonly span: Span }
  | { readonly kind: 'undecidedList'; readonly span: Span; readonly name: NameRef }
  | { readonly kind: 'conditions'; readonly span: Span; readonly conditions: readonly ConditionNode[] };

/** One quantity, or a range with both its ends. A range is kept as written; nothing picks a value inside it (R-MED-2). */
export type DoseAmountNode = QuantityNode | { readonly kind: 'range'; readonly span: Span; readonly low: QuantityNode; readonly high: QuantityNode };

/** One part of a dose: how much of which value set of drugs. */
export type DosePartNode = { readonly span: Span; readonly amount: DoseAmountNode; readonly of: NameRef };

/**
 * One amount, or parts in the order they are written in (R-MED-4). `65 'mg' of "Iron"` is a list of one part, and not
 * the same as `65 'mg'`. Nothing is added up or converted.
 */
export type DoseNode = DoseAmountNode | { readonly kind: 'parts'; readonly span: Span; readonly parts: readonly DosePartNode[] };

/** A whole number above zero, as written: how many times (R-MED-1). */
export interface CountNode {
  readonly kind: 'count';
  readonly span: Span;
  readonly value: string;
}

/**
 * A length of time in a medication, as written: a number above zero and a word from `seconds` to `years`
 * (R-FLEX-14). `1 day` and `1 days` stay different. Nothing is worked out from it.
 */
export interface LengthNode {
  readonly kind: 'length';
  readonly span: Span;
  readonly value: string;
  /** Its `value` is empty when no word was written, which always comes with an error diagnostic. */
  readonly unit: WordNode<string>;
}

/** `frequency once`, or a number of times or a range of them `per` a length. */
export type FrequencyNode =
  | { readonly kind: 'once'; readonly span: Span }
  | {
      readonly kind: 'per';
      readonly span: Span;
      readonly times: CountNode | { readonly kind: 'range'; readonly span: Span; readonly low: CountNode; readonly high: CountNode };
      readonly per: LengthNode;
    };

/** `duration none`, one length, or a range with both its ends. */
export type DurationNode =
  | { readonly kind: 'none'; readonly span: Span }
  | LengthNode
  | { readonly kind: 'range'; readonly span: Span; readonly low: LengthNode; readonly high: LengthNode };

/** `action medication '…'` as written (P6.35, P6.39). A clause that is not written is null. */
export interface MedicationNode {
  readonly span: Span;
  readonly kind: WordNode<'medication'>;
  readonly name: TextNode;
  readonly drug: { readonly span: Span; readonly valueSet: NameRef } | null;
  readonly dose: { readonly span: Span; readonly value: DoseNode } | null;
  readonly route: { readonly span: Span; readonly value: TextNode } | null;
  readonly frequency: { readonly span: Span; readonly value: FrequencyNode } | null;
  readonly duration: { readonly span: Span; readonly value: DurationNode } | null;
  readonly note: { readonly span: Span; readonly value: TextNode } | null;
}

export interface RecommendationNode {
  readonly kind: 'recommendation';
  readonly span: Span;
  readonly name: TextNode;
  /** Ask `'text' in action` to tell the two apart: TypeScript cannot do it by `kind.value`. */
  readonly action: { readonly span: Span; readonly kind: WordNode<'education'>; readonly text: TextNode } | MedicationNode | null;
  readonly direction: WordNode<'for' | 'against'> | null;
  /** `words` is null for `strength none`: the source does not say (R-STR-1). */
  readonly strength: { readonly span: Span; readonly words: TextNode | null } | null;
  /** `indicated when <condition>` or `indicated by routes`; exactly one (R-SHAPE-21). */
  readonly indicated:
    | { readonly kind: 'when'; readonly span: Span; readonly condition: ConditionNode }
    | { readonly kind: 'routes'; readonly span: Span }
    | null;
  readonly requires: ConditionListNode | null;
  readonly excluded: ConditionListNode | null;
  /** Null when `overrides` is not written. */
  readonly overrides: readonly NameRef[] | null;
  readonly safety:
    | { readonly kind: 'checks'; readonly span: Span; readonly id: TextNode; readonly version: TextNode }
    | { readonly kind: 'undecided'; readonly span: Span; readonly name: NameRef }
    | { readonly kind: 'none'; readonly span: Span }
    | null;
  /** `review clinician`, or `review clinician with patient` (R-DEC-1). */
  readonly review: { readonly span: Span; readonly withPatient: boolean } | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

export type RouteKind = 'root' | 'step' | 'option' | 'choice' | 'group';

/**
 * One node of the routes: a `root`, `step`, `option`, `choice` or `group` (care-plan shape design, section 6). All
 * five have this one shape. The order of what a node holds is kept only for messages (R-SHAPE-4).
 */
export interface RouteNode<K extends RouteKind = RouteKind> {
  readonly kind: K;
  /** From the first word to the closing brace. */
  readonly span: Span;
  readonly name: TextNode;
  /** The condition after `when`. Null for a choice and a group, which have none. */
  readonly when: ConditionNode | null;
  /** The node's own `rationale` and `cites`, written before its opening brace. They change no result (R-SHAPE-30). */
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
  /** Each `stop when` written directly in this node (R-SHAPE-11). */
  readonly stops: readonly StopNode[];
  /** Each `recommend` written directly in this node (R-SHAPE-13). */
  readonly recommends: readonly RecommendNode[];
  /** A choice holds its options; a group at the top level holds roots and groups; any other node holds steps, choices and groups. */
  readonly children: readonly RouteNode[];
}

export type RootNode = RouteNode<'root'>;

/** `stop when <condition>` with its optional `rationale` and `cites`. */
export interface StopNode {
  readonly span: Span;
  readonly condition: ConditionNode;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** `recommend "Recommendation name"`. */
export interface RecommendNode {
  readonly span: Span;
  readonly name: NameRef;
}

/** `sequence "Name": "Event Q" after "Event P"`, or `before` (R-SEQ-1). `event` is the one written first. */
export interface SequenceNode {
  readonly kind: 'sequence';
  readonly span: Span;
  readonly name: TextNode;
  readonly event: NameRef;
  readonly order: WordNode<'after' | 'before'>;
  readonly other: NameRef;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** `reading "Name"` with its clauses (clinical vocabulary design 5.2). A clause that is not written is null. */
export interface ReadingNode extends SelectionNode {
  readonly kind: 'reading';
  readonly span: Span;
  readonly name: TextNode;
  /** `unit U step S`: the unit the reading is held in and its smallest step (R-READ-2). */
  readonly unit: { readonly span: Span; readonly unit: NonNullable<QuantityNode['unit']>; readonly step: QuantityNode } | null;
  /** `value <field>`: which number of the record the reading takes (R-READ-8). */
  readonly value: TextNode | null;
  /** `advances daily while "Name"` (R-ADV-0). `while` is null only when it was left out, which is an error. */
  readonly advances: { readonly span: Span; readonly while: NameRef | null } | null;
  /** `reaches <quantity> on <field> while "Name"` (time addendum, R-DUE-1). */
  readonly reaches: { readonly span: Span; readonly quantity: QuantityNode; readonly on: TextNode; readonly while: NameRef | null } | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** The short form `reading "N": "Reading" at "Event"`: a reading's value at an event's date (R-AT-1). */
export interface ReadingAtNode {
  readonly kind: 'reading at';
  readonly span: Span;
  readonly name: TextNode;
  readonly reading: NameRef;
  readonly event: NameRef;
}

/** `event "Name"` with its clauses (clinical vocabulary design 6.2). */
export interface EventNode extends SelectionNode {
  readonly kind: 'event';
  readonly span: Span;
  readonly name: TextNode;
  /** `dated by <field>`: the date field that says when the event happened. */
  readonly datedBy: TextNode | null;
  /** `elapsed days` or `elapsed hours`. */
  readonly elapsed: WordNode<'days' | 'hours'> | null;
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** `known "Name": "Fact" false when missing, inadmissible` (language improvements design, section 5). */
export interface KnownNode {
  readonly kind: 'known';
  readonly span: Span;
  readonly name: TextNode;
  readonly fact: NameRef;
  /** The causes as written, the refused ones included. */
  readonly falseWhen: readonly WordNode[];
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}

/** `only one "Name": "A", "B"` (language improvements design, 8.1). */
export interface OnlyOneNode {
  readonly kind: 'only one';
  readonly span: Span;
  readonly name: TextNode;
  readonly names: readonly NameRef[];
  readonly rationale: TextNode | null;
  readonly cites: readonly NameRef[];
}
