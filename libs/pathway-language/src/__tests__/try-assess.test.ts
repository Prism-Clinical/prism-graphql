/**
 * EXPERIMENTAL, NONCLINICAL. CLI tests of the provider-assessment workflow of `try:ppl`
 * (provider-assessment-loop B8), through the documented entry point (`run`, which `npm run try:ppl`
 * calls) in temporary directories. Expected outcomes come from A3 (PA cases) and B2b §8 (W0–W7), not
 * from the runner; record IDs are recomputed independently (B2b-P3).
 */
import { chmodSync, cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { experimentalCompile } from '../index';
import { run } from '../try/try-ppl';
import { asPpl2 } from './support/convert/compare';
import { sha } from './support/digest';

const ROOT = join(__dirname, '..', '..');
const PROGRAM = { G: 'try/gerd/synthetic.ppl.json', H: '../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json' };
type P = keyof typeof PROGRAM;
const REQ = { G: 'req-g-1', H: 'req-h-1' };
/** A3 PA-002/003: the Finding each answer leads to. */
const FINDING = { G: { affirmed: 'True', denied: 'False' }, H: { affirmed: 'False', denied: 'True' } } as const;
const T = 'demo-model/DemoAssessment@0.1';
type Json = { [k: string]: any }; // CLI documents are untyped JSON

const localId = (requestId: string, responseId: string) => sha({ scheme: 'ppl-assessment-response-record/1', requestId, responseId });

let dir: string;
let state: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'try-assess-'));
  state = join(dir, 'state');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const tryPpl = (...args: string[]) => run(args, ROOT);
const write = (name: string, v: unknown) => {
  const p = join(dir, name);
  writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v, null, 2));
  return p;
};
const read = (p: string): Json => JSON.parse(readFileSync(p, 'utf8'));
const request = (p: P, scenario = 'try/assess/start.json', ...extra: string[]) => tryPpl('request', '--program', PROGRAM[p], '--scenario', scenario, '--query', 'q.demo', '--request-id', REQ[p], '--state', state, ...extra);
const respond = (p: P, o: { next?: string; chart?: string; response?: string; actor?: string; program?: string; json?: boolean } = {}) =>
  tryPpl('respond', '--program', o.program ?? PROGRAM[p], '--state', state, '--response', o.response ?? join(state, 'response.json'), '--actor', o.actor ?? 'try/assess/actor.json', '--next-snapshot', o.next ?? 'snap-2', '--chart-statements', o.chart ?? 'try/assess/chart-snap-2.json', ...(o.json ? ['--json'] : []));
/** Edit the untrusted response file, as the guide does. */
const answer = (a: unknown, edit: (r: Json) => void = () => {}) => {
  const f = join(state, 'response.json');
  const r = read(f);
  r.answer = a;
  edit(r);
  writeFileSync(f, JSON.stringify(r, null, 2));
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
const start = read(join(ROOT, 'try/assess/start.json'));
const finding = (j: Json, side: 'before' | 'after') => j.reevaluation[side].execution.outputs['f.demo'].status;

// ---------- the loop (PA-001/002/003, W0–W2)

describe('request → response → before/after, both programs and polarities', () => {
  it.each([
    ['G', 'affirmed', 'Affirmed'],
    ['G', 'denied', 'Denied'],
    ['H', 'affirmed', 'Affirmed'],
    ['H', 'denied', 'Denied'],
  ] as const)('%s %s', (p, a, assertion) => {
    const req = request(p, 'try/assess/start.json', '--json');
    expect(req.code).toBe(0);
    const rj = JSON.parse(req.stdout);
    expect([rj.exitCode, rj.outcome]).toStrictEqual([0, 'requested']);
    expect(rj.need.need.kind).toBe('evidence');
    expect(rj.need.need.causes).toStrictEqual(['Missing']);
    expect(rj.question.answers).toStrictEqual(['affirmed', 'denied']);
    expect(rj.request.requestId).toBe(REQ[p]);
    expect(rj.request.originSnapshot).toBe('snap-1');
    expect(rj.request.needKey.query).toStrictEqual({ package: read(join(ROOT, PROGRAM[p])).package.id, id: 'q.demo' });
    expect(read(join(state, 'response.json'))).toMatchObject({ envelope: 'ppl-assessment-response/1', requestId: REQ[p], answer: null });
    answer(a);
    const res = respond(p, { json: true });
    expect(res.code).toBe(0);
    const j = JSON.parse(res.stdout);
    expect([j.exitCode, j.outcome, j.response.reportedAssertion]).toStrictEqual([0, 'accepted', assertion]);
    expect(finding(j, 'before')).toStrictEqual({ value: 'Unknown', causes: ['Missing'] });
    expect(finding(j, 'after')).toStrictEqual({ value: FINDING[p][a] });
    expect(j.reevaluation.after.need.need).toStrictEqual({ kind: 'none' });
    expect(j.reevaluation.responses).toStrictEqual([{ requestId: REQ[p], responseId: 'resp-1', record: { source: 's-assess', localId: localId(REQ[p], 'resp-1'), revision: '1' }, reportedAssertion: assertion, provenance: { acquisition: REQ[p], sourceRecordRef: 'resp-1' } }]);
    const registry = read(join(state, 'registry.json'));
    expect(registry.map((e: Json) => [e.snapshotId, e.parent, e.accepted.length])).toStrictEqual([['snap-1', null, 0], ['snap-2', 'snap-1', 1]]);
    const child = read(join(state, 'snapshots', 'snap-2.json'));
    expect(child.records).toHaveLength(1);
    expect(child.coverage).toStrictEqual([chart('snap-2'), { id: 'cov-assess-snap-2', appliesTo: { snapshot: 'snap-2' }, recordType: T, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' }]);
    // The new snapshot file is itself a try:ppl scenario, and evaluates to the same Finding.
    const plain = tryPpl('--program', PROGRAM[p], '--scenario', join(state, 'snapshots', 'snap-2.json'), '--json');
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
    expect(out).toContain('add --json');
    expect(out).not.toContain('"steps"'); // no trace dump by default
  });
});

// ---------- valid answers that stay unresolved (PA-005, PA-008)

describe('valid answers that leave the query unresolved', () => {
  it.each(['G', 'H'] as const)('%s: no new chart coverage → InsufficientEvidence (PA-005, W3)', (p) => {
    request(p);
    answer('affirmed');
    const j = JSON.parse(respond(p, { chart: 'try/assess/no-chart-snap-2.json', json: true }).stdout);
    expect(j.outcome).toBe('accepted');
    expect(finding(j, 'after')).toStrictEqual({ value: 'Unknown', causes: ['InsufficientEvidence'] });
    expect(j.reevaluation.after.need.need.kind).toBe('evidence');
    expect(j.reevaluation.after.need.need.causes).toStrictEqual(['InsufficientEvidence']);
    expect(read(join(state, 'snapshots', 'snap-2.json')).coverage.map((c: Json) => c.attestedBy)).toStrictEqual(['assessment-harness@1']);
  });
  it.each(['G', 'H'] as const)('%s: an existing chart record stays; the answer makes it Conflicting (PA-008, W5)', (p) => {
    const rec = { key: { source: 's1', localId: 'r1' }, revision: '1', recordType: T, subject: 'P1', episode: 'E1', encounter: 'N1', concept: { system: 'demo-cs', code: 'item-x' }, assertion: 'Affirmed', assertionKind: 'ClinicianDocumented', author: { actor: 'u1', permissions: [] }, provenance: { acquisition: 'a0', sourceRecordRef: 's1:r1:1' } };
    const scenario = write('conflict.json', { ...start, records: [rec], coverage: [chart('snap-1', 'Incomplete'), start.coverage[1]] });
    expect(request(p, scenario).code).toBe(0);
    answer('denied');
    const j = JSON.parse(respond(p, { json: true }).stdout);
    expect(finding(j, 'before')).toStrictEqual({ value: 'Unknown', causes: ['InsufficientEvidence'] });
    expect(finding(j, 'after')).toStrictEqual({ value: 'Unknown', causes: ['Conflicting'] });
    expect(read(join(state, 'snapshots', 'snap-2.json')).records[0]).toStrictEqual(rec);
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
  it('exact replay of the same command, same --next-snapshot: duplicate, not a file collision (review F2)', () => {
    afterAccepted();
    unchanged(() => respond('G'), 'duplicate', /already recorded in snap-2/);
    expect(JSON.parse(respond('G', { json: true }).stdout).outcome).toBe('duplicate');
  });
  it('exact replay: duplicate, no record or snapshot (PA-018, W7)', () => {
    afterAccepted();
    unchanged(() => respond('G', { next: 'snap-3' }), 'duplicate', new RegExp(`already recorded in snap-2 as s-assess/${localId('req-g-1', 'resp-1')}@1`));
    const j = JSON.parse(respond('G', { next: 'snap-3', json: true }).stdout);
    expect([j.exitCode, j.outcome, j.duplicateOf]).toStrictEqual([4, 'duplicate', { snapshot: 'snap-2', record: { source: 's-assess', localId: localId('req-g-1', 'resp-1'), revision: '1' } }]);
    expect(existsSync(join(state, 'snapshots', 'snap-3.json'))).toBe(false);
  });
  it('changed payload with the same response ID: ResponseIdCollision (PA-019)', () => {
    afterAccepted();
    answer('denied');
    unchanged(() => respond('G', { next: 'snap-3' }), 'rejected: ResponseIdCollision');
  });
  it('wrong request, wrong scope and the other program (PA-009/010/012)', () => {
    request('G');
    answer('affirmed', (r) => (r.requestId = 'req-x'));
    unchanged(() => respond('G'), 'rejected: UnknownRequest');
    answer('affirmed', (r) => {
      r.requestId = 'req-g-1';
      r.binding.needKey.subject = 'P2';
    });
    unchanged(() => respond('G'), 'rejected: BindingMismatch (subject)');
    answer('affirmed', (r) => {
      r.binding.needKey.subject = 'P1';
      r.binding.needKey.encounter = 'N2';
    });
    unchanged(() => respond('G'), 'rejected: BindingMismatch (encounter)');
    answer('affirmed', (r) => (r.binding.needKey.encounter = 'N1'));
    // The G request answered under the H program: wrong package (PA-012).
    unchanged(() => respond('G', { program: PROGRAM.H }), 'rejected: WrongPackage');
  });
  it('unauthorized synthetic actor; authority never comes from the response', () => {
    request('G');
    answer('affirmed');
    const actor = write('actor-p2.json', { actorId: 'synthetic-provider-2', grants: [{ action: 'respond-assessment', subject: 'P2' }] });
    unchanged(() => respond('G', { actor }), 'rejected: Unauthorized');
    answer('affirmed', (r) => (r.actorId = 'synthetic-provider-1'));
    unchanged(() => respond('G'), 'malformed: UnexpectedMember');
  });
  it('stale question and stale contract (PA-014)', () => {
    request('G');
    answer('affirmed');
    const src = read(join(ROOT, PROGRAM.G));
    src.nodes[0].assessment.prompt += ' (edited)';
    unchanged(() => respond('G', { program: write('prompt.ppl.json', src) }), 'rejected: StaleDescriptor');
    const src2 = read(join(ROOT, PROGRAM.G));
    src2.nodes[0].contract.admissible.assertionKind.in = ['ClinicianDocumented'];
    unchanged(() => respond('G', { program: write('contract.ppl.json', src2) }), 'rejected: StaleContract');
  });
  it('stale snapshot: a request from snap-1 answered after snap-2 exists (PA-020)', () => {
    afterAccepted();
    const requests = read(join(state, 'requests.json')) as unknown as Json[];
    requests.push({ ...requests[0], requestId: 'req-g-2', needKey: { ...requests[0]!.needKey, subject: 'P2' } });
    writeFileSync(join(state, 'requests.json'), JSON.stringify(requests)); // trusted harness file, edited deliberately
    answer('affirmed', (r) => {
      r.requestId = 'req-g-2';
      r.responseId = 'resp-2';
      r.binding.needKey.subject = 'P2';
    });
    unchanged(() => respond('G', { next: 'snap-3' }), 'rejected: StaleSnapshot');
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
  it('a pre-existing temporary-looking file is never touched (review F1)', () => {
    const sentinel = join(state, 'registry.json.tmp');
    writeFileSync(sentinel, 'KEEP ME');
    expect(respond('G').code).toBe(0);
    expect(readFileSync(sentinel, 'utf8')).toBe('KEEP ME');
    expect(readdirSync(state).sort()).toStrictEqual(['registry.json', 'registry.json.tmp', 'requests.json', 'response.json', 'snapshots']);
  });
  it('a failed registry write removes only what this run created: the new snapshot; everything else byte-identical (review F1)', () => {
    writeFileSync(join(state, 'registry.json.tmp'), 'KEEP ME');
    chmodSync(state, 0o555); // snapshots/ stays writable, so the child is created and must be rolled back
    try {
      failsWith(2, () => respond('G'), /cannot write the new snapshot \(EACCES\); nothing was kept/);
    } finally {
      chmodSync(state, 0o755);
    }
    expect(existsSync(join(state, 'snapshots', 'snap-2.json'))).toBe(false);
    expect(respond('G').code).toBe(0); // and the trial continues normally
  });
  describe('a write that creates its file and then fails leaves nothing behind (re-review F4)', () => {
    // The real fs module object, which the runner reads at call time: a spy here is what the runner calls.
    const nodeFs = require('node:fs') as typeof import('node:fs');
    const realWrite = nodeFs.writeFileSync;
    /** The nth write to a newly opened file writes a few bytes, then fails as a full disk would. */
    const diskFullOnWrite = (n: number, isTarget: (file: unknown) => boolean = (file) => typeof file === 'number') => {
      let seen = 0;
      return jest.spyOn(nodeFs, 'writeFileSync').mockImplementation(((file: unknown, data: unknown, options?: unknown) => {
        if (isTarget(file) && ++seen === n) {
          realWrite(file as number, String(data).slice(0, 10), options as never);
          throw Object.assign(new Error('ENOSPC: no space left on device'), { code: 'ENOSPC' });
        }
        return realWrite(file as never, data as never, options as never);
      }) as typeof realWrite);
    };
    afterEach(() => jest.restoreAllMocks());
    it.each([
      [1, 'the new snapshot file'],
      [2, 'the temporary registry file'],
    ])('respond: disk full on write %i (%s): exit 2, every state file byte-identical, no partial file', (n) => {
      writeFileSync(join(state, 'registry.json.tmp'), 'KEEP ME'); // a foreign file still survives
      const spy = diskFullOnWrite(n);
      failsWith(2, () => respond('G'), /cannot write the new snapshot \(ENOSPC\); nothing was kept/);
      expect(spy.mock.calls.filter(([file]) => typeof file === 'number')).toHaveLength(n); // the fault really fired
      jest.restoreAllMocks();
      expect(respond('G').code).toBe(0); // the trial continues normally
    });
    it('request: disk full on the last state file: exit 2 and no state directory', () => {
      const fresh = join(dir, 'fresh');
      const spy = diskFullOnWrite(1, (file) => typeof file === 'string' && file.endsWith('registry.json'));
      const r = tryPpl('request', '--program', PROGRAM.G, '--scenario', 'try/assess/start.json', '--query', 'q.demo', '--request-id', 'req-g-1', '--state', fresh);
      expect(spy).toHaveBeenCalled();
      expect([r.code, r.stdout]).toStrictEqual([2, '']);
      expect(r.stderr).toMatch(/cannot write trial state .*\(ENOSPC\); nothing was kept/);
      expect(existsSync(fresh)).toBe(false);
    });
  });
  it('tampered trusted state', () => {
    const p = join(state, 'snapshots', 'snap-1.json');
    const original = readFileSync(p, 'utf8');
    writeFileSync(p, JSON.stringify({ ...JSON.parse(original), coverage: [] }));
    failsWith(3, () => respond('G'), /configuration error[\s\S]*content differs/);
    writeFileSync(p, original);
    const reg = read(join(state, 'registry.json')) as unknown as Json[];
    writeFileSync(join(state, 'registry.json'), JSON.stringify([...reg, { ...reg[0], snapshotId: 'snap-0' }]));
    failsWith(3, () => respond('G'), /configuration error/);
  });
  it('B6 rejects old chart statements after B4 accepts: nothing is written (PA-006 boundary)', () => {
    const old = write('old-chart.json', { coverage: [chart('snap-1')], failures: [], rejectedItems: [] });
    failsWith(3, () => respond('G', { chart: old }), /AssessmentSnapshotConfigurationError[\s\S]*applies to "snap-1"/);
  });
  it('chart statements may not state the answer channel; existing snapshot files are never overwritten', () => {
    const forged = write('forged.json', { coverage: [{ ...chart('snap-2'), sources: ['s-assess'], attestedBy: 'assessment-harness@1' }], failures: [], rejectedItems: [] });
    failsWith(2, () => respond('G', { chart: forged }), /names the answer channel/);
    writeFileSync(join(state, 'snapshots', 'snap-2.json'), '{}');
    failsWith(2, () => respond('G'), /already exists/);
  });
  it('malformed response (exit 4) versus a response file that is not JSON (exit 2)', () => {
    answer('affirmed', (r) => delete r.binding);
    const before = files();
    expect(respond('G').code).toBe(4);
    writeFileSync(join(state, 'response.json'), '{ not json');
    failsWith(2, () => respond('G'), /not valid JSON/);
    expect(Object.keys(files())).toStrictEqual(Object.keys(before));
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
  const base = (scenario: string) => ['request', '--program', PROGRAM.G, '--scenario', scenario, '--query', 'q.demo', '--request-id', 'r', '--state', state];
  it('no current Need: nothing to ask', () => noRequest(base('try/gerd/scenarios/affirmed.json'), 'NoCurrentNeed'));
  it('unknown episode: Need deferred, no request fabricated (PA-021)', () => {
    noRequest(base(write('unknown.json', { ...start, context: { ...start.context, episode: { unknown: ['Missing'] } } })), 'NeedDeferred');
  });
  it('no authored question', () => {
    const src = read(join(ROOT, PROGRAM.G));
    delete src.nodes[0].assessment;
    noRequest(['request', '--program', write('noq.ppl.json', src), '--scenario', 'try/assess/start.json', '--query', 'q.demo', '--request-id', 'r', '--state', state], 'NoAssessmentDescriptor');
  });
  it('authoring holes: the clinical GERD preview never issues a request; --preview is refused (PA-022)', () => {
    const r = tryPpl('request', '--program', 'try/gerd/source-preview.ppl.json', '--scenario', 'try/assess/start.json', '--query', 'q.alarm', '--request-id', 'r', '--state', state);
    expect(r.code).toBe(1);
    expect(r.stdout).toContain('never issues or answers requests');
    expect(tryPpl(...base('try/assess/start.json'), '--preview').code).toBe(2);
    expect(existsSync(state)).toBe(false);
  });
  describe('root harness coverage is required (B2b §4; review F3)', () => {
    const harnessOf = (c: Json) => c.attestedBy === 'assessment-harness@1';
    const rootFails = (coverage: Json[], message: RegExp) => {
      const r = tryPpl(...base(write('root-cov.json', { ...start, coverage })));
      expect(r.code).toBe(3);
      expect(r.stderr).toMatch(message);
      expect(existsSync(state)).toBe(false);
    };
    const chartOnly = () => (start.coverage as Json[]).filter((c) => !harnessOf(c));
    const harnessStmt = () => (start.coverage as Json[]).find(harnessOf)!;
    it('omitted', () => rootFails(chartOnly(), /needs assessment-harness@1 Complete coverage of s-assess for \("demo-model\/DemoAssessment@0.1", "P1"\)/));
    it('wrong subject', () => rootFails([...chartOnly(), { ...harnessStmt(), subject: 'P2' }], /needs assessment-harness@1 Complete coverage/));
    it('wrong record type', () => rootFails([...chartOnly(), { ...harnessStmt(), recordType: 'demo-model/Other@0.1' }], /needs assessment-harness@1 Complete coverage/));
    it('malformed (Incomplete)', () => rootFails([...chartOnly(), { ...harnessStmt(), status: 'Incomplete' }], /well-formed Complete statement/));
    it('valid empty-channel root: registered with its chart statements intact', () => {
      expect(request('G').code).toBe(0);
      expect(read(join(state, 'snapshots', 'snap-1.json')).coverage).toStrictEqual(start.coverage);
    });
  });
  it('root rule: a starting scenario with an answer-channel record is a configuration error', () => {
    const rec = { key: { source: 's-assess', localId: 'x' }, revision: '1' };
    const r = tryPpl(...base(write('root.json', { ...start, records: [rec] })));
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
});

describe('plain try:ppl is unchanged', () => {
  it('normal and preview runs behave as before', () => {
    expect(tryPpl('--program', 'try/programs/schematic.ppl.json', '--scenario', 'try/scenarios/established.json').code).toBe(0);
    expect(tryPpl('--program', 'try/programs/schematic-preview.ppl.json', '--scenario', 'try/scenarios/refuted.json', '--preview').code).toBe(0);
    expect(tryPpl('--program', 'try/gerd/source-preview.ppl.json', '--scenario', 'try/gerd/scenarios/affirmed.json').code).toBe(1);
  });
  it('a copied trial state is still just trusted files: replay from a copy is a duplicate, never a second record', () => {
    request('G');
    answer('affirmed');
    respond('G');
    const copy = join(dir, 'copy');
    cpSync(state, copy, { recursive: true });
    const r = tryPpl('respond', '--program', PROGRAM.G, '--state', copy, '--response', join(copy, 'response.json'), '--actor', 'try/assess/actor.json', '--next-snapshot', 'snap-3', '--chart-statements', 'try/assess/chart-snap-2.json');
    expect(r.code).toBe(4);
    expect(r.stdout).toContain('duplicate');
  });
});

describe('R4: respond shows a Recommendation before → after explicitly, never as a Finding', () => {
  it('GERD test copy with r.demo: Unresolved → Proposed after an affirmed answer; Findings unchanged', () => {
    // Labelled test copy of the GERD program with R1 §6.3 r.demo; the accepted file is unchanged.
    const src = read(join(ROOT, PROGRAM.G));
    src.nodes.push({
      id: 'r.demo', kind: 'Recommendation', action: { kind: 'Education', text: 'Synthetic education action: NOT clinical advice' },
      indication: { ref: 'p.demo' }, prerequisites: [], exclusions: [], safety: { policy: 'nonclinical-no-safety-checks@0' }, review: 'clinician_required',
    });
    const program = write('r4-test-copy.ppl.json', src);
    expect(tryPpl('request', '--program', program, '--scenario', 'try/assess/start.json', '--query', 'q.demo', '--request-id', REQ.G, '--state', state).code).toBe(0);
    answer('affirmed');
    const res = respond('G', { program });
    expect(res.code).toBe(0);
    const findings = res.stdout.slice(res.stdout.indexOf('Findings (before → after)'), res.stdout.indexOf('Recommendations (before → after'));
    expect(findings).toContain('f.demo');
    expect(findings).not.toContain('r.demo');
    expect(res.stdout).toContain('  r.demo  Unresolved / ELIGIBILITY_UNRESOLVED → Proposed / ELIGIBLE');
  });
});

// ---------- text (card P3.18): a text program, and a state that is case files and nothing else

describe('text: request → response → before/after from an empty folder (card P3.18)', () => {
  const TEXT = 'try/gerd/synthetic.ppl';
  const START = 'try/assess/start.pplcase';
  const CHART = `  coverage Tuple { id: 'cov-chart-snap-2', appliesTo: 'snap-2', recordType: '${T}', subject: 'P1', sources: { 's1', 's2' }, status: 'Complete', attestedBy: 'demo-adapter@1' }\n`;
  const responseFile = () => join(state, 'response.pplcase');
  const snapshotFile = (id: string) => join(state, 'snapshots', `${id}.pplcase`);
  const requestText = (scenario = START, ...extra: string[]) => tryPpl('request', '--program', TEXT, '--scenario', scenario, '--query', 'q.demo', '--request-id', 'req-g-1', '--state', state, ...extra);
  const respondText = (...extra: string[]) => tryPpl('respond', '--program', TEXT, '--state', state, '--response', responseFile(), ...extra);
  const change = (path: string, from: string | RegExp, to: string) => {
    const before = readFileSync(path, 'utf8');
    const after = before.replace(from, to);
    expect(after).not.toBe(before);
    writeFileSync(path, after);
  };
  /** Edit the untrusted response case, as the guide does: the answer, the next snapshot and the chart's statements. */
  const answerText = (a: string, chart = CHART) => {
    change(responseFile(), 'answer: malformed null', `answer: ${a}`);
    change(responseFile(), "snapshot 'snap-1-next'\n", `snapshot 'snap-2'\n${chart}`);
  };
  /** The same trial in the JSON form, in its own folder, to compare an outcome with. */
  const inJson = <R>(f: () => R): R => {
    const text = state;
    state = join(dir, 'json-state');
    try {
      return f();
    } finally {
      state = text;
    }
  };
  /** What a message says, without the paths and file names of one form. */
  const said = (out: { code: number; stdout: string; stderr: string }) => [out.code, out.stderr.replace(/^usage:[\s\S]*/m, ''), out.stdout.split('\n').filter((l) => l.startsWith('Outcome:'))];

  it.each([
    ['affirmed', 'Affirmed'],
    ['denied', 'Denied'],
  ] as const)('%s: the whole sequence, and the state is two case files', (a, assertion) => {
    expect(existsSync(state)).toBe(false);
    const req = requestText(START, '--json');
    expect(req.code).toBe(0);
    const rj = JSON.parse(req.stdout);
    expect([rj.outcome, rj.need.need.kind, rj.question.answers]).toStrictEqual(['requested', 'evidence', ['affirmed', 'denied']]);
    expect(Object.keys(files()).sort()).toStrictEqual(['/response.pplcase', '/snapshots/snap-1.pplcase']);
    answerText(`'${a}'`);
    const res = respondText('--json');
    expect(res.code).toBe(0);
    const j = JSON.parse(res.stdout);
    expect([j.outcome, j.response.reportedAssertion]).toStrictEqual(['accepted', assertion]);
    expect(finding(j, 'before')).toStrictEqual({ value: 'Unknown', causes: ['Missing'] });
    expect(finding(j, 'after')).toStrictEqual({ value: FINDING.G[a] });
    expect(j.reevaluation.after.need.need).toStrictEqual({ kind: 'none' });
    expect(j.reevaluation.responses[0].record).toStrictEqual({ source: 's-assess', localId: localId('req-g-1', 'resp-1'), revision: '1' });
    expect(Object.keys(files()).sort()).toStrictEqual(['/response.pplcase', '/snapshots/snap-1.pplcase', '/snapshots/snap-2.pplcase']);
    // The new snapshot is itself a case of the program: it evaluates to the same Finding, with the answer record.
    const child = readFileSync(snapshotFile('snap-2'), 'utf8');
    expect(child).toContain(`record Tuple { source: 's-assess', localId: '${localId('req-g-1', 'resp-1')}', revision: '1'`);
    expect(child).toContain("attestedBy: 'assessment-harness@1'");
    expect(child).toMatch(/registry Tuple \{ snapshotId: 'snap-2', .*parent: 'snap-1'/);
    const plain = tryPpl('--program', TEXT, '--scenario', snapshotFile('snap-2'), '--json');
    expect(JSON.parse(plain.stdout).execution.outputs['f.demo'].status).toStrictEqual({ value: FINDING.G[a] });
    // The same answer in the JSON form gives the same results.
    const old = inJson(() => {
      request('G');
      answer(a);
      return JSON.parse(respond('G', { json: true }).stdout);
    });
    expect(j.reevaluation.after.execution.outputs).toStrictEqual(old.reevaluation.after.execution.outputs);
    // The JSON program is ppl-1 and the text one ppl-2 (card P4.6), so the rule digest and the answer digest made from it differ.
    const json = experimentalCompile(read(join(ROOT, PROGRAM.G)) as never);
    if (json.outcome !== 'Compiled') throw new Error('the JSON program must compile');
    const digest = ({ requestId, responseId, needKey, descriptorDigest, originSnapshot, answer, actorId }: Json) =>
      sha({ scheme: 'ppl-assessment-response/1', requestId, responseId, binding: { needKey, descriptorDigest, originSnapshot }, answer, actorId });
    expect([j.response.payloadDigest, old.response.payloadDigest]).toStrictEqual([digest(j.response), digest(old.response)]);
    expect(j.response).toStrictEqual({ ...asPpl2(json.package)(old.response), payloadDigest: j.response.payloadDigest });
  });

  it('the written state is read back: a replay is a duplicate and a second answer is refused, with nothing written', () => {
    requestText();
    answerText("'affirmed'");
    expect(respondText().stdout).toContain('Wrote: ');
    const snapshots = () => files(join(state, 'snapshots'));
    const kept = snapshots();
    const replay = respondText();
    expect([replay.code, replay.stdout]).toStrictEqual([4, expect.stringContaining('Outcome:  duplicate: this exact response is already recorded in snap-2')]);
    change(responseFile(), "responseId: 'resp-1'", "responseId: 'resp-2'");
    change(responseFile(), /snap-2/g, 'snap-3');
    const second = respondText();
    expect([second.code, second.stdout]).toStrictEqual([4, expect.stringMatching(/Outcome: {2}rejected: /)]);
    expect(snapshots()).toStrictEqual(kept);
  });

  describe('an edited file is refused exactly as in the JSON form', () => {
    beforeEach(() => {
      requestText();
      inJson(() => request('G'));
    });
    const same = (text: () => ReturnType<typeof respondText>, json: () => ReturnType<typeof respond>, code: number, message: RegExp) => {
      const before = files();
      const t = text();
      const j = inJson(json);
      expect(t.code).toBe(code);
      expect(t.stderr + t.stdout).toMatch(message);
      expect(said(t)).toStrictEqual(said(j));
      expect(files()).toStrictEqual(before);
    };
    const jsonFile = (name: string) => join(dir, 'json-state', name);
    const editJson = (name: string, edit: (v: any) => unknown) => writeFileSync(jsonFile(name), JSON.stringify(edit(JSON.parse(readFileSync(jsonFile(name), 'utf8')))));

    it('the response: an answer that is no token, and an answer left unset', () => {
      answerText("'maybe'");
      inJson(() => answer('maybe'));
      same(respondText, () => respond('G'), 4, /rejected: AnswerNotInDescriptor/);
      change(responseFile(), "answer: 'maybe'", 'answer: malformed null');
      inJson(() => answer(null));
      same(respondText, () => respond('G'), 4, /Outcome: {2}(rejected|malformed)/);
    });
    it('the response: a member that is not part of a response', () => {
      answerText("'affirmed'");
      change(responseFile(), "responseId: 'resp-1'", "responseId: 'resp-1', actorId: 'synthetic-provider-1'");
      inJson(() => answer('affirmed', (r) => (r.actorId = 'synthetic-provider-1')));
      same(respondText, () => respond('G'), 4, /malformed: UnexpectedMember/);
    });
    it('the trusted snapshot: a statement taken out', () => {
      answerText("'affirmed'");
      inJson(() => answer('affirmed'));
      change(snapshotFile('snap-1'), /  coverage Tuple \{ id: 'cov-all'.*\n/, '');
      editJson('snapshots/snap-1.json', (v) => ({ ...v, coverage: v.coverage.filter((c: Json) => c.id !== 'cov-all') }));
      same(respondText, () => respond('G'), 3, /configuration error[\s\S]*content differs/);
    });
    it('the trusted registry: another digest', () => {
      answerText("'affirmed'");
      inJson(() => answer('affirmed'));
      const digest = /sha256: '([0-9a-f]{64})' \}, parent/.exec(readFileSync(snapshotFile('snap-1'), 'utf8'))![1]!;
      change(snapshotFile('snap-1'), `sha256: '${digest}' }, parent`, `sha256: '${'0'.repeat(64)}' }, parent`);
      editJson('registry.json', (v) => [{ ...v[0], contentDigest: { ...v[0].contentDigest, sha256: '0'.repeat(64) } }]);
      same(respondText, () => respond('G'), 3, /configuration error[\s\S]*content differs/);
    });
    it('the trusted request: another origin snapshot', () => {
      answerText("'affirmed'");
      inJson(() => answer('affirmed'));
      change(snapshotFile('snap-1'), "originSnapshot: 'snap-1' }\n", "originSnapshot: 'snap-0' }\n");
      editJson('requests.json', (v) => [{ ...v[0], originSnapshot: 'snap-0' }]);
      same(respondText, () => respond('G'), said(inJson(() => respond('G')))[0] as number, /./);
    });
    it('the actor: one with no grant for this patient', () => {
      answerText("'affirmed'");
      inJson(() => answer('affirmed'));
      change(snapshotFile('snap-1'), "subject: 'P1' } } }\n  registry", "subject: 'P2' } } }\n  registry");
      const actor = write('actor-p2.json', { actorId: 'synthetic-provider-1', grants: [{ action: 'respond-assessment', subject: 'P2' }] });
      same(respondText, () => respond('G', { actor }), 4, /rejected: Unauthorized/);
    });
  });

  it('what a response case may not state, and what a text response does not take', () => {
    requestText();
    answerText("'affirmed'", CHART.replace("{ 's1', 's2' }", "{ 's-assess' }").replace('demo-adapter@1', 'assessment-harness@1'));
    const before = files(join(state, 'snapshots'));
    const refused = (out: { code: number; stderr: string }, message: RegExp) => {
      expect([out.code, out.stderr]).toStrictEqual([2, expect.stringMatching(message)]);
      expect(files(join(state, 'snapshots'))).toStrictEqual(before);
    };
    refused(respondText(), /names the answer channel/);
    refused(respondText('--actor', 'try/assess/actor.json'), /--actor is not used with a \.pplcase response/);
    const original = readFileSync(responseFile(), 'utf8');
    const withLine = (line: string) => writeFileSync(responseFile(), `${original}  ${line}\n`);
    withLine("actor Tuple { actorId: 'me', grants: { Tuple { action: 'respond-assessment', subject: 'P1' } } }");
    refused(respondText(), /Records, retractions, requests, the registry and the actor come from the trial state/);
    withLine("answer Tuple { answer: 'affirmed' }");
    refused(respondText(), /states exactly one answer; it states 2/);
    writeFileSync(responseFile(), original.replace("subject 'P1'", "subject 'P2'"));
    refused(respondText(), /exactly as the current snapshot "snap-1" does/);
    writeFileSync(responseFile(), original.replace('answer Tuple', 'answer Tupel'));
    refused(respondText(), /the response file .* has 1 error\(s\)\n.*response\.pplcase:\d+:\d+ /);
  });

  it('an existing snapshot case is never overwritten; a starting case states the actor and no request', () => {
    requestText();
    answerText("'affirmed'");
    change(responseFile(), /snap-2/g, 'snap-1');
    const before = files();
    expect([respondText().code, respondText().stderr]).toStrictEqual([2, expect.stringContaining('already exists')]);
    expect(files()).toStrictEqual(before);
    state = join(dir, 'other');
    const start = readFileSync(join(ROOT, START), 'utf8');
    const noActor = requestText(write('no-actor.pplcase', start.replace(/  actor .*\n/, '')));
    expect([noActor.code, noActor.stderr]).toStrictEqual([2, expect.stringContaining("states the synthetic actor of the trial, in an 'actor' statement")]);
    const withRegistry = requestText(write('registry.pplcase', `${start}  registry Tuple { snapshotId: 'snap-1' }\n`));
    expect([withRegistry.code, withRegistry.stderr]).toStrictEqual([2, expect.stringContaining('a starting case states no request, answer or registry')]);
    const other = requestText(write('other.pplcase', start.replace("version '0'", "version '9'")));
    expect([other.code, other.stderr]).toStrictEqual([2, expect.stringContaining("written for version '9'")]);
    expect(existsSync(state)).toBe(false);
  });
});
