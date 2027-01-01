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
 * Which expected results an author gave when Prism first showed the result of a patient (SUBMIT R-SUB-13). Only
 * digests are held. What is not remembered counts as written after.
 * ponytail: in memory, the last 10,000. After a restart a patient can be "first" once more; a table would close that.
 */
export class FirstSeen {
  private readonly first = new Map<string, string>();

  constructor(private readonly max = 10_000) {}

  remember(id: string, patient: PatientInput): void {
    const key = patientKey(id, patient);
    if (this.first.has(key)) return;
    if (this.first.size >= this.max) this.first.delete(this.first.keys().next().value!);
    this.first.set(key, expectsKey(patient));
  }

  /** True when these expected results, at least one, are the ones given before the first result. */
  cameFirst(id: string, patient: PatientInput): boolean {
    return patient.expects.length > 0 && this.first.get(patientKey(id, patient)) === expectsKey(patient);
  }
}
