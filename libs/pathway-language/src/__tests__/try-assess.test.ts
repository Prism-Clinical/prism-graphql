/**
 * EXPERIMENTAL, NONCLINICAL. CLI tests of the provider-assessment workflow of `try:ppl`
 * (provider-assessment-loop B8), through the documented entry point (`run`, which `npm run try:ppl`
 * calls) in temporary directories. Expected outcomes come from A3 (PA cases) and B2b §8 (W0–W7), not
 * from the runner; record IDs are recomputed independently (B2b-P3).
 *
 * Programs are text and every file of a trial is a case (cards P3.18 and P5.8).
 */
import { chmodSync, cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseCases } from '../case/parse';
import { oldForm } from '../s1/payload';
import { run } from '../try/try-ppl';
import { sha } from './support/digest';

const ROOT = join(__dirname, '..', '..');
const PROGRAM = { G: 'try/gerd/synthetic.ppl', H: 'src/__tests__/programs/a1-uti-synthetic.ppl' };
const START = { G: 'try/assess/start.pplcase', H: 'try/assess/start-uti.pplcase' };
const LIBRARY = { G: 'trial.gerd.synthetic-assessment', H: 'trial.uti.synthetic-symptom-absence' };
type P = keyof typeof PROGRAM;
const REQ = { G: 'req-g-1', H: 'req-h-1' };
/** A3 PA-002/003: the Finding each answer leads to. */
const FINDING = { G: { affirmed: 'True', denied: 'False' }, H: { affirmed: 'False', denied: 'True' } } as const;
const T = 'demo-model/DemoAssessment@0.1';
type Json = { [k: string]: any }; // CLI output is untyped JSON

const localId = (requestId: string, responseId: string) => sha({ scheme: 'ppl-assessment-response-record/1', requestId, responseId });

let dir: string;
let state: string;
/** The response case as `request` wrote it, so that each `answer` starts from it. */
let template: string | null;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'try-assess-'));
  state = join(dir, 'state');
  template = null;
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const tryPpl = (...args: string[]) => run(args, ROOT);
const write = (name: string, text: string) => {
  const p = join(dir, name);
  writeFileSync(p, text);
  return p;
};
const text = (p: string) => readFileSync(p, 'utf8');
/** A text with one thing in it changed. A change that changes nothing fails the test. */
const changed = (before: string, from: string | RegExp, to: string) => {
  const after = before.replace(from, to);
  expect(after).not.toBe(before);
  return after;
};
const change = (path: string, from: string | RegExp, to: string) => writeFileSync(path, changed(text(path), from, to));
const responseFile = () => join(state, 'response.pplcase');
const snapshotFile = (id: string) => join(state, 'snapshots', `${id}.pplcase`);
/** The one case of a state file, as the reader reads it. */
const caseOf = (path: string) => parseCases(text(path), path).tree!.cases[0]!;
const registryOf = (id: string) => caseOf(snapshotFile(id)).registry[0]!.built as Json;

const request = (p: P, scenario: string = START[p], ...extra: string[]) => tryPpl('request', '--program', PROGRAM[p], '--scenario', scenario, '--query', 'q.demo', '--request-id', REQ[p], '--state', state, ...extra);
const respond = (p: P, o: { program?: string; json?: boolean } = {}) => tryPpl('respond', '--program', o.program ?? PROGRAM[p], '--state', state, '--response', responseFile(), ...(o.json ? ['--json'] : []));
const chartLine = (snap: string, status = 'Complete', id = `cov-chart-${snap}`) => `  coverage Tuple { id: '${id}', appliesTo: '${snap}', recordType: '${T}', subject: 'P1', sources: { 's1', 's2' }, status: '${status}', attestedBy: 'demo-adapter@1' }\n`;
/**
 * Edit the untrusted response case, as the guide does: the answer (a token, or null for the answer left unset), the
 * next snapshot and the chart's statements for it. `edit` then changes the text further.
 */
const answer = (a: string | null, o: { next?: string; chart?: string; edit?: (response: string) => string } = {}) => {
  template ??= text(responseFile());
  const next = o.next ?? 'snap-2';
  let response = template.replace("snapshot 'snap-1-next'\n", `snapshot '${next}'\n${o.chart ?? chartLine(next)}`);
  if (a !== null) response = changed(response, 'answer: malformed null', `answer: '${a}'`);
  writeFileSync(responseFile(), (o.edit ?? ((r) => r))(response));
};
/** Every file of the trial state, byte for byte. */
const files = (d = state): Record<string, string> => {
  const out: Record<string, string> = {};
  const walk = (x: string) => {
    for (const n of readdirSync(x)) {
      const p = join(x, n);
      if (statSync(p).isDirectory()) walk(p);
      else out[p.slice(d.length)] = readFileSync(p, 'utf8');
    }
  };
  walk(d);
  return out;
};
const chart = (snap: string, status = 'Complete') => ({ id: `cov-chart-${snap}`, appliesTo: { snapshot: snap }, recordType: T, subject: 'P1', sources: ['s1', 's2'], status, attestedBy: 'demo-adapter@1' });
const start = text(join(ROOT, START.G));
const program = text(join(ROOT, PROGRAM.G));
const COV_ALL = /  coverage Tuple \{ id: 'cov-all'.*\n/;
const COV_ASSESS = /  coverage Tuple \{ id: 'cov-assess'.*\n/;
const finding = (j: Json, side: 'before' | 'after') => j.reevaluation[side].execution.outputs['f.demo'].status;

// ---------- the loop (PA-001/002/003, W0–W2)

describe('request → response → before/after, both programs and polarities', () => {
  it.each([
    ['G', 'affirmed', 'Affirmed'],
    ['G', 'denied', 'Denied'],
    ['H', 'affirmed', 'Affirmed'],
    ['H', 'denied', 'Denied'],
  ] as const)('%s %s', (p, a, assertion) => {
    expect(existsSync(state)).toBe(false);
    const req = request(p, START[p], '--json');
    expect(req.code).toBe(0);
    const rj = JSON.parse(req.stdout);
    expect([rj.exitCode, rj.outcome]).toStrictEqual([0, 'requested']);
    expect(rj.need.need.kind).toBe('evidence');
    expect(rj.need.need.causes).toStrictEqual(['Missing']);
    expect(rj.question.answers).toStrictEqual(['affirmed', 'denied']);
    expect(rj.request.requestId).toBe(REQ[p]);
    expect(rj.request.originSnapshot).toBe('snap-1');
    expect(rj.request.needKey.query).toStrictEqual({ package: LIBRARY[p], id: 'q.demo' });
    // The state is case files and nothing else.
    expect(Object.keys(files()).sort()).toStrictEqual(['/response.pplcase', '/snapshots/snap-1.pplcase']);
    expect(text(responseFile())).toMatch(new RegExp(`answer Tuple \\{ envelope: 'ppl-assessment-response/1', requestId: '${REQ[p]}', .*answer: malformed null \\}`));
    answer(a);
    const res = respond(p, { json: true });
    expect(res.code).toBe(0);
    const j = JSON.parse(res.stdout);
    expect([j.exitCode, j.outcome, j.response.reportedAssertion]).toStrictEqual([0, 'accepted', assertion]);
    expect(finding(j, 'before')).toStrictEqual({ value: 'Unknown', causes: ['Missing'] });
    expect(finding(j, 'after')).toStrictEqual({ value: FINDING[p][a] });
    expect(j.reevaluation.after.need.need).toStrictEqual({ kind: 'none' });
    expect(j.reevaluation.responses).toStrictEqual([{ requestId: REQ[p], responseId: 'resp-1', record: { source: 's-assess', localId: localId(REQ[p], 'resp-1'), revision: '1' }, reportedAssertion: assertion, provenance: { acquisition: REQ[p], sourceRecordRef: 'resp-1' } }]);
    expect(Object.keys(files()).sort()).toStrictEqual(['/response.pplcase', '/snapshots/snap-1.pplcase', '/snapshots/snap-2.pplcase']);
    expect(['snap-1', 'snap-2'].map(registryOf).map((e) => [e.snapshotId, e.parent, e.accepted.length])).toStrictEqual([['snap-1', null, 0], ['snap-2', 'snap-1', 1]]);
    const child = caseOf(snapshotFile('snap-2'));
    expect(child.records).toHaveLength(1);
    expect(text(snapshotFile('snap-2'))).toContain(`record Tuple { source: 's-assess', localId: '${localId(REQ[p], 'resp-1')}', revision: '1'`);
    expect(oldForm(child.coverage.map((c) => c.built))).toStrictEqual([chart('snap-2'), { id: 'cov-assess-snap-2', appliesTo: { snapshot: 'snap-2' }, recordType: T, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' }]);
    // The new snapshot file is itself a case of the program, and evaluates to the same Finding.
    const plain = tryPpl('--program', PROGRAM[p], '--scenario', snapshotFile('snap-2'), '--json');
    expect(JSON.parse(plain.stdout).execution.outputs['f.demo'].status).toStrictEqual({ value: FINDING[p][a] });
  });
  it('human-readable output separates the acceptance from the Finding and names the current Need', () => {
    expect(request('G').stdout).toMatch(/Question: "Synthetic GERD exercise[\s\S]*Answers: {2}affirmed \| denied[\s\S]*Request: {2}req-g-1/);
    answer('affirmed');
    const out = respond('G').stdout;
    expect(out).toContain('Outcome:  accepted: request req-g-1, response resp-1, actor synthetic-provider-1 (synthetic; not authenticated)');
    expect(out).toContain('recorded assertion Affirmed: a provider answer, not a Finding');
    expect(out).toContain('Snapshots: snap-1 → snap-2');
    expect(out).toContain(`→ f.demo  True  supporting: s-assess/${localId('req-g-1', 'resp-1')}@1`);
    expect(out).toContain('Need (current, q.demo): evidence Need [Missing] → none (current)  (a current Need, never a "satisfied" event)');
    expect(out).not.toMatch(/satisfied:|Need satisfied/);
    expect(out).toContain('Wrote: ');
    expect(out).toContain('add --json');
    expect(out).not.toContain('"steps"'); // no trace dump by default
  });
});

// ---------- valid answers that stay unresolved (PA-005, PA-008)

describe('valid answers that leave the query unresolved', () => {
  it.each(['G', 'H'] as const)('%s: no new chart coverage → InsufficientEvidence (PA-005, W3)', (p) => {
    request(p);
    answer('affirmed', { chart: '' });
    const j = JSON.parse(respond(p, { json: true }).stdout);
    expect(j.outcome).toBe('accepted');
    expect(finding(j, 'after')).toStrictEqual({ value: 'Unknown', causes: ['InsufficientEvidence'] });
    expect(j.reevaluation.after.need.need.kind).toBe('evidence');
    expect(j.reevaluation.after.need.need.causes).toStrictEqual(['InsufficientEvidence']);
    expect((oldForm(caseOf(snapshotFile('snap-2')).coverage.map((c) => c.built)) as Json[]).map((c) => c.attestedBy)).toStrictEqual(['assessment-harness@1']);
  });
  it.each(['G', 'H'] as const)('%s: an existing chart record stays; the answer makes it Conflicting (PA-008, W5)', (p) => {
    const rec = `  record Tuple { source: 's1', localId: 'r1', revision: '1', recordType: '${T}', subject: 'P1', episode: 'E1', encounter: 'N1', concept: Tuple { system: 'demo-cs', code: 'item-x' }, assertion: 'Affirmed', assertionKind: 'ClinicianDocumented', author: Tuple { actor: 'u1', permissions: { } }, provenance: Tuple { acquisition: 'a0', sourceRecordRef: 's1:r1:1' } }\n`;
    const own = text(join(ROOT, START[p]));
    const scenario = write('conflict.pplcase', changed(changed(own, "  retractions none\n", `${rec}  retractions none\n`), COV_ALL, chartLine('snap-1', 'Incomplete', 'cov-all')));
    expect(request(p, scenario).code).toBe(0);
    answer('denied');
    const j = JSON.parse(respond(p, { json: true }).stdout);
    expect(finding(j, 'before')).toStrictEqual({ value: 'Unknown', causes: ['InsufficientEvidence'] });
    expect(finding(j, 'after')).toStrictEqual({ value: 'Unknown', causes: ['Conflicting'] });
    expect(text(snapshotFile('snap-2'))).toContain(rec);
  });
});

// ---------- replay and rejections (PA-009/010/012/014/018/019/020)

describe('responses that record nothing (exit 4, state unchanged)', () => {
  const afterAccepted = (p: P = 'G') => {
    request(p);
    answer('affirmed');
    expect(respond(p).code).toBe(0);
  };
  const unchanged = (f: () => { code: number; stdout: string }, outcome: string, reason?: RegExp) => {
    const before = files();
    const human = f();
    expect(human.code).toBe(4);
    expect(human.stdout).toContain(`Outcome:  ${outcome}`);
    if (reason) expect(human.stdout).toMatch(reason);
    expect(human.stdout).toContain('Nothing was written');
    expect(files()).toStrictEqual(before);
    return human;
  };
  it('exact replay of the same command, same next snapshot: duplicate, not a file collision (review F2)', () => {
    afterAccepted();
    unchanged(() => respond('G'), 'duplicate', /already recorded in snap-2/);
    expect(JSON.parse(respond('G', { json: true }).stdout).outcome).toBe('duplicate');
  });
  it('exact replay: duplicate, no record or snapshot (PA-018, W7)', () => {
    afterAccepted();
    answer('affirmed', { next: 'snap-3' });
    unchanged(() => respond('G'), 'duplicate', new RegExp(`already recorded in snap-2 as s-assess/${localId('req-g-1', 'resp-1')}@1`));
    const j = JSON.parse(respond('G', { json: true }).stdout);
    expect([j.exitCode, j.outcome, j.duplicateOf]).toStrictEqual([4, 'duplicate', { snapshot: 'snap-2', record: { source: 's-assess', localId: localId('req-g-1', 'resp-1'), revision: '1' } }]);
    expect(existsSync(snapshotFile('snap-3'))).toBe(false);
  });
  it('changed payload with the same response ID: ResponseIdCollision (PA-019)', () => {
    afterAccepted();
    answer('denied', { next: 'snap-3' });
    unchanged(() => respond('G'), 'rejected: ResponseIdCollision');
  });
  it('wrong request and wrong scope (PA-009/010); the other program is refused before the response is read (PA-012)', () => {
    request('G');
    answer('affirmed', { edit: (r) => changed(r, "requestId: 'req-g-1'", "requestId: 'req-x'") });
    unchanged(() => respond('G'), 'rejected: UnknownRequest');
    const KEY = "subject: 'P1', episode: 'E1', encounter: 'N1' }, descriptorDigest";
    answer('affirmed', { edit: (r) => changed(r, KEY, KEY.replace('P1', 'P2')) });
    unchanged(() => respond('G'), 'rejected: BindingMismatch (subject)');
    answer('affirmed', { edit: (r) => changed(r, KEY, KEY.replace('N1', 'N2')) });
    unchanged(() => respond('G'), 'rejected: BindingMismatch (encounter)');
    // The G request answered under the H program (PA-012). Every case names its program, so the wrong program is an
    // input error before any answer is judged; the library's own WrongPackage is tested in assessment-validate.
    answer('affirmed');
    const before = files();
    const other = respond('G', { program: PROGRAM.H });
    expect([other.code, other.stdout]).toStrictEqual([2, '']);
    expect(other.stderr).toContain(`written for the library ${LIBRARY.G}, and the program given is ${LIBRARY.H}`);
    expect(files()).toStrictEqual(before);
  });
  it('unauthorized synthetic actor; authority never comes from the response', () => {
    request('G');
    answer('affirmed', { edit: (r) => changed(r, "responseId: 'resp-1'", "responseId: 'resp-1', actorId: 'synthetic-provider-1'") });
    unchanged(() => respond('G'), 'malformed: UnexpectedMember');
    answer('affirmed');
    // The actor of the trial is trusted state: here it is one with no grant for this patient.
    change(snapshotFile('snap-1'), "subject: 'P1' } } }\n  registry", "subject: 'P2' } } }\n  registry");
    unchanged(() => respond('G'), 'rejected: Unauthorized');
  });
  it('stale question and stale contract (PA-014)', () => {
    request('G');
    answer('affirmed');
    unchanged(() => respond('G', { program: write('prompt.ppl', changed(program, 'This is not a clinical dysphagia assessment.', 'This is not a clinical dysphagia assessment. (edited)')) }), 'rejected: StaleDescriptor');
    unchanged(() => respond('G', { program: write('contract.ppl', changed(program, "kind 'ClinicianDocumented', 'PatientReport'", "kind 'ClinicianDocumented'")) }), 'rejected: StaleContract');
  });
  it('stale snapshot: a request from snap-1 answered after snap-2 exists (PA-020)', () => {
    afterAccepted();
    // Trusted harness state, edited deliberately: a second request from snap-1, for another patient.
    const root = text(snapshotFile('snap-1'));
    const issued = /  request Tuple \{.*\n/.exec(root)![0];
    writeFileSync(snapshotFile('snap-1'), changed(root, issued, issued + changed(changed(issued, "requestId: 'req-g-1'", "requestId: 'req-g-2'"), "subject: 'P1'", "subject: 'P2'")));
    answer('affirmed', {
      next: 'snap-3',
      edit: (r) => changed(changed(changed(r, "requestId: 'req-g-1'", "requestId: 'req-g-2'"), "responseId: 'resp-1'", "responseId: 'resp-2'"), "subject: 'P1', episode: 'E1', encounter: 'N1' }, descriptorDigest", "subject: 'P2', episode: 'E1', encounter: 'N1' }, descriptorDigest"),
    });
    unchanged(() => respond('G'), 'rejected: StaleSnapshot');
  });
  it('a non-token answer (including a would-be refusal) is rejected, never mapped', () => {
    request('H');
    answer('refused');
    unchanged(() => respond('H'), 'rejected: AnswerNotInDescriptor');
    answer(null);
    unchanged(() => respond('H'), 'rejected: AnswerNotInDescriptor');
  });
});

// ---------- configuration errors and atomicity

describe('configuration errors (exit 3) and input errors (exit 2) leave no partial history', () => {
  const failsWith = (code: number, f: () => { code: number; stdout: string; stderr: string }, message: RegExp) => {
    const before = files();
    const r = f();
    expect(r.code).toBe(code);
    expect(r.stdout).toBe('');
    expect(r.stderr).toMatch(message);
    expect(files()).toStrictEqual(before);
  };
  beforeEach(() => {
    request('G');
    answer('affirmed');
  });
  it('a file of the state folder that the runner did not write is never touched (review F1)', () => {
    const sentinel = join(state, 'snapshots', 'snap-2.pplcase.tmp');
    writeFileSync(sentinel, 'KEEP ME');
    expect(respond('G').code).toBe(0);
    expect(readFileSync(sentinel, 'utf8')).toBe('KEEP ME');
    expect(Object.keys(files()).sort()).toStrictEqual(['/response.pplcase', '/snapshots/snap-1.pplcase', '/snapshots/snap-2.pplcase', '/snapshots/snap-2.pplcase.tmp']);
  });
  it('a write that is refused: exit 2, everything byte-identical, and the trial continues (review F1)', () => {
    chmodSync(join(state, 'snapshots'), 0o555);
    try {
      failsWith(2, () => respond('G'), /cannot write the new snapshot \(EACCES\); nothing was kept/);
    } finally {
      chmodSync(join(state, 'snapshots'), 0o755);
    }
    expect(existsSync(snapshotFile('snap-2'))).toBe(false);
    expect(respond('G').code).toBe(0); // and the trial continues normally
  });
  describe('a write that creates its file and then fails leaves nothing behind (re-review F4)', () => {
    // The real fs module object, which the runner reads at call time: a spy here is what the runner calls.
    const nodeFs = require('node:fs') as typeof import('node:fs');
    const realWrite = nodeFs.writeFileSync;
    /** The first write to a target writes a few bytes, then fails as a full disk would. */
    const diskFull = (isTarget: (file: unknown) => boolean) => {
      let seen = 0;
      return jest.spyOn(nodeFs, 'writeFileSync').mockImplementation(((file: unknown, data: unknown, options?: unknown) => {
        if (isTarget(file) && ++seen === 1) {
          realWrite(file as number, String(data).slice(0, 10), options as never);
          throw Object.assign(new Error('ENOSPC: no space left on device'), { code: 'ENOSPC' });
        }
        return realWrite(file as never, data as never, options as never);
      }) as typeof realWrite);
    };
    afterEach(() => jest.restoreAllMocks());
    it('respond: disk full on the new snapshot case: exit 2, every state file byte-identical, no partial file', () => {
      const spy = diskFull((file) => typeof file === 'number');
      failsWith(2, () => respond('G'), /cannot write the new snapshot \(ENOSPC\); nothing was kept/);
      expect(spy.mock.calls.filter(([file]) => typeof file === 'number')).toHaveLength(1); // the fault really fired
      jest.restoreAllMocks();
      expect(respond('G').code).toBe(0); // the trial continues normally
    });
    it('request: disk full on the last state file: exit 2 and no state directory', () => {
      const fresh = join(dir, 'fresh');
      const spy = diskFull((file) => typeof file === 'string' && file.endsWith('response.pplcase'));
      const r = tryPpl('request', '--program', PROGRAM.G, '--scenario', START.G, '--query', 'q.demo', '--request-id', 'req-g-1', '--state', fresh);
      expect(spy).toHaveBeenCalled();
      expect([r.code, r.stdout]).toStrictEqual([2, '']);
      expect(r.stderr).toMatch(/cannot write trial state .*\(ENOSPC\); nothing was kept/);
      expect(existsSync(fresh)).toBe(false);
    });
  });
  it('tampered trusted state', () => {
    const p = snapshotFile('snap-1');
    const original = text(p);
    // The snapshot: a statement taken out.
    writeFileSync(p, changed(original, COV_ALL, ''));
    failsWith(3, () => respond('G'), /configuration error[\s\S]*content differs/);
    // The registry: another digest, and then a second entry.
    const digest = /sha256: '([0-9a-f]{64})' \}, parent/.exec(original)![1]!;
    writeFileSync(p, changed(original, `sha256: '${digest}' }, parent`, `sha256: '${'0'.repeat(64)}' }, parent`));
    failsWith(3, () => respond('G'), /configuration error[\s\S]*content differs/);
    writeFileSync(p, `${original}  registry Tuple { snapshotId: 'snap-0', contentDigest: Tuple { scheme: 'ppl-snapshot-content/1', sha256: '${digest}' }, parent: malformed null, accepted: { } }\n`);
    failsWith(3, () => respond('G'), /configuration error[\s\S]*states exactly one registry entry/);
    // The request: another origin snapshot. The answer is then no answer to a request of this trial.
    writeFileSync(p, changed(original, "originSnapshot: 'snap-1' }\n", "originSnapshot: 'snap-0' }\n"));
    const before = files();
    expect(respond('G').code).not.toBe(0);
    expect(files()).toStrictEqual(before);
  });
  it('B6 rejects old chart statements after B4 accepts: nothing is written (PA-006 boundary)', () => {
    answer('affirmed', { chart: chartLine('snap-1', 'Complete', 'cov-chart-snap-1') });
    failsWith(3, () => respond('G'), /AssessmentSnapshotConfigurationError[\s\S]*applies to "snap-1"/);
  });
  it('chart statements may not state the answer channel; existing snapshot files are never overwritten', () => {
    answer('affirmed', { chart: chartLine('snap-2').replace("{ 's1', 's2' }", "{ 's-assess' }").replace('demo-adapter@1', 'assessment-harness@1') });
    failsWith(2, () => respond('G'), /names the answer channel/);
    answer('affirmed', { next: 'snap-1', chart: chartLine('snap-1', 'Complete', 'cov-chart-snap-1') });
    failsWith(2, () => respond('G'), /already exists/);
  });
  it('malformed response (exit 4) versus a response file that is no case (exit 2)', () => {
    answer('affirmed', { edit: (r) => changed(r, /binding: Tuple \{.*originSnapshot: 'snap-1' \}, /, '') });
    const before = files();
    const malformed = respond('G');
    expect([malformed.code, malformed.stdout]).toStrictEqual([4, expect.stringContaining('Outcome:  malformed: ')]);
    change(responseFile(), 'answer Tuple', 'answer Tupel');
    failsWith(2, () => respond('G'), /the response file .* has 1 error\(s\)\n.*response\.pplcase:\d+:\d+ /);
    expect(Object.keys(files())).toStrictEqual(Object.keys(before));
  });
  it('what a response case may not state, and the options that a response case replaced', () => {
    const original = text(responseFile());
    const withLine = (line: string) => writeFileSync(responseFile(), `${original}  ${line}\n`);
    withLine("actor Tuple { actorId: 'me', grants: { Tuple { action: 'respond-assessment', subject: 'P1' } } }");
    failsWith(2, () => respond('G'), /Records, retractions, requests, the registry and the actor come from the trial state/);
    withLine("answer Tuple { answer: 'affirmed' }");
    failsWith(2, () => respond('G'), /states exactly one answer; it states 2/);
    writeFileSync(responseFile(), changed(original, "subject 'P1'", "subject 'P2'"));
    failsWith(2, () => respond('G'), /exactly as the current snapshot "snap-1" does/);
    writeFileSync(responseFile(), original);
    for (const option of ['--actor', '--next-snapshot', '--chart-statements']) {
      failsWith(2, () => tryPpl('respond', '--program', PROGRAM.G, '--state', state, '--response', responseFile(), option, 'x'), new RegExp(`${option} is not used: the state names the actor, and the response case states the next snapshot`));
    }
    failsWith(2, () => tryPpl('respond', '--program', PROGRAM.G, '--state', state, '--response', join(state, 'response.json')), /--response .*response\.json is not a \.pplcase file: the response is a case/);
  });
});

// ---------- request boundaries (PA-001 no-request paths, PA-021, PA-022, root rule)

describe('request boundaries', () => {
  const noRequest = (args: string[], reason: string) => {
    const r = tryPpl(...args, '--json');
    expect(r.code).toBe(4);
    expect([JSON.parse(r.stdout).exitCode, JSON.parse(r.stdout).outcome, JSON.parse(r.stdout).reason]).toStrictEqual([4, 'no-request', reason]);
    const h = tryPpl(...args);
    expect(h.code).toBe(4);
    expect(h.stdout).toContain(`No request issued. ${reason}`);
    expect(existsSync(state)).toBe(false);
  };
  const base = (scenario: string, prog = PROGRAM.G) => ['request', '--program', prog, '--scenario', scenario, '--query', 'q.demo', '--request-id', 'r', '--state', state];
  const ACTOR = /  actor .*\n/.exec(start)![0];
  it('no current Need: nothing to ask', () => {
    // The Affirmed scenario of the GERD trial, with the actor a starting case states and without its expect lines.
    const affirmed = text(join(ROOT, 'try/gerd/scenarios/affirmed.pplcase')).replace(/  expect .*\n/g, '');
    noRequest(base(write('affirmed.pplcase', affirmed + ACTOR)), 'NoCurrentNeed');
  });
  it('unknown episode: Need deferred, no request fabricated (PA-021)', () => {
    noRequest(base(write('unknown.pplcase', changed(start, "episode 'E1'", 'episode unknown because Missing'))), 'NeedDeferred');
  });
  it('no authored question', () => {
    noRequest(base(START.G, write('noq.ppl', changed(program, /  ask clinician .*\n    answers .*\n/, ''))), 'NoAssessmentDescriptor');
  });
  it('authoring holes: the clinical GERD preview never issues a request; --preview is refused (PA-022)', () => {
    const r = tryPpl('request', '--program', 'try/gerd/source-preview.ppl', '--scenario', START.G, '--query', 'q.pd', '--request-id', 'r', '--state', state);
    expect(r.code).toBe(1);
    expect(r.stdout).toContain('never issues or answers requests');
    expect(tryPpl(...base(START.G), '--preview').code).toBe(2);
    expect(existsSync(state)).toBe(false);
  });
  describe('root harness coverage is required (B2b §4; review F3)', () => {
    const rootFails = (scenario: string, message: RegExp) => {
      const r = tryPpl(...base(write('root-cov.pplcase', scenario)));
      expect(r.code).toBe(3);
      expect(r.stderr).toMatch(message);
      expect(existsSync(state)).toBe(false);
    };
    const harness = COV_ASSESS.exec(start)![0];
    const withHarness = (from: string, to: string) => changed(start, harness, changed(harness, from, to));
    it('omitted', () => rootFails(changed(start, COV_ASSESS, ''), /needs assessment-harness@1 Complete coverage of s-assess for \("demo-model\/DemoAssessment@0.1", "P1"\)/));
    it('wrong subject', () => rootFails(withHarness("subject: 'P1'", "subject: 'P2'"), /needs assessment-harness@1 Complete coverage/));
    it('wrong record type', () => rootFails(withHarness(`recordType: '${T}'`, "recordType: 'demo-model/Other@0.1'"), /needs assessment-harness@1 Complete coverage/));
    it('malformed (Incomplete)', () => rootFails(withHarness("status: 'Complete'", "status: 'Incomplete'"), /well-formed Complete statement/));
    it('valid empty-channel root: registered with its chart statements intact', () => {
      expect(request('G').code).toBe(0);
      const root = text(snapshotFile('snap-1'));
      expect(root).toContain(COV_ALL.exec(start)![0]);
      expect(root).toContain(harness);
    });
  });
  it('root rule: a starting scenario with an answer-channel record is a configuration error', () => {
    const r = tryPpl(...base(write('root.pplcase', changed(start, '  retractions none\n', "  record Tuple { source: 's-assess', localId: 'x', revision: '1' }\n  retractions none\n"))));
    expect(r.code).toBe(3);
    expect(r.stderr).toMatch(/no s-assess/);
    expect(existsSync(state)).toBe(false);
  });
  it('an existing non-empty state is never overwritten', () => {
    expect(request('G').code).toBe(0);
    const before = files();
    expect(request('G').code).toBe(2);
    expect(files()).toStrictEqual(before);
  });
  it('a starting case states the actor and no request, and is a case of this program; a JSON scenario is refused', () => {
    const refused = (scenario: string, message: string) => {
      const r = request('G', scenario);
      expect([r.code, r.stderr]).toStrictEqual([2, expect.stringContaining(message)]);
    };
    refused(write('no-actor.pplcase', changed(start, ACTOR, '')), "states the synthetic actor of the trial, in an 'actor' statement");
    refused(write('registry.pplcase', `${start}  registry Tuple { snapshotId: 'snap-1' }\n`), 'a starting case states no request, answer or registry');
    refused(write('other.pplcase', changed(start, "version '0'", "version '9'")), "written for version '9'");
    refused('try/assess/start.json', '--scenario try/assess/start.json is not a .pplcase file: the starting scenario is a case');
    expect(existsSync(state)).toBe(false);
  });
});

describe('plain try:ppl is unchanged', () => {
  it('normal runs behave as before, and a program with holes is refused', () => {
    expect(tryPpl('--program', 'try/programs/schematic.ppl', '--scenario', 'try/scenarios/established.pplcase').code).toBe(0);
    expect(tryPpl('--program', 'try/gerd/source-preview.ppl', '--scenario', 'try/gerd/scenarios/affirmed.pplcase').code).toBe(1);
  });
  it('a copied trial state is still just trusted files: replay from a copy is a duplicate, never a second record', () => {
    request('G');
    answer('affirmed');
    respond('G');
    const copy = join(dir, 'copy');
    cpSync(state, copy, { recursive: true });
    const r = tryPpl('respond', '--program', PROGRAM.G, '--state', copy, '--response', join(copy, 'response.pplcase'));
    expect(r.code).toBe(4);
    expect(r.stdout).toContain('duplicate');
  });
  it('the written state is read back: a second answer to the answered request is refused, with nothing written', () => {
    request('G');
    answer('affirmed');
    expect(respond('G').code).toBe(0);
    const kept = files(join(state, 'snapshots'));
    answer('affirmed', { next: 'snap-3', edit: (r) => changed(r, "responseId: 'resp-1'", "responseId: 'resp-2'") });
    const second = respond('G');
    expect([second.code, second.stdout]).toStrictEqual([4, expect.stringMatching(/Outcome: {2}rejected: /)]);
    expect(files(join(state, 'snapshots'))).toStrictEqual(kept);
  });
});

describe('R4: respond shows a Recommendation before → after explicitly, never as a Finding', () => {
  it('GERD test copy with r.demo: Unresolved → Proposed after an affirmed answer; Findings unchanged', () => {
    // Labelled test copy of the GERD program with R1 §6.3 r.demo; the accepted file is unchanged.
    const copy = write(
      'r4-test-copy.ppl',
      `${program}
recommendation "r.demo"
  action education 'Synthetic education action: NOT clinical advice'
  direction for
  strength none
  indicated when "p.demo"
  requires none
  excluded when none
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
  rationale 'Synthetic test copy. Not clinical advice.'
`,
    );
    expect(tryPpl('request', '--program', copy, '--scenario', START.G, '--query', 'q.demo', '--request-id', REQ.G, '--state', state).code).toBe(0);
    answer('affirmed');
    const res = respond('G', { program: copy });
    expect(res.code).toBe(0);
    const findings = res.stdout.slice(res.stdout.indexOf('Findings (before → after)'), res.stdout.indexOf('Recommendations (before → after'));
    expect(findings).toContain('f.demo');
    expect(findings).not.toContain('r.demo');
    expect(res.stdout).toContain('  r.demo  Unresolved / ELIGIBILITY_UNRESOLVED → Proposed / ELIGIBLE');
  });
});
