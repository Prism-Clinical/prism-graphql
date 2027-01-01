/**
 * The tree of a case file (card P3.3, SPEC 4.4). A case states a made-up patient. Its context and its records
 * are the typed values of `src/record/types.ts`, made by the one builder, so nothing here can hold a value the
 * engine would not accept. Its `expect` lines are kept apart: only the comparison of `run.ts` reads them.
 */
import type { AcquisitionFailure, CoverageStatement, EvaluationContext, EvidenceRecord, Field, Quantity, RejectedItem, Retraction } from '../record/types';
import type { JsonValue } from '../s1/types';
import type { Span } from '../text/span';
import type { TextNode } from '../text/tree';

export interface CaseFileNode {
  readonly cases: readonly CaseNode[];
}

export interface CaseNode {
  readonly span: Span;
  readonly name: TextNode;
  /** The library and version of the program the case runs against. Card P3.5 checks them (R-CASE-8). */
  readonly program: { readonly span: Span; readonly library: string; readonly version: string } | null;
  readonly snapshot: TextNode | null;
  /** The clinic's time zone, when the case states one. */
  readonly zone: TextNode | null;
  /** The run date as the case wrote it, without the `@`: `today` with a date, or `now` with a time. The built value is in `context`. */
  readonly runDate: { readonly word: 'today' | 'now'; readonly text: string } | null;
  /** When the known episode began, as written, without the `@`. */
  readonly started: string | null;
  /** Null when the subject, episode or encounter is missing or wrong; the diagnostics say which. */
  readonly context: EvaluationContext | null;
  readonly records: readonly CaseRecordNode[];
  /** Empty when the case wrote `retractions none`, `failures none` or `rejected none`: one or the other is there (R-CASE-10). */
  readonly retractions: readonly CaseStatementNode<Retraction>[];
  readonly coverage: readonly CaseStatementNode<CoverageStatement>[];
  readonly failures: readonly CaseStatementNode<AcquisitionFailure>[];
  readonly rejected: readonly CaseStatementNode<RejectedItem>[];
  /** The statements of the assessment loop (card P3.16): plain data, checked by the assessment functions and not here. */
  readonly requests: readonly CaseDataNode[];
  readonly answers: readonly CaseDataNode[];
  readonly actor: CaseDataNode | null;
  /** One entry for each registered snapshot, in the order written. */
  readonly registry: readonly CaseDataNode[];
  /** The expected results. The engine never receives them: `run.ts` reads them after the run (owner, 2027-01-01). */
  readonly expects: readonly CaseExpectNode[];
  /**
   * How many errors the reader reported in this case. A line with an error may not be in the tree at all (an
   * `expect` line with a word that is no result, a statement written twice), so a case with one is never run
   * and never passes: `run.ts` asks this first.
   */
  readonly errors: number;
}

export const EXPECT_KINDS = ['evidence', 'define', 'finding', 'recommendation', 'marker'] as const;
export const DECISIONS = ['True', 'False', 'Unknown'] as const;
export const DISPOSITIONS = ['Proposed', 'Withheld', 'Unresolved', 'NotApplicable'] as const;

/** One `expect` line: what a named rule of the program should give for this patient. */
export interface CaseExpectNode {
  readonly span: Span;
  readonly kind: (typeof EXPECT_KINDS)[number];
  readonly name: TextNode;
  /** A decision for evidence, a define or a finding; a disposition for a recommendation; null for a marker. */
  readonly value: (typeof DECISIONS)[number] | (typeof DISPOSITIONS)[number] | null;
  /** After `because`: always there with Unknown, never otherwise. */
  readonly causes: readonly string[] | null;
  /** After `supported by`, each as `source/localId@revision`; empty for `supported by none`. Null when the line does not state them. */
  readonly supportedBy: readonly string[] | null;
}

/** One statement written as a Tuple: a record, a retraction, or a statement of the snapshot. */
export interface CaseStatementNode<T> {
  readonly span: Span;
  /** What the case wrote, in its order. */
  readonly fields: readonly CaseFieldNode[];
  /** The built value, or null when a field is wrong; the diagnostics say which. */
  readonly built: T | null;
}
export type CaseRecordNode = CaseStatementNode<EvidenceRecord>;
/** An assessment statement: `built` is the plain data its Tuple states. */
export type CaseData = { readonly [name: string]: JsonValue };
export type CaseDataNode = CaseStatementNode<CaseData>;

export interface CaseFieldNode {
  readonly span: Span;
  readonly name: TextNode;
  readonly value: CaseValueNode;
}

/** A value as the case wrote it, before it is checked against its field. */
export type CaseValueNode = { readonly span: Span } & (
  | { readonly kind: 'text'; readonly value: string }
  /** `@2026-12-27`, `@2026-12` or `@2019`, without the `@`. `time` says that a time of day was written. */
  | { readonly kind: 'date'; readonly text: string; readonly time: boolean }
  /** `places` is the count of decimal places as written. Null when the number is past the ceiling. */
  | { readonly kind: 'quantity'; readonly quantity: Quantity | null }
  | { readonly kind: 'tuple'; readonly fields: readonly CaseFieldNode[] }
  | { readonly kind: 'list'; readonly items: readonly CaseValueNode[] }
  | { readonly kind: 'malformed'; readonly field: Field<never> }
  | { readonly kind: 'unrecognized'; readonly text: string }
  /** A bare `true`, `false` or `null`, or a marked value that is wrong. Always an error, already reported. */
  | { readonly kind: 'wrong' }
);
