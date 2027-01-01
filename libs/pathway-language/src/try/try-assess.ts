/**
 * EXPERIMENTAL, NONCLINICAL developer tool: the provider-assessment request/response workflow of
 * `try:ppl` (provider-assessment-loop B8). Synthetic files only; no authentication, no real provider,
 * patient, EHR or acquisition. Every result comes from the library pipeline:
 *
 *   request  compile → experimentalExecuteFromRawRecords + experimentalQueryNeed (selected query only)
 *            → a request record (B2a-P1) and a new trial state directory.
 *   respond  compile → B4 validate → (accepted) B5 convert, only to name the harness's coverage cells
 *            → B6 next input → B7 before/after → files written last.
 *
 * Ownership: each command compiles once and keeps that package object; acceptances and transitions
 * exist only inside one `respond` process. Nothing read from disk (registry, requests, snapshots,
 * acceptance-shaped JSON) is ever turned into a branded acceptance or transition. The state files
 * are trusted harness state (B2b §7): checked for consistency, never authenticated.
 *
 * Exit codes (both commands): 0 done (request issued; response accepted and recorded); 4 nothing
 * recorded by design (no request: no current evidence Need, deferred Need or no authored question;
 * response duplicate, rejected or malformed); 1 compile refused; 2 usage, file or JSON error;
 * 3 configuration error (inconsistent trusted state or input the engine rejects); 70 defect.
 * On any exit other than 0, no file is written or changed.
 *
 * Text (card P3.18). With a `.ppl` program, a `.pplcase` starting case and a `.pplcase` response, the state is
 * case files and nothing else: `snapshots/<id>.pplcase`, one whole case for each snapshot, which states its
 * records and statements, its one registry entry, the requests issued from it and the synthetic actor. There is
 * no registry or requests file: both are read from the cases. The response is one case too: it states the next
 * snapshot's ID, the chart's statements for it and the one answer. The same library functions decide everything,
 * so an edited file is refused with the same words as before. The JSON form stays until card P5.8.
 */
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join, resolve } from 'node:path';
import {
  AssessmentConversionConfigurationError,
  AssessmentReevaluationConfigurationError,
  AssessmentSnapshotConfigurationError,
  AssessmentValidationConfigurationError,
  experimentalCompile,
  experimentalConvertAcceptedAssessment,
  experimentalExecuteFromRawRecords,
  experimentalExecuteFromRecords,
  experimentalNextAssessmentInput,
  experimentalQueryNeed,
  experimentalQueryNeedFromRecords,
  experimentalReevaluateAssessmentTransition,
  experimentalValidateAssessmentResponse,
  QueryNeedConfigurationError,
  RawExecutionConfigurationError,
  type AssessmentReevaluation,
  type CompiledPackage,
  type NodeRef,
  type RawExecutionInput,
  type RawExecutionResult,
} from '../index';
import { contentDigestOf, descriptorDigest, RESPONSE_ENVELOPE, SNAPSHOT_CONTENT_SCHEME, strict, strictContent, structuredDigest, type ContentList, type Obj } from '../assessment';
import { responseRecordLocalId } from '../assessment-record';
import { oldForm } from '../s1/payload';
import { checkStatements, HARNESS_ATTESTOR } from '../assessment-snapshot';
import { writeData } from '../case/assessment';
import { parseCases } from '../case/parse';
import { patientInput, programMismatch } from '../case/run';
import type { CaseNode } from '../case/tree';
import { writeCase } from '../case/write';
import { rawInput, RecordBridgeError } from '../record/bridge';
import type { JsonValue } from '../s1/types';
import { compileText } from '../text/compile';
import { diagnosticLines, InputError, readText, scenarioInput } from './try-ppl';

export const ASSESS_EXIT = { done: 0, compileRefused: 1, input: 2, configuration: 3, notRecorded: 4 } as const;

export class AssessInputError extends Error {}
class TrialConfigurationError extends Error {}
const CONFIGURATION_ERRORS = [
  TrialConfigurationError,
  AssessmentValidationConfigurationError,
  AssessmentConversionConfigurationError,
  AssessmentSnapshotConfigurationError,
  AssessmentReevaluationConfigurationError,
  QueryNeedConfigurationError,
  RawExecutionConfigurationError,
];

export const ASSESS_USAGE = `  npm run try:ppl -- request --program <file> --scenario <file> --query <id> --request-id <id> --state <new dir> [--json]
  npm run try:ppl -- respond --program <file> --state <dir> --response <file> --actor <file> --next-snapshot <id> --chart-statements <file> [--json]
  With text: --program <file.ppl>, --scenario <file.pplcase> that also states the actor, and
  npm run try:ppl -- respond --program <file.ppl> --state <dir> --response <file.pplcase> [--json]
Assessment exit: 0 done, 1 compile refused, 2 input error, 3 configuration error, 4 nothing recorded (no request; duplicate, rejected or malformed response).`;

const BANNER = 'PPL trial runner: provider assessment (experimental, nonclinical; synthetic trusted context, no authentication; not for patient care)';
const RESPONSE_SOURCE = 's-assess';
type Json = { [k: string]: unknown };
const isObject = (v: unknown): v is Json => v !== null && typeof v === 'object' && !Array.isArray(v);

interface Out {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

function readJson(path: string, what: string): unknown {
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch (e) {
    throw new AssessInputError(`cannot read ${what} file ${path} (${(e as NodeJS.ErrnoException).code ?? 'error'})`);
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new AssessInputError(`${what} file ${path} is not valid JSON: ${(e as Error).message.split(',')[0]}`);
  }
}

const isCase = (path: string) => path.endsWith('.pplcase');
const OPTIONS: Readonly<Record<string, readonly string[]>> = {
  request: ['--program', '--scenario', '--query', '--request-id', '--state'],
  respond: ['--program', '--state', '--response', '--actor', '--next-snapshot', '--chart-statements'],
};
function parseArgs(command: string, argv: readonly string[]) {
  const values = new Map<string, string>();
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i]!;
    if (x === '--json') json = true;
    else if (x === '--preview') throw new AssessInputError('--preview is not supported here: preview packages never issue or answer requests (an authoring hole is not patient uncertainty)');
    else if (OPTIONS[command]!.includes(x)) {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new AssessInputError(`${x} needs a value`);
      values.set(x, v);
    } else throw new AssessInputError(`unknown argument ${x} for ${command}`);
  }
  const inCase = command === 'respond' && isCase(values.get('--response') ?? '') ? ['--actor', '--next-snapshot', '--chart-statements'] : [];
  const unused = inCase.filter((o) => values.has(o));
  if (unused.length > 0) throw new AssessInputError(`${unused.join(', ')} ${unused.length === 1 ? 'is' : 'are'} not used with a .pplcase response: the state names the actor, and the response case states the next snapshot and the chart's statements`);
  const missing = OPTIONS[command]!.filter((o) => !values.has(o) && !inCase.includes(o));
  if (missing.length > 0) throw new AssessInputError(`${command} needs ${missing.join(', ')}`);
  return { get: (o: string) => values.get(o)!, json };
}

// ---------- display (labels only; structured values are in --json)

const ref = (n: { revision: { source: string; localId: string; revision: string } }) => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}`;
type Value = { value: 'True' | 'False' } | { value: 'Unknown'; causes: readonly string[] };
const show = (v: Value) => (v.value === 'Unknown' ? `Unknown(${v.causes.join(', ')})` : v.value);
const evidenceText = (e: { status: string; value?: boolean; causes?: readonly string[] }) => (e.status === 'Known' ? `Known(${e.value})` : `Unresolved(${(e.causes ?? []).join(', ')})`);
const needText = (n: { kind: string; causes?: readonly string[]; unresolvedBindings?: readonly unknown[] }) =>
  n.kind === 'evidence' ? `evidence Need [${(n.causes ?? []).join(', ')}]` : n.kind === 'deferred' ? `deferred (unresolved binding: ${JSON.stringify(n.unresolvedBindings)})` : 'none (current)';
function refsOf(o: Json): string {
  const ids = (o.supportingEvidenceIds ?? o.candidateEvidenceIds) as NodeRef[] | undefined;
  if (!ids) return '';
  return `  ${'supportingEvidenceIds' in o ? 'supporting' : 'candidates'}: ${ids.length === 0 ? 'none' : ids.map(ref).join(', ')}`;
}
function findingLines(pkg: CompiledPackage, r: RawExecutionResult): string[] {
  return pkg.declarations.filter((d) => d.kind === 'Finding').map((d) => {
    const o = r.outputs[d.id] as Json;
    return `  ${d.id}  ${show(o.status as Value)}${refsOf(o)}`;
  });
}
const json = (v: unknown) => JSON.stringify(v, null, 2) + '\n';

// ---------- trial state files

const files = (dir: string) => ({
  registry: join(dir, 'registry.json'),
  requests: join(dir, 'requests.json'),
  snapshot: (id: string) => join(dir, 'snapshots', `${encodeURIComponent(id)}.json`),
  response: join(dir, 'response.json'),
});

/** A scenario-format file (try:ppl --scenario reads it) for one registered snapshot. */
const scenarioFile = (description: string, context: Json, content: { revisions: unknown; retractions: unknown; snapshot: { id: string; coverage: unknown; failures: unknown; rejectedItems: unknown } }) => ({
  description,
  snapshot: content.snapshot.id,
  context,
  records: content.revisions,
  retractions: content.retractions,
  coverage: content.snapshot.coverage,
  failures: content.snapshot.failures,
  rejectedItems: content.snapshot.rejectedItems,
});

function compileOnce(path: string, cwd: string): { pkg: CompiledPackage } | { refused: Out } {
  if (path.endsWith('.ppl')) {
    const text = readText(resolve(cwd, path), 'program');
    const compiled = compileText(text, path);
    if (compiled.outcome === 'Compiled') return { pkg: compiled.package };
    const lines = [BANNER, `Program: ${path}`, `Compile: REFUSED, ${compiled.diagnostics.length} diagnostic(s); nothing was evaluated or written`, ...diagnosticLines(compiled.diagnostics, new Map([[path, text]]))];
    return { refused: { code: ASSESS_EXIT.compileRefused, stdout: lines.join('\n') + '\n', stderr: '' } };
  }
  const c = experimentalCompile(readJson(resolve(cwd, path), 'program'));
  if (c.outcome === 'Compiled') return { pkg: c.package };
  const lines = [BANNER, `Program: ${path}`, `Compile: REFUSED, ${c.diagnostics.length} diagnostic(s); nothing was evaluated or written`];
  for (const d of c.diagnostics) lines.push(`  ${d.code}  at ${d.location || '/'}${d.hole ? `  hole ${d.hole}` : ''}\n    ${d.message}`);
  if (c.wellFormed) lines.push('Only authoring holes remain. A program with holes never issues or answers requests; use plain try:ppl --preview to inspect its markers.');
  return { refused: { code: ASSESS_EXIT.compileRefused, stdout: lines.join('\n') + '\n', stderr: '' } };
}

// ---------- text state (card P3.18): one whole case for each snapshot

const caseFiles = (dir: string) => ({ snapshot: (id: string) => join(dir, 'snapshots', `${encodeURIComponent(id)}.pplcase`), response: join(dir, 'response.pplcase') });

/** The one case of a case file's text. An error in it is an input error, in the reader's own words. */
function oneCase(text: string, shown: string, what: string): CaseNode {
  const parsed = parseCases(text, shown);
  const errors = parsed.diagnostics.filter((d) => d.severity === 'error');
  if (parsed.tree === null || errors.length > 0) throw new AssessInputError(`the ${what} file ${shown} has ${errors.length} error(s)\n${diagnosticLines(errors, new Map([[shown, text]])).join('\n')}`);
  if (parsed.tree.cases.length !== 1) throw new AssessInputError(`the ${what} file ${shown} must hold exactly one case; it holds ${parsed.tree.cases.length}`);
  return parsed.tree.cases[0]!;
}
const readCase = (path: string, shown: string, what: string): CaseNode => oneCase(readText(path, what), shown, what);

/** The engine's input for a case, which must be a case of this program (R-CASE-8). The records stay typed. */
function caseInput(node: CaseNode, pkg: CompiledPackage, shown: string): RawExecutionInput {
  const mismatch = programMismatch(node, pkg);
  if (mismatch.length > 0) throw new AssessInputError(`${shown}: ${mismatch[0]!.message}`);
  try {
    return rawInput(patientInput(node)!);
  } catch (e) {
    if (e instanceof RecordBridgeError) throw new TrialConfigurationError(e.message);
    throw e;
  }
}

/** A statement of plain data as a line of a case: the members become the fields of a Tuple. */
const dataLine = (word: string, data: unknown): string => `${word} ${writeData(data as JsonValue)}`;
/** A case with more statements, read again so that every case of the state is written in the one form. */
const caseText = (node: CaseNode, lines: readonly string[], shown: string): string => writeCase(oneCase(writeCase(node) + lines.map((line) => `  ${line}\n`).join(''), shown, 'state'));
/** The content digest of what a case's input states. */
const digestOfInput = (input: RawExecutionInput, fail: (m: string) => never) =>
  contentDigestOf({ revisions: input.revisions as unknown[], retractions: input.retractions as unknown[], coverage: input.snapshot.coverage as unknown[], failures: input.snapshot.failures as unknown[], rejectedItems: input.snapshot.rejectedItems as unknown[] }, 'snapshot content', fail);

const RESPONSE_NOTE = `// UNTRUSTED response to edit (experimental, nonclinical; synthetic).
// 1. In the answer statement, write one of the answers in single quotes in place of: malformed null
// 2. Name the next snapshot on the snapshot line.
// 3. State what the chart's sources cover for that snapshot: coverage, failure and rejected statements.
//    The answer channel (s-assess) is stated by the runner, never here.
`;

/** The snapshot cases of a text state: every case, the registry from root to head, and the requests. */
function readState(stateDir: string, fail: (m: string) => never): { cases: CaseNode[]; registry: Json[]; requests: unknown[] } {
  const dir = join(stateDir, 'snapshots');
  let names: string[];
  try {
    names = Array.from(readdirSync(dir)).filter(isCase).sort(); // an array of this realm, so what is made from it is plain data under jest too
  } catch (e) {
    throw new AssessInputError(`cannot read the snapshot cases in ${dir} (${(e as NodeJS.ErrnoException).code ?? 'error'})`);
  }
  const cases = names.map((name) => readCase(join(dir, name), join(dir, name), 'snapshot'));
  for (const [i, c] of cases.entries()) {
    if (c.registry.length !== 1 || c.registry[0]!.built!['snapshotId'] !== c.snapshot!.value) fail(`${names[i]}: a snapshot case states exactly one registry entry, and it is the entry of its own snapshot`);
  }
  const entries = cases.map((c) => c.registry[0]!.built as Json);
  // From the root to the head. State that is no single chain is passed on as it stands, and the validator says what is wrong.
  const chain: Json[] = [];
  for (let parent: unknown = null; ; ) {
    const next = entries.filter((e) => e.parent === parent);
    if (next.length !== 1 || chain.includes(next[0]!)) break;
    chain.push(next[0]!);
    parent = next[0]!.snapshotId;
  }
  return { cases, registry: chain.length === entries.length ? chain : entries, requests: cases.flatMap((c) => c.requests.map((r) => r.built)) };
}

// ---------- request

/**
 * The trusted B2a-P1 request record for an evidence Need key. `originEncounter` (R7 §3.5) is added iff
 * the key has no `encounter` (episode-only): a detached strict copy of the context encounter of the
 * same captured input that produced the key, unknown causes included. Same-encounter records are
 * unchanged. Shared by `request` and the engine tests that issue a fresh request explicitly.
 */
export function assessmentRequestRecord(requestId: string, needKey: object, descriptor: unknown, originSnapshot: string, contextEncounter: unknown) {
  const fail = (m: string): never => {
    throw new TrialConfigurationError(m);
  };
  const req: Json = { requestId, needKey, descriptorDigest: descriptor, originSnapshot };
  if (!('encounter' in needKey)) req.originEncounter = strict(contextEncounter, 'contextEncounter', fail);
  return req;
}

function request(argv: readonly string[], cwd: string): Out {
  const a = parseArgs('request', argv);
  const stateDir = resolve(cwd, a.get('--state'));
  if (existsSync(stateDir) && readdirSync(stateDir).length > 0) throw new AssessInputError(`--state ${a.get('--state')} already exists and is not empty; a request starts a new trial state (previous states are never overwritten)`);
  const scenarioPath = a.get('--scenario');
  const start = isCase(scenarioPath) ? readCase(resolve(cwd, scenarioPath), scenarioPath, 'scenario') : null;
  if (start !== null) {
    if (start.requests.length + start.answers.length + start.registry.length > 0) throw new AssessInputError(`${scenarioPath}: a starting case states no request, answer or registry; the runner writes them`);
    if (start.actor === null) throw new AssessInputError(`${scenarioPath}: a starting case states the synthetic actor of the trial, in an 'actor' statement`);
  }
  const raw = start === null ? readJson(resolve(cwd, scenarioPath), 'scenario') : null;
  const fromJson = start === null ? scenarioInput(raw) : null;
  const compiled = compileOnce(a.get('--program'), cwd);
  if ('refused' in compiled) return compiled.refused;
  const pkg = compiled.pkg;
  const { input, description } = fromJson ?? { input: caseInput(start!, pkg, scenarioPath), description: null };
  const queryId = a.get('--query');
  const requestId = a.get('--request-id');
  const fail = (m: string): never => {
    throw new TrialConfigurationError(m);
  };

  // Root registration (B2b-P7 root case): strict content, its digest, and no answer-channel record.
  // A typed value is kept as it is (card P3.15); plain data is copied strictly, as before.
  const content = (v: unknown, list: ContentList, name: string) => (start === null ? strict(v, name, fail) : strictContent(v, list, name, fail)) as JsonValue;
  const revisions = content(input.revisions, 'revisions', 'records') as unknown[];
  const retractions = content(input.retractions, 'retractions', 'retractions') as unknown[];
  const statements: Obj =
    start === null
      ? (strict({ coverage: input.snapshot.coverage, failures: input.snapshot.failures, rejectedItems: input.snapshot.rejectedItems }, 'statements', fail) as Obj)
      : { coverage: content(input.snapshot.coverage, 'coverage', 'statements/coverage'), failures: content(input.snapshot.failures, 'failures', 'statements/failures'), rejectedItems: content(input.snapshot.rejectedItems, 'rejectedItems', 'statements/rejectedItems') };
  const snapshotId = input.snapshot.id;
  if (typeof snapshotId !== 'string' || snapshotId.length === 0) fail('scenario snapshot must be a non-empty string');
  if ((oldForm(revisions) as unknown[]).some((r) => isObject(r) && isObject(r.key) && r.key.source === RESPONSE_SOURCE)) fail('the root snapshot must contain no s-assess (answer-channel) record: B2b-P7 root case');
  // B2b §4: harness coverage on every snapshot, snap-1 included. The root's answer channel is empty
  // (checked above), so a Complete statement for the selected query's cell is true; it must be supplied.
  const harnessCells = checkStatements(statements, snapshotId as string, fail);
  const recordType = (pkg.declarations.find((d) => d.id === queryId) as { contract?: { recordType?: unknown } } | undefined)?.contract?.recordType;
  if (typeof recordType === 'string' && !harnessCells.has(JSON.stringify([recordType, input.subject]))) {
    fail(`the root snapshot ${JSON.stringify(snapshotId)} needs ${HARNESS_ATTESTOR} Complete coverage of s-assess for (${JSON.stringify(recordType)}, ${JSON.stringify(input.subject)}): B2b §4, every snapshot including the root`);
  }
  const contentDigest =
    start === null
      ? structuredDigest({ scheme: SNAPSHOT_CONTENT_SCHEME, revisions, retractions, ...statements } as unknown as { scheme: string } & Obj, 'snapshot content', fail)
      : digestOfInput(input, fail);

  // The engine, on the selected query only. The context encounter is copied once; that copy produces
  // the key and, for an episode-only key, the request's origin (R7 §3.5).
  const captured = { ...input, contextEncounter: strict(input.contextEncounter, 'contextEncounter', fail) } as RawExecutionInput;
  // A case is given to the engine as the typed records it holds (cards P5.7a, P5.7b). TEMPORARY P5.8: the JSON scenario.
  const typed = start === null ? null : patientInput(start)!;
  const execution = typed === null ? experimentalExecuteFromRawRecords(pkg, captured) : experimentalExecuteFromRecords({ ...typed, package: pkg });
  const need = typed === null ? experimentalQueryNeed({ ...captured, package: pkg, query: queryId }) : experimentalQueryNeedFromRecords({ ...typed, package: pkg, query: queryId });
  const decl = pkg.declarations.find((d) => d.id === queryId) as { assessment?: { prompt: string; answers: Record<string, { enum: string }> } } | undefined;

  let reason: string | null = null;
  if (need.need.kind === 'none') reason = 'NoCurrentNeed: the selected query is resolved for this input; nothing to ask';
  else if (need.need.kind === 'deferred') reason = 'NeedDeferred: a context binding is unknown, so no evidence Need key exists; no request is fabricated';
  else if (!decl?.assessment) reason = 'NoAssessmentDescriptor: the selected query has no authored question';

  const head = [BANNER, `Program:  ${a.get('--program')}  (package ${pkg.packageId})`, `Scenario: ${scenarioPath}${description ? `\n          ${description}` : ''}`, `Query:    ${queryId} (selected explicitly; other queries are not asked)`, '', `Evaluation of ${snapshotId}`, ...findingLines(pkg, execution), `  ${queryId}  ${evidenceText(need.queryEvidence.evidence as never)}`, `Need (current, ${queryId}): ${needText(need.need as never)}`];
  if (reason) {
    const text = [...head, '', `No request issued. ${reason}.`, 'Nothing was written.'].join('\n') + '\n';
    return { code: ASSESS_EXIT.notRecorded, stdout: a.json ? json({ runner: 'nonclinical-ppl-try-assess-v0', command: 'request', exitCode: ASSESS_EXIT.notRecorded, outcome: 'no-request', reason: reason.split(':')[0], need, execution }) : text, stderr: '' };
  }
  const key = (need.need as { key: unknown }).key;
  const req = assessmentRequestRecord(requestId, key as object, descriptorDigest(decl!.assessment as never, fail), snapshotId as string, captured.contextEncounter) as { requestId: string; descriptorDigest: unknown; originEncounter?: unknown };
  const answers = Object.keys(decl!.assessment!.answers);
  const registry = [{ snapshotId, contentDigest, parent: null, accepted: [] }];
  const template = { envelope: RESPONSE_ENVELOPE, requestId, responseId: 'resp-1', binding: { needKey: key, descriptorDigest: req.descriptorDigest, originSnapshot: snapshotId }, answer: null };
  const f = files(stateDir);
  const cf = caseFiles(stateDir);
  const created = !existsSync(stateDir);
  // The text state: the root case with its request and registry entry, and a response case to edit.
  const none = { records: [], retractions: [], coverage: [], failures: [], rejected: [], requests: [], answers: [], registry: [], expects: [] };
  const texts =
    start === null
      ? null
      : {
          snapshot: caseText({ ...start, name: { ...start.name, value: snapshotId as string }, expects: [] }, [dataLine('request', req), dataLine('registry', registry[0])], cf.snapshot(snapshotId as string)),
          response:
            RESPONSE_NOTE +
            caseText({ ...start, ...none, actor: null, name: { ...start.name, value: 'response' }, snapshot: { ...start.snapshot!, value: `${snapshotId}-next` } }, [dataLine('answer', template)], cf.response),
        };

  // Written last, all or nothing.
  try {
    mkdirSync(join(stateDir, 'snapshots'), { recursive: true });
    if (texts !== null) {
      writeFileSync(cf.snapshot(snapshotId as string), texts.snapshot, { flag: 'wx' });
      writeFileSync(cf.response, texts.response, { flag: 'wx' });
    } else {
    writeFileSync(f.snapshot(snapshotId as string), json(scenarioFile(`Root snapshot of this trial, registered from ${scenarioPath}.`, (raw as Json).context as Json, { revisions, retractions, snapshot: { id: snapshotId as string, coverage: statements.coverage, failures: statements.failures, rejectedItems: statements.rejectedItems } })), { flag: 'wx' });
    writeFileSync(f.requests, json([req]), { flag: 'wx' });
    writeFileSync(f.response, json(template), { flag: 'wx' });
    writeFileSync(f.registry, json(registry), { flag: 'wx' });
    }
  } catch (e) {
    if (created) rmSync(stateDir, { recursive: true, force: true });
    else for (const p of [f.registry, f.requests, f.response, cf.response, join(stateDir, 'snapshots')]) rmSync(p, { recursive: true, force: true });
    throw new AssessInputError(`cannot write trial state in ${a.get('--state')} (${(e as NodeJS.ErrnoException).code ?? 'error'}); nothing was kept`);
  }
  const written = texts !== null ? { snapshot: cf.snapshot(snapshotId as string), response: cf.response } : { registry: f.registry, requests: f.requests, snapshot: f.snapshot(snapshotId as string), response: f.response };
  if (a.json) return { code: ASSESS_EXIT.done, stdout: json({ runner: 'nonclinical-ppl-try-assess-v0', command: 'request', exitCode: ASSESS_EXIT.done, outcome: 'requested', request: req, question: { prompt: decl!.assessment!.prompt, answers }, need, execution, files: written }), stderr: '' };
  const k = key as { query: { package: string; id: string }; contractDigest: { sha256: string }; subject: string; episode: string; encounter?: string };
  const where = 'encounter' in k ? JSON.stringify(k.encounter) : `(episode-only; origin encounter ${JSON.stringify(req.originEncounter)})`;
  return {
    code: ASSESS_EXIT.done,
    stdout: [
      ...head,
      '',
      `Question: ${JSON.stringify(decl!.assessment!.prompt)}`,
      `Answers:  ${answers.join(' | ')}  (exact tokens; nothing else is accepted)`,
      `Request:  ${requestId}  for ${k.query.package} / ${k.query.id}, contract ${k.contractDigest.sha256.slice(0, 12)}…, ${JSON.stringify(k.subject)} ${JSON.stringify(k.episode)} ${where}, origin snapshot ${snapshotId}`,
      '',
      'Wrote a new trial state:',
      ...('registry' in written
        ? [
            `  ${written.registry}   trusted: snapshot registry (root ${snapshotId})`,
            `  ${written.requests}   trusted: the request record`,
            `  ${written.snapshot}   trusted: root snapshot content (a try:ppl scenario)`,
            `  ${written.response}   UNTRUSTED: response to edit (set "answer"; responseId is yours to choose)`,
          ]
        : [
            `  ${written.snapshot}   trusted: the root snapshot ${snapshotId} as a case, with its registry entry, the request and the actor`,
            `  ${written.response}   UNTRUSTED: response case to edit (the answer, the next snapshot and the chart's statements)`,
          ]),
      'Next: edit the response, then run `respond` (see try/assess/README.md).',
    ].join('\n') + '\n',
    stderr: '',
  };
}

// ---------- respond

function respond(argv: readonly string[], cwd: string): Out {
  const a = parseArgs('respond', argv);
  const stateDir = resolve(cwd, a.get('--state'));
  const f = files(stateDir);
  const fail = (m: string): never => {
    throw new TrialConfigurationError(m);
  };
  const text = isCase(a.get('--response'));
  const cf = caseFiles(stateDir);
  const state = text ? readState(stateDir, fail) : null;
  const registry = state?.registry ?? (readJson(f.registry, 'registry') as Json[]);
  const requests = state?.requests ?? readJson(f.requests, 'requests');
  if (!Array.isArray(registry)) fail('registry.json must be a list of entries');
  const parents = new Set(registry.map((e) => (isObject(e) ? e.parent : undefined)));
  const heads = registry.filter((e) => isObject(e) && !parents.has(e.snapshotId));
  if (heads.length !== 1 || typeof heads[0]!.snapshotId !== 'string') fail(`${text ? 'the snapshot cases' : 'registry.json'} must have exactly one current snapshot (head); found ${heads.length}`);
  const headId = heads[0]!.snapshotId as string;
  // Text: the head's case, and the response case, which states the next snapshot, the chart's statements and one answer.
  const headCase = state?.cases.find((c) => c.snapshot!.value === headId) ?? null;
  const response = text ? readCase(resolve(cwd, a.get('--response')), a.get('--response'), 'response') : null;
  if (headCase !== null && response !== null) {
    const shown = a.get('--response');
    if (response.answers.length !== 1) throw new AssessInputError(`${shown}: a response case states exactly one answer; it states ${response.answers.length}`);
    if (response.records.length + response.retractions.length + response.requests.length + response.registry.length > 0 || response.actor !== null) {
      throw new AssessInputError(`${shown}: a response case states the next snapshot, the chart's coverage, failure and rejected statements and the answer. Records, retractions, requests, the registry and the actor come from the trial state`);
    }
    if (JSON.stringify(response.context) !== JSON.stringify(headCase.context)) throw new AssessInputError(`${shown}: a response case states the subject, episode, encounter, zone and run date of the trial exactly as the current snapshot ${JSON.stringify(headId)} does`);
    if (headCase.actor === null) fail(`the case of snapshot ${JSON.stringify(headId)} states no actor`);
  }
  const parentFile = text ? null : readJson(f.snapshot(headId), `snapshot ${headId}`);
  const fromJson = text ? null : scenarioInput(parentFile);
  const submission = response !== null ? response.answers[0]!.built : readJson(resolve(cwd, a.get('--response')), 'response');
  const actor = headCase !== null ? headCase.actor!.built : readJson(resolve(cwd, a.get('--actor')), 'actor');
  const built = <T>(nodes: readonly { readonly built: T | null }[]): unknown[] => nodes.map((n) => n.built);
  const chart = response !== null ? { coverage: built(response.coverage), failures: built(response.failures), rejectedItems: built(response.rejected) } : readJson(resolve(cwd, a.get('--chart-statements')), 'chart statements');
  const nextId = response !== null ? response.snapshot!.value : a.get('--next-snapshot');
  if (!isObject(chart) || Object.keys(chart).sort().join() !== 'coverage,failures,rejectedItems') throw new AssessInputError('chart statements file must be {"coverage": [...], "failures": [...], "rejectedItems": [...]} (write [] for none)');
  // The answer channel is stated by the harness only (B2b-P4); the adapter file never states it.
  for (const s of (oldForm([chart.coverage, chart.failures, chart.rejectedItems]) as unknown[][]).flat()) {
    if (isObject(s) && (s.attestedBy === HARNESS_ATTESTOR || (Array.isArray(s.sources) && s.sources.includes(RESPONSE_SOURCE)))) {
      throw new AssessInputError(`chart statement ${JSON.stringify(s.id)} names the answer channel; the runner (harness) states it after the integrity check`);
    }
  }
  const compiled = compileOnce(a.get('--program'), cwd);
  if ('refused' in compiled) return compiled.refused;
  const pkg = compiled.pkg;
  if (response !== null) {
    const mismatch = programMismatch(response, pkg);
    if (mismatch.length > 0) throw new AssessInputError(`${a.get('--response')}: ${mismatch[0]!.message}`);
  }
  const { input } = fromJson ?? { input: caseInput(headCase!, pkg, cf.snapshot(headId)) };

  const result = experimentalValidateAssessmentResponse({ ...input, package: pkg, requests, registry, actor, submission } as never);
  const header = [BANNER, `Program:  ${a.get('--program')}  (package ${pkg.packageId})`, `State:    ${a.get('--state')}  (current snapshot ${headId})`, `Response: ${a.get('--response')}`];
  if (result.outcome !== 'accepted') {
    let line: string;
    let duplicateOf: unknown = null;
    if (result.outcome === 'duplicate') {
      const entry = registry.find((e) => Array.isArray(e.accepted) && (e.accepted as Json[]).some((x) => x.requestId === result.requestId && x.responseId === result.responseId));
      duplicateOf = { snapshot: entry?.snapshotId ?? null, record: { source: RESPONSE_SOURCE, localId: responseRecordLocalId(result.requestId, result.responseId), revision: '1' } };
      line = `duplicate: this exact response is already recorded in ${String(entry?.snapshotId)} as ${RESPONSE_SOURCE}/${responseRecordLocalId(result.requestId, result.responseId)}@1. No record or snapshot added.`;
    } else if (result.outcome === 'malformed') line = `malformed: ${result.problem} at ${result.path || '/'}. The response file is not a valid envelope.`;
    else line = `rejected: ${result.reason}${'components' in result ? ` (${result.components.join(', ')})` : ''}${'current' in result ? ` (current Need: ${result.current.kind})` : ''}.`;
    const text = [...header, '', `Outcome:  ${line}`, 'Nothing was written; the evaluation history is unchanged.'].join('\n') + '\n';
    return { code: ASSESS_EXIT.notRecorded, stdout: a.json ? json({ runner: 'nonclinical-ppl-try-assess-v0', command: 'respond', exitCode: ASSESS_EXIT.notRecorded, outcome: result.outcome, response: result, duplicateOf }) : text, stderr: '' };
  }

  // Only an accepted response writes, so only it can collide with an existing file (a duplicate or
  // rejection writes nothing and is reported whatever --next-snapshot names).
  const childPath = text ? cf.snapshot(nextId) : f.snapshot(nextId);
  if (existsSync(childPath)) throw new AssessInputError(`a snapshot file for ${JSON.stringify(nextId)} already exists; existing snapshots are never overwritten`);

  // Accepted. The harness's answer-channel statements, one per (recordType, subject) cell of the
  // child's s-assess records; B6 relies on them only after its answer-channel check (B2b-P4).
  const query = result.needKey.query.id;
  // The trial keeps its state as JSON files, so it reads and writes the old form of the typed answer record (TEMPORARY P5.8).
  const record = oldForm(experimentalConvertAcceptedAssessment({ package: pkg, query, accepted: result }));
  const cells = new Map<string, { recordType: unknown; subject: unknown }>();
  for (const r of [...(oldForm(input.revisions) as unknown[]), record]) {
    if (isObject(r) && isObject(r.key) && r.key.source === RESPONSE_SOURCE) cells.set(JSON.stringify([r.recordType, r.subject]), { recordType: r.recordType, subject: r.subject });
  }
  const harness = [...cells.values()].map((c, i) => ({ id: `cov-assess-${nextId}${i === 0 ? '' : `-${i}`}`, appliesTo: { snapshot: nextId }, recordType: c.recordType, subject: c.subject, sources: [RESPONSE_SOURCE], status: 'Complete', attestedBy: HARNESS_ATTESTOR }));
  const next = { id: nextId, coverage: [...(chart.coverage as unknown[]), ...harness], failures: chart.failures, rejectedItems: chart.rejectedItems };
  const transition = experimentalNextAssessmentInput({ package: pkg, parent: { revisions: input.revisions, retractions: input.retractions, snapshot: input.snapshot }, requests, registry, accepted: [result], next } as never);
  const reevaluation = experimentalReevaluateAssessmentTransition({ package: pkg, query, transition, subject: input.subject, contextEpisode: input.contextEpisode, contextEncounter: input.contextEncounter });

  // Write last: the new snapshot file (never an existing one), then the registry atomically.
  const tmp = `${f.registry}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`;
  // Only paths this invocation created are ever removed. A path is recorded as soon as its exclusive
  // open succeeds, before any byte is written, so a failed write (e.g. ENOSPC) never leaves a partial file.
  const created: string[] = [];
  const create = (path: string, text: string) => {
    const fd = openSync(path, 'wx');
    created.push(path);
    try {
      writeFileSync(fd, text);
    } finally {
      closeSync(fd);
    }
  };
  // Text: the head's case with the new snapshot's statements, the answer record and the new registry entry.
  let childText: string | null = null;
  if (headCase !== null && response !== null) {
    const { key, ...rest } = record as { key: object };
    const base: CaseNode = { ...headCase, name: { ...headCase.name, value: nextId }, snapshot: { ...headCase.snapshot!, value: nextId }, coverage: response.coverage, failures: response.failures, rejected: response.rejected, requests: [], registry: [], expects: [] };
    const lines = [dataLine('record', { ...key, ...rest }), ...harness.map((h) => dataLine('coverage', { ...h, appliesTo: nextId })), dataLine('registry', transition.entry)];
    childText = caseText(base, lines, childPath);
    // The one check of the writer: the case just written states exactly the registered content.
    const again = digestOfInput(caseInput(oneCase(childText, childPath, 'state'), pkg, childPath), fail);
    if (JSON.stringify(again) !== JSON.stringify(transition.entry.contentDigest)) throw new Error(`defect: the case written for ${nextId} does not state the content registered for it`);
  }
  try {
    if (childText !== null) create(childPath, childText);
    else {
    create(childPath, json(scenarioFile(`Snapshot ${nextId}: ${headId} plus accepted response ${result.responseId} to ${result.requestId}.`, (parentFile as Json).context as Json, oldForm(transition) as typeof transition)));
    create(tmp, json(transition.registry));
    renameSync(tmp, f.registry);
    }
  } catch (e) {
    for (const path of created.reverse()) if (existsSync(path)) unlinkSync(path);
    throw new AssessInputError(`cannot write the new snapshot (${(e as NodeJS.ErrnoException).code ?? 'error'}); nothing was kept`);
  }

  if (a.json) return { code: ASSESS_EXIT.done, stdout: json({ runner: 'nonclinical-ppl-try-assess-v0', command: 'respond', exitCode: ASSESS_EXIT.done, outcome: 'accepted', response: result, transition: { parent: headId, child: nextId, entry: transition.entry }, reevaluation, files: text ? { snapshot: childPath } : { snapshot: childPath, registry: f.registry } }), stderr: '' };
  return { code: ASSESS_EXIT.done, stdout: [...header, '', ...acceptedText(pkg, result, reevaluation, childPath, text ? null : f.registry)].join('\n') + '\n', stderr: '' };
}

function acceptedText(pkg: CompiledPackage, result: { requestId: string; responseId: string; actorId: string; reportedAssertion: string }, r: AssessmentReevaluation, childPath: string, registryPath: string | null): string[] {
  const q = r.query.id;
  const lines = [
    `Outcome:  accepted: request ${result.requestId}, response ${result.responseId}, actor ${result.actorId} (synthetic; not authenticated)`,
    `          recorded assertion ${result.reportedAssertion}: a provider answer, not a Finding`,
    `Snapshots: ${r.parent} → ${r.child}`,
  ];
  for (const x of r.responses) lines.push(`  answer record ${x.record.source}/${x.record.localId}@${x.record.revision}  provenance ${x.provenance.acquisition} / ${x.provenance.sourceRecordRef}`);
  const before = findingLines(pkg, r.before.execution);
  const after = findingLines(pkg, r.after.execution);
  lines.push('', 'Findings (before → after), from the authored criteria');
  before.forEach((b, i) => lines.push(`  ${b.trim()}\n    → ${after[i]!.trim()}`));
  const recs = pkg.declarations.filter((d) => d.kind === 'Recommendation');
  if (recs.length > 0) {
    // R1 §3 dispositions, not Findings; an ActionProposal is not approval, an order or delivery.
    const disp = (x: RawExecutionResult, id: string) => {
      const o = (x.outputs[id] as Json).disposition as { value: string; reason: string };
      return `${o.value} / ${o.reason}`;
    };
    lines.push('', 'Recommendations (before → after; not Findings, not approvals)');
    for (const d of recs) lines.push(`  ${d.id}  ${disp(r.before.execution, d.id)} → ${disp(r.after.execution, d.id)}`);
  }
  lines.push('', `Query ${q}: ${evidenceText(r.before.need.queryEvidence.evidence as never)} → ${evidenceText(r.after.need.queryEvidence.evidence as never)}`);
  for (const at of r.after.need.queryEvidence.trace.attribution) lines.push(`  after: ${at.cause} from ${at.stage}: ${at.reason}`);
  lines.push(`Need (current, ${q}): ${needText(r.before.need.need as never)} → ${needText(r.after.need.need as never)}  (a current Need, never a "satisfied" event)`);
  lines.push('', ...(registryPath === null ? [`Wrote: ${childPath} (new snapshot as a case, with its registry entry: ${r.child}, parent ${r.parent})`] : [`Wrote: ${childPath} (new snapshot, a try:ppl scenario)`, `       ${registryPath} (entry ${r.child}, parent ${r.parent})`]), 'Details: add --json for the full before/after results, traces and provenance.');
  return lines;
}

/** Entry for `try:ppl request|respond`. Unexpected errors propagate (exit 70 in main). */
export function runAssess(command: 'request' | 'respond', argv: readonly string[], cwd: string): Out {
  try {
    return command === 'request' ? request(argv, cwd) : respond(argv, cwd);
  } catch (e) {
    if (e instanceof AssessInputError || e instanceof InputError) return { code: ASSESS_EXIT.input, stdout: '', stderr: `input error: ${e.message}\nusage:\n${ASSESS_USAGE}\n` };
    if (CONFIGURATION_ERRORS.some((c) => e instanceof c)) return { code: ASSESS_EXIT.configuration, stdout: '', stderr: `configuration error (${(e as Error).constructor.name}; nothing was evaluated as a result or written): ${(e as Error).message}\n` };
    throw e;
  }
}
