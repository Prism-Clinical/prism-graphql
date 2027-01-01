import { parentPort, workerData } from 'node:worker_threads';
import { JOBS } from './jobs';

const { job, args } = workerData as { job: keyof typeof JOBS; args: unknown[] };
parentPort!.postMessage((JOBS[job] as (...args: unknown[]) => unknown)(...args));
