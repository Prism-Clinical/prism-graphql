/**
 * The tree of a case file (card P3.3, SPEC 4.4). A case states a made-up patient. Its context and its records
 * are the typed values of `src/record/types.ts`, made by the one builder, so nothing here can hold a value the
 * engine would not accept. `expect` lines arrive with card P3.5.
 */
import type { AcquisitionFailure, CoverageStatement, EvaluationContext, EvidenceRecord, Field, Quantity, RejectedItem, Retraction } from '../record/types';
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
  /** Null when the subject, episode or encounter is missing or wrong; the diagnostics say which. */
  readonly context: EvaluationContext | null;
  readonly records: readonly CaseRecordNode[];
  /** Empty when the case wrote `retractions none`, `failures none` or `rejected none`: one or the other is there (R-CASE-10). */
  readonly retractions: readonly CaseStatementNode<Retraction>[];
  readonly coverage: readonly CaseStatementNode<CoverageStatement>[];
  readonly failures: readonly CaseStatementNode<AcquisitionFailure>[];
  readonly rejected: readonly CaseStatementNode<RejectedItem>[];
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
