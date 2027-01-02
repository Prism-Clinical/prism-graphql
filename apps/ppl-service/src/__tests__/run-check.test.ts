import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkFiles } from '../check';
import { CheckCrashed, CheckTimeout, runCheck, runJob, TooBusy } from '../run-check';

const fixture = (name: string) => join(__dirname, 'fixtures', name);
const worker = (name: string) => fixture(`workers/${name}.cjs`);
const REAL = join(__dirname, '../../dist/worker.js');
const KNEE = [{ name: 'knee.ppl', text: readFileSync(fixture('knee.ppl'), 'utf8') }, { name: 'knee.txt', text: readFileSync(fixture('knee.txt'), 'utf8') }];

let logged: jest.SpyInstance;
beforeEach(() => { logged = jest.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => logged.mockRestore());

it('gives what checkFiles gives', async () => {
  expect(await runCheck(KNEE, { workerFile: REAL })).toEqual(checkFiles(KNEE));
});

it('stops a check that does not end, and the next one runs', async () => {
  const started = Date.now();
  await expect(runCheck(KNEE, { timeoutMs: 200, workerFile: worker('loops') })).rejects.toThrow(CheckTimeout);
  expect(Date.now() - started).toBeLessThan(3000);
  expect((await runCheck(KNEE, { workerFile: REAL })).canSave).toBe(true);
});

it.each(['throws', 'fills-memory', 'says-nothing'])('survives a worker that %s, and logs nothing of the file', async (name) => {
  await expect(runCheck(KNEE, { workerFile: worker(name) })).rejects.toThrow(CheckCrashed);
  expect(JSON.stringify(logged.mock.calls)).not.toContain('secret');
});

it('refuses the 23rd of 23 checks at once, and ends the others', async () => {
  const all = await Promise.allSettled(Array.from({ length: 23 }, () => runCheck([], { workerFile: worker('echoes') })));
  expect(all.slice(0, 22).every((r) => r.status === 'fulfilled')).toBe(true);
  expect(all[22]).toMatchObject({ status: 'rejected', reason: expect.any(TooBusy) });
  expect(await runCheck([], { workerFile: worker('echoes') })).toEqual([]);
});

it('says that it is busy before the one who waits gives up, and the others keep their turn', async () => {
  const slow = [1, 2].map(() => runCheck([], { timeoutMs: 1000, workerFile: worker('loops') }).catch(() => {}));
  const started = Date.now();
  const last = runCheck([], { workerFile: worker('echoes') });
  await expect(runCheck([], { timeoutMs: 300, answerMs: 600, workerFile: worker('echoes') })).rejects.toThrow(TooBusy);
  expect(Date.now() - started).toBeLessThan(900);
  expect(await last).toEqual([]);
  await Promise.all(slow);
  expect(await Promise.all([1, 2, 3].map(() => runCheck([], { workerFile: worker('echoes') })))).toEqual([[], [], []]);
});

it('does not begin what can no longer be answered in time', async () => {
  await expect(runCheck([], { timeoutMs: 300, answerMs: 200, workerFile: worker('echoes') })).rejects.toThrow(TooBusy);
});

it('leaves a place free beside slow jobs, which run one at a time', async () => {
  const slow = [1, 2].map(() => runJob('checkFiles', [KNEE], { timeoutMs: 700, oneAtATime: true, workerFile: worker('loops') }));
  const started = Date.now();
  const ended = Promise.allSettled(slow).then(() => Date.now() - started);
  await runCheck([], { workerFile: worker('echoes') });
  expect(Date.now() - started).toBeLessThan(700);
  expect(await ended).toBeGreaterThanOrEqual(1400);
});
