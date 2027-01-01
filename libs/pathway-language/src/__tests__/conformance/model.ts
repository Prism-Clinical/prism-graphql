/**
 * EXPERIMENTAL, NONCLINICAL. What an evidence fixture is (cards P3.8 and P3.9, R-CASE-6), and the short forms that
 * the `*.fixtures.ts` files write one in. The records are the typed records of `src/record/`, made by its builder.
 *
 * A short form states every field. What a fixture does not write has the value shown here:
 * - `record`: a present `Affirmed`, `ClinicianDocumented` demo assessment of item-x, for P1 in E1 and N1, by u1, who
 *   has no permissions, acquired by `a0`. It supersedes nothing and has no dates.
 * - `coverage`, `failure`: a statement on snapshot `snap-1` about demo assessments of P1 in sources s1 and s2.
 *   A `coverage` is attested by `demo-adapter@1`. A `failure` has the attempt `a-` and its ID, and states no value set,
 *   episode or encounter, so none of them can prove it irrelevant.
 * - `input`: subject P1, episode E1, encounter N1, snapshot `snap-1`, and no retractions, failures or rejected items.
 */
import {
  absent,
  buildContext,
  buildCoverage,
  buildFailure,
  buildRecord,
  buildRejectedItem,
  buildRetraction,
  buildSnapshot,
  DEMO_AMEND_PERMISSION,
  present,
  type AcquisitionFailure,
  type AssertionKind,
  type Author,
  type CellStatus,
  type ContextCause,
  type CoverageStatement,
  type EncounterBinding,
  type EpisodeBinding,
  type EvidenceRecord,
  type Field,
  type GapDimension,
  type KeyStatus,
  type Provenance,
  type RecordCode,
  type RecordInput,
  type RejectedItem,
  type Retraction,
  type RevisionTarget,
} from '../../index';

// ---------- The query

type Criterion = { readonly eq: readonly [{ readonly field: readonly ['c', 'assertion'] }, { readonly enum: string }] };
type Hole = { readonly hole: { readonly id: string; readonly type: string; readonly explains: string } };
type SameRule<N extends 'episode' | 'encounter'> = { readonly eq: readonly [{ readonly field: readonly ['c', N] }, { readonly ref: `ctx.${N}` }] };
type Contract = {
  readonly retrieve: { readonly type: string; readonly sources: readonly string[]; readonly valueSet: string };
  readonly corrections: { readonly authority: 'demo-policy/same-source-amend@1' };
  readonly admissible: {
    readonly episode: SameRule<'episode'>;
    readonly encounter: SameRule<'encounter'> | { readonly anyInEpisode: true };
    readonly assertionKind: { readonly in: readonly AssertionKind[] };
  };
  readonly policy: 'explicit-assertion-v0';
  readonly establishes: Criterion | Hole;
  readonly refutes: Criterion | Hole;
  readonly obligations: readonly [{ readonly disjoint: readonly ['establishes', 'refutes'] }];
};

/** A query as today's compiler reads it. `contractDigest` is a symbol: fixtures with one symbol share one computed digest. */
export type FixtureQuery = {
  readonly contractDigest: string;
  readonly query: { readonly id: string; readonly kind: 'EvidenceQuery'; readonly output: 'Evidence<Boolean>'; readonly contract: Contract | Hole };
  readonly predicate: { readonly id: string; readonly kind: 'Predicate'; readonly expr: { readonly evidenceValue: { readonly ref: string } } };
  readonly valueSets: { readonly [pin: string]: { readonly expansion: readonly { readonly system: string; readonly code: string }[]; readonly coveredSystems: readonly string[] } };
};

// ---------- The expected facts. A `ref` is in the notation of the fixtures: a key `s1/r1`, a revision `s1/r1@1`, a variant `s1/r1@1#<digest>`.

type Causes = readonly ContextCause[];
type ScopeValue = 'Matches' | 'DoesNotMatch' | 'Unresolved';
type Blocker = 'HistoryUnresolved' | 'CandidacyUnresolved' | 'AdmissibilityUnresolved' | 'OutOfDomain' | 'Inadmissible';

export type Fact =
  // S1
  | { readonly fact: 'keyResult'; readonly ref: string; readonly value: KeyStatus; readonly current?: string; readonly causes?: Causes; readonly possibleCurrent?: readonly string[] }
  | { readonly fact: 'variants'; readonly ref: string; readonly value: readonly string[] }
  | { readonly fact: 'occurrences'; readonly ref: string; readonly count: number }
  | { readonly fact: 'rejected'; readonly ref: string; readonly reason: string }
  | { readonly fact: 'outOfEnvelope' | 'outsideEnvelope'; readonly ref: string }
  | { readonly fact: 'diagnostic'; readonly code: 'HistoricalDefect'; readonly ref: string; readonly cause: ContextCause; readonly reason: string }
  | { readonly fact: 'diagnostic'; readonly code: 'UndeclaredField'; readonly ref: string; readonly path: string }
  | { readonly fact: 'diagnostic'; readonly code: 'CrossKeyCorrection'; readonly ref: string }
  // S2
  | { readonly fact: 'candidacy'; readonly ref: string; readonly value: 'InDomain' | 'OutOfDomain' | 'Unresolved' }
  // S3
  | { readonly fact: 'episodeScope' | 'assertionKindScope'; readonly ref: string; readonly value: ScopeValue; readonly causes?: Causes }
  | { readonly fact: 'encounterScope'; readonly ref: string; readonly value: ScopeValue | 'NotConsulted'; readonly causes?: Causes }
  | { readonly fact: 'admissibility'; readonly ref: string; readonly value: 'Admissible' | 'Inadmissible' | 'UnresolvedAdmissibility'; readonly reason?: string; readonly reasons?: readonly string[]; readonly causes?: Causes }
  // S4
  | { readonly fact: 'selection'; readonly ref: string; readonly value: 'Selected' | 'NoRecord' | 'Retracted' | 'OutOfDomain' | 'Inadmissible' | 'Unresolved'; readonly selected?: string; readonly unresolvedBy?: readonly Blocker[] }
  | { readonly fact: 'disposition'; readonly ref: string; readonly value: 'Selected' | 'NotSelected'; readonly blockers?: readonly Blocker[] }
  // S5
  | { readonly fact: 'criterion'; readonly ref: string; readonly criterion: 'establishes' | 'refutes'; readonly value: 'True' | 'False' | 'Unknown' | 'Marker'; readonly causes?: Causes }
  | { readonly fact: 'classification'; readonly ref: string; readonly value: 'Supporting' | 'Refuting' | 'NonInformative' | 'Unclassified'; readonly causes?: Causes }
  | { readonly fact: 'possibleClasses'; readonly ref: string; readonly value: readonly string[] }
  // S6
  | { readonly fact: 'cell'; readonly source: string; readonly value: CellStatus }
  | { readonly fact: 'notCurrent'; readonly ref: string }
  | { readonly fact: 'diagnostic'; readonly code: 'ContradictoryAttestation' | 'InsufficientlyScopedStatement'; readonly ref: string }
  | { readonly fact: 'gap'; readonly ref: string; readonly relevant: boolean; readonly provenBy?: GapDimension }
  | { readonly fact: 'rule'; readonly value: number }
  | { readonly fact: 'baseCauses'; readonly value: Causes }
  | { readonly fact: 'material'; readonly ref: string; readonly value: boolean }
  // Needs and preview
  | { readonly fact: 'needDeferred'; readonly binding: 'episode' | 'encounter' }
  | { readonly fact: 'stagesRun'; readonly value: readonly string[] };
export type FactOf<K extends Fact['fact']> = Extract<Fact, { readonly fact: K }>;

export type ExpectedEvidence =
  | { readonly status: 'Known'; readonly value: boolean; readonly supportingEvidenceIds: readonly string[] }
  | { readonly status: 'Unresolved'; readonly causes: Causes; readonly candidateEvidenceIds: readonly string[] };
export type ExpectedCause = { readonly cause: ContextCause; readonly origin: string; readonly stage: string; readonly reason: string; readonly refs?: readonly string[] };
/** `encounter` is left out for an episode-only query, whose Need key has no such member. */
export type NeedKey = { readonly query: string; readonly contractDigest: string; readonly subject: string; readonly episode: string; readonly encounter?: string };
export type ExpectedNeeds = {
  readonly evidence: { readonly key: NeedKey; readonly causes: Causes } | null;
  readonly deferred: { readonly binding: string } | { readonly bindings: readonly string[] } | null;
  /** Not checked by any test. */
  readonly obligations: readonly (
    | { readonly kind: 'CorrectRecord'; readonly needKey: NeedKey; readonly record: string }
    | { readonly kind: 'ResolveConflict'; readonly needKey: NeedKey; readonly records: readonly string[] }
  )[];
};

export type Expected = {
  readonly evaluation: {
    readonly evidence: ExpectedEvidence;
    readonly decision: { readonly value: 'True' | 'False' } | { readonly value: 'Unknown'; readonly causes: Causes };
    readonly causeAttribution: readonly ExpectedCause[];
    readonly needs: ExpectedNeeds;
    readonly traceAssertions: readonly Fact[];
  };
  /** `stages` are the stages whose facts the fixture states. */
  readonly stage: { readonly stages: readonly string[]; readonly evidence?: ExpectedEvidence; readonly traceAssertions: readonly Fact[] };
  readonly preview: {
    readonly outcome: 'PreviewOnly';
    readonly markers: readonly { readonly output: string; readonly holes: readonly string[] }[];
    readonly evidence: null;
    readonly needs: ExpectedNeeds;
    readonly publication: 'Blocked';
    readonly traceAssertions: readonly Fact[];
  };
  readonly compilation: { readonly outcome: 'CompileFailure'; readonly diagnostics: readonly { readonly location: string; readonly code: null }[]; readonly preview: null; readonly needs: null };
};

type Of<K extends keyof Expected, Input> = {
  readonly id: string;
  /** Case numbers of the contract, section 7.4. */
  readonly contractCases: readonly number[];
  readonly title: string;
  readonly kind: K;
  readonly query: FixtureQuery;
  readonly input: Input;
  readonly expected: Expected[K];
};
export type EvaluationFixture = Of<'evaluation', RecordInput>;
export type StageFixture = Of<'stage', RecordInput>;
export type PreviewFixture = Of<'preview', RecordInput>;
/** No evidence input. */
export type CompilationFixture = Of<'compilation', null>;
export type EvidenceFixture = EvaluationFixture | StageFixture | PreviewFixture | CompilationFixture;

// ---------- Short forms

const DEMO = 'demo-model/DemoAssessment@0.1';
type Changes<T, Identity extends keyof T> = Partial<Omit<T, Identity>>;

export const code = (system: string, value: string): Field<readonly RecordCode[]> => present([{ system: present(system), code: present(value) }]);
/** An author with no permissions stated is not the same as one with none: `author('u2')` leaves them absent. */
export const author = (actor: string, permissions?: readonly string[]): Field<Author> => present({ actor: present(actor), permissions: permissions === undefined ? absent : present(permissions) });
/** The author who may correct and retract records. */
export const AMENDER = author('u2', [DEMO_AMEND_PERMISSION]);
export const revision = (source: string, localId: string, version: string): Field<RevisionTarget> => present({ source: present(source), localId: present(localId), revision: present(version) });
export const acquired = (acquisition: string, sourceRecordRef: string): Field<Provenance> => present({ acquisition: present(acquisition), sourceRecordRef: present(sourceRecordRef) });

export const record = (source: string, localId: string, version: string, changes: Changes<EvidenceRecord, 'key' | 'revision'> = {}): EvidenceRecord =>
  buildRecord({
    key: { source, localId },
    revision: version,
    recordType: present(DEMO),
    subject: present('P1'),
    supersedes: absent,
    episode: present('E1'),
    encounter: present('N1'),
    concept: code('demo-cs', 'item-x'),
    assertion: present('Affirmed'),
    assertionKind: present('ClinicianDocumented'),
    author: author('u1', []),
    provenance: acquired('a0', `${source}:${localId}:${version}`),
    observed: absent,
    recorded: absent,
    storedAt: absent,
    unrecognized: [],
    ...changes,
  });

/** A retraction of a record's own source, by the author who may retract, of the stated target. */
export const retraction = (source: string, id: string, localId: string, target: Field<RevisionTarget>, changes: Changes<Retraction, 'id' | 'key' | 'target'> = {}): Retraction =>
  buildRetraction({ id, key: { source, localId: present(localId) }, target, author: AMENDER, provenance: acquired('a0', `${source}:${id}`), storedAt: absent, unrecognized: [], ...changes });

const statement = { appliesTo: present('snap-1'), recordType: present(DEMO), subject: present('P1'), sources: present(['s1', 's2']), unrecognized: [] };
export const coverage = (id: string, status: 'Complete' | 'Incomplete' | 'Unknown' | Field<never>, changes: Changes<CoverageStatement, 'id' | 'status'> = {}): CoverageStatement =>
  buildCoverage({ id, ...statement, status: typeof status === 'string' ? present(status) : status, attestedBy: present('demo-adapter@1'), ...changes });
export const failure = (id: string, outcome: 'Failed' | 'TimedOut' | 'Refused', changes: Changes<AcquisitionFailure, 'id' | 'outcome'> = {}): AcquisitionFailure =>
  buildFailure({ id, ...statement, attempt: present(`a-${id}`), outcome: present(outcome), valueSet: absent, episode: absent, encounter: absent, ...changes });
/** A rejected item. Unlike the other statements, it leaves out its record type, subject and sources unless the fixture states them. */
export const rejectedItem = (id: string, reason: string, changes: Changes<RejectedItem, 'id' | 'reason'> = {}): RejectedItem =>
  buildRejectedItem({ id, appliesTo: present('snap-1'), reason: present(reason), recordType: absent, subject: absent, sources: absent, unrecognized: [], ...changes });

export const input = (given: {
  readonly records: readonly EvidenceRecord[];
  readonly retractions?: readonly Retraction[];
  /** Always stated: no statement never means complete. */
  readonly coverage: readonly CoverageStatement[];
  readonly failures?: readonly AcquisitionFailure[];
  readonly rejectedItems?: readonly RejectedItem[];
  readonly episode?: EpisodeBinding;
  readonly encounter?: EncounterBinding;
  readonly snapshot?: string;
}): RecordInput => ({
  context: buildContext({ subject: 'P1', episode: given.episode ?? { known: 'E1' }, encounter: given.encounter ?? { known: 'N1' } }),
  records: given.records,
  retractions: given.retractions ?? [],
  snapshot: buildSnapshot({ id: given.snapshot ?? 'snap-1', coverage: given.coverage, failures: given.failures ?? [], rejectedItems: given.rejectedItems ?? [] }),
});

/** The Need key of a query with the symbolic contract digest, for the context that `input` gives when nothing is stated. */
export const needKey = (contractDigest: string): NeedKey => ({ query: 'q.demo', contractDigest, subject: 'P1', episode: 'E1', encounter: 'N1' });
/** The same for an episode-only query. */
export const episodeNeedKey = (contractDigest: string): NeedKey => ({ query: 'q.demo', contractDigest, subject: 'P1', episode: 'E1' });
