import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import type { Pool } from 'pg';
import { checkFiles } from '../check';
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
beforeEach(() => pool.query('TRUNCATE test, submission_file, submission, file_text'));
afterEach(() => servers.splice(0).forEach((server) => server.close()));
afterAll(async () => { await pool?.end(); jest.restoreAllMocks(); });

async function start(over: Partial<ServiceParts> = {}, maxBytes?: number) {
  const server = await createServer({ store: new Store(pool, maxBytes === undefined ? {} : { maxBytes }), runCheck: real, runJob: realJob, libraryBuild: 'build-1', ...over });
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
  expect((await ask('Submission', { id: submission.id })).data).toEqual({ libraryBuild: 'build-1', submission: { ...submission, libraryBuild: 'build-1' } });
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
  const big = await ask('Check', { files: [{ name: 'a', text: 'x'.repeat(2_097_152) }] });
  expect([big.status, big.errors]).toEqual([413, [{ message: 'These files are larger than 2 MB together.' }]]);
  const long = await ask('Check', { files: [{ name: 'n'.repeat(201), text: '' }] });
  expect(long.errors![0]!.message).toBe('A file name is longer than 200 characters.');
  const lines = await ask('Check', { files: [{ name: 'a', text: '\n'.repeat(15_000) }, { name: 'b', text: '\n'.repeat(5_001) }] });
  expect(lines.errors![0]!.message).toBe('These files have 20,001 lines together. At most 20,000 can be submitted.');
  expect((await ask('Submit', { files: [{ name: 'n'.repeat(201), text: '' }], authorName: 'A' })).errors![0]!.message).toBe('A file name is longer than 200 characters.');
  expect(check).not.toHaveBeenCalled();
  await ask('Check', { files: [{ name: 'a', text: '\n'.repeat(20_000) }] });
  expect(check).toHaveBeenCalledTimes(1);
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
    const submit = async (files: object[]) => (await ask('Submit', { files, authorName: 'A' })).data.submit.submission.id as string;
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
