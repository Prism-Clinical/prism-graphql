/**
 * EXPERIMENTAL, NONCLINICAL. Recommendation disposition reducer (provider-assessment-loop slice R3).
 *
 * Normative source: accepted R1 (artifacts/R1.md §2 group semantics and effective indication, §3 rows
 * 1–4 and 9 and output shape; D-R1-3/4/5) over Stage A §4.3, §6.2 and §8. A pure function over
 * already-evaluated, complete Decision inputs: it runs no program, reads no patient record, sees no
 * action text or label, and generates no Need. `Proposed` is an ActionProposal only: never approved,
 * ordered, delivered or clinically cleared. Assembly into program output is a later integration slice.
 */
import { detach } from './compile/registry';
import { CAUSES, type Decision, elementProblem, EVIDENCE_ID, kleeneAll, type RefOps, sortCauses, sortRefs, STRING_REFS } from './execute/execute';
import { NODE_REFS } from './execute/raw';
import type { Cause, DecisionValue } from './execute/types';
import type { NodeRef } from './s1/types';

export class RecommendationReducerConfigurationError extends Error {}

/** A complete evaluated Decision in the existing DecisionOutput shape (no marker), over any reference type. */
export type ComponentDecision<R> =
  | { readonly decision: DecisionValue; readonly supportingEvidenceIds: readonly R[] }
  | { readonly decision: DecisionValue; readonly candidateEvidenceIds: readonly R[] };

export interface RecommendationReducerInput<R> {
  readonly applicability: ComponentDecision<R>;
  readonly indicationLocal: ComponentDecision<R>;
  /** The evaluated group elements; an intentionally authored `[]` is valid (P = True). */
  readonly prerequisites: readonly ComponentDecision<R>[];
  /** The evaluated group elements; an intentionally authored `[]` is valid (X = False). */
  readonly exclusions: readonly ComponentDecision<R>[];
  /** The declaration's safety statement (D-R1-3); the only supported policy. */
  readonly safetyPolicy: 'nonclinical-no-safety-checks@0';
}

export type UnresolvedComponent = 'indication' | 'prerequisites' | 'exclusions';

export interface RecommendationDisposition {
  readonly value: 'NotApplicable' | 'Withheld' | 'Unresolved' | 'Proposed';
  readonly reason: 'NOT_INDICATED' | 'EXCLUSION_ESTABLISHED' | 'PREREQUISITE_UNSATISFIED' | 'ELIGIBILITY_UNRESOLVED' | 'ELIGIBLE';
  readonly qualifications: readonly 'INDICATION_UNRESOLVED'[];
}

/** R1 §3 per-Recommendation output, without identity and action (assembled by integration). */
export interface RecommendationReduction<R> {
  readonly applicability: ComponentDecision<R>;
  readonly indicationLocal: ComponentDecision<R>;
  /** I = all(applicability, indicationLocal). */
  readonly indication: ComponentDecision<R>;
  /** P = all(prerequisites…). */
  readonly prerequisites: ComponentDecision<R>;
  /** X = any(exclusions…). */
  readonly exclusions: ComponentDecision<R>;
  /** all(I, P, not(X)): value and causes only, no evidence IDs (D-R1-5). */
  readonly baseEligibility: DecisionValue;
  readonly unresolvedComponents: readonly UnresolvedComponent[];
  readonly selection: 'NotInChoice';
  readonly safety: { readonly policy: 'nonclinical-no-safety-checks@0'; readonly status: 'NoChecksDeclared' };
  readonly disposition: RecommendationDisposition;
  readonly reviewRequirement: 'Clinician';
  readonly finalization: 'NotSupported';
}

const POLICY = 'nonclinical-no-safety-checks@0';
const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const isObject = (v: unknown): v is { [k: string]: unknown } => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmpty = (v: unknown) => typeof v === 'string' && v.length > 0;
const exactKeys = (o: object, keys: string[], optional: string[] = []) =>
  keys.every((k) => own(o, k)) && Object.keys(o).every((k) => keys.includes(k) || optional.includes(k));

/** A fresh copy of a valid reference, or null. Fixture IDs per contract §5.3; NodeRefs structurally. */
const FIXTURE = (v: unknown): string | null => (typeof v === 'string' && EVIDENCE_ID.test(v) ? v : null);
const NODE = (v: unknown): NodeRef | null => {
  if (!isObject(v) || !exactKeys(v, ['revision'], ['digest'])) return null;
  const r = v['revision'];
  if (!isObject(r) || !exactKeys(r, ['source', 'localId', 'revision'])) return null;
  const [source, localId, revision] = [r['source'], r['localId'], r['revision']];
  if (!nonEmpty(source) || !nonEmpty(localId) || !nonEmpty(revision)) return null;
  const ref = { revision: { source, localId, revision } } as { revision: NodeRef['revision']; digest?: string };
  if (own(v, 'digest')) {
    const d = v['digest'];
    if (typeof d !== 'string' || !/^[0-9a-f]{64}$/.test(d)) return null;
    ref.digest = d;
  }
  return ref;
};

function decision<R>(v: unknown, at: string, copy: (r: unknown) => R | null, fail: (m: string) => never): Decision<R> {
  if (!isObject(v)) return fail(`${at} must be an evaluated Decision object`);
  if (own(v, 'marker')) return fail(`${at} is an authoring marker; the reducer accepts complete evaluated inputs only`);
  const d = v['decision'];
  if (!isObject(d)) return fail(`${at}.decision must be a DecisionValue`);
  const value = d['value'];
  const known = value === 'True' || value === 'False';
  if (!known && value !== 'Unknown') return fail(`${at}.decision.value must be 'True', 'False' or 'Unknown'`);
  let causes: Cause[] = [];
  if (known) {
    if (!exactKeys(d, ['value'])) return fail(`${at}.decision for ${String(value)} has exactly value`);
  } else {
    if (!exactKeys(d, ['value', 'causes'])) return fail(`${at}.decision for Unknown has exactly value, causes`);
    const cs = d['causes'];
    const problem = elementProblem(cs, `${at}.decision.causes`, (c) => CAUSES.includes(c as Cause), 'a Stage A cause');
    if (problem) return fail(problem);
    if ((cs as unknown[]).length === 0) return fail(`${at}.decision.causes must be nonempty for Unknown`);
    causes = sortCauses(cs as Cause[]);
  }
  const field = known ? 'supportingEvidenceIds' : 'candidateEvidenceIds';
  if (!exactKeys(v, ['decision', field])) return fail(`${at} for ${String(value)} has exactly decision, ${field}`);
  const raw = v[field];
  const copies: R[] = [];
  const problem = elementProblem(raw, `${at}.${field}`, (r) => {
    const c = copy(r);
    if (c !== null) copies.push(c);
    return c !== null;
  }, 'an evidence reference of the declared kind');
  if (problem) return fail(problem);
  return { kind: 'decision', value: value as Decision<R>['value'], causes, ids: copies };
}

/** R1 §2: X = any(…). True with the True operands' support; else Unknown with the Unknown operands' causes and candidates; else False with all support. */
export function kleeneAny<R>(ds: readonly Decision<R>[], refs: RefOps<R>): Decision<R> {
  const t = ds.filter((d) => d.value === 'True');
  const u = ds.filter((d) => d.value === 'Unknown');
  if (t.length > 0) return { kind: 'decision', value: 'True', causes: [], ids: sortRefs(t.flatMap((d) => d.ids), refs) };
  if (u.length > 0) return { kind: 'decision', value: 'Unknown', causes: sortCauses(u.flatMap((d) => d.causes)), ids: sortRefs(u.flatMap((d) => d.ids), refs) };
  return { kind: 'decision', value: 'False', causes: [], ids: sortRefs(ds.flatMap((d) => d.ids), refs) };
}

const valueOf = <R>(d: Decision<R>): DecisionValue => (d.value === 'Unknown' ? { value: 'Unknown', causes: d.causes } : { value: d.value });
const output = <R>(d: Decision<R>): ComponentDecision<R> =>
  d.value === 'Unknown' ? { decision: valueOf(d), candidateEvidenceIds: d.ids } : { decision: valueOf(d), supportingEvidenceIds: d.ids };

/**
 * R1 §2: base eligibility = all(I, P, not(X)), value and causes only. not(X) flips the value and keeps
 * causes. Internal; shared with preview evaluation (R5), which applies it only to complete I, P and X.
 */
export function baseEligibilityOf<R>(i: Decision<R>, p: Decision<R>, x: Decision<R>, refs: RefOps<R>): Decision<R> {
  const notX: Decision<R> = { kind: 'decision', value: x.value === 'True' ? 'False' : x.value === 'False' ? 'True' : 'Unknown', causes: x.causes, ids: [] };
  return kleeneAll([i, p, notX], refs);
}

/** R1 §3 rows in order (rows 5–8 unreachable in this subset). Internal; shared with preview evaluation (P6.10), for a recommendation whose undecided items do not matter. */
export function dispose<R>(i: Decision<R>, p: Decision<R>, x: Decision<R>, base: Decision<R>): RecommendationDisposition {
  if (i.value === 'False') return { value: 'NotApplicable', reason: 'NOT_INDICATED', qualifications: [] };
  if (x.value === 'True') return { value: 'Withheld', reason: 'EXCLUSION_ESTABLISHED', qualifications: i.value === 'Unknown' ? ['INDICATION_UNRESOLVED'] : [] };
  if (p.value === 'False') return { value: 'NotApplicable', reason: 'PREREQUISITE_UNSATISFIED', qualifications: [] };
  if (base.value === 'Unknown') return { value: 'Unresolved', reason: 'ELIGIBILITY_UNRESOLVED', qualifications: [] };
  return { value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] };
}

/**
 * Reduce one Recommendation's evaluated components to its disposition. `references` declares the
 * evidence-reference kind: supplied fixture-ID strings or structured `NodeRef`s (raw-record
 * evaluation). References are ordered and deduplicated by structured identity, never by label.
 * Missing, extra or malformed members are configuration errors, never Unknown or an empty group.
 */
export function reduceRecommendation(input: RecommendationReducerInput<string>, references: 'fixture-ids'): RecommendationReduction<string>;
export function reduceRecommendation(input: RecommendationReducerInput<NodeRef>, references: 'node-refs'): RecommendationReduction<NodeRef>;
export function reduceRecommendation(input: unknown, references: 'fixture-ids' | 'node-refs'): RecommendationReduction<unknown> {
  const fail = (m: string): never => {
    throw new RecommendationReducerConfigurationError(m);
  };
  if (references !== 'fixture-ids' && references !== 'node-refs') return fail(`references must be 'fixture-ids' or 'node-refs'`);
  const refs = (references === 'fixture-ids' ? STRING_REFS : NODE_REFS) as RefOps<unknown>;
  const copy = (references === 'fixture-ids' ? FIXTURE : NODE) as (r: unknown) => unknown;
  if (!isObject(input)) return fail('input must be an object');
  const members = ['applicability', 'indicationLocal', 'prerequisites', 'exclusions', 'safetyPolicy'];
  for (const k of members) if (!own(input, k)) fail(`input.${k} is required`);
  const extra = Object.keys(input).filter((k) => !members.includes(k));
  if (extra.length > 0) fail(`input has unrecognized member(s) ${extra.join(', ')}; the reducer reads no action, label or identity`);
  if (input['safetyPolicy'] !== POLICY) fail(`input.safetyPolicy must be '${POLICY}' (the only supported policy)`);

  const one = (k: string) => decision(input[k], `input.${k}`, copy, fail);
  const group = (k: string) => {
    const g = input[k];
    const problem = elementProblem(g, `input.${k}`, () => true, '');
    if (problem) return fail(`${problem}; an omitted or malformed group is never an empty group`);
    return (g as unknown[]).map((e, n) => decision(e, `input.${k}[${n}]`, copy, fail));
  };
  const a = one('applicability');
  const l = one('indicationLocal');
  const ps = group('prerequisites');
  const xs = group('exclusions');

  const i = kleeneAll([a, l], refs);
  const p = kleeneAll(ps, refs);
  const x = kleeneAny(xs, refs);
  // Base eligibility carries no evidence IDs (D-R1-5).
  const base = baseEligibilityOf(i, p, x, refs);
  const components: [UnresolvedComponent, Decision<unknown>][] = [['indication', i], ['prerequisites', p], ['exclusions', x]];

  return detach({
    applicability: output({ ...a, ids: sortRefs(a.ids, refs) }),
    indicationLocal: output({ ...l, ids: sortRefs(l.ids, refs) }),
    indication: output(i),
    prerequisites: output(p),
    exclusions: output(x),
    baseEligibility: valueOf(base),
    unresolvedComponents: components.filter(([, d]) => d.value === 'Unknown').map(([n]) => n),
    selection: 'NotInChoice' as const,
    safety: { policy: POLICY, status: 'NoChecksDeclared' as const },
    disposition: dispose(i, p, x, base),
    reviewRequirement: 'Clinician' as const,
    finalization: 'NotSupported' as const,
  });
}
