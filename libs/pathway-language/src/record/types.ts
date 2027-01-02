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
 * `quantityOf`. The measurement types hold them (card P3.11b).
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

/** One reaction of an allergy: its codes and its text, by the rules of `valueCodes` and `valueText` (FLEX R-FLEX-8). */
export type Reaction = { readonly codes: Field<readonly RecordCode[]>; readonly text: Field<string> };

/**
 * The fields of a record that belong to its type (card P3.11b). The table of types is `src/record/models.ts`;
 * these are the same rows as TypeScript types. The words of a status are Epic's own (R-EPIC-17), so they are
 * text here and the table holds each closed list.
 */
export type DemoFields = { readonly assertion: Field<Assertion> };
export type MeasurementFields = {
  readonly value: Field<Quantity>;
  readonly valueText: Field<string>;
  /** The codes of a result that is sent as a code. Never an empty list. */
  readonly valueCodes: Field<readonly RecordCode[]>;
  readonly status: Field<string>;
};
export type BloodPressureFields = { readonly systolic: Field<Quantity>; readonly diastolic: Field<Quantity>; readonly status: Field<string> };
/** A problem on the problem list, and a visit diagnosis: two types with the same fields. */
export type ProblemFields = { readonly clinicalStatus: Field<string>; readonly verificationStatus: Field<string>; readonly resolved: Field<RecordDate | PartialDate> };
export type AllergyFields = {
  readonly clinicalStatus: Field<string>;
  readonly verificationStatus: Field<string>;
  readonly criticality: Field<string>;
  /** Place n of `reaction` and of `severity` is one reaction. Each place is present, absent or malformed by itself. */
  readonly reaction: Field<readonly Field<Reaction>[]>;
  readonly severity: Field<readonly Field<string>[]>;
};
/** The made-up types, for tests and case files (card P6.36). */
export type DemoMeasurementFields = { readonly value: Field<Quantity> };
export type DemoDateFields = { readonly target: Field<RecordDate | PartialDate> };
export type DemoAllergyFields = { readonly clinicalStatus: Field<string>; readonly verificationStatus: Field<string> };

/**
 * One version of a demo record: the fields every record has, and `assertion`. A record needs a readable source,
 * local ID and revision, so those three are plain text: without them nothing can be built, and the caller passes
 * a `RejectedItem` (R-REC-5).
 */
export type EvidenceRecord = CommonRecord & DemoFields;
/** A record of one of the five Epic types. Its `assertionKind` is a kind its type allows, `Measured` for a measurement. */
export type EpicRecord = CommonRecord & (MeasurementFields | BloodPressureFields | ProblemFields | AllergyFields);
/** A record of one of the made-up types. Not part of `EpicRecord`: an Epic record with a field left out would then pass the type check. */
export type MadeUpRecord = CommonRecord & (DemoMeasurementFields | DemoDateFields | DemoAllergyFields);
/** Any record the builder makes. */
export type AnyRecord = EvidenceRecord | EpicRecord | MadeUpRecord;

/** The fields that every record has, whatever its type. */
export type CommonRecord = {
  readonly key: { readonly source: string; readonly localId: string };
  readonly revision: string;
  readonly recordType: Field<string>;
  readonly subject: Field<string>;
  readonly supersedes: Field<RevisionTarget>;
  readonly episode: Field<string>;
  readonly encounter: Field<string>;
  /** Every code, in the order sent, duplicates included. Never sorted, and none is chosen. Never an empty list. */
  readonly concept: Field<readonly RecordCode[]>;
  readonly assertionKind: Field<AssertionKind | 'Measured'>;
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
