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

const WAITING = 20;

/** Lets so many run at a time. The others wait for their turn. */
class Places {
  private readonly waiting: (() => void)[] = [];
  constructor(private free: number) {}
  async run<T>(work: () => Promise<T>): Promise<T> {
    if (this.free === 0) {
      if (this.waiting.length >= WAITING) throw new TooBusy();
      // The one that ends hands its place over, so `free` stays as it is.
      await new Promise<void>((resolve) => this.waiting.push(resolve));
    } else this.free -= 1;
    try {
      return await work();
    } finally {
      const next = this.waiting.shift();
      if (next) next();
      else this.free += 1;
    }
  }
}
const places = new Places(2);
const slowPlace = new Places(1);

export interface RunOptions {
  readonly timeoutMs?: number;
  readonly workerFile?: string;
  /** For a slow job: only one of these runs at a time, so that a place stays free for every other check. */
  readonly oneAtATime?: boolean;
}

export const runCheck = (files: readonly SubmittedFile[], options: RunOptions = {}): Promise<CheckResult> => runJob('checkFiles', [files], options);

/**
 * Runs one of `JOBS` in a worker of its own, so that no file can block the service, use up its memory or end it
 * (SUBMIT R-SUB-19).
 */
export async function runJob<J extends Job>(job: J, args: Parameters<(typeof JOBS)[J]>, options: RunOptions = {}): Promise<ReturnType<(typeof JOBS)[J]>> {
  const work = () => places.run(() => inWorker<ReturnType<(typeof JOBS)[J]>>({ job, args }, options.timeoutMs ?? 10_000, options.workerFile ?? join(__dirname, 'worker.js')));
  return options.oneAtATime ? slowPlace.run(work) : work();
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
