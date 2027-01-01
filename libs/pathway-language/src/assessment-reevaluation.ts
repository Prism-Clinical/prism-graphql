/**
 * EXPERIMENTAL, NONCLINICAL. Before/after evaluation of a verified assessment transition
 * (provider-assessment-loop B7).
 *
 * Glue only: the parent and the child of one B6 transition are each evaluated by the existing raw
 * executor (`executeFromRawRecords`) and explicit query Need (`queryNeed`), under the exact compiled
 * package object B6 bound the transition to, one selected EvidenceQuery and one unchanged context.
 * No truth, coverage or Need semantics live here; no evidence result, Decision or Finding is accepted
 * from the caller. A current Need of `none` after the answer is a fact about the child evaluation,
 * not a historical "Need satisfied" event (lifecycle, fulfilled-by and program materiality: not here).
 */
import { sameEncounterContext, strict } from './assessment';
import type { AssessmentEvidenceRecord } from './assessment-record';
import { verifiedTransition, type SnapshotContent } from './assessment-snapshot';
import { compiledKind, detach } from './compile/registry';
import type { CompiledPackage } from './compile/types';
import { executeFromRawRecords, type RawExecutionInput, type RawExecutionResult } from './execute/raw';
import { contractDigest, contractDigestProjection, readFields, type ContractDigest } from './identity';
import { queryNeed, type QueryNeedResult } from './need';
import { quote } from './quote';
import { contentRecord, snapshotContent } from './s1/payload';
import type { Held } from './s1/payload';
import type { EncounterBinding, EpisodeBinding } from './s3/types';

/** A harness defect: never an evaluation result, never patient uncertainty. */
export class AssessmentReevaluationConfigurationError extends Error {}

const EXPERIMENTAL = 'nonclinical-assessment-reevaluation-v0';

export interface AssessmentReevaluationInput {
  /** The exact CompiledPackage object the transition was built for (not an equal recompilation). */
  readonly package: CompiledPackage;
  /** The selected EvidenceQuery ID. */
  readonly query: string;
  /** An output of experimentalNextAssessmentInput in this process, as returned (not a copy). */
  readonly transition: unknown;
  /** The unchanged runtime context, used for both evaluations. */
  readonly subject: string;
  readonly contextEpisode: RawExecutionInput['contextEpisode'];
  readonly contextEncounter: RawExecutionInput['contextEncounter'];
}

/** One side of the comparison: the existing engine's results, unchanged. */
export interface AssessmentEvaluation {
  readonly snapshot: string;
  /** The engine's run (`executeFromRawRecords`): outputs (Findings, Decisions, query evidence) and program trace. */
  readonly execution: RawExecutionResult;
  /** The Need of the selected query (`queryNeed`): its evidence, S6 trace and current Need. */
  readonly need: QueryNeedResult;
}

/** A provider answer appended by the transition for the selected query and context: a recorded assertion, not a Finding. */
export interface AssessmentReevaluationResponse {
  readonly requestId: string;
  readonly responseId: string;
  /** The record's structured identity, in the engine's NodeRef revision form. */
  readonly record: { readonly source: string; readonly localId: string; readonly revision: string };
  readonly reportedAssertion: 'Affirmed' | 'Denied';
  readonly provenance: { readonly acquisition: string; readonly sourceRecordRef: string };
}

export interface AssessmentReevaluation {
  readonly experimental: typeof EXPERIMENTAL;
  readonly query: { readonly package: string; readonly id: string };
  /** The selected query's contract digest under this package object; equal for both sides by construction. */
  readonly contractDigest: ContractDigest;
  readonly context: { readonly subject: string; readonly contextEpisode: EpisodeBinding; readonly contextEncounter: EncounterBinding };
  readonly parent: string;
  readonly child: string;
  readonly responses: readonly AssessmentReevaluationResponse[];
  readonly before: AssessmentEvaluation;
  readonly after: AssessmentEvaluation;
  /** Never decided here; their absence is not "none". */
  readonly notClaimed: readonly ['NeedSatisfaction', 'Lifecycle', 'FulfilledBy', 'ProgramMateriality'];
}

/** A context binding with exactly one member `unknown` holding a list (validated fully by the evaluation below). */
const unknownShaped = (b: Held) => b !== null && typeof b === 'object' && !Array.isArray(b) && Object.keys(b).length === 1 && Array.isArray((b as { unknown?: unknown }).unknown);

const known = (b: Held): string | undefined =>
  b !== null && typeof b === 'object' && !Array.isArray(b) && Object.keys(b).length === 1 && typeof (b as { known?: unknown }).known === 'string' ? ((b as { known: string }).known) : undefined;

/**
 * Order: input fields (read once); package authenticity; transition ownership (a B6 output, bound to
 * this exact package object); selected query; context (copied once, strictly); the transition must
 * hold an accepted response for this query and context; then the parent and child evaluations, each
 * from its own content with the same context.
 */
export function reevaluateAssessmentTransition(input: AssessmentReevaluationInput): AssessmentReevaluation {
  const fail = (m: string): never => {
    throw new AssessmentReevaluationConfigurationError(m);
  };
  const f = readFields(input, ['package', 'query', 'transition', 'subject', 'contextEpisode', 'contextEncounter'], 'results come only from evaluating the verified transition', fail);
  const pkg = f.get('package') as CompiledPackage;
  if (compiledKind(pkg) !== 'CompiledPackage') fail('package must be a CompiledPackage produced by compileText in this process (preview packages are not evaluated here)');
  const child = f.get('transition') as SnapshotContent;
  const t = verifiedTransition(child);
  if (!t) return fail('transition must be an output of experimentalNextAssessmentInput in this process (copied or edited inputs are never verified)');
  if (t.package !== pkg) fail('the transition was built for another package object; results from different program contracts are never compared');

  const queryId = f.get('query');
  if (typeof queryId !== 'string') return fail('query must be a string');
  const query = pkg.declarations.find((d) => d.id === queryId);
  if (!query || query.kind !== 'EvidenceQuery') return fail(`${quote(queryId)} is not an EvidenceQuery of the package`);

  const subject = f.get('subject');
  if (typeof subject !== 'string') return fail('subject must be a string');
  const contextEpisode = strict(f.get('contextEpisode'), 'contextEpisode', fail);
  const contextEncounter = strict(f.get('contextEncounter'), 'contextEncounter', fail);

  // The comparison is about answers to this query in this context: the transition must hold one.
  // Encounter test by key shape (R7 §3.6): a five-member key's encounter equals the known context; an
  // episode-only response's recorded origin equals the context under D-R7-5(a). Two absent values never match.
  const ctxEncounter = known(contextEncounter) !== undefined ? ({ known: known(contextEncounter) } as EncounterBinding) : unknownShaped(contextEncounter) ? (contextEncounter as unknown as EncounterBinding) : undefined;
  const sameEncounter = (r: (typeof t.responses)[number]) =>
    'encounter' in r.needKey ? r.needKey.encounter === known(contextEncounter) : r.originEncounter !== undefined && ctxEncounter !== undefined && sameEncounterContext(r.originEncounter, ctxEncounter);
  const responses = t.responses.filter(
    (r) => r.needKey.query.package === pkg.packageId && r.needKey.query.id === queryId && r.needKey.subject === subject && r.needKey.episode === known(contextEpisode) && sameEncounter(r),
  );
  if (responses.length === 0) fail(`the transition appends no accepted response for ${queryId} with subject ${quote(subject)} in this episode and encounter context`);

  const context = { subject, contextEpisode, contextEncounter } as unknown as Pick<RawExecutionInput, 'subject' | 'contextEpisode' | 'contextEncounter'>;
  const evaluate = (c: SnapshotContent): AssessmentEvaluation => {
    const run = { ...context, revisions: c.revisions, retractions: c.retractions, snapshot: c.snapshot } as unknown as RawExecutionInput;
    return { snapshot: c.snapshot.id, execution: executeFromRawRecords(pkg, run), need: queryNeed({ ...run, package: pkg, query: queryId }) };
  };
  const before = evaluate(t.parent);
  const after = evaluate(child);

  return detach({
    experimental: EXPERIMENTAL,
    query: { package: pkg.packageId, id: queryId },
    contractDigest: contractDigest(contractDigestProjection(pkg, query as Parameters<typeof contractDigestProjection>[1])),
    context: { subject, contextEpisode, contextEncounter },
    parent: t.parent.snapshot.id,
    child: child.snapshot.id,
    responses: responses.map(({ requestId, responseId, record }) => {
      const old = contentRecord(snapshotContent(record)) as unknown as AssessmentEvidenceRecord;
      return { requestId, responseId, record: { source: old.key.source, localId: old.key.localId, revision: old.revision }, reportedAssertion: old.assertion, provenance: old.provenance };
    }),
    before,
    after,
    notClaimed: ['NeedSatisfaction', 'Lifecycle', 'FulfilledBy', 'ProgramMateriality'],
  } as unknown as AssessmentReevaluation);
}
