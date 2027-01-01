/**
 * Typed records (card P3.1, SPEC R-REC-1 to R-REC-7): the only values the engine will accept once the stages
 * are typed. No value here has a type meaning "any value" (R-REC-4).
 *
 * These are types only. `src/record/build.ts` is the only way to make a value of one of them, and the engine
 * checks at run time that a value was made there.
 */
import type { CalendarDate, Moment, PartialDate, RecordDate } from '../time';
import type { EncounterBinding, EpisodeBinding } from '../s3/types';

export type { CalendarDate, Moment, PartialDate, RecordDate };

export type MalformedKind = 'null' | 'number' | 'boolean' | 'text' | 'structure';

/**
 * Every record field is present, absent or malformed (R-REC-2). Bad data still reaches the engine, which has to
 * answer Unknown for it, never "yes" or "no". `text` is what arrived, in the normal forms of R-REC-2.
 */
export type Field<T> =
  | { readonly state: 'present'; readonly value: T }
  | { readonly state: 'absent' }
  | { readonly state: 'malformed'; readonly kind: MalformedKind; readonly text: string };

/**
 * A number with its unit. `value` is exact decimal text in the normal form of R-REC-2, within its ceiling.
 * `places` is the count of decimal places as sent, 0 to 8, for display only and in no identity. Made by
 * `quantityOf`. No field of `demo-model` holds one yet.
 */
export type Quantity = { readonly value: string; readonly places: number; readonly unit: string };

/**
 * What arrived and could not be read as the field's type. Used only to state a malformed or unrecognized field
 * to the builder, which keeps its text and nothing else. A number is given as text, never as the number type.
 */
export type UnreadValue =
  | null
  | boolean
  | string
  | { readonly number: string }
  | readonly UnreadValue[]
  | { readonly members: { readonly [name: string]: UnreadValue } };

/** A field of a record that the record model does not know. Kept and reported, and in no identity (R-REC-3). */
export type Unrecognized = { readonly name: string; readonly text: string };

/** One code of a record, with its system, exactly as sent (R-REC-7). */
export type RecordCode = { readonly system: Field<string>; readonly code: Field<string> };

export type Assertion = 'Affirmed' | 'Denied' | 'Indeterminate';
export type AssertionKind = 'ClinicianDocumented' | 'PatientReport';

export type RevisionTarget = { readonly source: Field<string>; readonly localId: Field<string>; readonly revision: Field<string> };
export type Author = { readonly actor: Field<string>; readonly permissions: Field<readonly string[]> };
export type Provenance = { readonly acquisition: Field<string>; readonly sourceRecordRef: Field<string> };

/**
 * One version of a record of `demo-model`. A record needs a readable source, local ID and revision, so those
 * three are plain text: without them nothing can be built, and the caller passes a `RejectedItem` (R-REC-5).
 */
export type EvidenceRecord = {
  readonly key: { readonly source: string; readonly localId: string };
  readonly revision: string;
  readonly recordType: Field<string>;
  readonly subject: Field<string>;
  readonly supersedes: Field<RevisionTarget>;
  readonly episode: Field<string>;
  readonly encounter: Field<string>;
  /** Every code, in the order sent, duplicates included. Never sorted, and none is chosen. Never an empty list. */
  readonly concept: Field<readonly RecordCode[]>;
  readonly assertion: Field<Assertion>;
  readonly assertionKind: Field<AssertionKind>;
  readonly author: Field<Author>;
  readonly provenance: Field<Provenance>;
  /** When it happened, or when it was measured: the clinical date (R-REC-6). */
  readonly observed: Field<RecordDate | PartialDate>;
  /** When the source says it was entered there. Never takes the place of `observed`, and in no identity. */
  readonly recorded: Field<RecordDate | PartialDate>;
  /** When Prism first stored this version. Never takes the place of `observed`, and in no identity. */
  readonly storedAt: Field<Moment>;
  readonly unrecognized: readonly Unrecognized[];
};

/** A retraction needs a readable id and source. */
export type Retraction = {
  readonly id: string;
  readonly key: { readonly source: string; readonly localId: Field<string> };
  readonly target: Field<RevisionTarget>;
  readonly author: Field<Author>;
  readonly provenance: Field<Provenance>;
  readonly storedAt: Field<Moment>;
  readonly unrecognized: readonly Unrecognized[];
};

/** `appliesTo` is the ID of the snapshot the statement is about. */
export type CoverageStatement = {
  readonly id: string;
  readonly appliesTo: Field<string>;
  readonly recordType: Field<string>;
  readonly subject: Field<string>;
  readonly sources: Field<readonly string[]>;
  readonly status: Field<'Complete' | 'Incomplete' | 'Unknown'>;
  readonly attestedBy: Field<string>;
  readonly unrecognized: readonly Unrecognized[];
};

export type AcquisitionFailure = {
  readonly id: string;
  readonly attempt: Field<string>;
  readonly appliesTo: Field<string>;
  readonly outcome: Field<'Failed' | 'TimedOut' | 'Refused'>;
  readonly recordType: Field<string>;
  readonly subject: Field<string>;
  readonly sources: Field<readonly string[]>;
  readonly valueSet: Field<string>;
  readonly episode: Field<string>;
  readonly encounter: Field<string>;
  readonly unrecognized: readonly Unrecognized[];
};

/** What a service passes when it cannot convert a record, so that the result stays unknown (R-REC-5). */
export type RejectedItem = {
  readonly id: string;
  readonly appliesTo: Field<string>;
  readonly reason: Field<string>;
  readonly recordType: Field<string>;
  readonly subject: Field<string>;
  readonly sources: Field<readonly string[]>;
  readonly unrecognized: readonly Unrecognized[];
};

/**
 * Who and what the run is about. `runDate` is "today" at the clinic, and the caller supplies it: the engine
 * never works it out. It is optional until a program needs one, and it is never a partial date.
 * `episodeStarted` is a full date at the clinic, optional until a program uses `admit episode earlier`.
 */
export type EvaluationContext = {
  readonly subject: string;
  readonly episode: EpisodeBinding;
  readonly encounter: EncounterBinding;
  readonly runDate?: RecordDate;
  readonly episodeStarted?: CalendarDate;
};

/** The statements of one snapshot. */
export type Snapshot = {
  readonly id: string;
  readonly coverage: readonly CoverageStatement[];
  readonly failures: readonly AcquisitionFailure[];
  readonly rejectedItems: readonly RejectedItem[];
};
