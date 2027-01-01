import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import type { CheckResult } from './check';
import type { SubmittedFile } from './files';
import type { Job, JOBS } from './jobs';

export class CheckTimeout extends Error {
  constructor(ms: number) { super(`The check took longer than ${ms / 1000} seconds and was stopped.`); }
}
export class CheckCrashed extends Error {
  constructor() { super('The check failed. The file was not saved.'); }
}
export class TooBusy extends Error {
  constructor() { super('Too many checks are running. Try again in a moment.'); }
}

const AT_ONCE = 2;
const WAITING = 20;
let running = 0;
const waiting: (() => void)[] = [];

export interface RunOptions {
  readonly timeoutMs?: number;
  readonly workerFile?: string;
}

export const runCheck = (files: readonly SubmittedFile[], options: RunOptions = {}): Promise<CheckResult> => runJob('checkFiles', [files], options);

/**
 * Runs one of `JOBS` in a worker of its own, so that no file can block the service, use up its memory or end it
 * (SUBMIT R-SUB-19).
 */
export async function runJob<J extends Job>(job: J, args: Parameters<(typeof JOBS)[J]>, options: RunOptions = {}): Promise<ReturnType<(typeof JOBS)[J]>> {
  if (running >= AT_ONCE) {
    if (waiting.length >= WAITING) throw new TooBusy();
    // The one that ends hands its place over, so `running` stays as it is.
    await new Promise<void>((resolve) => waiting.push(resolve));
  } else running += 1;
  try {
    return await inWorker({ job, args }, options.timeoutMs ?? 10_000, options.workerFile ?? join(__dirname, 'worker.js'));
  } finally {
    const next = waiting.shift();
    if (next) next();
    else running -= 1;
  }
}

async function inWorker<T>(workerData: object, timeoutMs: number, workerFile: string): Promise<T> {
  const worker = new Worker(workerFile, { workerData, resourceLimits: { maxOldGenerationSizeMb: 256 }, stdout: true, stderr: true });
  let timer: NodeJS.Timeout | undefined;
  try {
    return await new Promise<T>((resolve, reject) => {
      timer = setTimeout(() => reject(new CheckTimeout(timeoutMs)), timeoutMs);
      worker.once('message', resolve);
      worker.once('error', (error: NodeJS.ErrnoException) => {
        // The name only: a message could hold text of the file.
        console.error(`check failed: ${error.code ?? error.name}`);
        reject(new CheckCrashed());
      });
      worker.once('exit', () => reject(new CheckCrashed()));
    });
  } finally {
    clearTimeout(timer);
    await worker.terminate();
  }
}
