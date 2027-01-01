/**
 * EXPERIMENTAL, NONCLINICAL. Isolated execution of compiled PPL program expressions (I2).
 *
 * Evaluates `ref`, `evidenceValue`, `all`, Predicate outputs and Finding status/attributes over an
 * I1 package, given EvidenceQuery results SUPPLIED by the caller. It runs no evidence-query stage
 * (S1–S6), reads no patient record and generates no Need. Pure: no I/O, no clock, no input
 * mutation; results are detached and deep-frozen like compiler results.
 */
import { contractHoles } from '../compile/markers';
import { compiledKind, detach } from '../compile/registry';
import type { CompiledDeclaration, CompiledPackage, Expr, PreviewPackage } from '../compile/types';
import { quote } from '../quote';
import { compareCodePoints } from '../s1/resolve';
import { matters, type EvaluatedValue } from '../matters';
import { baseEligibilityOf, dispose, kleeneAny, reduceRecommendation, type RecommendationReduction } from '../recommendation';
import { projectEvidence } from './project';
import type {
  Cause,
  DecisionValue,
  ExecutionInputError,
  ExecutionResult,
  FindingAttributes,
  Marker,
  PreviewExecutionResult,
  ProgramOutput,
  SuppliedEvidence,
  TraceEntry,
  TraceStep,
} from './types';

export const CAUSES: readonly Cause[] = ['Missing', 'Conflicting', 'Unavailable', 'Invalid', 'Inadmissible', 'InsufficientEvidence'];
/** Fixture ID notation: `source/localId@revision`, optionally `#<sha-256 digest>` for a payload variant. */
export const EVIDENCE_ID = /^([^/@#]+)\/([^/@#]+)@([^/@#]+)(?:#([0-9a-f]{64}))?$/;

/** Canonical order of evidence IDs (contract §5.3): by (source, localId, revision, digest), code point. */
function idTuple(id: string): string[] {
  const m = EVIDENCE_ID.exec(id) as RegExpExecArray;
  return [m[1] as string, m[2] as string, m[3] as string, m[4] ?? ''];
}
/**
 * How the evaluator orders, deduplicates and displays evidence references. Identity is `compare`
 * (0 means the same reference); `label` is display text for trace strings only, never a key.
 */
export interface RefOps<R> {
  /** The R3 reducer's reference kind for this representation. */
  readonly kind: 'fixture-ids' | 'node-refs';
  readonly compare: (a: R, b: R) => number;
  readonly label: (r: R) => string;
}
/** Supplied fixture-notation strings: §5.3 tuple order; the string is its own identity. */
export const STRING_REFS: RefOps<string> = {
  kind: 'fixture-ids',
  compare: (a, b) => {
    const x = idTuple(a);
    const y = idTuple(b);
    for (let i = 0; i < 4; i += 1) {
      const d = compareCodePoints(x[i] as string, y[i] as string);
      if (d !== 0) return d;
    }
    return 0;
  },
  label: (r) => r,
};
/** Sorted by identity, one entry per identity. */
export function sortRefs<R>(ids: Iterable<R>, refs: RefOps<R>): R[] {
  return [...ids].sort(refs.compare).filter((r, i, a) => i === 0 || refs.compare(a[i - 1] as R, r) !== 0);
}
const sortIds = (ids: Iterable<string>): string[] => sortRefs(ids, STRING_REFS);
export const sortCauses = (cs: Iterable<Cause>): Cause[] => {
  const set = new Set(cs);
  return CAUSES.filter((c) => set.has(c));
};

// ---------- runtime values

/** `Evidence<Boolean>` over any reference type; extra fields (such as `provenance`) pass through untouched. */
export type EvidenceOf<R> =
  | { readonly status: 'Known'; readonly value: boolean; readonly supportingEvidenceIds: readonly R[] }
  | { readonly status: 'Unresolved'; readonly causes: readonly Cause[]; readonly candidateEvidenceIds: readonly R[] };

export type Decision<R> = { kind: 'decision'; value: 'True' | 'False' | 'Unknown'; causes: Cause[]; ids: R[] };

/**
 * Kleene `all` over complete Decisions (contract §3, Stage A §4.3): False with the False operands'
 * support; else Unknown with the Unknown operands' causes and candidates; else True with every
 * operand's support. `all()` is True with empty support.
 */
export function kleeneAll<R>(ds: readonly Decision<R>[], refs: RefOps<R>): Decision<R> {
  const f = ds.filter((d) => d.value === 'False');
  const u = ds.filter((d) => d.value === 'Unknown');
  if (f.length > 0) return { kind: 'decision', value: 'False', causes: [], ids: sortRefs(f.flatMap((d) => d.ids), refs) };
  if (u.length > 0) return { kind: 'decision', value: 'Unknown', causes: sortCauses(u.flatMap((d) => d.causes)), ids: sortRefs(u.flatMap((d) => d.ids), refs) };
  return { kind: 'decision', value: 'True', causes: [], ids: sortRefs(ds.flatMap((d) => d.ids), refs) };
}
/** `causes`: those of the unknown evidence that matters beside the undecided items. Only with the setting below on. */
type Marked = { kind: 'marker'; holes: string[]; causes: Cause[] };
type Value<R> = Decision<R> | { kind: 'evidence'; evidence: EvidenceOf<R> } | Marked;

/**
 * TEMPORARY until P6.8, and off: an undecided item affects a result only where it matters (SPEC R-FIX-5, card
 * P6.10). Only tests turn it on. Off, any undecided item below a result marks that result, as it always did.
 */
export const undecidedOnlyWhereItMatters = { on: false };

/**
 * `all` or `any` over values of which some depend on an undecided item. Off, the result does too. On, a decisive
 * operand settles the result, and otherwise it is open: undecided, with the causes of its unknown operands. That
 * is the path rule of `matters()`, because a settled condition names nothing that is below it.
 */
function combine<R>(vs: readonly Value<R>[], form: 'all' | 'any', refs: RefOps<R>): Decision<R> | Marked {
  const ds = vs.filter((v): v is Decision<R> => v.kind === 'decision');
  const open = vs.filter((v): v is Marked => v.kind === 'marker');
  const d = form === 'all' ? kleeneAll(ds, refs) : kleeneAny(ds, refs);
  if (open.length === 0 || (undecidedOnlyWhereItMatters.on && d.value === (form === 'all' ? 'False' : 'True'))) return d;
  return {
    kind: 'marker',
    holes: [...new Set(open.flatMap((m) => m.holes))].sort(compareCodePoints),
    causes: undecidedOnlyWhereItMatters.on ? sortCauses([...d.causes, ...open.flatMap((m) => m.causes)]) : [],
  };
}
/** What an output says of a mark. */
const markerOf = (m: Marked): Marker => (m.causes.length > 0 ? { holes: m.holes, causes: m.causes } : { holes: m.holes });

function showValue<R>(v: Value<R>, refs: RefOps<R>): string {
  if (v.kind === 'marker') return `Marker[${v.holes.join(', ')}]${v.causes.length > 0 ? ` with Unknown(${v.causes.join(', ')})` : ''}`;
  if (v.kind === 'evidence') {
    const e = v.evidence;
    return e.status === 'Known' ? `Known(${e.value}, [${e.supportingEvidenceIds.map(refs.label).join(', ')}])` : `Unresolved{${e.causes.join(', ')}}`;
  }
  return v.value === 'Unknown' ? `Unknown(${v.causes.join(', ')})` : v.value;
}

const settled = <R>(v: Value<R>): EvaluatedValue => {
  if (v.kind === 'evidence') return v.evidence.status === 'Unresolved' ? 'Open' : v.evidence.value ? 'True' : 'False';
  return v.kind === 'marker' || v.value === 'Unknown' ? 'Open' : v.value;
};
/** The value is swapped only when it is known: "not unknown" is unknown, with its causes (R-DL-5). */
const negated = <R>(d: Decision<R>): Decision<R> => ({ kind: 'decision', value: d.value === 'True' ? 'False' : d.value === 'False' ? 'True' : 'Unknown', causes: [...d.causes], ids: [...d.ids] });

// ---------- input validation (never patient uncertainty)

/**
 * The first invalid element of an array, or null when every element is valid. Explicit index loop:
 * an array hole (sparse array) and an `undefined` element are both invalid, never “not found”.
 */
export function elementProblem(x: unknown, name: string, valid: (v: unknown) => boolean, expected: string): string | null {
  if (!Array.isArray(x)) return `${name} must be an array`;
  for (let i = 0; i < x.length; i += 1) {
    if (!Object.prototype.hasOwnProperty.call(x, i)) return `${name}[${i}] is missing (sparse array)`;
    if (!valid(x[i])) return `${name}[${i}] is ${quote(x[i])}, not ${expected}`;
  }
  return null;
}

function normalizeEvidence(v: unknown): SuppliedEvidence | string {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return 'expected an Evidence<Boolean> object';
  const o = v as { [k: string]: unknown };
  const keys = Object.keys(o).sort();
  const ids = (x: unknown, name: string): string[] | string => {
    const problem = elementProblem(x, name, (i) => typeof i === 'string' && EVIDENCE_ID.test(i), 'an evidence ID (source/localId@revision[#digest])');
    return problem ?? sortIds(x as string[]);
  };
  if (o['status'] === 'Known') {
    if (keys.join() !== 'status,supportingEvidenceIds,value') return 'Known has exactly status, value, supportingEvidenceIds';
    if (typeof o['value'] !== 'boolean') return 'Known.value must be a boolean';
    const s = ids(o['supportingEvidenceIds'], 'supportingEvidenceIds');
    return typeof s === 'string' ? s : { status: 'Known', value: o['value'], supportingEvidenceIds: s };
  }
  if (o['status'] === 'Unresolved') {
    if (keys.join() !== 'candidateEvidenceIds,causes,status') return 'Unresolved has exactly status, causes, candidateEvidenceIds';
    const cs = o['causes'];
    if (!Array.isArray(cs) || cs.length === 0) return 'Unresolved.causes must be a nonempty set of causes';
    const causeProblem = elementProblem(cs, 'causes', (c) => CAUSES.includes(c as Cause), 'a Stage A cause');
    if (causeProblem) return causeProblem;
    const c = ids(o['candidateEvidenceIds'], 'candidateEvidenceIds');
    return typeof c === 'string' ? c : { status: 'Unresolved', causes: sortCauses(cs as Cause[]), candidateEvidenceIds: c };
  }
  return 'status must be Known or Unresolved';
}

function checkInputs(
  pkg: unknown,
  kind: 'CompiledPackage' | 'PreviewPackage',
  supplied: unknown,
): { errors: ExecutionInputError[]; evidence: Map<string, SuppliedEvidence> } {
  const errors: ExecutionInputError[] = [];
  const evidence = new Map<string, SuppliedEvidence>();
  // Only objects the compiler itself produced in this process are accepted (a private registry);
  // tags, shape and frozenness are not proof of compilation.
  const produced = compiledKind(pkg);
  if (produced !== kind) {
    const p = pkg as { outcome?: unknown } | null;
    const what = produced ? `an I1 ${produced}` : p && typeof p === 'object' && 'outcome' in p ? `a compile result (${String(p.outcome)}), not a package` : 'an object the I1 compiler did not produce';
    errors.push({ code: 'INVALID_PACKAGE', message: `expected an I1 ${kind}; got ${what}` });
    return { errors, evidence };
  }
  if (!(supplied instanceof Map)) {
    errors.push({ code: 'INVALID_QUERY_RESULTS', message: 'query results must be a Map from EvidenceQuery ID to Evidence<Boolean>' });
    return { errors, evidence };
  }
  const queries = new Map((pkg as CompiledPackage | PreviewPackage).declarations.filter((d) => d.kind === 'EvidenceQuery').map((d) => [d.id, d]));
  for (const [id, v] of supplied as Map<unknown, unknown>) {
    const q = typeof id === 'string' ? queries.get(id) : undefined;
    if (!q || q.kind !== 'EvidenceQuery') {
      errors.push({ code: 'UNEXPECTED_QUERY_RESULT', query: String(id), message: `no EvidenceQuery '${String(id)}' in this package` });
    } else if (contractHoles(q.contract).length > 0) {
      errors.push({ code: 'RESULT_FOR_HOLED_QUERY', query: q.id, message: `'${q.id}' contains the authoring hole(s) ${contractHoles(q.contract).join(', ')}; a supplied result cannot fill it` });
    } else {
      const e = normalizeEvidence(v);
      if (typeof e === 'string') errors.push({ code: 'MALFORMED_QUERY_RESULT', query: q.id, message: e });
      else evidence.set(q.id, e);
    }
  }
  for (const q of queries.values()) {
    if (q.kind === 'EvidenceQuery' && contractHoles(q.contract).length === 0 && !supplied.has(q.id)) {
      errors.push({ code: 'MISSING_QUERY_RESULT', query: q.id, message: `no supplied result for '${q.id}'; an absent result is an input error, never Unresolved{Missing}` });
    }
  }
  errors.sort((a, b) => compareCodePoints(a.query ?? '', b.query ?? '') || compareCodePoints(a.code, b.code));
  return { errors, evidence };
}

// ---------- evaluation

function evaluate<R>(pkg: CompiledPackage | PreviewPackage, evidence: ReadonlyMap<string, EvidenceOf<R>>, refs: RefOps<R>, origin: 'supplied' | 'computed', previewStages?: ReadonlyMap<string, readonly string[]>) {
  type V = Value<R>;
  type D = Decision<R>;
  const show = (v: V) => showValue(v, refs);
  const values = new Map<string, V>();
  const outputs: [string, ProgramOutput][] = [];
  const trace: TraceEntry[] = [];
  const attributes: [string, FindingAttributes][] = [];
  const conditions = new Map<Expr, EvaluatedValue>();
  const staticMarkers = new Map(('markers' in pkg ? pkg.markers : []).map((m) => [m.output, m.holes]));

  /** The declarations and holes a sub-expression's steps read directly. */
  const readsOf = (ss: readonly TraceStep[]): string[] => [...new Set(ss.flatMap((x) => (x.form === 'ref' || x.form === 'hole' ? x.uses : [])))];
  const expr = (e: Expr, steps: TraceStep[]): V => {
    if (e.form === 'hole') {
      const v: V = { kind: 'marker', holes: [e.hole], causes: [] };
      steps.push({ source: e.location, form: 'hole', result: show(v), uses: [e.hole], because: `authoring hole ${e.hole}: incomplete authoring, not patient uncertainty` });
      return v;
    }
    if (e.form === 'ref') {
      const v = values.get(e.target) as V;
      steps.push({ source: e.location, form: 'ref', result: show(v), uses: [e.target], because: `reads ${e.target}` });
      return v;
    }
    if (e.form === 'evidenceValue') {
      const before = steps.length;
      const a = expr(e.arg, steps);
      const uses = readsOf(steps.slice(before));
      let v: V;
      let because: string;
      if (a.kind === 'marker') {
        v = a;
        because = 'the projected query is an authoring hole, so the marker is kept';
      } else {
        const ev = (a as { kind: 'evidence'; evidence: EvidenceOf<R> }).evidence;
        const d = projectEvidence(ev);
        v = d.value === 'Unknown'
          ? { kind: 'decision', value: 'Unknown', causes: [...d.causes], ids: [...(ev as Extract<EvidenceOf<R>, { status: 'Unresolved' }>).candidateEvidenceIds] }
          : { kind: 'decision', value: d.value, causes: [], ids: [...(ev as Extract<EvidenceOf<R>, { status: 'Known' }>).supportingEvidenceIds] };
        because = `${show(a)} projects to ${show(v)} with the same ${ev.status === 'Known' ? 'supporting' : 'candidate'} IDs (contract §5.2)`;
      }
      steps.push({ source: e.location, form: 'evidenceValue', result: show(v), uses, because });
      return v;
    }
    if (e.form === 'not') {
      const before = steps.length;
      const a = expr(e.arg, steps);
      const uses = readsOf(steps.slice(before));
      let v: V;
      let because: string;
      if (a.kind === 'marker') {
        v = a;
        because = `the operand depends on authoring hole(s) ${a.holes.join(', ')}; Boolean simplification never removes a marker`;
      } else {
        const d = a as D;
        v = negated(d);
        because = `not ${show(a)} = ${show(v)} (the value is swapped only when it is known; causes and evidence are kept)`;
      }
      conditions.set(e, settled(v));
      steps.push({ source: e.location, form: 'not', result: show(v), uses, because });
      return v;
    }
    // all and any: every operand is evaluated and traced, even after a decisive one.
    const ops = e.args.map((x) => {
      const before = steps.length;
      const v = expr(x, steps);
      return { v, uses: readsOf(steps.slice(before)) };
    });
    const marked = ops.filter((o) => o.v.kind === 'marker');
    let v: V;
    let because: string;
    if (marked.length > 0) {
      const m = combine(ops.map((o) => o.v), e.form, refs);
      v = m;
      because = m.kind === 'decision'
        ? `${e.form}(${ops.map((o) => show(o.v)).join(', ')}) = ${show(m)} (Kleene; support from the ${m.value} operands, so the undecided operand(s) have no effect here)`
        : `an operand depends on authoring hole(s) ${m.holes.join(', ')}; Boolean simplification never removes a marker${undecidedOnlyWhereItMatters.on ? ' that could still change the value' : ''}`;
    } else {
      const ds = ops.map((o) => o.v as D);
      const f = ds.filter((d) => d.value === 'False');
      const u = ds.filter((d) => d.value === 'Unknown');
      if (e.form === 'any') {
        const t = ds.filter((d) => d.value === 'True');
        v = kleeneAny(ds, refs);
        because = ds.length === 0
          ? 'any() over zero operands is False with empty support'
          : `any(${ds.map(show).join(', ')}) = ${show(v)} (Kleene; ${t.length > 0 ? 'support from the True operands' : u.length > 0 ? 'causes and candidates from the Unknown operands' : 'support from every operand'})`;
      } else {
        v = kleeneAll(ds, refs);
        because = ds.length === 0
          ? 'all() over zero operands is True with empty support'
          : `all(${ds.map(show).join(', ')}) = ${show(v)} (Kleene; ${f.length > 0 ? 'support from the False operands' : u.length > 0 ? 'causes and candidates from the Unknown operands' : 'support from every operand'})`;
      }
    }
    conditions.set(e, settled(v));
    steps.push({ source: e.location, form: e.form, result: show(v), uses: [...new Set(ops.flatMap((o) => o.uses))], because });
    return v;
  };

  const decisionOutput = (v: V, field: 'decision' | 'status'): ProgramOutput => {
    if (v.kind === 'marker') return (field === 'decision' ? { marker: markerOf(v) } : { status: { marker: markerOf(v) } }) as ProgramOutput;
    const d = v as D;
    const value: DecisionValue = d.value === 'Unknown' ? { value: 'Unknown', causes: d.causes } : { value: d.value };
    const ids = d.value === 'Unknown' ? { candidateEvidenceIds: d.ids } : { supportingEvidenceIds: d.ids };
    return { [field]: value, ...ids } as unknown as ProgramOutput;
  };
  const checkMarker = (output: string, v: V) => {
    const expected = staticMarkers.get(output) ?? [];
    const got = v.kind === 'marker' ? v.holes : [];
    // An item that does not matter for this patient is not named.
    if (undecidedOnlyWhereItMatters.on && got.every((hole) => expected.includes(hole))) return;
    if (expected.join('\u0000') !== got.join('\u0000')) throw new Error(`invariant: ${output} marker ${got} differs from the compiler's static marker ${expected}`);
  };

  /** The undecided items below an output that its result does not name: "undecided, no effect for this patient". */
  const noEffect = (output: string, v: V): { undecidedNoEffect?: readonly string[] } => {
    const named = v.kind === 'marker' ? v.holes : [];
    const rest = undecidedOnlyWhereItMatters.on ? (staticMarkers.get(output) ?? []).filter((hole) => !named.includes(hole)) : [];
    return rest.length > 0 ? { undecidedNoEffect: rest } : {};
  };

  /** R-FIX-5: the undecided items that matter to a finding or recommendation, with the causes of the unknown evidence that does. Null without such an item. */
  const undecided = (output: string, part: 'status' | 'disposition'): Marked | null => {
    const found = [...matters(pkg, output, { declarations: new Map([...values].map(([id, v]) => [id, settled(v)])), conditions })];
    // What matters holds evidence as well; the static marker names the undecided items, in their order.
    const holes = (staticMarkers.get(`${output}.${part}`) ?? []).filter((hole) => found.includes(hole));
    const causes = found.flatMap((name) => {
      const v = values.get(name);
      return v?.kind === 'evidence' && v.evidence.status === 'Unresolved' ? v.evidence.causes : [];
    });
    return holes.length === 0 ? null : { kind: 'marker', holes, causes: sortCauses(causes) };
  };

  for (const d of pkg.declarations as readonly CompiledDeclaration[]) {
    const steps: TraceStep[] = [];
    if (d.kind === 'EvidenceQuery') {
      const source = `${d.location}/contract`;
      const holes = contractHoles(d.contract);
      if (holes.length > 0) {
        const v: V = { kind: 'marker', holes: [...holes].sort(compareCodePoints), causes: [] };
        values.set(d.id, v);
        checkMarker(d.id, v);
        // The stages a raw-input preview actually ran for this query; isolated execution runs none.
        const ran = previewStages?.get(d.id) ?? [];
        outputs.push([d.id, { marker: { holes: v.holes }, stagesRun: [...ran] } as ProgramOutput]);
        const because = d.contract.kind === 'hole'
          ? `whole-contract authoring hole ${d.contract.hole}: no evidence stage runs and nothing is read`
          : previewStages
            ? `criterion authoring hole(s) ${holes.join(', ')}: the query stays marked (incomplete authoring, not patient uncertainty). Preview-query evaluation ran ${ran.join(', ')} on this evaluation's records (per-record results in this query's preview result); nothing was classified and no S6 result or Evidence<Boolean> exists`
            : `criterion authoring hole(s) ${holes.join(', ')}: the query is marked; no evidence stage runs in isolated execution (S1–S4 and the sibling criterion run in experimentalEvaluatePreviewQuery)`;
        trace.push({ output: d.id, source, result: show(v), because, steps });
      } else {
        const ev = evidence.get(d.id) as EvidenceOf<R>;
        const v: V = { kind: 'evidence', evidence: ev };
        values.set(d.id, v);
        // The evidence object itself, unchanged (computed evidence keeps its provenance).
        outputs.push([d.id, { evidence: ev, origin } as unknown as ProgramOutput]);
        const because = origin === 'supplied'
          ? 'supplied directly as Evidence<Boolean>; the evidence-query pipeline (S1–S6) did not run'
          : 'computed by the evidence-query pipeline (S1–S6) from this evaluation’s raw records; its S6 trace is in queryEvidence.trace';
        trace.push({ output: d.id, source, result: show(v), because, steps });
      }
    } else if (d.kind === 'Predicate') {
      const v = expr(d.expr, steps);
      values.set(d.id, v);
      checkMarker(d.id, v);
      outputs.push([d.id, { ...decisionOutput(v, 'decision'), ...noEffect(d.id, v) }]);
      trace.push({ output: d.id, source: `${d.location}/expr`, result: show(v), because: (steps[steps.length - 1] as TraceStep).because, steps });
    } else if (d.kind === 'Recommendation') {
      recommendation(d, pkg, values, undecided, refs, expr, show, checkMarker, noEffect, outputs, trace);
    } else {
      const value = expr(d.status, steps);
      const v = undecidedOnlyWhereItMatters.on && value.kind === 'marker' ? (undecided(d.id, 'status') as Marked) : value;
      checkMarker(`${d.id}.status`, v);
      const out = { ...decisionOutput(v, 'status'), ...noEffect(`${d.id}.status`, v) } as { [k: string]: unknown };
      trace.push({ output: `${d.id}.status`, source: `${d.location}/status`, result: show(v), because: `${(steps[steps.length - 1] as TraceStep).because}. A False status says only that this finding is not established`, steps });
      if (d.urgency) {
        const u: V = { kind: 'marker', holes: [d.urgency.hole], causes: [] };
        checkMarker(`${d.id}.urgency`, u);
        out['urgency'] = { marker: { holes: u.holes } };
        const source = d.urgency.location.replace(/\/hole$/, '');
        trace.push({ output: `${d.id}.urgency`, source, result: show(u), because: `attribute hole ${d.urgency.hole}: marks only this attribute, never the status`, steps: [] });
      }
      outputs.push([d.id, out as ProgramOutput]);
      attributes.push([d.id, { label: d.label, heading: d.heading, cites: d.cites }]);
    }
  }
  /** P6.11: the names that matter to any finding or recommendation of this one evaluation (`matters()`, card P6.9). */
  const whatMatters = (): ReadonlySet<string> => {
    const now = { declarations: new Map([...values].map(([id, v]) => [id, settled(v)])), conditions };
    return new Set(pkg.declarations.flatMap((d) => (d.kind === 'Finding' || d.kind === 'Recommendation' ? [...matters(pkg, d.id, now)] : [])));
  };
  return { outputs, trace, attributes, whatMatters };
}

// ---------- Recommendation (normal mode; R1 §3, provider-assessment-loop R4)

const showDecision = (v: DecisionValue) => (v.value === 'Unknown' ? `Unknown(${v.causes.join(', ')})` : v.value);
/** R1 §3 / Stage A §8 rows, keyed by the reducer's reason (one reason per row). */
const ROWS: { readonly [reason: string]: string } = {
  NOT_INDICATED: 'Stage A §8 row 1: I = False → NotApplicable / NOT_INDICATED; an established exclusion stays reported on exclusions',
  EXCLUSION_ESTABLISHED: 'Stage A §8 row 2: I ≠ False and X = True → Withheld / EXCLUSION_ESTABLISHED; Withheld is not evidence that the indication was established',
  PREREQUISITE_UNSATISFIED: 'Stage A §8 row 3: P = False → NotApplicable / PREREQUISITE_UNSATISFIED; the indication value stays reported',
  ELIGIBILITY_UNRESOLVED: 'Stage A §8 row 4: base eligibility Unknown → Unresolved / ELIGIBILITY_UNRESOLVED; its causes are base eligibility causes (no recommendation-level Need)',
  ELIGIBLE: 'Stage A §8 row 9: base eligibility True, outside any choice (selected by definition) → Proposed / ELIGIBLE: an ActionProposal only, not approved, ordered, delivered or clinically cleared',
};

/**
 * Evaluates one Recommendation: its local indication and group elements with the program's own
 * expression evaluator, the applicability from this same evaluation. With no authoring marker on any
 * input and an explicit safety policy (always so in a normal package), the accepted R3 reducer does all
 * truth, aggregation and disposition work. Otherwise (preview, R5) each component is combined by the
 * reducer's own functions only where its inputs are complete, and carries the R1 §4 marker where they
 * are not: no Decision is manufactured, and a marker is never removed by a decisive value.
 */
function recommendation<R>(
  d: Extract<CompiledDeclaration, { kind: 'Recommendation' }>,
  pkg: CompiledPackage | PreviewPackage,
  values: ReadonlyMap<string, Value<R>>,
  undecided: (output: string, part: 'status' | 'disposition') => Marked | null,
  refs: RefOps<R>,
  expr: (e: Expr, steps: TraceStep[]) => Value<R>,
  show: (v: Value<R>) => string,
  checkMarker: (output: string, v: Value<R>) => void,
  noEffect: (output: string, v: Value<R>) => object,
  outputs: [string, ProgramOutput][],
  trace: TraceEntry[],
): void {
  type D = Decision<R>;
  type M = Marked;
  const appId = pkg.applicabilityId;
  const app = values.get(appId) as Value<R>;
  const iSteps: TraceStep[] = [];
  const local = expr(d.indication, iSteps);
  iSteps.push({ source: `${d.location}/indication`, form: 'ref', result: show(app), uses: [appId], because: `reads ${appId}: the program applicability, bound by the compiler (D-R1-7, Stage A §6.2), not authored in this indication` });
  // A whole-group hole is one marker for the group, never an empty group.
  const group = (g: Extract<CompiledDeclaration, { kind: 'Recommendation' }>['prerequisites'], steps: TraceStep[]): Value<R>[] => {
    if (g.kind === 'elements') return g.elements.map((e) => expr(e, steps));
    steps.push({ source: g.location, form: 'hole', result: `Marker[${g.hole}]`, uses: [g.hole], because: `whole-group authoring hole ${g.hole}: incomplete authoring, not patient uncertainty and not an empty group` });
    return [{ kind: 'marker', holes: [g.hole], causes: [] }];
  };
  const pSteps: TraceStep[] = [];
  const ps = group(d.prerequisites, pSteps);
  const xSteps: TraceStep[] = [];
  const xs = group(d.exclusions, xSteps);
  const isD = (v: Value<R>): v is D => {
    if (v.kind === 'evidence') throw new Error(`invariant: Recommendation ${d.id} read query evidence directly`);
    return v.kind === 'decision';
  };
  const component = (v: Value<R>) => {
    if (!isD(v)) return { marker: markerOf(v as M) };
    const value: DecisionValue = v.value === 'Unknown' ? { value: 'Unknown', causes: v.causes } : { value: v.value };
    const ids = sortRefs(v.ids, refs);
    return v.value === 'Unknown' ? { decision: value, candidateEvidenceIds: ids } : { decision: value, supportingEvidenceIds: ids };
  };
  const safetyHole = d.safety.kind === 'hole' ? d.safety.hole : null;
  const complete = isD(app) && isD(local) && ps.every(isD) && xs.every(isD) && d.safety.kind === 'policy';

  // Component values: Decisions (complete inputs) or markers. I, P and X use the reducer's combinators.
  let i: Value<R>, p: Value<R>, x: Value<R>, base: Value<R>, disposition: unknown, r: { [k: string]: unknown };
  if (complete && d.safety.kind === 'policy') {
    const red = (reduceRecommendation as (inp: unknown, k: RefOps<R>['kind']) => RecommendationReduction<R>)(
      { applicability: component(app), indicationLocal: component(local), prerequisites: ps.map(component), exclusions: xs.map(component), safetyPolicy: d.safety.policy },
      refs.kind,
    );
    const back = (c: { decision: DecisionValue }): D => ({ kind: 'decision', value: c.decision.value, causes: c.decision.value === 'Unknown' ? [...c.decision.causes] : [], ids: [] });
    [i, p, x] = [back(red.indication), back(red.prerequisites), back(red.exclusions)];
    base = { kind: 'decision', value: red.baseEligibility.value, causes: red.baseEligibility.value === 'Unknown' ? [...red.baseEligibility.causes] : [], ids: [] };
    disposition = red.disposition;
    r = { ...red };
  } else {
    i = combine([app, local], 'all', refs);
    p = combine(ps, 'all', refs);
    x = combine(xs, 'any', refs);
    base = [i, p, x].every(isD) ? baseEligibilityOf(i as D, p as D, x as D, refs) : combine([i, p, isD(x) ? negated(x) : x], 'all', refs);
    const named = undecidedOnlyWhereItMatters.on ? undecided(d.id, 'disposition') : combine([base, ...(safetyHole ? [{ kind: 'marker' as const, holes: [safetyHole], causes: [] }] : [])], 'all', refs) as M;
    // No undecided item matters: what is open is unknown evidence only, and the rows of today's table decide.
    disposition = named === null ? dispose(i as D, p as D, x as D, base as D) : { marker: markerOf(named) };
    r = {
      applicability: component(app),
      indicationLocal: component(local),
      indication: component(i),
      prerequisites: component(p),
      exclusions: component(x),
      baseEligibility: isD(base) ? (base.value === 'Unknown' ? { value: 'Unknown', causes: base.causes } : { value: base.value }) : { marker: markerOf(base as M) },
      unresolvedComponents: ([['indication', i], ['prerequisites', p], ['exclusions', x]] as const).filter(([, v]) => isD(v) && v.value === 'Unknown').map(([n]) => n),
      selection: 'NotInChoice',
      // A safety hole is incomplete authoring: never "no checks declared".
      safety: safetyHole ? { marker: { holes: [safetyHole] } } : { policy: (d.safety as { policy: string }).policy, status: 'NoChecksDeclared' },
      disposition,
      reviewRequirement: 'Clinician',
      finalization: 'NotSupported',
    };
  }
  const dispositionValue: Value<R> = 'marker' in (disposition as object) ? { kind: 'marker', causes: [], ...(disposition as { marker: { holes: string[] } }).marker } : { kind: 'decision', value: 'True', causes: [], ids: [] };
  // Every evaluated marker equals the compiler's static marker for that output (R1 §4, D-R1-6).
  checkMarker(`${d.id}.indication`, i);
  checkMarker(`${d.id}.prerequisites`, p);
  checkMarker(`${d.id}.exclusions`, x);
  checkMarker(`${d.id}.baseEligibility`, base);
  checkMarker(`${d.id}.disposition`, dispositionValue);

  outputs.push([d.id, { identity: { package: pkg.packageId, recommendation: d.id }, action: { kind: d.action.kind, text: d.action.text, cites: d.action.cites }, ...r, ...noEffect(`${d.id}.disposition`, dispositionValue) } as unknown as ProgramOutput]);
  const v = (c: Value<R>) => (isD(c) ? showDecision(c.value === 'Unknown' ? { value: 'Unknown', causes: c.causes } : { value: c.value }) : show(c));
  const hole = (c: Value<R>, what: string) => `${what} depends on authoring hole(s) ${(c as M).holes.join(', ')}: incomplete authoring, not patient uncertainty; Boolean simplification never removes a marker`;
  const count = (n: number) => `${n} element${n === 1 ? '' : 's'}`;
  const groupBecause = (g: Value<R>, elems: Value<R>[], authored: { kind: string }, name: 'P' | 'X', op: 'all' | 'any', empty: string) =>
    !isD(g)
      ? authored.kind === 'hole' ? `${name} is a whole-group authoring hole (${(g as M).holes.join(', ')}); not an empty group and not patient uncertainty` : hole(g, name)
      : elems.length === 0 ? empty : `${name} = ${op}(${count(elems.length)}) = ${v(g)}${op === 'any' ? ' (internal to the exclusion group, not an authored form)' : ''}`;
  const disp = disposition as { value?: string; reason?: string; qualifications?: string[]; marker?: { holes: string[] } };
  const xNote = isD(x) && x.value === 'True' ? ' X = True stays reported on exclusions; it does not remove the marker (R1 §4).' : '';
  trace.push(
    {
      output: `${d.id}.indication`, source: `${d.location}/indication`, result: v(i),
      because: isD(i)
        ? `I = all(${appId}, indication) = all(${v(app)}, ${v(local)}) = ${v(i)}; the applicability is bound by the compiler (D-R1-7)`
        : `I = all(${appId}, indication) = all(${v(app)}, ${v(local)}): ${hole(i, 'I')}. The applicability is bound by the compiler (D-R1-7)`,
      steps: iSteps,
    },
    { output: `${d.id}.prerequisites`, source: `${d.location}/prerequisites`, result: v(p), because: groupBecause(p, ps, d.prerequisites, 'P', 'all', 'P = all() over the intentionally empty prerequisite group is True with empty support'), steps: pSteps },
    { output: `${d.id}.exclusions`, source: `${d.location}/exclusions`, result: v(x), because: groupBecause(x, xs, d.exclusions, 'X', 'any', 'X = any() over the intentionally empty exclusion group is False with empty support'), steps: xSteps },
    {
      output: `${d.id}.baseEligibility`, source: d.location, result: v(base),
      because: isD(base)
        ? `all(I, P, not X) = all(${v(i)}, ${v(p)}, not ${v(x)}) = ${v(base)}; value and causes only, evidence stays on I, P and X. Safety is not part of base eligibility`
        : `all(I, P, not X) = all(${v(i)}, ${v(p)}, not ${v(x)}): ${hole(base, 'base eligibility')}. Safety is not part of base eligibility`,
      steps: [],
    },
    disp.marker
      ? {
          output: `${d.id}.disposition`, source: d.location, result: `Marker[${disp.marker.holes.join(', ')}]`,
          because: `No disposition rule ran: the disposition depends on authoring hole(s) ${disp.marker.holes.join(', ')}${isD(base) ? '' : ' through base eligibility'}${safetyHole ? `; safety is authoring hole ${safetyHole}: no safety requirement is authored, which is not NoChecksDeclared, and no safety assessment ran` : ''}.${xNote} Review: clinician required; finalization not supported`,
          steps: [],
        }
      : {
          output: `${d.id}.disposition`, source: d.location,
          result: `${disp.value} / ${disp.reason}${(disp.qualifications ?? []).length > 0 ? ` [${(disp.qualifications ?? []).join(', ')}]` : ''}`,
          because: `${ROWS[disp.reason as string]}${(disp.qualifications ?? []).length > 0 ? '; INDICATION_UNRESOLVED because I is Unknown' : ''}. Safety: ${safetyHole ? `authoring hole ${safetyHole}, which cannot change this result` : `${(r['safety'] as { policy: string }).policy} declares no checks (NoChecksDeclared)`}; no safety assessment ran. Review: clinician required; finalization not supported`,
          steps: [],
        },
  );
}

/**
 * Internal (not exported from the package): the one expression evaluator, over any reference type.
 * Callers own the evidence: the supplied-results APIs validate it, the raw-record entry point computes it.
 */
export function evaluateProgram<R>(
  pkg: CompiledPackage | PreviewPackage,
  evidence: ReadonlyMap<string, EvidenceOf<R>>,
  refs: RefOps<R>,
  origin: 'supplied' | 'computed',
  /** Raw-input preview only: the stages its preview-query evaluation actually ran, per holed query. */
  previewStages?: ReadonlyMap<string, readonly string[]>,
) {
  const { outputs, trace, attributes } = evaluate(pkg, evidence, refs, origin, previewStages);
  // Pairs → own data properties (detach), so IDs such as `__proto__` stay ordinary keys.
  return { outputs: Object.fromEntries(outputs), findingAttributes: Object.fromEntries(attributes), trace };
}

/** Internal, for query Needs (card P6.11): one evaluation of the program, and what matters to any of its findings or recommendations. */
export const evaluateWhatMatters = <R>(pkg: CompiledPackage, evidence: ReadonlyMap<string, EvidenceOf<R>>, refs: RefOps<R>): ReadonlySet<string> =>
  evaluate(pkg, evidence, refs, 'computed').whatMatters();

function run(pkg: CompiledPackage | PreviewPackage, evidence: Map<string, SuppliedEvidence>) {
  return {
    outcome: 'Executed' as const,
    experimental: 'nonclinical-ppl-isolated-execution-v0' as const,
    scope: 'program-expressions-with-supplied-query-results' as const,
    packageId: pkg.packageId,
    ...evaluateProgram(pkg, evidence, STRING_REFS, 'supplied'),
  };
}

/**
 * Normal isolated execution: a complete CompiledPackage plus one supplied Evidence<Boolean> per
 * EvidenceQuery. Program expressions only; NOT end-to-end evaluation (no query is computed).
 */
export function executeWithSuppliedQueryResults(pkg: CompiledPackage, suppliedQueryResults: ReadonlyMap<string, SuppliedEvidence>): ExecutionResult {
  const { errors, evidence } = checkInputs(pkg, 'CompiledPackage', suppliedQueryResults);
  if (errors.length > 0) return detach({ outcome: 'ExecutionInputError', errors });
  return detach({ ...run(pkg, evidence), mode: 'normal' as const });
}

/**
 * Preview isolated execution: a PreviewPackage plus supplied results for its complete queries only.
 * Holed outputs keep their authoring markers; publication stays blocked.
 */
export function executePreviewWithSuppliedQueryResults(pkg: PreviewPackage, suppliedQueryResults: ReadonlyMap<string, SuppliedEvidence>): PreviewExecutionResult {
  const { errors, evidence } = checkInputs(pkg, 'PreviewPackage', suppliedQueryResults);
  if (errors.length > 0) return detach({ outcome: 'ExecutionInputError', errors });
  return detach({ ...run(pkg, evidence), mode: 'preview' as const, publication: 'Blocked' as const, markers: pkg.markers, inspectable: pkg.inspectable });
}
