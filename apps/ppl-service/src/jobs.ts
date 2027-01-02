import { checkFiles } from './check';
import { compareResults, compareTexts, takeTests } from './compare';
import { formOf, patientFile, tryPatient } from './form';
import { outlineOf } from './outline';

/** What runs in a worker: everything that reads or runs a text from outside. */
export const JOBS = { checkFiles, compareTexts, compareResults, takeTests, formOf, tryPatient, patientFile, outlineOf };
export type Job = keyof typeof JOBS;
