/**
 * EXPERIMENTAL, NONCLINICAL developer tool: `npm run try:ppl -- --program <file> --scenario <file> [--preview] [--json]`.
 *
 * A thin runner over the compiler and the typed entry points. It reads two files, compiles
 * (normal or preview, never switching between them), executes, and prints what the engine returned.
 * It evaluates nothing itself and adds no language behaviour. Not part of the library boundary
 * (`src/index.ts` does not export it); it is the only module under `src/` that reads files.
 *
 * Exit codes: 0 evaluated (Unknown evidence and authoring markers included); 1 the compiler refused
 * the program; 2 usage or file error, or a case file with an error; 3 the engine rejected the runtime input
 * (a configuration error). Anything else is an unexpected defect: it propagates (main prints the
 * stack and exits 70) and is never reported as patient uncertainty.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  type CompiledProgram,
  type NodeRef,
  type QueryEvidenceResult,
  type RawExecutionResult,
  type RawPreviewResult,
  RawExecutionConfigurationError,
  RawPreviewConfigurationError,
} from '../index';
import type { ItemAccounting } from '../account';
import { reasonText, SET_ASIDE_REASONS, withdrawalReasonText, type SetAsideReason } from '../select';
import { parseCases } from '../case/parse';
import { CaseRunError, programMismatch, runCase, runPatient } from '../case/run';
import type { RawPreviewQueryResult } from '../execute/raw';
import { questionsOf } from '../need';
import type { DisagreeingRecord } from '../s6/base';
import { quote } from '../quote';
import { compileText, compileTextPreview } from '../text/compile';
import { parseProgram } from '../text/parse';
import type { RouteNode } from '../text/tree';
import type { AnyRecord, Field, PartialDate, RecordDate, RejectedItem } from '../record/types';
import { publicationBlockers } from '../publication';
import type { PplDiagnostic } from '../text/diagnostic';
import { ASSESS_USAGE, runAssess } from './try-assess';

export const EXIT = { evaluated: 0, compileRefused: 1, input: 2, configuration: 3, internal: 70 } as const;

export interface RunOutput {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

export class InputError extends Error {}

const USAGE = `usage: npm run try:ppl -- --program <file.ppl> --scenario <file.pplcase> [--case "name"] [--documents <folder>] [--preview] [--full]
  --documents  a folder with the cited documents; each citation is checked against the file whose name is its \`file\`
  --case     the case of the file to run; needed when the file holds more than one
  --preview  compile for preview: authoring holes become markers (publication stays blocked)
  --full     also print the program trace
  --json     print the compile outcome and the engine result unchanged, as JSON
Paths are relative to libs/pathway-language. Exit: 0 evaluated, 1 compile refused, 2 input error, 3 configuration error.
Provider-assessment workflow (synthetic, nonclinical; see try/assess/README.md):
${ASSESS_USAGE}`;

type Json = { [k: string]: unknown };

function parseArgs(argv: readonly string[]) {
  const a = { program: null as string | null, scenario: null as string | null, case: null as string | null, documents: null as string | null, preview: false, json: false, full: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === '--program' || x === '--scenario') {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new InputError(`${x} needs a file path`);
      a[x === '--program' ? 'program' : 'scenario'] = v;
    } else if (x === '--case') {
      const v = argv[++i];
      if (v === undefined) throw new InputError('--case needs the name of a case');
      a.case = v;
    } else if (x === '--documents') {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new InputError('--documents needs a folder');
      a.documents = v;
    } else if (x === '--preview') a.preview = true;
    else if (x === '--full') a.full = true;
    else if (x === '--json') a.json = true;
    else if (x === '--help' || x === '-h') a.help = true;
    else throw new InputError(`unknown argument ${x}`);
  }
  return a;
}

// ---------- display (labels are display only; structured values stay in the result and --json)

const ref = (n: NodeRef) => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}${n.digest ? `#${n.digest}` : ''}`;
const refs = (xs: readonly NodeRef[]) => (xs.length === 0 ? 'none' : xs.map(ref).join(', '));

type Value = { value: 'True' | 'False' } | { value: 'Unknown'; causes: readonly string[] } | { marker: { holes: readonly string[] } };
const show = (v: Value) => ('marker' in v ? `Marker[${v.marker.holes.join(', ')}]` : v.value === 'Unknown' ? `Unknown(${v.causes.join(', ')})` : v.value);
const MEANING = {
  True: 'the Finding is established by this scenario',
  False: 'the Finding is refuted by this scenario',
  Unknown: 'the available evidence does not resolve it',
  Marker: 'authoring marker: a rule it depends on is unfinished',
};
const meaning = (v: Value) => MEANING['marker' in v ? 'Marker' : v.value];

function refLine(o: Json): string | null {
  if ('supportingEvidenceIds' in o) return `supporting: ${refs(o.supportingEvidenceIds as NodeRef[])}`;
  if ('candidateEvidenceIds' in o) return `candidates: ${refs(o.candidateEvidenceIds as NodeRef[])}`;
  return null;
}

type QueryView = { query: string } & ({ authoring: 'Complete'; evidence: QueryEvidenceResult } | { authoring: 'Incomplete'; preview: Extract<RawPreviewQueryResult, { queryAuthoring: 'Incomplete' }> });

/** Each query's own result, whatever the result's scope. */
function queryViews(r: RawExecutionResult | RawPreviewResult): QueryView[] {
  if (r.mode === 'normal') {
    const list = r.scope === 'one-query-program-from-raw-records' ? [r.queryEvidence] : r.queryEvidenceResults;
    return list.map((e) => ({ query: e.query, authoring: 'Complete', evidence: e }));
  }
  const list: readonly RawPreviewQueryResult[] =
    r.scope === 'multi-query-program-preview-from-raw-records' ? r.queryPreviewResults : [{ ...(r as unknown as RawPreviewQueryResult), query: r.query }];
  return list.map((q) => (q.queryAuthoring === 'Complete' ? { query: q.query, authoring: 'Complete', evidence: q.queryEvidence } : { query: q.query, authoring: 'Incomplete', preview: q }));
}

/** The classes of a record in the words a care plan writes (DIS R-DIS-8). */
const CLASS_WORDS = { Supporting: 'established', Refuting: 'refuted', NonInformative: 'indeterminate' } as const;

/** Why a record only might count, in plain words (card P6.5, point f). */
const POSSIBLE_WORDS: Readonly<Record<string, string>> = {
  AdmissibilityUnresolved: 'its visit or episode is not known',
  CandidacyUnresolved: 'it is not known whether it is about this item',
  HistoryUnresolved: 'it is not known which version of it is current',
  ClassUnknown: 'what it says could not be read',
};

/** The records of a disagreement, one line each, in the order given. None is said to be right. */
function disagreeingLines(records: readonly DisagreeingRecord[]): string[] {
  return records.map((r) => {
    // A day with no time sorts after the timed records of that day, and that place means nothing: say so.
    const sameDay = r.date !== null && r.date.time === null && records.some((x) => x !== r && x.date !== null && x.date.date === r.date!.date);
    const date =
      r.date === null
        ? `${r.stated === undefined ? 'no usable date' : `${r.stated}, not a full date`}, so listed last`
        : r.date.time === null
          ? `${r.date.date}${sameDay ? ' (no time, so its order within that day is not known)' : ''}`
          : `${r.date.date} (${r.date.time.utc} UTC)`;
    const cls = r.possible ? `might be ${r.possible.classes.map((c) => CLASS_WORDS[c]).join(' or ')}` : CLASS_WORDS[r.class];
    const why = r.possible ? `  (might not count: ${r.possible.reasons.map((x) => POSSIBLE_WORDS[x] ?? x).join('; ')})` : '';
    return `${ref(r.node)}  ${cls}  ${date}${why}`;
  });
}

/** Card P6.5: the questions of the evidence items under policy version '1'. Empty for every other program. */
function questionLines(pkg: CompiledProgram, r: RawExecutionResult | RawPreviewResult): string[] {
  const out: string[] = [];
  for (const v of queryViews(r)) {
    if (v.authoring !== 'Complete') continue;
    const q = questionsOf(pkg, v.query, v.evidence);
    if (q.disagreement === null && q.cannotAsk === null) continue;
    out.push(`  ${v.query}`);
    const d = q.disagreement;
    if (d !== null) {
      out.push(`    question (${d.from === 'plan' ? "the care plan's own" : 'the default'}): ${quote(d.text)}`);
      out.push(`      answers: ${d.answers.join(', ')}`);
      out.push(`      the records ${d.possible ? 'may disagree' : 'disagree'} (${d.kind}), earliest first; none is said to be right:`);
      for (const line of disagreeingLines(d.records)) out.push(`        ${line}`);
    }
    const c = q.cannotAsk;
    if (c !== null) {
      out.push(`    ${d === null ? 'no question can be asked' : 'the answer does not cover the other problems of this item'}, so these must be corrected:`);
      if (c.notSettled.length > 0) out.push(`      not settled by an answer ('settles' does not list them): ${c.notSettled.join(', ')}`);
      if (c.gaps.length > 0) out.push(`      gaps, which no answer covers: ${c.gaps.join(', ')}`);
    }
  }
  return out;
}

function queryLines(v: QueryView, out: string[]): void {
  if (v.authoring === 'Complete') {
    const e = v.evidence.evidence;
    if (e.status === 'Known') {
      out.push(`  ${v.query}  Known(${e.value})  supporting: ${refs(e.supportingEvidenceIds)}`);
      return;
    }
    out.push(`  ${v.query}  Unresolved(${e.causes.join(', ')})  candidates: ${refs(e.candidateEvidenceIds)}`);
    out.push('    causes, as attributed by S6:');
    for (const a of v.evidence.trace.attribution) {
      out.push(`      ${a.cause} from ${a.stage}: ${a.reason}  [${a.label}]`);
      if (a.kind === undefined) continue;
      // Policy version '1' (SPEC R-FIX-4): the kind, and every record with its class and date. None is said to be right.
      out.push(`        the records ${(a.records ?? []).some((r) => r.possible) ? 'may disagree' : 'disagree'} (${a.kind}), earliest first:`);
      for (const line of disagreeingLines(a.records ?? [])) out.push(`          ${line}`);
    }
    return;
  }
  const p = v.preview;
  const pq = p.previewQuery;
  out.push(`  ${v.query}  authoring incomplete: Marker[${pq.marker.holes.join(', ')}], no Evidence<Boolean>`);
  if (pq.contract === 'WholeContractHole') {
    out.push('    whole-contract hole: no stage ran and no record was read');
  } else {
    out.push(`    stages run: ${p.stagesRun.join(", ")}; no S6, so no Evidence<Boolean>`);
    for (const [name, slot] of Object.entries(pq.criteria)) out.push(`    ${name}: ${slot.kind === 'hole' ? `hole ${slot.hole}` : 'complete'} (${slot.source})`);
    out.push('    per-record criteria (preview-query evaluation):');
    let any = false;
    for (const k of pq.keys) {
      for (const { record } of k.possibilities) {
        any = true;
        if (record.outcome === 'NotEvaluated') {
          out.push(`      ${record.node ? ref(record.node) : `${k.key.source}/${k.key.localId}`}: not evaluated (${record.reason})`);
          continue;
        }
        const c = (x: typeof record.establishes) => (x.result.value === 'Marker' ? `Marker[${(x.result as { hole: string }).hole}]` : x.result.value);
        out.push(`      ${ref(record.node)}: establishes ${c(record.establishes)}, refutes ${c(record.refutes)} (S4 ${record.disposition.disposition}${record.disposition.disposition === 'NotSelected' ? `: ${record.disposition.blockers.join(', ')}` : ''})`);
      }
    }
    if (!any) out.push('      none: no record reached criterion evaluation');
  }
}

// ---------- every record accounted for, and the chain behind a result (card P6.2, R-FIX-3, R-DL-6)

const STATUS_WORDS = { used: 'used', contributedToUnknown: 'contributed to unknown', notJudged: 'not judged, the item has an undecided part' } as const;
const WITHDRAWAL_WORDS = { removed: 'withdrew its record', noEffect: 'had no effect', refused: 'refused, and the record is kept', inDoubt: 'left its record in doubt', notRead: 'not read' } as const;
/** The lines of one evidence item: its records by status and reason, in one fixed order, each record once. */
export function accountLines(item: ItemAccounting): string[] {
  const label = (e: ItemAccounting['accounting'][number]) => (e.status === 'setAside' ? `set aside, ${reasonText(e.reason)}` : STATUS_WORDS[e.status]);
  const order = [...Object.values(STATUS_WORDS), ...(Object.keys(SET_ASIDE_REASONS) as SetAsideReason[]).map((reason) => `set aside, ${reasonText(reason)}`)];
  const groups = new Map<string, string[]>();
  for (const e of item.accounting) groups.set(label(e), [...(groups.get(label(e)) ?? []), `${ref(e.record)}${e.copies > 1 ? ` (sent ${e.copies} times)` : ''}`]);
  const out = order.filter((l) => groups.has(l)).map((l) => `${l}: ${groups.get(l)!.join(', ')}`);
  if (item.recordsNotRead + item.withdrawalsNotRead > 0) out.push(`not read: the whole rule of this item is undecided, so none of the ${item.recordsNotRead} record(s)${item.withdrawalsNotRead > 0 ? ` and ${item.withdrawalsNotRead} withdrawal(s)` : ''} sent was read`);
  else if (item.accounting.length === 0 && item.unidentified.length === 0) out.push('no record was sent');
  for (const u of item.unidentified) out.push(`not identified, so never read as "no": the record at place ${u.inputIndex + 1} of the input (${u.reason})`);
  for (const u of item.unrecognizedFields) out.push(`fields the record model does not know, kept and not read: ${ref(u.record)}: ${u.fields.map((f) => f.path).join(', ')}`);
  // Every withdrawal that was sent, with what it did (card P6.2a). A refused one is shown here and changes nothing.
  for (const w of item.withdrawals) out.push(`withdrawal ${w.withdrawal.source}/${w.withdrawal.id}: ${WITHDRAWAL_WORDS[w.outcome]}${w.reason === null ? '' : ` (${withdrawalReasonText(w.reason)})`}`);
  for (const u of item.unidentifiedWithdrawals) out.push(`withdrawal not identified: the one at place ${u.inputIndex + 1} of the input (${u.reason})`);
  return out;
}

/** A root, step or option of the program as its author wrote it: the compiled rule of a node has the node's name (R-SHAPE-29). */
type RouteInfo = { readonly word: string; readonly path: string; readonly rationale: string | null; readonly cites: readonly string[]; readonly recommends: readonly string[] };
function routesOf(programText: string, file: string): ReadonlyMap<string, RouteInfo> {
  const routes = new Map<string, RouteInfo>();
  const visit = (node: RouteNode, before: string): void => {
    const here = node.kind === 'group' || node.kind === 'choice' ? before : `${before}${before === '' ? '' : ' > '}${node.kind} ${quote(node.name.value)}`;
    if (here !== before) {
      const cites = [...node.cites, ...node.stops.flatMap((stop) => stop.cites)].map((c) => c.value);
      routes.set(node.name.value, { word: node.kind, path: here, rationale: node.rationale?.value ?? null, cites: [...new Set(cites)], recommends: node.recommends.map((r) => r.name.value) });
    }
    node.children.forEach((child) => visit(child, here));
  };
  for (const statement of parseProgram(programText, file).tree?.statements ?? []) if (statement.kind === 'root' || statement.kind === 'group') visit(statement, '');
  return routes;
}

/** What a result rests on: the rules it reads, their evidence items, those items' records, and every citation on the way. */
function chainLines(id: string, pkg: CompiledProgram, accounting: readonly ItemAccounting[], routes: ReadonlyMap<string, RouteInfo>): string[] {
  const byId = new Map(pkg.declarations.map((d) => [d.id, d]));
  const reached = new Set<string>();
  const walk = (reader: string): void => {
    for (const edge of pkg.dependencyEdges) {
      if (edge.reader !== reader || reached.has(edge.read)) continue;
      reached.add(edge.read);
      walk(edge.read);
    }
  };
  walk(id);
  const read = pkg.declarations.filter((d) => reached.has(d.id)); // in the program's own order
  const nodes = read.filter((d) => routes.has(d.id)).map((d) => routes.get(d.id)!);
  const rules = read.filter((d) => d.kind !== 'EvidenceQuery' && !routes.has(d.id)).map((d) => d.id);
  const evidence = read.filter((d) => d.kind === 'EvidenceQuery').map((d) => d.id);
  const self = byId.get(id)!;
  const cited = [...self.cites, ...(self.kind === 'Recommendation' ? self.action.cites : []), ...read.flatMap((d) => d.cites)];
  const citation = (name: string): string => {
    const found = pkg.references.find((r) => r.id === name);
    return found === undefined ? name : `${name} (${found.file}, lines ${found.lines[0]}-${found.lines[1]})`;
  };
  // The chain "route, node, rules" (R-SHAPE-29): each route that leads here, then each node on one with what its author wrote on it.
  const out: string[] = [];
  for (const node of nodes.filter((n) => n.recommends.includes(id))) out.push(`route: ${node.path}`);
  for (const node of nodes) {
    if (node.rationale === null && node.cites.length === 0) continue;
    const parts = [...(node.rationale === null ? [] : [`rationale ${quote(node.rationale)}`]), ...(node.cites.length === 0 ? [] : [`cites ${node.cites.map(citation).join('; ')}`])];
    out.push(`${node.path.slice(node.path.lastIndexOf(`${node.word} `))}: ${parts.join('; ')}`);
  }
  out.push(`rules: ${rules.length === 0 ? 'none' : rules.join(', ')}`, `evidence: ${evidence.length === 0 ? 'none' : evidence.join(', ')}`);
  for (const item of accounting.filter((a) => evidence.includes(a.query))) for (const line of accountLines(item)) out.push(`records of ${item.query}: ${line}`);
  out.push(`citations: ${cited.length === 0 ? 'none' : [...new Set(cited)].map(citation).join('; ')}`);
  return out;
}

/**
 * The three dates of a record, never mixed (SPEC R-REC-6): its own date first, and "no date" when it has none,
 * whatever else it has. When the source entered it and when Prism stored it are named as what they are.
 */
function dateLine(record: AnyRecord): string {
  const written = (date: RecordDate | PartialDate): string => (typeof date === 'string' ? date : date.time === null ? date.date : `${date.date} (${date.time.utc} UTC, zone ${date.time.zone})`);
  const own = record.observed.state === 'present' ? written(record.observed.value) : record.observed.state === 'absent' ? 'no date' : `no date (the date sent could not be read: ${record.observed.text})`;
  const also = (field: Field<unknown>, words: string, text: (value: unknown) => string): string =>
    field.state === 'absent' ? '' : `; ${words} ${field.state === 'present' ? text(field.value) : `could not be read: ${field.text}`}`;
  return `${record.key.source}/${record.key.localId}@${record.revision}  ${own}${also(record.recorded, 'entered in the source', (v) => written(v as RecordDate | PartialDate))}${also(record.storedAt, 'stored by Prism', (v) => v as string)}`;
}

function render(programPath: string, scenarioPath: string, description: string | null, pkg: CompiledProgram, r: RawExecutionResult | RawPreviewResult, trace = true, routes: ReadonlyMap<string, RouteInfo> = new Map(), records: readonly AnyRecord[] = []): string {
  const out: string[] = [];
  const decls = pkg.declarations;
  out.push('PPL trial runner (experimental, nonclinical: not for patient care)');
  out.push(`Program:  ${programPath}  (package ${pkg.packageId})`);
  out.push(`Scenario: ${scenarioPath}${description ? `\n          ${description}` : ''}`);
  out.push(`Mode:     ${r.mode}`);
  out.push(`Compile:  ${r.mode === 'normal' ? 'Compiled' : 'PreviewPackage'}, 0 diagnostics`);
  if (pkg.holes.length === 0) out.push(`Authoring: complete (no holes)${r.mode === 'preview' ? '; preview still blocks publication' : ''}`);
  else {
    out.push(`Authoring: INCOMPLETE, publication blocked. ${pkg.holes.length} hole(s):`);
    for (const h of pkg.holes) out.push(`  ${h.id} (${h.type}) at ${h.location}: ${h.explains}`);
  }
  out.push(`Snapshot: ${r.snapshot}`);

  out.push('', 'Findings');
  for (const d of decls.filter((x) => x.kind === 'Finding')) {
    const o = r.outputs[d.id] as Json;
    const v = o.status as Value;
    out.push(`  ${d.id}  ${show(v)}: ${meaning(v)}`);
    const attrs = r.findingAttributes[d.id];
    if (attrs) {
      out.push(`    label: ${quote(attrs.label)}`);
      if (attrs.heading !== null) out.push(`    heading: ${quote(attrs.heading)}`);
      if (attrs.cites.length > 0) out.push(`    cites: ${attrs.cites.join(', ')}`);
    }
    const rl = refLine(o);
    if (rl) out.push(`    ${rl}`);
    if (o.urgency) out.push(`    urgency: ${show(o.urgency as Value)}`);
  }

  const recs = decls.filter((x) => x.kind === 'Recommendation');
  if (recs.length > 0) {
    // R1 §3 output; in preview, R1 §4 authoring markers (never patient Unknown). Not a Finding.
    out.push('', 'Recommendations (an ActionProposal is not approval, an order or an action taken; no safety assessment ran)');
    const c = (x: Json) => ('marker' in x ? show(x as Value) : show(x.decision as Value));
    for (const d of recs) {
      const o = r.outputs[d.id] as Json;
      const disp = o.disposition as { value: string; reason: string; qualifications: string[] } | { marker: { holes: string[] } };
      out.push('marker' in disp
        ? `  ${d.id}  ${show(disp as Value)}: authoring incomplete, no disposition rule ran (not patient uncertainty)`
        : `  ${d.id}  ${disp.value} / ${disp.reason}${disp.qualifications.length > 0 ? ` [${disp.qualifications.join(', ')}]` : ''}`);
      out.push(`    action (Education, verbatim): ${quote((o.action as { text: string }).text)}`);
      out.push(`    I ${c(o.indication as Json)}, P ${c(o.prerequisites as Json)}, X ${c(o.exclusions as Json)}, base ${show(o.baseEligibility as Value)}`);
      const safety = o.safety as Json;
      out.push(`    safety: ${'marker' in safety ? `${show(safety as Value)} (no safety requirement authored; not NoChecksDeclared)` : `${safety.status as string} under ${safety.policy as string}`}; review: ${o.reviewRequirement as string}; finalization: ${o.finalization as string}`);
    }
  }

  out.push('', 'Queries');
  for (const v of queryViews(r)) queryLines(v, out);

  const questions = questionLines(pkg, r);
  if (questions.length > 0) out.push('', 'Questions for the provider who runs the care plan', ...questions);

  out.push('', 'Records, for each evidence item (every record sent is listed once)');
  if (r.recordAccounting.length === 0) out.push('  none: no evidence item was evaluated to a result');
  for (const item of r.recordAccounting) {
    out.push(`  ${item.query}`);
    for (const line of accountLines(item)) out.push(`    ${line}`);
  }
  // What the source sent and no record could be made of (card P5.8b). Nothing that was sent goes unlisted, whether
  // or not an evidence item needed it; the queries above say where one kept a result unknown.
  if (r.rejectedItems.length > 0) out.push('', 'Rejected items (sent, and not readable as a record; each is listed once, never read as "no")');
  for (const item of r.rejectedItems) {
    const reason = item.reason === null ? 'no reason stated' : typeof item.reason === 'string' ? item.reason : `the reason could not be read: ${item.reason.unreadable}`;
    out.push(`  ${item.id}: ${reason}${item.current ? '' : ' (not stated for this snapshot)'}`);
  }

  if (trace) {
    out.push('', 'Chains (from each result to its rules, evidence, records and citations)');
    for (const d of decls.filter((x) => x.kind === 'Finding' || x.kind === 'Recommendation')) {
      out.push(`  ${d.id}`);
      for (const line of chainLines(d.id, pkg, r.recordAccounting, routes)) out.push(`    ${line}`);
    }
    out.push('', "Record dates (a record's own date; when the source entered it and when Prism stored it never stand in for it)");
    if (records.length === 0) out.push('  none: no record was sent');
    for (const record of records) out.push(`  ${dateLine(record)}`);
    out.push('', 'Program trace (source pointers into the program file)');
    for (const t of r.trace) {
      out.push(`  ${t.output}  ${t.source}  ${t.result}`);
      out.push(`    ${t.because}`);
    }
  }
  out.push('', 'Not run here: ' + (r.notRun as readonly string[]).join(', ') + '. The trace has S6 summaries and attributions, not every per-record criterion of a complete query.');
  return out.join('\n') + '\n';
}

// ---------- the run (card P3.17): a .ppl program and a .pplcase scenario

type Args = ReturnType<typeof parseArgs> & { program: string; scenario: string };

/** A file as text. Strict UTF-8: a byte sequence that is not UTF-8 is an input error, never replaced. */
export function readText(path: string, what: string): string {
  let bytes: Buffer;
  try {
    bytes = readFileSync(path);
  } catch (e) {
    throw new InputError(`cannot read ${what} file ${path} (${(e as NodeJS.ErrnoException).code ?? 'error'})`);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw new InputError(`${what} file ${path} is not valid UTF-8`);
  }
}

/** Each diagnostic as `file:line:column code message`, with its source line under it. */
export function diagnosticLines(diagnostics: readonly PplDiagnostic[], sources: ReadonlyMap<string, string>): string[] {
  return diagnostics.flatMap((d) => {
    const { file, start } = d.span;
    const line = sources.get(file)?.split(/\r\n|\n|\r/)[start.line - 1];
    return [`${file}:${start.line}:${start.column} ${d.code} ${d.message}`, ...(line === undefined ? [] : [`    ${line}`])];
  });
}

/**
 * The cited documents of `--documents <folder>` (card P6.15): each file directly in the folder, as text, under its
 * file name. That name is what a citation's `file` must say; it is matched as a name and never followed as a path.
 */
function readDocuments(folder: string): Map<string, string> {
  let names: string[];
  try {
    names = readdirSync(folder, { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => entry.name).sort();
  } catch (e) {
    throw new InputError(`cannot read the documents folder ${folder}: ${(e as Error).message}`);
  }
  return new Map(names.map((name) => [name, readText(resolve(folder, name), 'document')]));
}

function runText(a: Args, cwd: string): RunOutput {
  /** What the citation check found in a program that compiled; shown above the result. */
  let citations = '';
  let publication = '';
  const done = (code: number, stdout: string, stderr = '') => ({ code, stdout: code === EXIT.evaluated && !a.json ? citations + publication + stdout : stdout, stderr });
  const mode = a.preview ? 'preview' : 'normal';
  const head = ['PPL trial runner (experimental, nonclinical: not for patient care)', `Program:  ${a.program}`, `Mode:     ${mode}`];
  const sources = new Map<string, string>();
  try {
    if (!a.program.endsWith('.ppl')) throw new InputError(`program file ${a.program} is not a .ppl file: a program is written in PPL text`);
    const text = readText(resolve(cwd, a.program), 'program');
    sources.set(a.program, text);
    const options = a.documents === null ? undefined : { documents: readDocuments(resolve(cwd, a.documents)) };
    const compiled = a.preview ? compileTextPreview(text, a.program, options) : compileText(text, a.program, options);
    if (options !== undefined && compiled.outcome !== 'CompileFailure' && compiled.diagnostics.length > 0) {
      citations = [`Citations: ${compiled.diagnostics.length} warning(s)`, ...diagnosticLines(compiled.diagnostics, sources)].join('\n') + '\n';
    }
    const compileView = { outcome: compiled.outcome, diagnostics: compiled.diagnostics };
    if (compiled.outcome === 'CompileFailure') {
      const out = [...head, `Compile:  REFUSED, ${compiled.diagnostics.length} diagnostic(s); nothing was executed`, ...diagnosticLines(compiled.diagnostics, sources)];
      if (!a.preview && compileTextPreview(text, a.program).outcome === 'PreviewPackage') out.push('Only authoring holes remain. Add --preview to evaluate with the holes kept as markers.');
      return done(EXIT.compileRefused, a.json ? JSON.stringify({ runner: 'nonclinical-ppl-try-v0', program: a.program, scenario: a.scenario, mode, compile: compileView, execution: null }, null, 2) + '\n' : out.join('\n') + '\n');
    }
    const pkg = compiled.package;
    // What blocks publication (card P6.16). Compiled once more with the documents, or with none, so that the list
    // names each citation that was not checked; the run is not changed by it. It is printed above the result, after the
    // citation warnings, so that the result still ends the output.
    const blockers = publicationBlockers(options !== undefined ? compiled : (a.preview ? compileTextPreview : compileText)(text, a.program, { documents: new Map() }));
    publication =
      blockers.length === 0
        ? 'Publication: nothing on the list of what blocks it. The list holds errors, undecided items and unchecked citations only.\n'
        : [`Publication: blocked by ${blockers.length} item(s)`, ...diagnosticLines(blockers, sources)].join('\n') + '\n';
    const json = (execution: unknown) => JSON.stringify({ runner: 'nonclinical-ppl-try-v0', program: a.program, scenario: a.scenario, mode, compile: compileView, execution }, null, 2) + '\n';

    // The scenario: one case of a case file.
    if (!a.scenario.endsWith('.pplcase')) throw new InputError(`scenario file ${a.scenario} is not a .pplcase file: a scenario is a case`);
    const caseText = readText(resolve(cwd, a.scenario), 'scenario');
    sources.set(a.scenario, caseText);
    const parsed = parseCases(caseText, a.scenario);
    const refused = (diagnostics: readonly PplDiagnostic[]) => done(EXIT.input, '', `input error: the case file ${a.scenario} has ${diagnostics.length} error(s); nothing was executed\n${diagnosticLines(diagnostics, sources).join('\n')}\n`);
    const errors = parsed.diagnostics.filter((d) => d.severity === 'error');
    if (parsed.tree === null || errors.length > 0) return refused(errors);
    const names = parsed.tree.cases.map((c) => quote(c.name.value)).join(', ');
    const node = a.case === null ? (parsed.tree.cases.length === 1 ? parsed.tree.cases[0] : undefined) : parsed.tree.cases.find((c) => c.name.value === a.case);
    if (node === undefined) throw new InputError(a.case === null ? `${a.scenario} holds more than one case; name one with --case: ${names}` : `${a.scenario} has no case named ${quote(a.case)}; it has ${names}`);
    // A case is a case of one program (R-CASE-8). A mismatch is an error, not a run.
    const mismatch = programMismatch(node, pkg);
    if (mismatch.length > 0) return refused(mismatch);

    const { expects, ...patient } = node;
    let result: RawExecutionResult | RawPreviewResult;
    try {
      result = runPatient(patient, pkg);
    } catch (e) {
      if (e instanceof CaseRunError) return done(EXIT.configuration, '', `configuration error (the engine rejected this input; no evaluation happened): ${e.message}\n`);
      throw e;
    }
    if (a.json) return done(EXIT.evaluated, json(result));
    const out = [render(a.program, `${a.scenario}  (case ${quote(node.name.value)})`, null, pkg, result, a.full, a.full && sources.has(a.program) ? routesOf(sources.get(a.program)!, a.program) : new Map(), patient.records.flatMap((written) => (written.built === null ? [] : [written.built]))).trimEnd()];
    if (expects.length > 0) {
      // The comparison with the case's expect lines. It is shown, and does not change the exit code.
      const compared = runCase(node, pkg);
      if (compared.errors.length > 0) out.push(`\nExpected results: not compared, the expect lines have ${compared.errors.length} error(s)`, ...diagnosticLines(compared.errors, sources));
      else {
        out.push(`\nExpected results: ${expects.length - compared.differences.length} of ${expects.length} as the case expects`);
        for (const d of compared.differences) out.push(`  ${d.span.file}:${d.span.start.line}:${d.span.start.column} ${quote(d.output)}: expected ${d.expected}, the program gave ${d.actual}`);
        if (compared.notChecked.length > 0) out.push(`  not checked: ${compared.notChecked.join(', ')}`);
      }
    }
    return done(EXIT.evaluated, out.join('\n') + '\n');
  } catch (e) {
    if (e instanceof InputError) return done(EXIT.input, '', `input error: ${e.message}\n`);
    if (e instanceof RawExecutionConfigurationError || e instanceof RawPreviewConfigurationError) {
      return done(EXIT.configuration, '', `configuration error (${e.constructor.name}: the engine rejected this input; no evaluation happened): ${e.message}\n`);
    }
    throw e;
  }
}

/** The whole command, without touching process state. Unexpected errors propagate. */
export function run(argv: readonly string[], cwd: string = process.cwd()): RunOutput {
  const done = (code: number, stdout: string, stderr = '') => ({ code, stdout, stderr });
  if (argv[0] === 'request' || argv[0] === 'respond') return runAssess(argv[0], argv.slice(1), cwd);
  let a: ReturnType<typeof parseArgs>;
  try {
    a = parseArgs(argv);
    if (a.help) return done(EXIT.evaluated, USAGE + '\n');
    if (!a.program || !a.scenario) throw new InputError('--program and --scenario are both required');
  } catch (e) {
    if (e instanceof InputError) return done(EXIT.input, '', `input error: ${e.message}\n${USAGE}\n`);
    throw e;
  }
  return runText(a as Args, cwd);
}

if (require.main === module) {
  let r: RunOutput;
  try {
    r = run(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`internal error (an engine or runner defect, not a property of the scenario):\n${(e as Error).stack ?? String(e)}\n`);
    process.exit(EXIT.internal);
  }
  process.stdout.write(r.stdout);
  process.stderr.write(r.stderr);
  process.exitCode = r.code;
}
