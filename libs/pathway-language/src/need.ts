/**
 * EXPERIMENTAL, NONCLINICAL. I7 second sub-slice: single-query Need existence and deferral.
 *
 * Normative source: first-program-implementation-contract.md §8, “Needs generation (I7)”,
 * *Single-query existence and deferral*; evidence-query contract §6.1–§6.2.
 *
 * One explicitly requested complete query of an authentic CompiledPackage, evaluated once from one
 * captured input. Identity (experimentalNeedIdentity) and evidence (query-bound selection and
 * experimentalQueryEvidence) are both computed here, from the same package object, query, subject,
 * bindings and records, so one evaluation's evidence can never be paired with another's identity.
 *
 * The result is current-evaluation state only: no lifecycle transition, obligation, fulfillment,
 * program-level materiality, fulfiller selection or acquisition. Causes are reported exactly as S6
 * attributes them (including the EA-083/EA-092 limitation) and must not drive acquisition.
 */
import { compiledKind, detach } from './compile/registry';
import type { CompiledDeclaration, CompiledPackage, DisagreementKind, SettledCause } from './compile/types';
import { QuerySelectionConfigurationError, selectForQuery } from './bound';
import { evaluateWhatMatters } from './execute/execute';
import { captureInput, NODE_REFS, type RawExecutionInput } from './execute/raw';
import { NeedIdentityConfigurationError, needIdentity, readFields, type EpisodeOnlyNeedKey, type NeedKey, type UnresolvedBinding } from './identity';
import type { Cause } from './execute/types';
import type { DisagreeingRecord } from './s6/base';
import { QueryEvidenceConfigurationError, queryEvidence, type QueryEvidenceResult } from './s6/evidence';

/**
 * TEMPORARY until P6.8, and off: a question is asked only where its evidence matters to a finding or a recommendation
 * (SPEC R-FIX-6, card P6.11). Only tests turn it on. Off, every unresolved query has a Need, as it always did.
 */
export const questionsOnlyWhereTheyMatter = { on: false };

/**
 * The one exception, and the only place that states it: records that disagree are asked about whether or not the
 * evidence matters (R-FIX-4, R-FIX-6). A default, not a fixed rule: P6.24 lets a care plan say otherwise, here.
 * Under policy version '1' the disagreement has its own question (`questions`, below); settling it is P6.7.
 */
export const alwaysAsked = (causes: readonly Cause[]): boolean => causes.includes('Conflicting');

/** The word a care plan writes in `settles` for each cause. `Unavailable` has none: no answer settles it. */
const SETTLES_WORD: { readonly [C in Exclude<Cause, 'Unavailable'>]: SettledCause } = { Missing: 'missing', Conflicting: 'conflicting', Invalid: 'invalid', Inadmissible: 'inadmissible', InsufficientEvidence: 'indeterminate' };

/**
 * The question a disagreement puts to the provider who runs the care plan (card P6.5, SPEC R-FIX-4). It lists
 * the records and never says which is right. `from`: `plan` when the item's `ask` lists `conflicting`, so its
 * text and answers are used; `default` otherwise (an `ask` written for another problem is never borrowed).
 */
export interface DisagreementQuestion {
  readonly evidence: string;
  readonly kind: DisagreementKind;
  /** True when the records disagree only because one might count, or two versions of one record conflict. */
  readonly possible: boolean;
  /** Earliest first; a record with no usable date last. */
  readonly records: readonly DisagreeingRecord[];
  readonly from: 'default' | 'plan';
  readonly text: string;
  readonly answers: readonly string[];
}

/** Why the item's other problems cannot be put as a question, and so what must be corrected (SPEC R-FIX-1). */
export interface CannotAsk {
  /** Current causes that `settles` does not list (all of them when the item has no `ask`). `unavailable` is never listed. */
  readonly notSettled: readonly (SettledCause | 'unavailable')[];
  /** Relevant gaps, by label: an answer never covers a gap. */
  readonly gaps: readonly string[];
}

export interface Questions {
  readonly disagreement: DisagreementQuestion | null;
  readonly cannotAsk: CannotAsk | null;
}

export const DEFAULT_DISAGREEMENT_ANSWERS = ['Yes', 'No', 'Cannot tell'] as const;

/**
 * Card P6.5, from one evaluation of one item. Policy version '1' only: under version '0' both members are null
 * and questions are as they were. Every choice here is a default (owner, 2027-01-01); P6.24 adds the words by
 * which a care plan says otherwise. The "matters" rule is not applied here.
 */
export function questionsOf(pkg: { readonly declarations: readonly CompiledDeclaration[] }, query: string, evaluation: QueryEvidenceResult): Questions {
  const decl = pkg.declarations.find((d) => d.kind === 'EvidenceQuery' && d.id === query);
  if (decl?.kind !== 'EvidenceQuery' || !('policyVersion' in decl.contract) || decl.contract.policyVersion !== '1' || evaluation.evidence.status === 'Known') return { disagreement: null, cannotAsk: null };
  const settles = decl.contract.settles ?? [];
  const attribution = evaluation.trace.attribution;
  const conflict = attribution.find((a) => a.kind !== undefined);
  const own = decl.assessment !== undefined && settles.includes('conflicting');
  const disagreement: DisagreementQuestion | null = conflict
    ? {
        evidence: query,
        kind: conflict.kind!,
        possible: conflict.records!.some((r) => r.possible !== undefined),
        records: conflict.records!,
        from: own ? 'plan' : 'default',
        text: own ? decl.assessment!.prompt : `The records ${conflict.records!.some((r) => r.possible !== undefined) ? 'may disagree' : 'disagree'} about: ${query}`,
        answers: own ? ['Affirmed', 'Denied'] : DEFAULT_DISAGREEMENT_ANSWERS,
      }
    : null;
  // The other problems: every cause but the disagreement itself, and the gaps.
  const others = attribution.filter((a) => a !== conflict && a.origin.kind !== 'gap');
  const gaps = [...new Set(attribution.filter((a) => a.origin.kind === 'gap').map((a) => a.label))];
  const words = [...new Set(others.map((a) => (a.cause === 'Unavailable' ? 'unavailable' : SETTLES_WORD[a.cause])))];
  const notSettled = words.filter((w) => w === 'unavailable' || !settles.includes(w));
  return { disagreement, cannotAsk: notSettled.length > 0 || gaps.length > 0 ? { notSettled, gaps } : null };
}

/** Invalid API input. Never a Need, a deferral or a patient-evidence cause. */
export class QueryNeedConfigurationError extends Error {}

export interface QueryNeedInput extends RawExecutionInput {
  /** A CompiledPackage produced by compileText in this process (not a copy; not a preview). */
  readonly package: CompiledPackage;
  /** The ID of one of its EvidenceQuery declarations: the explicitly requested query. */
  readonly query: string;
}

export type QueryNeed =
  | { readonly kind: 'none' }
  /** An episode-only contract's key has no `encounter` (D-R7-2(b)); B4–B7 accept only NeedKey. */
  | { readonly kind: 'evidence'; readonly key: NeedKey | EpisodeOnlyNeedKey; readonly causes: readonly Cause[] }
  | { readonly kind: 'deferred'; readonly unresolvedBindings: readonly UnresolvedBinding[] };

export interface QueryNeedResult {
  readonly experimental: 'nonclinical-query-need-v0';
  readonly query: { readonly package: string; readonly id: string };
  /** The evaluated snapshot's ID. */
  readonly snapshot: string;
  /** The unchanged experimentalQueryEvidence result of this evaluation: evidence and S6 trace. */
  readonly queryEvidence: QueryEvidenceResult;
  readonly need: QueryNeed;
  /** Card P6.5, policy version '1': the disagreement question, or null. */
  readonly disagreement: DisagreementQuestion | null;
  /** Card P6.5, policy version '1': what must be corrected before the other problems can be asked about, or null. */
  readonly cannotAsk: CannotAsk | null;
  /** Never decided here; their absence never means "none required". */
  readonly notImplemented: readonly ['Obligations', 'Lifecycle', 'FulfilledBy', 'ProgramMateriality', 'Acquisition'];
}

const INPUT_FIELDS = ['package', 'query', 'subject', 'revisions', 'retractions', 'contextEncounter', 'contextEpisode', 'snapshot'];
const NOT_IMPLEMENTED = ['Obligations', 'Lifecycle', 'FulfilledBy', 'ProgramMateriality', 'Acquisition'] as const;

/**
 * Validation order: input shape (each field read once); package kind; runtime capture (records,
 * retractions and bindings copied once, snapshot validated); identity checks (query ownership,
 * subject, bindings); selection and evidence checks. Only then is the outcome chosen.
 */
export function queryNeed(input: QueryNeedInput): QueryNeedResult {
  const fail = (m: string): never => {
    throw new QueryNeedConfigurationError(m);
  };
  const f = readFields(input, INPUT_FIELDS, 'the evidence and the Need key come only from the package and this evaluation', fail);
  const pkg = f.get('package') as CompiledPackage;
  const kind = compiledKind(pkg);
  if (kind === 'PreviewPackage') fail('preview packages are rejected: authoring holes never produce Needs, and this slice evaluates complete queries only');
  if (kind !== 'CompiledPackage') fail('package must be a CompiledPackage produced by compileText in this process');
  const query = f.get('query') as string;

  // One captured input, used for both identity and evidence.
  const run = captureInput(
    { subject: f.get('subject'), revisions: f.get('revisions'), retractions: f.get('retractions'), contextEncounter: f.get('contextEncounter'), contextEpisode: f.get('contextEpisode'), snapshot: f.get('snapshot') } as RawExecutionInput,
    fail,
  );
  let identity: ReturnType<typeof needIdentity>;
  let evaluation: QueryEvidenceResult;
  let unasked = false;
  try {
    identity = needIdentity({ package: pkg, query, subject: run.subject, contextEpisode: run.contextEpisode, contextEncounter: run.contextEncounter });
    const s4 = selectForQuery({ ...run, package: pkg, query });
    evaluation = queryEvidence({ package: pkg, query, s4 });
    const ev = evaluation.evidence;
    if (questionsOnlyWhereTheyMatter.on && ev.status === 'Unresolved' && !alwaysAsked(ev.causes)) {
      // The whole program, once, from the same captured input: `matters()` runs inside that evaluation.
      const all = pkg.declarations.flatMap((d) => (d.kind === 'EvidenceQuery' ? [d.id] : []));
      const evidence = new Map(all.map((id) => [id, id === query ? ev : queryEvidence({ package: pkg, query: id, s4: selectForQuery({ ...run, package: pkg, query: id }) }).evidence]));
      unasked = !evaluateWhatMatters(pkg, evidence, NODE_REFS).has(query);
    }
  } catch (e) {
    if (e instanceof NeedIdentityConfigurationError || e instanceof QuerySelectionConfigurationError || e instanceof QueryEvidenceConfigurationError) return fail(e.message);
    throw e;
  }

  const ev = evaluation.evidence;
  let need: QueryNeed;
  const questions = questionsOf(pkg, query, evaluation);
  // SPEC R-FIX-1: with a problem no answer can settle, and no disagreement, there is no question.
  if (ev.status === 'Known' || unasked || (questions.cannotAsk !== null && questions.disagreement === null)) need = { kind: 'none' };
  else if ('key' in identity) need = { kind: 'evidence', key: identity.key, causes: ev.causes };
  else if ('unresolvedBindings' in identity) need = { kind: 'deferred', unresolvedBindings: identity.unresolvedBindings };
  // Unreachable: a CompiledPackage holds complete contracts only.
  else throw new Error('complete query without contract identity');

  return detach({
    experimental: 'nonclinical-query-need-v0',
    query: { package: pkg.packageId, id: query },
    snapshot: evaluation.snapshot,
    queryEvidence: evaluation,
    need,
    ...questions,
    notImplemented: NOT_IMPLEMENTED,
  } as QueryNeedResult);
}
