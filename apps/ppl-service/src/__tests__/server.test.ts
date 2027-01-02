import { readFileSync } from 'node:fs';
import { request, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import type { Pool } from 'pg';
import { checkFiles } from '../check';
import { Drafts } from '../drafts';
import { CheckCrashed, CheckTimeout, runCheck, runJob, TooBusy } from '../run-check';
import { createServer, type ServiceParts } from '../server';
import { Store } from '../store';
import { testPool } from './database';

const fixture = (name: string) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');
const FILES = [{ name: 'knee.ppl', text: fixture('knee.ppl') }, { name: 'knee.txt', text: fixture('knee.txt') }];
const WRONG = [{ name: 'knee.ppl', text: FILES[0]!.text.replace('"Has an open wound" or', '"Has an open wnd" or') }, FILES[1]!];
const real: ServiceParts['runCheck'] = (files, options) => runCheck(files, { ...options, workerFile: join(__dirname, '../../dist/worker.js') });

const realJob: ServiceParts['runJob'] = (job, args, options) => runJob(job, args, { ...options, workerFile: join(__dirname, '../../dist/worker.js') });

let pool: Pool;
const servers: Server[] = [];
const written: string[] = [];
beforeAll(async () => {
  pool = await testPool();
  for (const method of ['log', 'info', 'warn', 'error'] as const) jest.spyOn(console, method).mockImplementation((...args) => { written.push(args.join(' ')); });
});
beforeEach(() => pool.query('TRUNCATE draft_file, draft_change, draft, test, submission_file, submission, file_text'));
afterEach(() => servers.splice(0).forEach((server) => server.close()));
afterAll(async () => { await pool?.end(); jest.restoreAllMocks(); });

async function start(over: Partial<ServiceParts> = {}, maxBytes?: number) {
  const store = new Store(pool, maxBytes === undefined ? {} : { maxBytes });
  const server = await createServer({ store, drafts: new Drafts(pool, store), runCheck: real, runJob: realJob, libraryBuild: 'build-1', ...over });
  servers.push(server);
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/graphql`;
  return async (operationName: string, variables: object = {}, { headers, body }: { headers?: Record<string, string>; body?: unknown } = {}) => {
    const response = await fetch(url, { method: 'POST', headers: headers ?? { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? { operationName, variables }) });
    return { status: response.status, ...((await response.json()) as object) } as { status: number; data: any; errors?: { message: string; extensions?: object }[] };
  };
}
const rows = async () => Number((await pool.query('SELECT count(*) FROM file_text')).rows[0].count);

it('saves a plan and gives it back with the same check', async () => {
  const ask = await start();
  const { submission } = (await ask('Submit', { files: FILES, authorName: ' An author ' })).data.submit;
  expect(submission).toMatchObject({ number: 1, library: 'Knee pain after a fall', version: '0.3', authorName: 'An author' });
  expect(new Date(submission.createdAt).toISOString()).toBe(submission.createdAt);
  expect((await ask('Submission', { id: submission.id })).data).toEqual({ libraryBuild: 'build-1', submission: { ...submission, libraryBuild: 'build-1', versionFinished: null } });
  const { data } = await ask('Content', { id: submission.id });
  expect(data.submission.files).toEqual([{ ...FILES[0], role: 'plan' }, { ...FILES[1], role: 'document' }]);
  expect(data.submission.check).toMatchObject({ canSave: true, documents: [{ citedByNone: [1, 3, 9] }] });
  expect((await ask('', {}, { body: { operationName: 'Submissions' } })).data.submissions).toMatchObject([{ id: submission.id, number: 1 }]);
  expect((await ask('Submissions', { library: 'another' })).data.submissions).toEqual([]);
});

it('keeps nothing of a plan with an error', async () => {
  const ask = await start();
  expect((await ask('Submit', { files: WRONG, authorName: 'A' })).data.submit).toMatchObject({ submission: null, check: { canSave: false, errorCount: 1, messages: [{ code: 'UNDEFINED_REFERENCE', line: 95 }] } });
  expect(await rows()).toBe(0);
});

it('shows a plan whose text was removed, without a check', async () => {
  const ask = await start();
  const { id } = (await ask('Submit', { files: FILES, authorName: 'A' })).data.submit.submission;
  await pool.query("UPDATE file_text SET text = NULL WHERE text LIKE 'Knee pain%'");
  const { submission } = (await ask('Content', { id })).data;
  expect(submission).toMatchObject({ check: null, files: [{ name: 'knee.ppl' }, { name: 'knee.txt', text: null }] });
});

it('refuses a name that is blank or too long', async () => {
  const ask = await start();
  expect((await ask('Submit', { files: FILES, authorName: ' ' })).errors).toEqual([{ message: 'Enter your name.', extensions: { code: 'REFUSED' } }]);
  expect((await ask('Submit', { files: FILES, authorName: 'x'.repeat(201) })).errors![0]!.message).toBe('The name is longer than 200 characters.');
});

it('refuses too many files and too much text before any check runs', async () => {
  const check = jest.fn(async (files: Parameters<typeof checkFiles>[0]) => checkFiles(files));
  const ask = await start({ runCheck: check });
  expect((await ask('Check', { files: Array.from({ length: 65 }, (_, i) => ({ name: `${i}`, text: '' })) })).errors![0]!.message).toBe('There are 65 files. At most 64 can be submitted together.');
  const big = await ask('Check', { files: [{ name: 'a', text: 'x'.repeat(2_097_153) }] });
  expect(big.errors![0]!.message).toBe('These files are larger than 2 MB together.');
  const huge = await ask('Check', { files: [{ name: 'a', text: 'x'.repeat(4_600_000) }] });
  expect([huge.status, huge.errors]).toEqual([413, [{ message: 'These files are larger than 2 MB together.' }]]);
  const long = await ask('Check', { files: [{ name: 'n'.repeat(201), text: '' }] });
  expect(long.errors![0]!.message).toBe('A file name is longer than 200 characters.');
  const lines = await ask('Check', { files: [{ name: 'a', text: '\n'.repeat(15_000) }, { name: 'b', text: '\n'.repeat(5_001) }] });
  expect(lines.errors![0]!.message).toBe('These files have 20,001 lines together. At most 20,000 can be submitted.');
  expect((await ask('Submit', { files: [{ name: 'n'.repeat(201), text: '' }], authorName: 'A' })).errors![0]!.message).toBe('A file name is longer than 200 characters.');
  expect(check).not.toHaveBeenCalled();
  await ask('Check', { files: [{ name: 'a', text: '\n'.repeat(20_000) }] });
  // Each quotation mark takes two bytes in the request. Only the text itself counts.
  expect((await ask('Check', { files: [{ name: 'a', text: '"'.repeat(2_097_152) }] })).errors).toBeUndefined();
  expect(check).toHaveBeenCalledTimes(2);
});

it('reads no packed request, because its length says nothing about its size', async () => {
  const check = jest.fn(async (files: Parameters<typeof checkFiles>[0]) => checkFiles(files));
  await start({ runCheck: check });
  const { port } = servers.at(-1)!.address() as AddressInfo;
  const response = await fetch(`http://127.0.0.1:${port}/graphql`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Encoding': 'gzip' }, body: gzipSync(JSON.stringify({ operationName: 'Check', variables: { files: [{ name: 'a', text: 'x'.repeat(300_000) }] } })) });
  expect([response.status, await response.json()]).toEqual([415, { errors: [{ message: 'The request could not be read.' }] }]);
  expect(check).not.toHaveBeenCalled();
});

it('works on eight large requests at a time, and still answers the small ones', async () => {
  let release = () => {};
  const held = new Promise<void>((done) => { release = done; });
  let begun = 0;
  const ask = await start({ runCheck: async (files) => { begun += 1; if (files[0]!.text.length > 100) await held; return checkFiles(files); } });
  const large = () => ask('Check', { files: [{ name: 'a', text: 'x'.repeat(300_000) }] });
  const eight = Array.from({ length: 8 }, large);
  while (begun < 8) await new Promise((done) => setTimeout(done, 10));
  const more = await large();
  expect([more.status, more.errors]).toEqual([503, [{ message: 'Too many large files are being worked on. Try again in a moment.' }]]);
  // The dashboard gives its own error when the answer comes before it has passed everything on.
  const { port } = servers.at(-1)!.address() as AddressInfo;
  let answered = 0;
  const slow = request({ port, host: '127.0.0.1', path: '/graphql', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': 300_000 } }, (response) => { answered = response.statusCode!; response.resume(); });
  slow.write('x'.repeat(100_000));
  await new Promise((done) => setTimeout(done, 300));
  expect(answered).toBe(0);
  slow.end('x'.repeat(200_000));
  while (answered === 0) await new Promise((done) => setTimeout(done, 10));
  expect(answered).toBe(503);
  expect((await ask('Check', { files: [{ name: 'a', text: 'x' }] })).errors).toBeUndefined();
  release();
  expect((await Promise.all(eight)).map(({ status }) => status)).toEqual(Array(8).fill(200));
  expect((await large()).status).toBe(200);
});

it.each([
  ['a query of its own', { query: '{ libraryBuild }' }],
  ['many checks in one request', { query: `query ($files: [FileInput!]!) { ${Array.from({ length: 22 }, (_, i) => `c${i}: check(files: $files) { canSave }`).join(' ')} }`, variables: { files: FILES } }],
  ['a query beside a known name', { operationName: 'Submissions', query: '{ libraryBuild }' }],
  ['a stored query', { operationName: 'Submissions', extensions: { persistedQuery: { version: 1, sha256Hash: 'x' } } }],
  ['an unknown name', { operationName: 'toString' }],
  ['several requests', [{ operationName: 'Submissions' }, { operationName: 'Submissions' }]],
  ['nothing', {}],
])('refuses %s', async (_, body) => {
  const check = jest.fn(async (files: Parameters<typeof checkFiles>[0]) => checkFiles(files));
  const ask = await start({ runCheck: check });
  const answer = await ask('', {}, { body });
  expect([answer.status, answer.data, answer.errors]).toEqual([400, undefined, [{ message: 'The care plan pages make no such request.' }]]);
  expect(check).not.toHaveBeenCalled();
});

it('answers no query in an address', async () => {
  await start();
  const url = `http://127.0.0.1:${(servers[0]!.address() as AddressInfo).port}/graphql?query=%7BlibraryBuild%7D`;
  expect((await fetch(url, { headers: { 'apollo-require-preflight': 'x' } })).status).toBe(404);
});

it.each([new CheckTimeout(10_000), new CheckCrashed(), new TooBusy()])('tells the author: %s', async (error) => {
  const ask = await start({ runCheck: () => Promise.reject(error) });
  expect((await ask('Check', { files: FILES })).errors).toEqual([{ message: error.message, extensions: { code: 'REFUSED' } }]);
});

it('tells the author when there is no room', async () => {
  const ask = await start({}, 10);
  expect((await ask('Submit', { files: FILES, authorName: 'A' })).errors![0]!.message).toBe('There is no room for new submissions. Ask an operator.');
});

it('refuses another text under a finished version, at the check already', async () => {
  const ask = await start();
  const { id } = (await ask('Submit', { files: FILES, authorName: 'A' })).data.submit.submission;
  expect((await ask('Submission', { id })).data.submission).toMatchObject({ finishedBy: null, versionFinished: null });
  expect((await ask('Finish', { id, authorName: ' ' })).errors![0]!.message).toBe('Enter your name.');
  expect((await ask('Finish', { id, authorName: ' Bo ' })).data.finish).toMatchObject({ id, finishedBy: 'Bo', finishedAt: expect.stringMatching(/Z$/) });
  expect((await ask('Submission', { id })).data.submission).toMatchObject({ finishedBy: 'Bo', versionFinished: { id } });
  expect((await ask('Submissions')).data.submissions).toMatchObject([{ finishedBy: 'Bo' }]);
  const refusal = 'Version 0.3 of this plan is finished, with submission 1, so its text cannot change any more. Raise the version in the plan.';
  const other = [{ name: 'knee.ppl', text: `${FILES[0]!.text}\n` }, FILES[1]!];
  expect((await ask('Check', { files: other })).data.check).toMatchObject({ problems: [refusal], canSave: false, library: 'Knee pain after a fall' });
  expect((await ask('Submit', { files: other, authorName: 'A' })).errors![0]!.message).toBe(refusal);
  expect((await ask('Check', { files: FILES })).data.check).toMatchObject({ problems: [], canSave: true });
  expect((await ask('Finish', { id: 'nonsense', authorName: 'Bo' })).errors![0]!.message).toMatch(/cannot be finished/);
});

describe('test patients', () => {
  const CASES = fixture('knee.pplcase');
  const added = (text: string, name = 'more.pplcase') => [{ name, text }];
  const second = CASES.slice(CASES.indexOf('case "nothing'));
  const saveOne = async (ask: Awaited<ReturnType<typeof start>>) =>
    (await ask('Submit', { files: [...FILES, { name: 'knee.pplcase', text: CASES.slice(0, CASES.indexOf('case "nothing')) }], authorName: 'A' })).data.submit.submission.id as string;
  const content = async (ask: Awaited<ReturnType<typeof start>>, id: string) => (await ask('Tests', { id, later: false })).data.submission;
  const later = async (ask: Awaited<ReturnType<typeof start>>, id: string) => (await ask('Tests', { id, later: true })).data.submission;
  const names = (check: { cases: { name: string }[] }) => check.cases.map((c) => c.name);

  it('keeps those that came with the plan, runs more without saving, and then adds them', async () => {
    const ask = await start();
    const id = await saveOne(ask);
    expect(await content(ask, id)).toMatchObject({ tests: [{ name: 'knee.pplcase', withPlan: true, authorName: 'A', createdAt: expect.stringMatching(/Z$/) }], tested: { cases: [{ name: 'an open wound', status: 'passed' }] } });
    // The plan is shown without running them, so that no test can keep it from being shown.
    expect((await ask('Content', { id })).data.submission).toMatchObject({ files: [{ name: 'knee.ppl' }, { name: 'knee.txt' }], tests: [{ name: 'knee.pplcase' }], check: { canSave: true, cases: [] } });
    const tried = (await ask('TryTests', { id, files: added(second) })).data.tryTests;
    expect(names(tried)).toEqual(['nothing serious']);
    expect((await later(ask, id)).tested).toBeNull();
    expect((await content(ask, id)).tests).toHaveLength(1);
    expect((await ask('AddTests', { id, files: added(second), authorName: ' Bo ' })).data.addTests.saved).toBe(true);
    expect((await ask('AddTests', { id, files: added(second), authorName: ' Bo ' })).data.addTests.saved).toBe(true);
    expect(names((await content(ask, id)).tested)).toEqual(['an open wound']);
    const after = await later(ask, id);
    expect(names(after.tested)).toEqual(['nothing serious']);
    expect(after.tests).toMatchObject([{ withPlan: true }, { name: 'more.pplcase', withPlan: false, authorName: 'Bo' }]);
  });

  it('still runs those of a plan that was saved when a request could bring more, and refuses to add to them', async () => {
    const store = new Store(pool);
    const ask = await start({ store });
    const { id } = (await ask('Submit', { files: FILES, authorName: 'Ada' })).data.submit.submission;
    const filler = `// ${'x'.repeat(997)}\n`.repeat(120);
    const files = Array.from({ length: 18 }, (_, i) => ({ name: `${i}.pplcase`, text: second.replace('nothing serious', `patient ${i}`) + filler }));
    await store.addTests(id, 0, files, 'file', 'Ben');
    expect((await later(ask, id)).tested.cases.map((c: { status: string }) => c.status)).toEqual(Array(18).fill('passed'));
    expect((await ask('AddTests', { id, files: [{ name: 'one.pplcase', text: second }], authorName: 'Ben' })).errors![0]!.message).toBe('These files are larger than 2 MB together.');
  });

  it('keeps none that cannot be read', async () => {
    const ask = await start();
    const id = await saveOne(ask);
    const answer = (await ask('AddTests', { id, files: added(second.replace('NotApplicable', 'Maybe')), authorName: 'Bo' })).data.addTests;
    expect(answer).toMatchObject({ saved: false, check: { canSave: false, errorCount: 1, messages: [{ file: 'more.pplcase' }] } });
    expect((await content(ask, id)).tests).toHaveLength(1);
  });

  it.each([
    ['a document', added('A leaflet')],
    ['a plan', added(FILES[0]!.text)],
    ['nothing', []],
  ])('does not take %s for a test', async (_, files) => {
    const ask = await start();
    const id = await saveOne(ask);
    expect((await ask('AddTests', { id, files, authorName: 'Bo' })).errors![0]!.message).toBe('Only test patients can be added here. Such a file starts with the word case.');
  });

  it('says so when there is no such plan, and when two different files have one name', async () => {
    const ask = await start();
    expect((await ask('TryTests', { id: 'nonsense', files: added(second) })).errors![0]!.message).toMatch(/cannot be tested/);
    const id = await saveOne(ask);
    const twice = [...added(second), ...added(`${second}\n`)];
    expect((await ask('AddTests', { id, files: twice, authorName: 'Bo' })).data.addTests).toMatchObject({ saved: false, check: { problems: ['Two files are named "more.pplcase". Give each its own name.'] } });
    expect((await ask('AddTests', { id, files: added(second), authorName: ' ' })).errors![0]!.message).toBe('Enter your name.');
  });

  it('runs the other tests when the text of one was removed', async () => {
    const ask = await start();
    const id = await saveOne(ask);
    await ask('AddTests', { id, files: [...added(second), ...added(second.replaceAll('serious', 'at all'), 'third.pplcase')], authorName: 'Bo' });
    await pool.query("UPDATE file_text SET text = NULL WHERE text LIKE 'case \"nothing serious%'");
    expect(await later(ask, id)).toMatchObject({ tests: [{}, { name: 'more.pplcase', text: null }, {}], tested: { cases: [{ name: 'nothing at all', status: 'passed' }] } });
    expect((await ask('AddTests', { id, files: added(second), authorName: 'Bo' })).errors![0]!.message).toBe('An operator removed the text of "more.pplcase", so it cannot be saved again. Nothing was saved.');
  });

  it('runs a removed one nowhere, and says who removed it', async () => {
    const ask = await start();
    const id = await saveOne(ask);
    await ask('AddTests', { id, files: added(second), authorName: 'Bo' });
    const { tests } = await content(ask, id);
    for (const { id: test } of tests) expect((await ask('RemoveTest', { id, test, authorName: ' Cy ' })).data.removeTest).toBe(true);
    const removed = [{ name: 'knee.pplcase', withPlan: true, authorName: 'A' }, { name: 'more.pplcase', withPlan: false, authorName: 'Bo' }].map((t) => ({ ...t, removedBy: 'Cy', removedAt: expect.stringMatching(/Z$/) }));
    expect(await content(ask, id)).toMatchObject({ tests: [], removedTests: removed, tested: null });
    expect((await later(ask, id)).tested).toBeNull();
    expect((await ask('Content', { id })).data.submission.tests).toEqual([]);
    const other = (await ask('Submit', { files: FILES, authorName: 'A' })).data.submit.submission.id;
    for (const late of [false, true]) expect((await ask('CompareResults', { before: id, after: other, later: late })).data.compareResults).toMatchObject({ patients: [], removed: 0 });
    expect((await ask('TryTaken', { id: other, from: id, withLater: true })).errors![0]!.message).toBe('That submission has no such test patients.');
    expect((await ask('RemoveTest', { id, test: tests[0].id, authorName: 'Cy' })).errors![0]!.message).toBe('This test patient is not there any more. Load the page again.');
    expect((await ask('RemoveTest', { id, test: tests[0].id, authorName: ' ' })).errors![0]!.message).toBe('Enter your name.');
    expect((await ask('AddTests', { id, files: added(second), authorName: 'Bo' })).data.addTests.saved).toBe(true);
    expect(names((await later(ask, id)).tested)).toEqual(['nothing serious']);
  });

  it('leaves the tests of the author alone when a stranger adds a hundred', async () => {
    const ask = await start();
    const id = await saveOne(ask);
    const fifty = (name: string) => added(Array.from({ length: 50 }, (_, i) => second.replace('serious', `${name} ${i}`)).join('\n'), name);
    expect((await ask('AddTests', { id, files: [...fifty('a'), ...fifty('b')], authorName: 'A stranger' })).data.addTests.saved).toBe(true);
    expect(names((await content(ask, id)).tested)).toEqual(['an open wound']);
    expect((await ask('AddTests', { id, files: added(second, 'one.pplcase'), authorName: 'A' })).data.addTests.check.problems[0]).toMatch(/There are 101 test patients/);
  });

  it('keeps no tests that take more than half of the time, and still runs them without saving', async () => {
    const slow: ServiceParts['runCheck'] = async (files, options) => {
      if ((options?.timeoutMs ?? 10_000) < 6_000) throw new CheckTimeout(options!.timeoutMs!);
      return checkFiles(files);
    };
    const ask = await start({ runCheck: slow });
    const { id } = (await ask('Submit', { files: FILES, authorName: 'A' })).data.submit.submission;
    const refusal = 'The plan with these test patients took longer than 5 seconds. They run again each time their page opens, so they were not saved. Use fewer test patients.';
    expect((await ask('TryTests', { id, files: added(second) })).data.tryTests.cases).toHaveLength(1);
    expect((await ask('AddTests', { id, files: added(second), authorName: 'A' })).errors![0]!.message).toBe(refusal);
    expect((await ask('Submit', { files: [...FILES, ...added(second)], authorName: 'A' })).errors![0]!.message).toBe(refusal);
    expect((await ask('Submissions')).data.submissions).toHaveLength(1);
  });
});

describe('two submissions of a plan', () => {
  const CASES = fixture('knee.pplcase');
  const wound = { name: 'wound.pplcase', text: CASES.slice(0, CASES.indexOf('case "nothing')) };
  const nothing = { name: 'nothing.pplcase', text: CASES.slice(CASES.indexOf('case "nothing')) };
  const next = { name: 'knee.ppl', text: FILES[0]!.text.replace("version '0.3'", "version '0.4'").replace('"Has an open wound" or ', '') };
  const both = async (ask: Awaited<ReturnType<typeof start>>) => {
    const submit = async (files: object[]) => (await ask('Submit', { files, authorName: 'A', takeTests: false })).data.submit.submission.id as string;
    return [await submit([...FILES, wound]), await submit([next, FILES[1]!])] as const;
  };

  it('are compared by their lines and by the results of their patients', async () => {
    const ask = await start();
    const [before, after] = await both(ask);
    const { compareTexts } = (await ask('CompareTexts', { before, after })).data;
    expect(compareTexts).toMatchObject([{ name: 'knee.ppl', status: 'changed', changed: 4 }, { name: 'knee.txt', status: 'same' }]);
    const { patients } = (await ask('CompareResults', { before, after, later: false })).data.compareResults;
    expect(patients).toMatchObject([{ name: 'an open wound', notRun: [] }]);
    expect(patients[0].differences.map((d: { rule: string }) => d.rule)).toContain('Same-day review');
    expect((await ask('CompareResults', { before, after, later: true })).data.compareResults).toEqual({ problems: [], stated: [], patients: [], removed: 0 });
  });

  it('can share their tests: tried first, then kept with where they came from', async () => {
    const ask = await start();
    const [from, id] = await both(ask);
    await ask('AddTests', { id: from, files: [nothing], authorName: 'A stranger' });
    const later = async () => (await ask('Tests', { id, later: true })).data.submission;
    expect((await ask('TryTaken', { id, from, withLater: true })).data.tryTaken.cases.map((c: { name: string; status: string }) => [c.name, c.status])).toEqual([['an open wound', 'failed'], ['nothing serious', 'passed']]);
    expect((await later()).tests).toEqual([]);
    expect((await ask('TakeTests', { id, from, withLater: false, authorName: 'Bo' })).data.takeTests.saved).toBe(true);
    expect(await later()).toMatchObject({ tests: [{ name: 'wound.pplcase', withPlan: false, authorName: 'Bo', takenFrom: { version: '0.3', number: 1 } }], tested: { cases: [{ status: 'failed' }] } });
    expect((await later()).tests[0].text).toBe(wound.text.replace("version '0.3'", "version '0.4'"));
    expect((await ask('TakeTests', { id, from, withLater: false, authorName: 'Bo' })).errors![0]!.message).toBe('This submission has all of these test patients already, so nothing was added.');
    expect((await later()).tests).toHaveLength(1);
  });

  it('pass their tests on by themselves, except a file of the same name, and not when the author says no', async () => {
    const ask = await start();
    const first = (await ask('Submit', { files: [...FILES, wound], authorName: 'A' })).data.submit.submission.id;
    await ask('AddTests', { id: first, files: [nothing], authorName: 'B' });
    const files = [next, FILES[1]!];
    expect((await ask('Check', { files: FILES.map((f) => ({ ...f, text: f.text.replace('library "Knee pain after a fall"', 'library "Other"') })) })).data.check.takenAlong).toBeNull();
    expect((await ask('Check', { files })).data.check.takenAlong).toEqual({ version: '0.3', number: 1, files: 2 });
    const submitted = (await ask('Submit', { files, authorName: 'Cy' })).data.submit;
    expect(submitted.notes).toEqual([]);
    const tests = async (id: string) => (await ask('Tests', { id, later: true })).data.submission;
    expect(await tests(submitted.submission.id)).toMatchObject({
      tests: [{ name: 'wound.pplcase', authorName: 'Cy', takenFrom: { version: '0.3', number: 1 } }, { name: 'nothing.pplcase', authorName: 'Cy' }],
      tested: { cases: [{ name: 'an open wound', status: 'failed' }, { name: 'nothing serious', status: 'passed' }] },
    });
    // The author gives a new text for one of them. The other one is passed on again.
    const corrected = { ...wound, text: wound.text.replace("version '0.3'", "version '0.4'").replace('an open wound', 'a wound') };
    expect((await ask('Check', { files: [...files, corrected] })).data.check.takenAlong).toEqual({ version: '0.4', number: 1, files: 1 });
    const second = (await ask('Submit', { files: [...files, corrected], authorName: 'Cy' })).data.submit.submission.id;
    expect((await tests(second)).tests).toMatchObject([{ name: 'wound.pplcase', withPlan: true }, { name: 'nothing.pplcase', withPlan: false, takenFrom: { version: '0.4', number: 1 } }]);
    const without = (await ask('Submit', { files, authorName: 'Cy', takeTests: false })).data.submit;
    expect([without.notes, (await tests(without.submission.id)).tests]).toEqual([[], []]);
    // That one has no tests, so the next one takes those of the one before it. An author who removes them all means it.
    expect((await ask('Check', { files })).data.check.takenAlong).toEqual({ version: '0.4', number: 2, files: 2 });
    for (const { id } of (await ask('Submissions')).data.submissions) {
      const kept = (await tests(id)).tests as { id: string }[];
      if (id === second) for (const test of kept) await ask('RemoveTest', { id, test: test.id, authorName: 'Cy' });
    }
    expect((await ask('Check', { files })).data.check.takenAlong).toBeNull();
  });

  it('are saved also when the tests cannot come along, and say why', async () => {
    const refuse = { how: 'busy' };
    const ask = await start({ runJob: ((job, args, options) => (job === 'takeTests' ? Promise.reject(refuse.how === 'busy' ? new TooBusy() : new CheckTimeout(5_000)) : realJob(job, args, options))) as ServiceParts['runJob'] });
    await ask('Submit', { files: [...FILES, wound], authorName: 'A' });
    const files = [next, FILES[1]!];
    const busy = (await ask('Submit', { files, authorName: 'A' })).data.submit;
    expect(busy.submission.version).toBe('0.4');
    expect(busy.notes).toEqual(['The test patients of version 0.3, submission 1, were not taken along. Too many checks are running. Try again in a moment.']);
    await pool.query('TRUNCATE draft_file, draft_change, draft, test, submission_file, submission, file_text');
    await ask('Submit', { files: [...FILES, wound], authorName: 'A' });
    refuse.how = 'slow';
    expect((await ask('Submit', { files, authorName: 'A' })).data.submit.notes[0]).toMatch(/were not taken along\. .* took longer than 5 seconds/);
  });

  it('are never called unsaved when the store fails after the plan is in it', async () => {
    const failing = new Store(pool);
    failing.addTests = () => Promise.reject(new Error('password=hunter2'));
    const ask = await start({ store: failing });
    await ask('Submit', { files: [...FILES, wound], authorName: 'A' });
    const { data, errors } = await ask('Submit', { files: [next, FILES[1]!], authorName: 'A' });
    expect(errors).toBeUndefined();
    expect(data.submit.submission.version).toBe('0.4');
    expect(data.submit.notes).toEqual(['The test patients of version 0.3, submission 1, were not taken along. Something went wrong. You can take them over on the page of its test patients.']);
  });

  it('say how many tests an operator removed', async () => {
    const ask = await start();
    const [from, id] = await both(ask);
    await ask('AddTests', { id: from, files: [nothing], authorName: 'A' });
    await pool.query("UPDATE file_text SET text = NULL WHERE text LIKE '%case \"an open wound%'");
    expect((await ask('CompareResults', { before: from, after: id, later: false })).data.compareResults).toMatchObject({ patients: [], removed: 1 });
    const taken = (await ask('TryTaken', { id, from, withLater: true })).data.tryTaken;
    expect(taken).toMatchObject({ cases: [{ name: 'nothing serious' }], hints: ['1 test patient was left out, because an operator removed the text.'] });
  });

  it('are refused when they are two plans, when one is missing, and when a text was removed', async () => {
    const ask = await start();
    const [before, after] = await both(ask);
    const other = (await ask('Submit', { files: [{ name: 'o', text: FILES[0]!.text.replace('library "Knee pain after a fall"', 'library "Other"') }, FILES[1]!], authorName: 'A' })).data.submit.submission.id;
    for (const name of ['CompareTexts', 'CompareResults']) expect((await ask(name, { before, after: other, later: false })).errors![0]!.message).toMatch(/two different plans/);
    expect((await ask('TryTaken', { id: other, from: before, withLater: false })).errors![0]!.message).toMatch(/two different plans/);
    expect((await ask('TryTaken', { id: before, from: after, withLater: true })).errors![0]!.message).toBe('That submission has no such test patients.');
    expect((await ask('CompareTexts', { before, after: 'nonsense' })).errors![0]!.message).toBe('There is no such submission.');
    await pool.query("UPDATE file_text SET text = NULL WHERE text LIKE 'Knee pain%'");
    expect((await ask('CompareTexts', { before, after })).errors![0]!.message).toMatch(/An operator removed a text/);
  });
});

describe('a patient described on a form', () => {
  const FACTS = ['Cannot put weight on it', 'Has an open wound', 'Swelling came within hours', 'Uses a walking aid already'].map((name) => `${name} (records)`);
  const SOURCE = { recordType: 'demo-model/DemoAssessment@0.1', source: 'intake-form' };
  const given = (answers: string[], more: object = {}) => ({ name: 'Lena', answers: answers.map((answer, i) => ({ fact: FACTS[i], answer })), unread: [], expects: [], ...more });
  const REVIEW = { expects: [{ rule: 'Same-day review', value: 'Proposed' }] };
  const wound = ['no', 'yes', 'no', 'no'];
  const begin = async () => {
    const ask = await start();
    const { id } = (await ask('Submit', { files: FILES, authorName: 'A' })).data.submit.submission;
    return {
      ask, id,
      attempt: async (patient: object) => (await ask('TryPatient', { id, patient })).data.tryPatient,
      keep: async (patient: object, fromResult = false) => (await ask('KeepPatient', { id, patient, fromResult, authorName: 'Bo' })).data.keepPatient,
      kept: async () => (await ask('Tests', { id, later: true })).data.submission,
    };
  };

  it('lists every fact and every result of the plan', async () => {
    const { ask, id } = await begin();
    const { form } = (await ask('Form', { id })).data;
    expect(form.problem).toBeNull();
    expect(form.facts).toEqual(FACTS.map((name) => ({ name, recordType: SOURCE.recordType, sources: ['clinic-chart', 'intake-form'], available: true })));
    expect(form.results).toContainEqual({ rule: 'Same-day review', kind: 'recommendation' });
  });

  it('runs, with and without an expected result, and stores nothing', async () => {
    const { attempt, kept } = await begin();
    const plain = await attempt(given(wound));
    expect(plain).toMatchObject({ problem: null, differences: [], changedFacts: [] });
    expect(plain.outcomes).toContainEqual(expect.objectContaining({ rule: 'Same-day review', value: 'Proposed' }));
    expect(plain.text).toContain('case "Lena"');
    expect((await attempt(given(['no', 'no', 'no', 'no'], REVIEW))).differences).toMatchObject([{ rule: 'Same-day review', expected: 'Proposed', actual: 'NotApplicable' }]);
    expect((await attempt(given(wound, { unread: [SOURCE] }))).outcomes).toContainEqual(expect.objectContaining({ rule: FACTS[1], value: 'Unknown', causes: ['Unavailable', 'InsufficientEvidence'] }));
    expect((await kept()).tests).toEqual([]);
  });

  it('marks a test "before" only when its expected results came before the first result', async () => {
    const { attempt, keep, kept } = await begin();
    await attempt(given(wound, REVIEW));
    expect(await keep(given(wound, REVIEW))).toEqual({ problem: null, origin: 'before' });
    // The order and an answer that says nothing make no other patient.
    await attempt(given(['yes'], { name: 'x' }));
    await attempt(given(['yes', 'nothing'], { name: 'y', ...REVIEW }));
    expect((await keep(given(['yes', 'nothing'], { name: 'y', ...REVIEW }))).origin).toBe('after');
    // Never run first, changed after the run, or written from the run.
    expect((await keep(given(['no', 'no', 'yes', 'no'], { name: 'z', ...REVIEW }))).origin).toBe('after');
    await attempt(given(['yes', 'yes'], REVIEW));
    expect((await keep(given(['yes', 'yes'], { name: 'c', expects: [{ rule: 'Same-day review', value: 'Withheld' }] }))).origin).toBe('after');
    expect((await keep(given(['yes', 'yes'], { name: 'd', ...REVIEW }), true)).origin).toBe('after');
    const { tests, tested } = await kept();
    expect(tests.map((t: any) => [t.name, t.origin, t.authorName])).toEqual([['Lena.pplcase', 'before', 'Bo'], ['y.pplcase', 'after', 'Bo'], ['z.pplcase', 'after', 'Bo'], ['c.pplcase', 'after', 'Bo'], ['d.pplcase', 'after', 'Bo']]);
    expect(tested.cases.map((c: any) => c.status)).toEqual(['passed', 'passed', 'passed', 'failed', 'passed']);
  });

  it('does not say "before" after a restart', async () => {
    const { id, attempt } = await begin();
    await attempt(given(wound, { name: 'seen' }));
    const ask = await start();
    await ask('TryPatient', { id, patient: given(wound, REVIEW) });
    expect((await ask('KeepPatient', { id, patient: given(wound, REVIEW), fromResult: false, authorName: 'Bo' })).data.keepPatient.origin).toBe('after');
  });

  it('keeps every recommendation and finding of the run as expected, when asked to', async () => {
    const { ask, keep, kept, id } = await begin();
    await keep(given(['yes']), true);
    const { results } = (await ask('Form', { id })).data.form;
    const [one] = (await kept()).tested.cases;
    expect(one.status).toBe('passed');
    expect(one.notChecked.filter((rule: string) => results.some((r: any) => r.rule === rule))).toEqual([]);
  });

  it('keeps nothing that cannot be a test, and says why', async () => {
    const { ask, id, keep, kept } = await begin();
    expect((await keep(given(wound))).problem).toMatch(/expects no result/);
    expect((await keep(given(wound, { name: ' ', ...REVIEW }))).problem).toBe('Give the patient a name.');
    expect((await keep(given(wound, { name: 'a\n  retractions none', ...REVIEW }))).problem).toMatch(/cannot be written/);
    expect((await keep(given(wound, { expects: [{ rule: 'Nobody', value: 'Proposed' }] }))).problem).toMatch(/"Nobody"/);
    expect((await keep(given(wound, { answers: [{ fact: 'Nobody', answer: 'yes' }], ...REVIEW }))).problem).toMatch(/"Nobody"/);
    const keepRaw = (patient: object, authorName = 'Bo') => ask('KeepPatient', { id, patient, fromResult: false, authorName });
    expect((await keepRaw(given(wound, REVIEW), ' ')).errors![0]!.message).toBe('Enter your name.');
    expect((await keepRaw(given(wound, { name: 'n'.repeat(101), ...REVIEW }))).errors![0]!.message).toMatch(/longer than 100/);
    expect((await keepRaw(given(wound, { origin: 'before', ...REVIEW }))).errors).toBeDefined();
    expect((await keepRaw(given(['perhaps'], REVIEW))).errors).toBeDefined();
    expect((await kept()).tests).toEqual([]);
    expect((await keep(given(wound, REVIEW))).problem).toBeNull();
    expect((await keepRaw(given(['yes'], REVIEW))).errors![0]!.message).toMatch(/of that name already/);
    // The same text under another file name.
    const { text } = (await kept()).tests[0];
    const other = (await ask('Submit', { files: [...FILES, { name: 'x.pplcase', text }], authorName: 'A' })).data.submit.submission.id;
    expect((await ask('KeepPatient', { id: other, patient: given(wound, REVIEW), fromResult: false, authorName: 'A' })).errors![0]!.message).toBe('This patient is a test already.');
  });

  it('is refused for a plan that is not there or whose text was removed', async () => {
    const { ask, id } = await begin();
    await pool.query('UPDATE file_text SET text = NULL');
    for (const plan of [id, '00000000-0000-0000-0000-000000000000']) {
      for (const [operation, more] of [['Form', {}], ['TryPatient', { patient: given(wound) }], ['KeepPatient', { patient: given(wound, REVIEW), fromResult: false, authorName: 'A' }]] as const) {
        expect((await ask(operation, { id: plan, ...more })).errors![0]!.message).toMatch(/cannot be tested/);
      }
    }
  });
});

it('says nothing about any other failure', async () => {
  const ask = await start({ runCheck: () => Promise.reject(new Error('password=hunter2')) });
  const answer = await ask('Check', { files: FILES });
  expect(answer.errors).toEqual([{ message: 'Something went wrong.', extensions: { code: 'INTERNAL_SERVER_ERROR' } }]);
  expect(written.join('\n')).not.toContain('hunter2');
});

it('answers only requests that a page of another site cannot make', async () => {
  const ask = await start();
  const answer = await ask('Check', { files: FILES }, { headers: { 'Content-Type': 'text/plain' } });
  expect(answer.status).toBeGreaterThanOrEqual(400);
  expect(answer.data).toBeUndefined();
});

it('has written no text of a file to the console', () => {
  expect(written.join('\n')).not.toMatch(/knee|wound|swell/i);
});

it('writes a draft from a submission, and keeps it beside the one that is submitted from it', async () => {
  const ask = await start();
  const tests = [{ name: 'knee.pplcase', text: fixture('knee.pplcase') }];
  const { id: submission } = (await ask('Submit', { files: [...FILES, ...tests], authorName: 'A' })).data.submit.submission;
  const { data } = await ask('NewDraft', { name: ' My knee ', submission });
  expect(data.newDraft).toMatchObject({ name: 'My knee', number: 1, from: { id: submission, version: '0.3', number: 1 } });
  const { id } = data.newDraft;
  // The tests stay with the submission, which hands them to the next one.
  expect((await ask('Draft', { id })).data.draft.files).toEqual([{ ...FILES[0], kind: 'ppl' }, { ...FILES[1], kind: 'document' }]);

  const text = `${FILES[0]!.text}\n`;
  const changed = (await ask('ChangeDraft', { id, known: 1, files: [{ name: 'knee.ppl', text }] })).data.changeDraft;
  expect(changed).toMatchObject({ saved: true, number: 2 });
  expect(new Date(changed.changedAt).toISOString()).toBe(changed.changedAt);
  expect((await ask('ChangeDraft', { id, known: 1, files: [{ name: 'knee.ppl', text: 'ppl 2' }] })).data.changeDraft).toEqual({ ...changed, saved: false });
  expect((await ask('EarlierDrafts', { id })).data.earlierDrafts).toMatchObject([{ number: 1, files: ['knee.ppl', 'knee.txt'] }]);
  expect((await ask('Draft', { id, number: 1 })).data.draft.files[0].text).toBe(FILES[0]!.text);

  await ask('RenameDraft', { id, name: 'Another name' });
  expect((await ask('Drafts')).data.drafts).toMatchObject([{ id, name: 'Another name', number: 2 }]);
  expect((await ask('RemoveDraft', { id })).data.removeDraft).toBe(true);
  for (const [name, variables] of [['ChangeDraft', { known: 2, files: [] }], ['RenameDraft', { name: 'B' }], ['RemoveDraft', {}]] as const) {
    expect((await ask(name, { id, ...variables })).errors![0]!.message).toBe('This draft is not there any more.');
  }
  expect((await ask('Draft', { id })).data.draft).toBeNull();
  expect((await ask('Submissions')).data.submissions).toHaveLength(1);
});

it('gives the outline of a draft as it was with a number, and none of what is not there', async () => {
  const ask = await start();
  const { id } = (await ask('NewDraft', { name: 'My knee', files: FILES })).data.newDraft;
  await ask('ChangeDraft', { id, known: 1, files: WRONG.slice(0, 1) });
  const outline = async (number: number) => (await ask('Outline', { id, number })).data.outline;
  expect(await outline(1)).toMatchObject({ problem: null, readable: true, errorCount: 0, warningCount: 0, messages: [], comments: [] });
  const wrong = await outline(2);
  expect(wrong.lines).toHaveLength(28);
  expect(wrong.lines.flatMap((line: any) => line.messages.map((m: any) => [line.section, line.name, m.code, m.line]))).toEqual([['rules', 'Needs a same-day review', 'UNDEFINED_REFERENCE', 95]]);
  expect(wrong.lines.find((line: any) => line.name === 'Needs a same-day review').comments).toEqual([{ line: 93, where: 'before', text: '// Agreed with the author on 2 December: swelling counts on its own.' }]);
  expect(await outline(3)).toBeNull();
  await pool.query("UPDATE file_text SET text = NULL WHERE text LIKE 'ppl 2%'");
  expect(await outline(1)).toBeNull();
});

it('says why a draft cannot be made', async () => {
  const ask = await start();
  const refusal = async (variables: object) => (await ask('NewDraft', { name: 'A', ...variables })).errors![0]!.message;
  expect(await refusal({ name: ' ', files: FILES })).toBe('Give the draft a name.');
  expect(await refusal({})).toBe('A draft needs files, or a submission with all of its texts.');
  expect(await refusal({ submission: '00000000-0000-0000-0000-000000000000' })).toBe('There is no such submission.');
  expect(await refusal({ files: [FILES[1]] })).toBe('A draft needs its PPL file. Such a file starts with ppl and a number.');
  expect(await rows()).toBe(0);
});
