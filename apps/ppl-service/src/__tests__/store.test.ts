import type { Pool } from 'pg';
import { Store, StoreFull, TestsChanged, TextRemoved, VersionFinished, type NewSubmission } from '../store';
import { testPool } from './database';

let pool: Pool;
beforeAll(async () => { pool = await testPool(); });
beforeEach(() => pool.query('TRUNCATE draft_file, draft_change, draft, test, submission_file, submission, file_text'));
afterAll(() => pool?.end());

const DOCUMENT = '\ufeffOne\r\n\r\nThree, with no ending';
const input = (over: Partial<NewSubmission> = {}): NewSubmission => ({
  library: 'Knee', version: '0.3', authorName: 'An author', libraryBuild: 'abc',
  files: [{ name: 'knee.ppl', role: 'plan', text: 'ppl 2' }, { name: 'knee.txt', role: 'document', text: DOCUMENT }],
  ...over,
});
const count = async (table: string) => Number((await pool.query(`SELECT count(*) FROM ${table}`)).rows[0].count);

it('gives back exactly what was saved', async () => {
  const store = new Store(pool);
  const saved = await store.save(input());
  expect(saved).toMatchObject({ library: 'Knee', version: '0.3', number: 1, authorName: 'An author', libraryBuild: 'abc' });
  expect(saved.files.map((f) => [f.name, f.role, f.text])).toEqual([['knee.ppl', 'plan', 'ppl 2'], ['knee.txt', 'document', DOCUMENT]]);
  expect(await store.get(saved.id)).toEqual(saved);
});

it('numbers the submissions of one version, also when they are saved at the same moment', async () => {
  const store = new Store(pool);
  const saved = await Promise.all(Array.from({ length: 10 }, () => store.save(input())));
  expect(saved.map((s) => s.number).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect((await store.save(input({ version: '0.4' }))).number).toBe(1);
  expect(await count('file_text')).toBe(2);
});

it('lists every submission, newest first, and all of one library', async () => {
  const store = new Store(pool);
  const first = await store.save(input());
  const other = await store.save(input({ library: 'Cough' }));
  const stranger = await store.save(input({ authorName: 'A stranger' }));
  expect((await store.list()).map((p) => p.id)).toEqual([stranger.id, other.id, first.id]);
  expect((await store.list('Knee')).map((p) => [p.number, p.authorName])).toEqual([[2, 'A stranger'], [1, 'An author']]);
  expect(await store.list('nothing')).toEqual([]);
});

it('lists the newest 200', async () => {
  const store = new Store(pool);
  await pool.query("INSERT INTO submission (library, version, number, author_name, library_build) SELECT 'Many', '1', n, 'A', 'b' FROM generate_series(1, 205) n");
  expect(await store.list()).toHaveLength(200);
  expect((await store.list('Many'))[0]!.number).toBe(205);
});

it('counts the file names, so that the same text under long names fills the limit too', async () => {
  const store = new Store(pool, { maxBytes: 5_000 });
  const named = (letter: string) => input({ files: Array.from({ length: 10 }, (_, i) => ({ name: `${letter}${i}`.padEnd(200, 'n'), role: 'document' as const, text: 'same' })) });
  await store.save(named('a'));
  await expect(store.save(named('b'))).rejects.toThrow(StoreFull);
  expect(await count('submission')).toBe(1);
});

it('refuses more submissions than it may hold', async () => {
  const store = new Store(pool, { maxSubmissions: 2 });
  await store.save(input());
  await store.save(input());
  await expect(store.save(input())).rejects.toThrow(StoreFull);
  expect(await count('submission')).toBe(2);
});

it('refuses a save that passes the limit, and keeps nothing of it', async () => {
  const store = new Store(pool, { maxBytes: 600 });
  await store.save(input());
  await expect(store.save(input({ files: [{ name: 'a', role: 'document', text: 'x'.repeat(301) }] }))).rejects.toThrow(StoreFull);
  expect([await count('file_text'), await count('submission'), await count('submission_file')]).toEqual([2, 1, 2]);
});

it('keeps a removed text removed', async () => {
  const store = new Store(pool);
  const saved = await store.save(input());
  await pool.query('UPDATE file_text SET text = NULL WHERE sha256 = $1', [saved.files[1]!.sha256]);
  expect((await store.get(saved.id))!.files[1]!.text).toBeNull();
  await expect(store.save(input())).rejects.toThrow('An operator removed the text of "knee.txt", so it cannot be saved again. Nothing was saved.');
  expect(await count('submission')).toBe(1);
});

it('knows no submission for an id that is none', async () => {
  const store = new Store(pool);
  expect(await store.get('nonsense')).toBeNull();
  expect(await store.get('00000000-0000-4000-8000-000000000000')).toBeNull();
});

it('keeps one text for a finished version', async () => {
  const store = new Store(pool);
  const first = await store.save(input());
  const other = await store.save(input({ files: [{ name: 'knee.ppl', role: 'plan', text: 'ppl 2 other' }] }));
  expect(await store.finished('Knee', '0.3')).toBeNull();
  expect(await store.finish(first.id, 'Bo')).toMatchObject({ id: first.id, finishedBy: 'Bo', finishedAt: expect.any(Date) });
  expect(await store.finished('Knee', '0.3')).toMatchObject({ id: first.id, number: 1 });
  const refusal = 'Version 0.3 of this plan is finished, with submission 1, so its text cannot change any more. Raise the version in the plan.';
  await expect(store.finish(other.id, 'Bo')).rejects.toThrow(refusal);
  await expect(store.finish(first.id, 'Bo')).rejects.toThrow(VersionFinished);
  const [plan, document] = input().files;
  await expect(store.save(input({ files: [{ ...plan!, text: 'ppl 2 ' }, document!] }))).rejects.toThrow(refusal);
  await expect(store.save(input({ files: [plan!, { ...document!, text: 'Other' }] }))).rejects.toThrow(refusal);
  await expect(store.save(input({ files: [plan!, { ...document!, name: 'other.txt' }] }))).rejects.toThrow(refusal);
  await expect(store.save(input({ files: [plan!] }))).rejects.toThrow(refusal);
  expect(await count('submission')).toBe(2);
  // The same text with more test patients, in another order and under another file name, is still the same text.
  expect(await store.save(input({ files: [document!, { ...plan!, name: 'again.ppl' }, { name: 'a', role: 'case', text: 'case "a"' }] }))).toMatchObject({ number: 3, finishedBy: null });
  expect(await store.save(input({ version: '0.4', files: [{ ...plan!, text: 'ppl 2 new' }] }))).toMatchObject({ number: 1 });
});

it('finishes nothing that is not there', async () => {
  const store = new Store(pool);
  expect(await store.finish('nonsense', 'Bo')).toBeNull();
  const { id, files } = await store.save(input());
  await pool.query('UPDATE file_text SET text = NULL WHERE sha256 = $1', [files[0]!.sha256]);
  expect(await store.finish(id, 'Bo')).toBeNull();
});

const test = (name: string, text: string) => ({ name, text });

it('keeps the cases of a submission as its tests, and not among its files', async () => {
  const store = new Store(pool);
  const saved = await store.save(input({ files: [...input().files, { name: 'a.pplcase', role: 'case', text: 'case "a"' }] }));
  expect(saved.files.map((f) => f.name)).toEqual(['knee.ppl', 'knee.txt']);
  expect(saved.tests).toEqual([{ id: expect.any(String), name: 'a.pplcase', origin: 'file', text: 'case "a"', authorName: null, createdAt: expect.any(Date), takenFrom: null }]);
  expect(await store.get(saved.id)).toEqual(saved);
});

it('adds tests in their order, and the same text once', async () => {
  const store = new Store(pool);
  const { id } = await store.save(input());
  await store.addTests(id, 0, [test('z', 'case "z"'), test('a', 'case "a"')], 'file', 'Bo');
  await store.addTests(id, 2, [test('again', 'case "z"')], 'file', 'Bo');
  expect((await store.get(id))!.tests.map((t) => t.name)).toEqual(['z', 'a']);
  expect((await store.get(id))!.tests[0]!.authorName).toBe('Bo');
});

it('keeps nothing when somebody else added tests since the check', async () => {
  const store = new Store(pool);
  const { id } = await store.save(input());
  const both = await Promise.allSettled([store.addTests(id, 0, [test('a', 'case "a"')], 'file', 'Bo'), store.addTests(id, 0, [test('b', 'case "b"')], 'file', 'Bo')]);
  expect(both.map((r) => r.status).sort()).toEqual(['fulfilled', 'rejected']);
  expect(both.find((r) => r.status === 'rejected')).toMatchObject({ reason: expect.any(TestsChanged) });
  expect(await count('test')).toBe(1);
});

it('removes a test, keeps who did it, and lets the same text come back', async () => {
  const store = new Store(pool);
  const { id, tests: [a] } = await store.save(input({ files: [...input().files, { name: 'a.pplcase', role: 'case', text: 'case "a"' }] }));
  const other = await store.save(input());
  expect(await store.removeTest(other.id, a!.id, 'Bo')).toBe(false);
  expect(await store.removeTest(id, 'nonsense', 'Bo')).toBe(false);
  expect(await store.removeTest(id, a!.id, 'Bo')).toBe(true);
  expect(await store.removeTest(id, a!.id, 'Cy')).toBe(false);
  expect(await store.get(id)).toMatchObject({ tests: [], removedTests: [{ id: a!.id, text: 'case "a"', removedBy: 'Bo', removedAt: expect.any(Date) }], testChanges: 2 });
  await store.addTests(id, 2, [test('a', 'case "a"')], 'file', 'Bo');
  expect(await store.get(id)).toMatchObject({ tests: [{ name: 'a' }], removedTests: [{ name: 'a.pplcase' }] });
});

it('keeps nothing when one test was removed and another added since the check', async () => {
  const store = new Store(pool);
  const { id } = await store.save(input());
  await store.addTests(id, 0, [test('a', 'case "a"')], 'file', 'Bo');
  const { tests, testChanges } = (await store.get(id))!;
  await store.removeTest(id, tests[0]!.id, 'Bo');
  await store.addTests(id, 2, [test('b', 'case "b"')], 'file', 'Bo');
  await expect(store.addTests(id, testChanges, [test('c', 'case "c"')], 'file', 'Bo')).rejects.toThrow(TestsChanged);
});

it('counts tests towards the limit', async () => {
  const store = new Store(pool, { maxBytes: 1000 });
  const { id } = await store.save(input());
  await expect(store.addTests(id, 0, [test('a', `case "${'x'.repeat(600)}"`)], 'file', 'Bo')).rejects.toThrow(StoreFull);
  expect([await count('test'), await count('file_text')]).toEqual([0, 2]);
});

it('does not say that a removed test was saved', async () => {
  const store = new Store(pool);
  const { id } = await store.save(input());
  await store.addTests(id, 0, [test('a', 'case "a"')], 'file', 'Bo');
  await pool.query("UPDATE file_text SET text = NULL WHERE text = 'case \"a\"'");
  await expect(store.addTests(id, 1, [test('b', 'case "b"'), test('again', 'case "a"')], 'file', 'Bo')).rejects.toThrow(TextRemoved);
  expect(await count('test')).toBe(1);
});
