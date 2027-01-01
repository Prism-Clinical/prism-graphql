import { checkFiles } from './check';
import { compareResults, compareTexts, takeTests } from './compare';
import { formOf, patientFile, tryPatient } from './form';

/** What runs in a worker: everything that reads or runs a text from outside. */
export const JOBS = { checkFiles, compareTexts, compareResults, takeTests, formOf, tryPatient, patientFile };
export type Job = keyof typeof JOBS;
