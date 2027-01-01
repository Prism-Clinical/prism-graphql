import type { Pool } from 'pg';
import { Store, StoreFull, type NewSubmission } from '../store';
import { testPool } from './database';

let pool: Pool;
beforeAll(async () => { pool = await testPool(); });
beforeEach(() => pool.query('TRUNCATE submission_file, submission, file_text'));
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

it('lists the latest submission of each library, and all of one', async () => {
  const store = new Store(pool);
  await store.save(input());
  const second = await store.save(input());
  const other = await store.save(input({ library: 'Cough' }));
  expect((await store.listPlans()).map((p) => p.id)).toEqual([other.id, second.id]);
  expect((await store.listSubmissions('Knee')).map((p) => p.number)).toEqual([2, 1]);
  expect(await store.listSubmissions('nothing')).toEqual([]);
});

it('refuses a save that passes the limit, and keeps nothing of it', async () => {
  const store = new Store(pool, { maxBytes: 100 });
  await store.save(input());
  await expect(store.save(input({ files: [{ name: 'a', role: 'document', text: 'x'.repeat(101) }] }))).rejects.toThrow(StoreFull);
  expect([await count('file_text'), await count('submission'), await count('submission_file')]).toEqual([2, 1, 2]);
});

it('keeps a removed text removed', async () => {
  const store = new Store(pool);
  const saved = await store.save(input());
  await pool.query('UPDATE file_text SET text = NULL WHERE sha256 = $1', [saved.files[1]!.sha256]);
  expect((await store.get(saved.id))!.files[1]!.text).toBeNull();
  expect((await store.save(input())).files[1]!.text).toBeNull();
});

it('knows no submission for an id that is none', async () => {
  const store = new Store(pool);
  expect(await store.get('nonsense')).toBeNull();
  expect(await store.get('00000000-0000-4000-8000-000000000000')).toBeNull();
});
