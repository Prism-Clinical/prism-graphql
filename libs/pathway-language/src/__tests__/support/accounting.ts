/**
 * EXPERIMENTAL, NONCLINICAL. Test T12 (SPEC R-FIX-3, card P6.1), worked out from the input alone: for one evidence
 * item, the records used, the records that contributed to unknown and the records set aside are exactly the
 * records the run was given, each once.
 */
import type { ItemAccounting } from '../../account';
import { oldForm } from '../../s1/payload';

const isObject = (v: unknown): v is { readonly [k: string]: unknown } => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/** What is wrong with the accounting of one item; empty when every record given is there once. */
export function t12Problems(revisions: readonly unknown[], item: ItemAccounting): string[] {
  const problems: string[] = [];
  const refOf = (r: unknown): string | null => (isObject(r) && isObject(r['key']) && text(r['key']['source']) && text(r['key']['localId']) && text(r['revision']) ? JSON.stringify([r['key']['source'], r['key']['localId'], r['revision']]) : null);
  const given = (oldForm(revisions) as unknown[]).map(refOf);
  const apart = new Set(item.unidentified.map((u) => u.inputIndex));
  const listed = item.accounting.map((e) => JSON.stringify([e.record.revision.source, e.record.revision.localId, e.record.revision.revision, e.record.digest ?? null]));
  if (new Set(listed).size !== listed.length) problems.push('a record is accounted for twice');
  const accounted = new Set(item.accounting.map((e) => JSON.stringify([e.record.revision.source, e.record.revision.localId, e.record.revision.revision])));
  // The numbers (T12): the copies of the lines of a reference are the records sent under it.
  const count = (refs: readonly (string | null)[]) => refs.reduce((m, ref) => (ref === null ? m : m.set(ref, (m.get(ref) ?? 0) + 1)), new Map<string, number>());
  const sent = count(given.filter((_, index) => !apart.has(index)));
  const lines = new Map<string, number>();
  for (const e of item.accounting) {
    const ref = JSON.stringify([e.record.revision.source, e.record.revision.localId, e.record.revision.revision]);
    if (!Number.isInteger(e.copies) || e.copies < 1) problems.push(`the line of ${ref} stands for ${e.copies} records`);
    lines.set(ref, (lines.get(ref) ?? 0) + e.copies);
  }
  for (const [ref, n] of sent) if (lines.has(ref) && lines.get(ref) !== n) problems.push(`${n} record(s) were sent as ${ref} and the accounting counts ${lines.get(ref)}`);
  given.forEach((ref, index) => {
    if (ref === null && !apart.has(index)) problems.push(`the record at ${index} has no reference and is not listed apart`);
    if (ref !== null && !apart.has(index) && !accounted.has(ref)) problems.push(`the record ${ref} at ${index} is not accounted for`);
  });
  const real = new Set(given.filter((ref, index) => ref !== null && !apart.has(index)));
  for (const ref of accounted) if (!real.has(ref)) problems.push(`the accounting holds ${ref}, which the run was not given`);
  for (const index of apart) if (index < 0 || index >= given.length) problems.push(`no record was given at ${index}`);
  for (const e of item.accounting) if ((e.status === 'setAside') !== (e.reason !== null)) problems.push('a reason goes with a record set aside, and only with one');
  return problems;
}
