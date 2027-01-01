import { createHash } from 'node:crypto';
import type { PatientInput } from './form';

/** Order and a repeated or empty answer make no other patient. */
const inOrder = (items: readonly (readonly string[])[]): string[] => [...new Set(items.map((item) => JSON.stringify(item)))].sort();
const digest = (value: unknown): string => createHash('sha256').update(JSON.stringify(value)).digest('base64');
const patientKey = (id: string, { answers, unread }: PatientInput): string => {
  const last = new Map(answers.map(({ fact, answer }) => [fact, answer]));
  return digest([id.toLowerCase(), inOrder([...last].filter(([, answer]) => answer !== 'nothing')), inOrder(unread.map((u) => [u.recordType, u.source]))]);
};
const expectsKey = ({ expects }: PatientInput): string => digest(inOrder(expects.map((e) => [e.rule, e.value])));

/**
 * Which expected results an author gave when the form first showed the result of a patient on a submission (SUBMIT
 * R-SUB-13). Only digests are held, and nothing is forgotten to make room: what is not known is never "first".
 * ponytail: in memory, so nothing is known about a submission that is older than this process. A table would know.
 */
export class FirstSeen {
  private readonly first = new Map<string, string>();

  constructor(private readonly since = new Date(), private readonly max = 100_000) {}

  remember(id: string, patient: PatientInput): void {
    const key = patientKey(id, patient);
    if (!this.first.has(key) && this.first.size < this.max) this.first.set(key, expectsKey(patient));
  }

  /** True only when these expected results, at least one, are known to be the ones given before the first result. */
  cameFirst({ id, createdAt }: { readonly id: string; readonly createdAt: Date }, patient: PatientInput): boolean {
    return createdAt > this.since && patient.expects.length > 0 && this.first.get(patientKey(id, patient)) === expectsKey(patient);
  }
}
