import type { Pool } from 'pg';
import { Drafts } from '../drafts';
import { Store } from '../store';
import { testPool } from './database';

let pool: Pool;
beforeAll(async () => { pool = await testPool(); });
beforeEach(() => pool.query('TRUNCATE draft_file, draft_change, draft, test, submission_file, submission, file_text'));
afterAll(() => pool?.end());

const DOCUMENT = { name: 'knee.txt', text: '\ufeffOne\r\n\r\nThree, with no ending' };
const CASE = { name: 'knee.pplcase', text: 'case "one"' };
const plan = (text: string) => ({ name: 'knee.ppl', text: `ppl 2\n${text}` });
const made = (options?: ConstructorParameters<typeof Store>[1]) => {
  const store = new Store(pool, options);
  return { store, drafts: new Drafts(pool, store) };
};
const textOf = async (drafts: Drafts, id: string, at: number | null = null, name = 'knee.ppl') => (await drafts.get(id, at))?.files.find((f) => f.name === name)?.text;
const count = async (table: string) => Number((await pool.query(`SELECT count(*) FROM ${table}`)).rows[0].count);
const start = (drafts: Drafts) => drafts.create('Knee', [CASE, DOCUMENT, plan('a')], null);

it('gives back exactly what was written, the plan first', async () => {
  const { drafts } = made();
  const draft = await start(drafts);
  expect(draft).toMatchObject({ name: 'Knee', number: 1, from: null, files: [{ ...plan('a'), kind: 'ppl' }, { ...DOCUMENT, kind: 'document' }, { ...CASE, kind: 'case' }] });
  expect(draft.changedAt).toBeInstanceOf(Date);
  expect(await drafts.get(draft.id)).toEqual(draft);
  const { files: _, ...summary } = draft;
  expect(await drafts.list()).toEqual([summary]);
  expect(await drafts.get('no-such')).toBeNull();
  expect(await drafts.get(draft.id, 9)).toBeNull();
});

it('keeps the earlier text with each change, and a document once', async () => {
  const { drafts } = made();
  const { id } = await start(drafts);
  expect(await drafts.change(id, 1, [plan('b'), DOCUMENT])).toMatchObject({ saved: true, number: 2 });
  await drafts.change(id, 2, [{ name: 'knee.txt', text: null }]);
  await drafts.change(id, 3, [{ name: 'other.txt', text: 'Other' }]);
  expect((await drafts.get(id))!.files.map((f) => f.name)).toEqual(['knee.ppl', 'other.txt', 'knee.pplcase']);
  expect((await drafts.get(id, 2))!.files.map((f) => f.name)).toEqual(['knee.ppl', 'knee.txt', 'knee.pplcase']);
  expect(await textOf(drafts, id, 1)).toBe('ppl 2\na');
  expect((await drafts.earlier(id)).map((e) => [e.number, e.files])).toEqual([[3, ['knee.txt']], [2, ['knee.ppl']], [1, ['knee.ppl', 'knee.pplcase', 'knee.txt']]]);
  // a, b, the document, the test and the other document.
  expect(await count('file_text')).toBe(5);
});

it('makes no earlier text of a change that changes nothing', async () => {
  const { drafts } = made();
  const { id } = await start(drafts);
  expect(await drafts.change(id, 1, [plan('a'), { name: 'never.txt', text: null }])).toMatchObject({ saved: true, number: 1 });
  expect(await drafts.earlier(id)).toEqual([]);
});

it('saves only one of two changes to the same text', async () => {
  const { drafts } = made();
  const { id } = await start(drafts);
  const both = await Promise.all([drafts.change(id, 1, [plan('mine')]), drafts.change(id, 1, [plan('theirs')])]);
  expect(both.map((answer) => answer!.saved).sort()).toEqual([false, true]);
  expect(both.map((answer) => answer!.number)).toEqual([2, 2]);
  expect(await textOf(drafts, id)).toBe(both[0]!.saved ? 'ppl 2\nmine' : 'ppl 2\ntheirs');
});

it('keeps a PPL file one while its first line is being typed', async () => {
  const { drafts } = made();
  const { id } = await start(drafts);
  await drafts.change(id, 1, [{ name: 'knee.ppl', text: '' }]);
  expect((await drafts.get(id))!.files[0]).toEqual({ name: 'knee.ppl', text: '', kind: 'ppl' });
});

it.each([
  ['a second PPL file', [{ name: 'b.ppl', text: 'ppl 2' }], "This plan has several PPL files. The builder can't open it yet."],
  ['a part instead of a plan', [{ name: 'knee.ppl', text: 'ppl 2 part "A"' }], "This plan has several PPL files. The builder can't open it yet."],
  ['no PPL file', [{ name: 'knee.ppl', text: null }], 'A draft needs its PPL file. Such a file starts with ppl and a number.'],
  ['a name of nothing', [{ name: ' ', text: 'x' }], 'A file needs a name.'],
  ['a name twice', [plan('b'), plan('c')], 'Two files have the same name.'],
  ['what is not text', [plan('b\u0000')], '"knee.ppl" holds characters that are not text, so it cannot be kept.'],
  ['half a character', [plan('b\ud800')], '"knee.ppl" holds characters that are not text, so it cannot be kept.'],
  ['too many lines', [plan('\n'.repeat(20_001))], /^These files have 20,00\d lines together/],
  ['too much', [{ name: 'a.txt', text: 'x'.repeat(2_097_152) }], 'These files are larger than 2 MB together.'],
])('refuses %s and keeps the draft as it was', async (_, edits, message) => {
  const { drafts } = made();
  const draft = await start(drafts);
  await expect(drafts.change(draft.id, 1, edits)).rejects.toThrow(message);
  expect(await drafts.get(draft.id)).toEqual(draft);
});

it('keeps the newest 200 earlier texts and the last one of each hour', async () => {
  const { drafts } = made();
  const { id } = await start(drafts);
  const write = async (from: number, to: number) => {
    for (let n = from; n < to; n += 1) await drafts.change(id, n, n === 4 ? [{ name: 'knee.txt', text: 'Changed on the first day' }] : [plan(`${n + 1}`)]);
  };
  // Ten in one hour, ten in the next, and the rest now.
  await write(1, 20);
  await pool.query("UPDATE draft_change SET created_at = '2026-12-30T10:59:59Z' WHERE number <= 10");
  await pool.query("UPDATE draft_change SET created_at = '2026-12-30T11:00:01Z' WHERE number > 10");
  await write(20, 221);
  const numbers = (await drafts.earlier(id)).map((e) => e.number);
  expect(numbers).toHaveLength(202);
  expect(numbers.slice(-3)).toEqual([21, 20, 10]);
  expect(await textOf(drafts, id, 20)).toBe('ppl 2\n20');
  expect(await textOf(drafts, id, 10)).toBe('ppl 2\n10');
  expect(await textOf(drafts, id, 10, 'knee.txt')).toBe('Changed on the first day');
  expect(await textOf(drafts, id, 9)).toBeUndefined();
  // Plan texts 221 to 20 and 10, the changed document and the test. The first document is gone.
  expect(await count('file_text')).toBe(205);
  for (const number of numbers) expect((await drafts.get(id, number))!.files).toHaveLength(3);
}, 60_000);

it('removes a draft with its texts, but none that something else holds', async () => {
  const { store, drafts } = made();
  const saved = await store.save({ library: 'Knee', version: '1', authorName: 'A', libraryBuild: 'b', files: [{ ...plan('a'), role: 'plan' }, { ...CASE, role: 'case' }] });
  const one = await drafts.create('One', [CASE, DOCUMENT, plan('a')], saved.id);
  const two = await drafts.create('Two', [DOCUMENT, plan('two')], null);
  await drafts.change(one.id, 1, [plan('only here')]);
  expect(one.from).toEqual({ id: saved.id, library: 'Knee', version: '1', number: 1 });
  expect(await drafts.remove(one.id)).toBe(true);
  expect(await drafts.remove(one.id)).toBe(false);
  expect(await drafts.change(one.id, 2, [plan('late')])).toBeNull();
  expect((await pool.query('SELECT text FROM file_text ORDER BY text')).rows.map((r) => r.text).sort()).toEqual([CASE.text, 'ppl 2\na', 'ppl 2\ntwo', DOCUMENT.text].sort());
  expect(await store.get(saved.id)).toEqual(saved);
  expect(await textOf(drafts, two.id, null, 'knee.txt')).toBe(DOCUMENT.text);
});

it('keeps a text away that an operator removed', async () => {
  const { drafts } = made();
  const { id } = await start(drafts);
  await pool.query("UPDATE file_text SET text = NULL WHERE text = 'case \"one\"'");
  expect(await textOf(drafts, id, null, CASE.name)).toBeNull();
  // The rest can still be worked on.
  expect(await drafts.change(id, 1, [plan('b')])).toMatchObject({ saved: true });
  await expect(drafts.change(id, 2, [{ name: 'again.pplcase', text: CASE.text }])).rejects.toThrow('An operator removed the text of "again.pplcase"');
  expect(await drafts.change(id, 2, [{ name: CASE.name, text: null }])).toMatchObject({ saved: true });
  await drafts.remove(id);
  await expect(drafts.create('Again', [plan('a'), CASE], null)).rejects.toThrow('An operator removed');
});

it('counts drafts and their earlier texts toward a room of their own', async () => {
  const { drafts, store } = made({ maxBytes: 3_000, maxSubmissions: 1 });
  const submission = { library: 'K', version: '1', authorName: 'A', libraryBuild: 'b', files: [{ ...DOCUMENT, role: 'document' as const }] };
  const { id } = await drafts.create('Knee', [plan('a')], null);
  await expect(drafts.create('Another', [plan('a')], null)).rejects.toThrow('There is no room');
  await drafts.change(id, 1, [plan('b'.repeat(1_200))]);
  await expect(drafts.change(id, 2, [plan('c'.repeat(1_200))])).rejects.toThrow('There is no room for more drafts.');
  expect((await drafts.get(id))!.number).toBe(2);
  // Full drafts do not stand in the way of a submission, nor the other way round.
  await store.save(submission);
  await expect(store.save(submission)).rejects.toThrow('There is no room for new submissions.');
  expect(await drafts.change(id, 2, [plan('d')])).toMatchObject({ saved: true });
  expect(await drafts.remove(id)).toBe(true);
  expect(await count('file_text')).toBe(1);
});
