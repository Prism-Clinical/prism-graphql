import { checkFiles } from './check';
import { compareResults, compareTexts, takeTests } from './compare';

/** What runs in a worker: everything that reads or runs a text from outside. */
export const JOBS = { checkFiles, compareTexts, compareResults, takeTests };
export type Job = keyof typeof JOBS;
