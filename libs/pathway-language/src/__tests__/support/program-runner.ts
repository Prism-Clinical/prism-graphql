/**
 * EXPERIMENTAL, NONCLINICAL. Runs the compile/preview expectations of the first-program acceptance
 * examples (docs/superpowers/records/pathway-language/programs/examples) against the I1 compiler.
 *
 * Checked, and reported separately:
 * - I1 compiler checks: `compile`, `preview`, and `state` where compilation alone decides it;
 * - I2 isolated program-expression checks: applicability, Predicate and Finding outputs and their
 *   trace entries, executed over the example's own expected query evidence SUPPLIED directly. These
 *   are isolated tests, NOT end-to-end runs: no query is computed;
 * - I2 preview-output checks: every preview output and trace entry that depends only on markers;
 * - raw-input checks (bounded I6 slice): for a compiled one-query program with raw inputs, every
 *   expected output (query evidence included), trace `source`/`result`, `causeAttribution` and
 *   `state`, from experimentalExecuteFromRawRecords over the example's own records and snapshot.
 *   Structured references are compared in fixture notation (a display projection); the structured
 *   identities themselves are checked by the unit tests.
 * - raw-input preview checks (bounded I6 slice): for a one-query PreviewPackage whose query is holed,
 *   every expected output and trace `source`/`result` from experimentalExecutePreviewFromRawRecords
 *   over the example's own raw inputs; and, separately, partial query-stage checks (the stages the
 *   preview query actually ran, the query marker, no S6 cause attribution, publication blocked).
 * - complete-query preview checks (bounded I6 slice): for a one-query PreviewPackage whose query is
 *   complete (holes elsewhere), every expected output (query evidence included), trace
 *   `source`/`result`, `causeAttribution`, and the incomplete-authoring state with publication
 *   blocked, from the same entry point over the example's own raw inputs and snapshot statements.
 * - multi-query raw-input checks (bounded I6 slice): for a compiled program with several complete
 *   queries, every expected output (each query's evidence included), trace `source`/`result`, each
 *   query's `causeAttribution` and `state`, from the same entry point over one shared snapshot.
 * Everything else (Needs, multi-query preview) stays outside scope.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import {
  compileText,
  compileTextPreview,
  experimentalCompile,
  experimentalCompilePreview,
  experimentalExecutePreviewWithSuppliedQueryResults,
  experimentalExecuteFromRawRecords,
  experimentalExecutePreviewFromRawRecords,
  experimentalExecuteWithSuppliedQueryResults,
  type NodeRef,
  type QueryEvidenceResult,
  type RawExecutionResult,
  type CompiledProgram,
  type Diagnostic,
  type JsonValue,
  type SuppliedEvidence,
} from '../../index';
import type { RawPreviewSingleQueryResult } from '../../index';

export const PROGRAM_DIR = join(__dirname, '..', '..', '..', '..', '..', 'docs', 'superpowers', 'records', 'pathway-language', 'programs');

type Json = { [k: string]: any }; // example documents are untyped JSON

/** RFC 6902 `replace` only: example patches are harness input preparation, not a language feature. */
export function applyPatch(doc: JsonValue, patch: readonly Json[]): JsonValue {
  const copy = JSON.parse(JSON.stringify(doc)) as Json;
  for (const op of patch) {
    if (op.op !== 'replace') throw new Error(`unsupported patch op ${op.op}`);
    const parts = (op.path as string).split('/').slice(1).map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'));
    const last = parts.pop() as string;
    const parent = parts.reduce((o: Json, k) => o[k], copy);
    if (!(last in parent)) throw new Error(`patch path ${op.path} does not exist`);
    parent[last] = op.value;
  }
  return copy;
}

export interface ExampleReport {
  id: string;
  /** I1 compiler checks. */
  checked: number;
  /** I2 isolated program-expression checks (supplied query evidence). */
  executionChecked: number;
  /** I2 preview-output checks. */
  previewChecked: number;
  /** Raw-input checks: the program executed over query evidence computed from the example's records. */
  rawChecked: number;
  /** Raw-input preview checks: program preview outputs and trace from the example's own raw inputs. */
  rawPreviewChecked: number;
  /** Partial query-stage checks of that raw preview (stages run, query marker, no attribution, publication). */
  partialStageChecked: number;
  /** Complete-query preview checks: a complete query's computed evidence inside a PreviewPackage. */
  completePreviewChecked: number;
  /** Multi-query raw-input checks: several complete queries computed over one shared snapshot. */
  multiRawChecked: number;
  /** Multi-query raw-input preview checks: program outputs and trace, plus per query its authoring state, stages, snapshot handling, criteria or attribution. */
  multiPreviewChecked: number;
  failures: string[];
  outOfScope: string[];
}

/** Complete EvidenceQuery IDs of a package, read from the package (never hard-coded); a criterion-holed query is not complete. */
const completeQueries = (p: CompiledProgram) =>
  new Set(p.declarations.filter((d) => d.kind === 'EvidenceQuery' && d.contract.kind === 'explicit-assertion-v0').map((d) => d.id));
/** Criterion-holed EvidenceQuery IDs: their raw-preview output reports S1–S5, isolated preview runs none. */
const criterionHoledQueries = (p: CompiledProgram) =>
  new Set(p.declarations.filter((d) => d.kind === 'EvidenceQuery' && d.contract.kind === 'explicit-assertion-v0-incomplete').map((d) => d.id));

/** Compares program-level outputs and trace entries of one execution; returns the number of checks. */
function compareExecution(exp: Json, result: Json, supplied: Set<string>, report: ExampleReport, label: string): number {
  let n = 0;
  const check = (ok: boolean, what: string) => {
    n += 1;
    if (!ok) report.failures.push(`${label} ${what}`);
  };
  if (result.outcome !== 'Executed') {
    check(false, `execution failed: ${JSON.stringify(result.errors)}`);
    return n;
  }
  for (const [name, expected] of Object.entries(exp.outputs as Json)) {
    if (supplied.has(name)) continue; // supplied query evidence is input, not an output to check
    check(isDeepStrictEqual(result.outputs[name], expected), `outputs[${name}] ${JSON.stringify(result.outputs[name])}`);
  }
  for (const t of exp.trace as Json[]) {
    if (supplied.has(t.output)) continue;
    const got = (result.trace as Json[]).find((x) => x.output === t.output);
    check(sameSource(got?.source, t.source) && got?.result === t.result, `trace ${t.output}: ${JSON.stringify(got && { source: got.source, result: got.result })}`);
  }
  return n;
}

/**
 * Whether a trace entry names the expected place. For a JSON program the place is the example's own JSON pointer,
 * such as `/nodes/2/status`. For a text program (P3.7) it is a position, with the same part after it where the
 * statement has parts, such as `x.ppl:29:1/status`. The example cannot state a position, so its form is checked,
 * and the part where there is one.
 */
let textPositions = false;
function sameSource(got: unknown, expected: string): boolean {
  if (!textPositions) return got === expected;
  const part = typeof got === 'string' ? /:\d+:\d+(\/[A-Za-z]+)?$/.exec(got) : null;
  return part !== null && (part[1] === undefined || part[1] === expected.slice(expected.lastIndexOf('/')));
}

const showRef = (n: NodeRef) => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}${n.digest ? `#${n.digest}` : ''}`;

const rawInput = (i: Json) => ({
  subject: i.context.subject,
  revisions: i.records,
  retractions: i.retractions,
  contextEncounter: i.context.encounter,
  contextEpisode: i.context.episode,
  snapshot: { id: i.snapshot, coverage: i.coverage, failures: i.failures, rejectedItems: i.rejectedItems },
});
const runRaw = (pkg: CompiledProgram, i: Json): RawExecutionResult => experimentalExecuteFromRawRecords(pkg as never, rawInput(i));
const runPreview = (pkg: CompiledProgram, i: Json) => experimentalExecutePreviewFromRawRecords(pkg as never, rawInput(i));
const previewOne = (pkg: CompiledProgram, i: Json): RawPreviewSingleQueryResult => {
  const r = runPreview(pkg, i);
  if (r.scope !== 'one-query-program-preview-from-raw-records') throw new Error(`expected the one-query preview shape, got ${r.scope}`);
  return r;
};

/** Raw-input preview of a one-holed-query PreviewPackage: [program-preview checks, partial query-stage checks]. */
function compareRawPreview(exp: Json, pkg: CompiledProgram, i: Json, report: ExampleReport): [number, number] {
  const r = previewOne(pkg, i);
  if (r.queryAuthoring !== 'Incomplete') {
    report.failures.push(`raw preview: expected the incomplete-authoring branch, got ${r.queryAuthoring}`);
    return [1, 0];
  }
  let n = 0;
  let m = 0;
  const check = (ok: boolean, what: string, partial = false) => {
    if (partial) m += 1;
    else n += 1;
    if (!ok) report.failures.push(`raw preview ${what}`);
  };
  for (const [name, expected] of Object.entries(exp.outputs as Json)) check(isDeepStrictEqual(r.outputs[name], expected), `outputs[${name}] ${JSON.stringify(r.outputs[name])}`);
  for (const t of exp.trace as Json[]) {
    const got = r.trace.find((x) => x.output === t.output);
    check(sameSource(got?.source, t.source) && got?.result === t.result, `trace ${t.output}: ${JSON.stringify(got && { source: got.source, result: got.result })}`);
  }
  const q = r.query;
  check(isDeepStrictEqual(r.previewQuery.stagesRun, (exp.outputs as Json)[q]?.stagesRun), `previewQuery.stagesRun ${JSON.stringify(r.previewQuery.stagesRun)}`, true);
  check(isDeepStrictEqual(r.previewQuery.marker, (exp.outputs as Json)[q]?.marker) && r.previewQuery.queryStatus === 'Incomplete', 'previewQuery marker or status', true);
  // Preview runs no S6, so no cause can be attributed: the expectation must be empty.
  check(isDeepStrictEqual(exp.causeAttribution, []), `causeAttribution ${JSON.stringify(exp.causeAttribution)} (no S6 in preview)`, true);
  check(exp.state === 'IncompleteAuthoring' && r.publication === 'Blocked', `state ${exp.state}, publication ${r.publication}`, true);
  return [n, m];
}

/** Raw-input preview of a one-complete-query PreviewPackage: outputs, trace, causeAttribution, state and publication. */
function compareCompletePreview(exp: Json, pkg: CompiledProgram, i: Json, report: ExampleReport): number {
  const r = previewOne(pkg, i);
  let n = 0;
  const check = (ok: boolean, what: string) => {
    n += 1;
    if (!ok) report.failures.push(`complete preview ${what}`);
  };
  if (r.queryAuthoring !== 'Complete') {
    check(false, `expected the complete-query branch, got ${r.queryAuthoring}`);
    return n;
  }
  for (const [name, expected] of Object.entries(exp.outputs as Json)) {
    const got = r.outputs[name] ? project(r.outputs[name] as Json) : undefined;
    check(isDeepStrictEqual(got, expected), `outputs[${name}] ${JSON.stringify(got)}`);
  }
  for (const t of exp.trace as Json[]) {
    const got = r.trace.find((x) => x.output === t.output);
    check(sameSource(got?.source, t.source) && got?.result === t.result, `trace ${t.output}: ${JSON.stringify(got && { source: got.source, result: got.result })}`);
  }
  check(isDeepStrictEqual(attribution(r.queryEvidence), (exp.causeAttribution as Json[]).map(attrKey).sort()), `causeAttribution ${JSON.stringify(attribution(r.queryEvidence))}`);
  // A hole elsewhere keeps the program incomplete whatever the patient evidence is.
  check(exp.state === 'IncompleteAuthoring' && r.publication === 'Blocked', `state ${exp.state}, publication ${r.publication}`);
  return n;
}

/** A criterion value in example notation: True/False/Unknown, or Marker[hole]. */
const criterionValue = (c: Json) => (c.result.value === 'Marker' ? `Marker[${c.result.hole}]` : c.result.value);

/**
 * Raw-input preview of a multi-query PreviewPackage. Program level: every expected output and trace
 * `source`/`result`, the query list, state and publication. Per query (`queryPreview`): authoring
 * state, stages run and snapshot-statement handling; for an incomplete query its marker and the
 * per-record establishes/refutes values of its preview-query result; for a complete query its S6
 * cause attribution (its trace has S6 summaries only, so no per-record criterion value is checked).
 */
function compareMultiPreview(exp: Json, pkg: CompiledProgram, i: Json, report: ExampleReport): number {
  const r = runPreview(pkg, i);
  let n = 0;
  const check = (ok: boolean, what: string) => {
    n += 1;
    if (!ok) report.failures.push(`multi-query preview ${what}`);
  };
  if (r.scope !== 'multi-query-program-preview-from-raw-records') {
    check(false, `expected the multi-query shape, got ${r.scope}`);
    return n;
  }
  for (const [name, expected] of Object.entries(exp.outputs as Json)) {
    const got = r.outputs[name] ? project(r.outputs[name] as Json) : undefined;
    check(isDeepStrictEqual(got, expected), `outputs[${name}] ${JSON.stringify(got)}`);
  }
  for (const t of exp.trace as Json[]) {
    const got = r.trace.find((x) => x.output === t.output);
    check(sameSource(got?.source, t.source) && got?.result === t.result, `trace ${t.output}: ${JSON.stringify(got && { source: got.source, result: got.result })}`);
  }
  const qp = exp.queryPreview as Json;
  check(isDeepStrictEqual([...r.queries], Object.keys(qp).sort()) && isDeepStrictEqual(r.queryPreviewResults.map((x) => x.query), [...r.queries]), `queries ${JSON.stringify(r.queries)}`);
  for (const [q, e] of Object.entries(qp) as [string, Json][]) {
    const got = r.queryPreviewResults.find((x) => x.query === q);
    if (!got) {
      check(false, `queryPreviewResults has no ${q}`);
      continue;
    }
    check(isDeepStrictEqual([got.queryAuthoring, got.stagesRun, got.snapshotStatements], [e.queryAuthoring, e.stagesRun, e.snapshotStatements]), `${q} ${JSON.stringify([got.queryAuthoring, got.stagesRun, got.snapshotStatements])}`);
    if (got.queryAuthoring === 'Incomplete') {
      check(isDeepStrictEqual(got.previewQuery.marker, (exp.outputs as Json)[q]?.marker) && got.previewQuery.queryStatus === 'Incomplete', `${q} previewQuery marker or status`);
      const criteria = got.previewQuery.contract === 'IncompleteCriteria'
        ? got.previewQuery.keys.flatMap((k) => k.possibilities.flatMap((p) => (p.record.outcome === 'Evaluated' ? [{ record: showRef(p.record.node), establishes: criterionValue(p.record.establishes), refutes: criterionValue(p.record.refutes) }] : [])))
        : [];
      check(isDeepStrictEqual(criteria, e.criteria), `${q} criteria ${JSON.stringify(criteria)}`);
    } else {
      const a = (exp.causeAttribution as Json[]).find((x) => x.query === q);
      check(a !== undefined && isDeepStrictEqual(attribution(got.queryEvidence), (a.attribution as Json[]).map(attrKey).sort()), `causeAttribution[${q}] ${JSON.stringify(attribution(got.queryEvidence))}`);
    }
  }
  check(exp.state === 'IncompleteAuthoring' && r.publication === 'Blocked', `state ${exp.state}, publication ${r.publication}`);
  return n;
}

const attrKey = (a: Json) => JSON.stringify([a.cause, a.origin, a.stage, a.reason, a.refs ?? null]);
/** S6 cause attribution in fixture projection, as a set. */
const attribution = (ev: QueryEvidenceResult) => [...new Set(ev.trace.attribution.map((a) => attrKey({ ...a, origin: a.label, refs: a.refs?.map(showRef) })))].sort();

/** Fixture notation of one raw-execution output (display projection; provenance and `origin` are outside the example format). */
function project(o: Json): Json {
  // A marker output carries no references.
  const refs = (x: Json) => ('supportingEvidenceIds' in x ? { supportingEvidenceIds: x.supportingEvidenceIds.map(showRef) } : 'candidateEvidenceIds' in x ? { candidateEvidenceIds: x.candidateEvidenceIds.map(showRef) } : {});
  if ('evidence' in o) {
    const e = o.evidence;
    return { evidence: e.status === 'Known' ? { status: 'Known', value: e.value, ...refs(e) } : { status: 'Unresolved', causes: e.causes, ...refs(e) } };
  }
  return { ...o, ...refs(o) };
}

/** Every expected output, trace `source`/`result`, `causeAttribution` (fixture projection, as a set) and `state`. */
function compareRaw(exp: Json, r: RawExecutionResult, report: ExampleReport): number {
  let n = 0;
  const check = (ok: boolean, what: string) => {
    n += 1;
    if (!ok) report.failures.push(`raw ${what}`);
  };
  for (const [name, expected] of Object.entries(exp.outputs as Json)) {
    const got = r.outputs[name] ? project(r.outputs[name] as Json) : undefined;
    check(isDeepStrictEqual(got, expected), `outputs[${name}] ${JSON.stringify(got)}`);
  }
  for (const t of exp.trace as Json[]) {
    const got = r.trace.find((x) => x.output === t.output);
    check(sameSource(got?.source, t.source) && got?.result === t.result, `trace ${t.output}: ${JSON.stringify(got && { source: got.source, result: got.result })}`);
  }
  // One query: a list. Several: [{query, attribution}], one entry per query, compared per query.
  const results = r.scope === 'one-query-program-from-raw-records' ? [r.queryEvidence] : r.queryEvidenceResults;
  const expA: { query: string; attribution: Json[] }[] = r.scope === 'one-query-program-from-raw-records' ? [{ query: r.query, attribution: exp.causeAttribution }] : exp.causeAttribution;
  if (r.scope !== 'one-query-program-from-raw-records') check(isDeepStrictEqual([...r.queries], expA.map((a) => a.query).sort()) && isDeepStrictEqual(results.map((x) => x.query), [...r.queries]), `queries ${JSON.stringify(r.queries)}`);
  for (const a of expA) {
    const ev = results.find((x) => x.query === a.query);
    const gotA = ev ? attribution(ev) : null;
    check(isDeepStrictEqual(gotA, a.attribution.map(attrKey).sort()), `causeAttribution[${a.query}] ${JSON.stringify(gotA)}`);
  }
  const findings = Object.entries(r.outputs).filter(([, o]) => 'status' in o);
  const status = findings.length === 1 ? (findings[0]![1] as Json).status.value : null;
  const state = { True: 'EstablishedTrue', False: 'EstablishedFalse', Unknown: 'UnresolvedPatientEvidence' }[status as string];
  check(state === exp.state, `state ${state} from the Finding status, expected ${exp.state}`);
  return n;
}

const sameSet = (a: string[], b: string[]) => isDeepStrictEqual([...a].sort(), [...b].sort());

/** The shape the checks below read, which both compilers can give. */
type Compiled = { outcome: string; wellFormed: boolean; diagnostics: readonly Json[]; package?: any; dependencyEdges?: readonly { reader: string; read: string }[] };
/**
 * A text compilation in that shape (P3.7). An undecided item is reported under the JSON code with its name as the
 * hole. A failure that is only undecided items is well formed, and its edges are the preview package's, because a
 * text failure carries diagnostics only.
 */
function fromText(text: string, file: string, preview: boolean): Compiled {
  const r = preview ? compileTextPreview(text, file) : compileText(text, file);
  const diagnostics = r.diagnostics.map((d) => (d.code === 'UNDECIDED_ITEM' ? { code: 'UNRESOLVED_AUTHORING_HOLE', hole: d.rule } : { code: d.code }));
  if (r.outcome !== 'CompileFailure') return { outcome: r.outcome, wellFormed: true, diagnostics, package: r.package };
  const wellFormed = r.diagnostics.every((d) => d.code === 'UNDECIDED_ITEM');
  const edges = wellFormed && !preview ? compileTextPreview(text, file) : null;
  return { outcome: r.outcome, wellFormed, diagnostics, ...(edges && edges.outcome === 'PreviewPackage' ? { dependencyEdges: edges.package.dependencyEdges } : {}) };
}

/**
 * Checks every example. With `text`, an example is compiled from the text program it returns (P3.7) and not from
 * its JSON program; an example for which it returns null is left out. Places are then positions in the text, so
 * diagnostics are compared by code and undecided item, and trace places by their form.
 */
export function runProgramExamples(dir: string = PROGRAM_DIR, text?: (id: string) => { text: string; file: string } | null): ExampleReport[] {
  const reports: ExampleReport[] = [];
  textPositions = text !== undefined;
  const diagKey = (d: Json | Diagnostic) => JSON.stringify(text ? [d.code, d.hole ?? null] : [d.code, d.location, d.hole ?? null]);
  for (const name of readdirSync(join(dir, 'examples')).sort()) {
    const ex = JSON.parse(readFileSync(join(dir, 'examples', name), 'utf8')) as Json;
    const written = text?.(ex.id);
    if (written === null) continue;
    const report: ExampleReport = { id: ex.id, checked: 0, executionChecked: 0, previewChecked: 0, rawChecked: 0, rawPreviewChecked: 0, partialStageChecked: 0, completePreviewChecked: 0, multiRawChecked: 0, multiPreviewChecked: 0, failures: [], outOfScope: [] };
    reports.push(report);
    const program = JSON.parse(readFileSync(join(dir, 'examples', ex.program.file), 'utf8')) as JsonValue;
    const source = applyPatch(program, ex.program.patch);
    const exp = ex.expected as Json;
    const check = (ok: boolean, what: string) => {
      report.checked += 1;
      if (!ok) report.failures.push(what);
    };

    const compile = (preview: boolean): Compiled => (written ? fromText(written.text, written.file, preview) : ((preview ? experimentalCompilePreview(source) : experimentalCompile(source)) as Compiled));
    const c = compile(false);
    const ec = exp.compile as Json;
    check(c.outcome === ec.outcome, `compile.outcome ${c.outcome}, expected ${ec.outcome}`);
    check(c.wellFormed === ec.wellFormed, `compile.wellFormed ${c.wellFormed}, expected ${ec.wellFormed}`);
    check(sameSet(c.diagnostics.map(diagKey), (ec.diagnostics as Json[]).map(diagKey)), `compile.diagnostics ${JSON.stringify(c.diagnostics.map(diagKey))}`);
    if ('dependencyEdges' in ec) {
      const edges = c.outcome === 'Compiled' ? c.package.dependencyEdges : c.dependencyEdges;
      const got = (edges ?? []).map((e: { reader: string; read: string }) => JSON.stringify([e.reader, e.read]));
      check(sameSet(got, (ec.dependencyEdges as string[][]).map((e) => JSON.stringify(e))), `compile.dependencyEdges ${JSON.stringify(got)}`);
    }

    const ep = exp.preview as Json | null;
    if (ep === null) report.outOfScope.push('preview (not requested by this example)');
    else {
      const p = compile(true);
      if (ep.sameDiagnostics) {
        check(p.outcome === 'CompileFailure', `preview.outcome ${p.outcome}, expected CompileFailure`);
        check(sameSet(p.diagnostics.map(diagKey), c.diagnostics.map(diagKey)), 'preview diagnostics differ from compile diagnostics');
      } else {
        check(p.outcome === ep.outcome, `preview.outcome ${p.outcome}, expected ${ep.outcome}`);
        if (p.outcome === 'PreviewPackage') {
          check(p.package.publication === ep.publication, `preview.publication ${p.package.publication}`);
          const markers = p.package.markers.map((m: { output: string; holes: readonly string[] }) => JSON.stringify([m.output, [...m.holes].sort()]));
          check(sameSet(markers, (ep.markers as Json[]).map((m) => JSON.stringify([m.output, [...m.holes].sort()]))), `preview.markers ${JSON.stringify(markers)}`);
          check(isDeepStrictEqual(p.package.inspectable, ep.inspectable), `preview.inspectable ${JSON.stringify(p.package.inspectable)}`);
        }
      }
    }

    // `state`: compilation alone decides InvalidProgram and IncompleteAuthoring. For a compiled
    // program it can only confirm that the state is one of the three evaluation states.
    if (c.outcome === 'CompileFailure' && !c.wellFormed) check(exp.state === 'InvalidProgram', `state ${exp.state} for a structural failure`);
    else if (c.outcome === 'CompileFailure') check(exp.state === 'IncompleteAuthoring', `state ${exp.state} for a holed program`);
    else check(['EstablishedTrue', 'EstablishedFalse', 'UnresolvedPatientEvidence'].includes(exp.state), `state ${exp.state} for a compiled program`);
    // I2: isolated execution with the example's own query evidence supplied directly.
    const entry = ex.entryPoints as string[];
    if (entry.includes('evaluate') && c.outcome === 'Compiled') {
      const supplied = completeQueries(c.package);
      const map = new Map([...supplied].map((q) => [q, exp.outputs[q].evidence as SuppliedEvidence]));
      report.executionChecked += compareExecution(exp, experimentalExecuteWithSuppliedQueryResults(c.package, map), supplied, report, 'isolated');
      report.outOfScope.push(`query evidence for ${[...supplied].join(', ')} (supplied, not computed)`);
    }
    if (entry.includes('evaluatePreview')) {
      const p = compile(true);
      if (p.outcome !== 'PreviewPackage') report.failures.push('preview execution: no PreviewPackage');
      else {
        const supplied = completeQueries(p.package);
        const map = new Map([...supplied].map((q) => [q, exp.outputs[q].evidence as SuppliedEvidence]));
        // A criterion-holed query's expected output lists the S1–S5 its raw preview ran; isolated preview runs none, so it is checked by the raw run only.
        const partial = criterionHoledQueries(p.package);
        report.previewChecked += compareExecution(exp, experimentalExecutePreviewWithSuppliedQueryResults(p.package, map), new Set([...supplied, ...partial]), report, 'preview');
        if (supplied.size > 0) report.outOfScope.push(`query evidence for ${[...supplied].join(', ')} (supplied, not computed)`);
        // Raw-input preview: one query, holed or complete, run from the example's own raw inputs.
        const queries = p.package.declarations.filter((d: { kind: string }) => d.kind === 'EvidenceQuery');
        if (ex.input?.records && queries.length > 1) {
          report.multiPreviewChecked += compareMultiPreview(exp, p.package, ex.input, report);
          report.outOfScope.push('input.context.clock, input.context.mode and input.supersedesSnapshot (not inputs of query-bound selection)');
          report.outOfScope = report.outOfScope.filter((x) => !x.startsWith('query evidence for'));
        } else if (ex.input?.records && queries.length === 1 && supplied.size === 0) {
          const [n, m] = compareRawPreview(exp, p.package, ex.input, report);
          report.rawPreviewChecked += n;
          report.partialStageChecked += m;
          report.outOfScope.push('input.context.clock, input.context.mode and input.supersedesSnapshot (not preview-query inputs); snapshot statements validated, not read (no S6 for a holed query)');
        } else if (ex.input?.records && queries.length === 1) {
          report.completePreviewChecked += compareCompletePreview(exp, p.package, ex.input, report);
          report.outOfScope.push('input.context.clock, input.context.mode and input.supersedesSnapshot (not inputs of query-bound selection)');
          // The raw run computes the query output itself, so the isolated run's "supplied" note no longer applies.
          report.outOfScope = report.outOfScope.filter((x) => !x.startsWith('query evidence for'));
        }
      }
    }
    // Raw-input execution: every complete query, computed from the example's own records and snapshot.
    let raw = false;
    if (entry.includes('evaluate') && c.outcome === 'Compiled' && ex.input?.records && completeQueries(c.package).size >= 1) {
      raw = true;
      const n = compareRaw(exp, runRaw(c.package, ex.input), report);
      if (completeQueries(c.package).size === 1) report.rawChecked += n;
      else report.multiRawChecked += n;
      report.outOfScope.push('input.context.clock, input.context.mode and input.supersedesSnapshot (not inputs of query-bound selection)');
      // The raw run checks the query output itself, so the isolated run's "supplied" note no longer applies.
      report.outOfScope = report.outOfScope.filter((x) => !x.startsWith('query evidence for'));
    } else if (c.outcome === 'Compiled') report.outOfScope.push(`state value ${exp.state} (decided by evaluation)`);
    if (!entry.includes('evaluate') && !entry.includes('evaluatePreview')) {
      for (const k of ['outputs', 'trace']) if (exp[k] !== null && exp[k] !== undefined) report.outOfScope.push(`${k} (no execution entry point)`);
    }
    if (!raw && !entry.includes('evaluatePreview') && exp.causeAttribution !== null && exp.causeAttribution !== undefined) report.outOfScope.push('causeAttribution (S1–S6, not run)');
  }
  return reports;
}

export type { Diagnostic };
