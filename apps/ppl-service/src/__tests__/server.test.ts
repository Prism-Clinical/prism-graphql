import { readFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import type { Pool } from 'pg';
import { checkFiles } from '../check';
import { CheckCrashed, CheckTimeout, runCheck, TooBusy } from '../run-check';
import { createServer, type ServiceParts } from '../server';
import { Store } from '../store';
import { testPool } from './database';

const fixture = (name: string) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');
const FILES = [{ name: 'knee.ppl', text: fixture('knee.ppl') }, { name: 'knee.txt', text: fixture('knee.txt') }];
const WRONG = [{ name: 'knee.ppl', text: FILES[0]!.text.replace('"Has an open wound" or', '"Has an open wnd" or') }, FILES[1]!];
const real: ServiceParts['runCheck'] = (files) => runCheck(files, { workerFile: join(__dirname, '../../dist/worker.js') });

let pool: Pool;
const servers: Server[] = [];
const written: string[] = [];
beforeAll(async () => {
  pool = await testPool();
  for (const method of ['log', 'info', 'warn', 'error'] as const) jest.spyOn(console, method).mockImplementation((...args) => { written.push(args.join(' ')); });
});
beforeEach(() => pool.query('TRUNCATE submission_file, submission, file_text'));
afterEach(() => servers.splice(0).forEach((server) => server.close()));
afterAll(async () => { await pool?.end(); jest.restoreAllMocks(); });

async function start(over: Partial<ServiceParts> = {}, maxBytes?: number) {
  const server = await createServer({ store: new Store(pool, maxBytes === undefined ? {} : { maxBytes }), runCheck: real, libraryBuild: 'build-1', ...over });
  servers.push(server);
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/graphql`;
  return async (query: string, variables: object = {}, headers: Record<string, string> = { 'Content-Type': 'application/json' }) => {
    const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ query, variables }) });
    return { status: response.status, ...((await response.json()) as object) } as { status: number; data: any; errors?: { message: string; extensions?: object }[] };
  };
}
const SUBMIT = 'mutation ($files: [FileInput!]!, $authorName: String!) { submit(files: $files, authorName: $authorName) { submission { id number library version authorName createdAt } check { canSave messages { code line } } } }';
const CHECK = 'query ($files: [FileInput!]!) { check(files: $files) { canSave } }';
const GET = 'query ($id: ID!) { libraryBuild submission(id: $id) { libraryBuild files { name role text } check { canSave rules { name } documents { citedByNone } } } }';
const rows = async () => Number((await pool.query('SELECT count(*) FROM file_text')).rows[0].count);

it('saves a plan and gives it back with the same check', async () => {
  const ask = await start();
  const { submission } = (await ask(SUBMIT, { files: FILES, authorName: ' An author ' })).data.submit;
  expect(submission).toMatchObject({ number: 1, library: 'Knee pain after a fall', version: '0.3', authorName: 'An author' });
  expect(new Date(submission.createdAt).toISOString()).toBe(submission.createdAt);
  const { data } = await ask(GET, { id: submission.id });
  expect(data.libraryBuild).toBe('build-1');
  expect(data.submission.files).toEqual([{ ...FILES[0], role: 'plan' }, { ...FILES[1], role: 'document' }]);
  expect(data.submission.check).toMatchObject({ canSave: true, documents: [{ citedByNone: [1, 3, 9] }] });
  expect((await ask('{ plans { id } }')).data.plans).toEqual([{ id: submission.id }]);
  expect((await ask('query ($l: String!) { submissions(library: $l) { number } }', { l: submission.library })).data.submissions).toEqual([{ number: 1 }]);
});

it('keeps nothing of a plan with an error', async () => {
  const ask = await start();
  expect((await ask(SUBMIT, { files: WRONG, authorName: 'A' })).data.submit).toEqual({ submission: null, check: { canSave: false, messages: [{ code: 'UNDEFINED_REFERENCE', line: 95 }] } });
  expect(await rows()).toBe(0);
});

it('shows a plan whose text was removed, without a check', async () => {
  const ask = await start();
  const { id } = (await ask(SUBMIT, { files: FILES, authorName: 'A' })).data.submit.submission;
  await pool.query("UPDATE file_text SET text = NULL WHERE text LIKE 'Knee pain%'");
  const { submission } = (await ask(GET, { id })).data;
  expect(submission).toMatchObject({ check: null, files: [{ name: 'knee.ppl' }, { name: 'knee.txt', text: null }] });
});

it('refuses a name that is blank or too long', async () => {
  const ask = await start();
  expect((await ask(SUBMIT, { files: FILES, authorName: ' ' })).errors).toEqual([{ message: 'Enter your name.', extensions: { code: 'REFUSED' } }]);
  expect((await ask(SUBMIT, { files: FILES, authorName: 'x'.repeat(201) })).errors![0]!.message).toBe('The name is longer than 200 characters.');
});

it('refuses too many files and too much text before any check runs', async () => {
  const check = jest.fn(async (files: Parameters<typeof checkFiles>[0]) => checkFiles(files));
  const ask = await start({ runCheck: check });
  expect((await ask(CHECK, { files: Array.from({ length: 65 }, (_, i) => ({ name: `${i}`, text: '' })) })).errors![0]!.message).toBe('There are 65 files. At most 64 can be submitted together.');
  const big = await ask(CHECK, { files: [{ name: 'a', text: 'x'.repeat(2_097_152) }] });
  expect([big.status, big.errors]).toEqual([413, [{ message: 'These files are larger than 2 MB together.' }]]);
  expect(check).not.toHaveBeenCalled();
});

it.each([new CheckTimeout(), new CheckCrashed(), new TooBusy()])('tells the author: %s', async (error) => {
  const ask = await start({ runCheck: () => Promise.reject(error) });
  expect((await ask(CHECK, { files: FILES })).errors).toEqual([{ message: error.message, extensions: { code: 'REFUSED' } }]);
});

it('tells the author when there is no room', async () => {
  const ask = await start({}, 10);
  expect((await ask(SUBMIT, { files: FILES, authorName: 'A' })).errors![0]!.message).toBe('There is no room for new submissions. Ask an operator.');
});

it('says nothing about any other failure', async () => {
  const ask = await start({ runCheck: () => Promise.reject(new Error('password=hunter2')) });
  const answer = await ask(CHECK, { files: FILES });
  expect(answer.errors).toEqual([{ message: 'Something went wrong.', extensions: { code: 'INTERNAL_SERVER_ERROR' } }]);
  expect(written.join('\n')).not.toContain('hunter2');
});

it('answers only requests that a page of another site cannot make', async () => {
  const ask = await start();
  const answer = await ask(CHECK, { files: FILES }, { 'Content-Type': 'text/plain' });
  expect(answer.status).toBeGreaterThanOrEqual(400);
  expect(answer.data).toBeUndefined();
});

it('has written no text of a file to the console', () => {
  expect(written.join('\n')).not.toMatch(/knee|wound|swell/i);
});
