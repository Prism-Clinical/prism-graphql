/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.1 (SPEC R-FIX-3, test T12): every record accounted for.
 *
 * For one evidence item, every record the run was given appears exactly once: used, contributed to unknown,
 * or set aside with a reason. Nothing is decided here. Each line is read from what the stages already decided
 * for this item (S1 history, S3 admission, S4 selection, S5 classes, S6 materiality and evidence), so the
 * accounting can never disagree with the result it explains, and it changes no result.
 *
 * A record is a revision, or one variant of a revision that was sent with two different contents (`NodeRef`).
 * The same bytes sent twice are one record. A record with no readable key or revision has no reference, so it
 * is listed apart, by its place in the input.
 */
import { quote } from './quote';
import { compareCodePoints } from './s1/resolve';
import type { NodeRef, RetractionRef, RevisionRef, S1Result, UndeclaredField } from './s1/types';
import type { SelectionResult } from './s4/types';
import { compareNodes } from './s6/base';
import type { QueryEvidenceResult } from './s6/evidence';

/**
 * Why a record is set aside: one closed list, with the one text that is printed for each (card P6.1 [MC]).
 * The first seventeen are the reasons of SPEC R-FIX-3. Several have no giver yet: `settledByAnswer` (P6.7),
 * `notTheLatest` and `notTheFirst` (P6.7b), the three time reasons (TIME section 9.1), `enteredInError` and
 * `cancelled` (P6.7m). The last three are not in R-FIX-3's list, and the engine cannot account for every
 * record without them.
 */
export const ACCOUNT_REASONS = {
  wrongEpisode: 'wrong episode',
  wrongEncounter: 'wrong encounter',
  kindNotAdmitted: 'kind not admitted',
  sourceNotDeclared: 'source not declared',
  codeNotInValueSet: 'code not in the value set',
  amended: 'amended',
  retracted: 'retracted',
  unauthorizedAmendment: 'unauthorized amendment',
  indeterminate: 'indeterminate',
  settledByAnswer: 'settled by an answer',
  notTheLatest: 'not the latest',
  notTheFirst: 'not the first',
  tooEarly: 'too early',
  beforeTheEvent: 'before the event',
  notFromBeforeThisEpisode: 'not from before this episode',
  enteredInError: 'entered in error',
  cancelled: 'cancelled',
  /** Another record type or another patient: the item never reads it. */
  otherTypeOrPatient: 'not a record of this type for this patient',
  /** A correction that is refused for a reason other than its author: it names another key, patient or record type. */
  invalidAmendment: 'invalid amendment',
  /** A record that could not be judged, where no reading of it could have changed the item's result. */
  couldNotChangeResult: 'could not change the result',
} as const;
export type AccountReason = keyof typeof ACCOUNT_REASONS;

/**
 * `copies` is how many of the records sent this line stands for: 1, or more when the same record was sent more
 * than once. A record that was read is one line for each different content. A record that was never read (an
 * undeclared source, another record type or patient) is one line for its reference, whatever its copies hold,
 * because nothing read them. So the copies of all lines and the records listed apart are the records sent (T12).
 */
export type AccountEntry =
  /** `notJudged` (card P6.2a): the item has an undecided part, so no record of it is used or counted as unknown. */
  | { readonly record: NodeRef; readonly copies: number; readonly status: 'used' | 'contributedToUnknown' | 'notJudged'; readonly reason: null }
  | { readonly record: NodeRef; readonly copies: number; readonly status: 'setAside'; readonly reason: AccountReason };

/**
 * One withdrawal that was sent, and what it did (card P6.2a). `removed`: its record is withdrawn. `noEffect`: the
 * record was already replaced, refused or not of this item. `refused`: it is not allowed, and the record is kept.
 * `inDoubt`: it left its record in doubt. `notRead`: it names no record that can be read, or its source is not
 * one the item declares. `reason` is the stage's own word for it, and null when the withdrawal was applied.
 */
export interface WithdrawalLine {
  readonly withdrawal: RetractionRef;
  readonly outcome: 'removed' | 'noEffect' | 'refused' | 'inDoubt' | 'notRead';
  readonly reason: string | null;
}

export interface ItemAccounting {
  /** The evidence item. */
  readonly query: string;
  /** Every record with a reference, once, in `NodeRef` order. */
  readonly accounting: readonly AccountEntry[];
  /** Records with no readable key or revision, or that cannot be held: by place in the input. They are never read as "no". */
  readonly unidentified: readonly { readonly inputIndex: number; readonly reason: string }[];
  /** Fields outside the record model, with their record. They are kept and never read. */
  readonly unrecognizedFields: readonly { readonly record: NodeRef; readonly fields: readonly UndeclaredField[] }[];
  /** Every withdrawal with an identity, once, by source and id. A refused one is here and nowhere else in the result. */
  readonly withdrawals: readonly WithdrawalLine[];
  /** Withdrawals with no readable identity, by place in the input. */
  readonly unidentifiedWithdrawals: readonly { readonly inputIndex: number; readonly reason: string }[];
  /** Above zero only when the whole rule of the item is undecided: no stage ran, and this many records were sent and not read. */
  readonly recordsNotRead: number;
  /** As `recordsNotRead`, for the withdrawals that were sent: none of them was read either. */
  readonly withdrawalsNotRead: number;
}

const id = (n: NodeRef): string => quote([n.revision.source, n.revision.localId, n.revision.revision, n.digest ?? null]);
const sameRef = (a: RevisionRef, b: RevisionRef): boolean => a.source === b.source && a.localId === b.localId && a.revision === b.revision;
const setAside = (record: NodeRef, reason: AccountReason, copies: number): AccountEntry => ({ record, copies, status: 'setAside', reason });

/** INTERNAL. The accounting of one item, from the results of its own evaluation. */
/** The accounting of an item whose whole rule is undecided: no stage ran, so nothing can be said of any record. */
export const accountForUnread = (query: string, records: number, withdrawals: number): ItemAccounting => ({ query, accounting: [], unidentified: [], unrecognizedFields: [], withdrawals: [], unidentifiedWithdrawals: [], recordsNotRead: records, withdrawalsNotRead: withdrawals });

/**
 * INTERNAL. The accounting of one item, from the results of its own evaluation. `result` is null for an item
 * with an undecided criterion (card P6.2a): the stages up to selection ran, so what they set aside is set aside,
 * and every other record is `notJudged`.
 */
export function accountFor(query: string, sources: readonly string[], s1: S1Result, s4: SelectionResult, result: QueryEvidenceResult | null): ItemAccounting {
  const stepB = result?.trace.stepB;
  const known = result?.evidence.status === 'Known';
  const used = new Set(result?.evidence.status === 'Known' ? result.evidence.supportingEvidenceIds.map(id) : []);
  const entries: AccountEntry[] = [];
  const unrecognizedFields: { record: NodeRef; fields: UndeclaredField[] }[] = [];

  for (const key of s1.keys) {
    const sameKey = (k: { readonly key: { readonly source: string; readonly localId: string } }): boolean => k.key.source === key.key.source && k.key.localId === key.key.localId;
    const selection = s4.keys.find(sameKey);
    const base = stepB?.stepA.keys.find(sameKey);
    const material = stepB?.records.find(sameKey)?.material ?? false;
    if (!selection || (stepB && !base)) throw new Error('invariant: every key of S1 is a key of S4 and of the base result');

    /** A current record of the key, by what the later stages made of the key. */
    const current = (record: NodeRef, copies: number): AccountEntry => {
      const setAside = (r: NodeRef, reason: AccountReason): AccountEntry => ({ record: r, copies, status: 'setAside', reason });
      const unjudged = (): AccountEntry => (material ? { record, copies, status: 'contributedToUnknown', reason: null } : setAside(record, 'couldNotChangeResult'));
      const judged = stepB !== undefined && base !== undefined;
      switch (selection.status) {
        case 'Selected':
          if (!judged) return { record, copies, status: 'notJudged', reason: null };
          if (base.role === 'NonInformative') {
            // Under policy version '1' it disagrees with another record, so it is a record of the unknown (P6.3).
            const disagrees = stepB.stepA.baseCauses.some((c) => c.cause === 'Conflicting' && c.refs.some((r) => id(r) === id(record)));
            return disagrees ? { record, copies, status: 'contributedToUnknown', reason: null } : setAside(record, 'indeterminate');
          }
          if (base.role === 'Unclassified') return unjudged();
          // Supporting or refuting. With a known result it is one of the records the result names; otherwise
          // it is a record of an unknown: it disagrees with another, or a gap could hold the other answer.
          if (known && !used.has(id(record))) throw new Error('invariant: with a known result, every supporting or refuting record is named by it');
          return { record, copies, status: known ? 'used' : 'contributedToUnknown', reason: null };
        case 'Unresolved':
          return judged ? unjudged() : { record, copies, status: 'notJudged', reason: null };
        case 'Inadmissible': {
          const p = selection.possibilities.find((x) => x.kind === 'node' && id(x.node) === id(record));
          const rules = p && p.kind === 'node' && 'rules' in p ? p.rules : undefined;
          // One reason for a record: the first that applies, in this order.
          if (rules?.episode.outcome === 'DoesNotMatch') return setAside(record, 'wrongEpisode');
          if (rules?.encounter.outcome === 'DoesNotMatch') return setAside(record, 'wrongEncounter');
          if (rules?.assertionKind.outcome === 'DoesNotMatch') return setAside(record, 'kindNotAdmitted');
          throw new Error('invariant: an inadmissible record fails a rule of admission');
        }
        case 'OutOfDomain':
          return setAside(record, 'codeNotInValueSet');
        default:
          throw new Error(`invariant: a key with status ${selection.status} has no current record`);
      }
    };

    for (const revision of key.revisions) {
      for (const variant of revision.variants) {
        const record: NodeRef = revision.variants.length > 1 ? { revision: revision.ref, digest: variant.digest } : { revision: revision.ref };
        const fields = new Map(variant.occurrences.flatMap((o) => o.undeclaredFields).map((f) => [quote([f.path, f.value]), f])); // ponytail: the same field sent with its members in another order is listed twice
        if (fields.size > 0) unrecognizedFields.push({ record, fields: [...fields.values()] });
        const copies = variant.occurrences.length;
        if (revision.state === 'superseded') entries.push(setAside(record, 'amended', copies));
        else if (revision.state === 'retracted') entries.push(setAside(record, 'retracted', copies));
        else if (revision.state === 'outOfEnvelope') entries.push(setAside(record, 'otherTypeOrPatient', copies));
        else if (revision.state === 'rejected') {
          const unauthorized = s1.rejections.some((r) => r.item.kind === 'revision' && sameRef(r.item.ref, revision.ref) && r.reason === 'Unauthorized');
          entries.push(setAside(record, unauthorized ? 'unauthorizedAmendment' : 'invalidAmendment', copies));
        } else entries.push(current(record, copies));
      }
    }
  }
  // Never evaluated: a source the item does not declare, or a key that no record of this type and patient has.
  // S1 lists one occurrence for each copy sent from an undeclared source, and it reads none of them, so no
  // digest tells copies apart. One entry for a reference accounts for every copy sent under it.
  const outside = new Map<string, { ref: RevisionRef; copies: number }>();
  for (const o of s1.outsideEnvelope) {
    if (o.kind !== 'revision') continue;
    const line = outside.get(id({ revision: o.ref })) ?? { ref: o.ref, copies: 0 };
    line.copies += 1;
    outside.set(id({ revision: o.ref }), line);
  }
  for (const { ref, copies } of outside.values()) entries.push(setAside({ revision: ref }, sources.includes(ref.source) ? 'otherTypeOrPatient' : 'sourceNotDeclared', copies));
  entries.sort((a, b) => compareNodes(a.record, b.record));
  const twice = entries.find((e, i) => i > 0 && id(entries[i - 1]!.record) === id(e.record));
  if (twice) throw new Error(`invariant: the record ${id(twice.record)} is accounted for twice`);
  // Every withdrawal that was sent (card P6.2a). S1 lists each one from a declared source with what it did; one
  // from another source, or for a key no record of this item has, was never evaluated.
  const withdrawals: WithdrawalLine[] = s1.retractions.map(({ ref, effect }): WithdrawalLine => {
    if (effect.kind === 'Removed') return { withdrawal: ref, outcome: 'removed', reason: null };
    if (effect.kind === 'NoEffect') return { withdrawal: ref, outcome: 'noEffect', reason: effect.reason };
    if (effect.kind === 'Rejected') return { withdrawal: ref, outcome: 'refused', reason: effect.reason };
    if (effect.kind === 'Defect') return { withdrawal: ref, outcome: 'inDoubt', reason: effect.reason };
    return { withdrawal: ref, outcome: 'notRead', reason: `Unattributable:${effect.cause}` };
  });
  const listed = new Set(withdrawals.map((w) => quote([w.withdrawal.source, w.withdrawal.id])));
  for (const o of s1.outsideEnvelope) {
    if (o.kind !== 'retraction' || listed.has(quote([o.ref.source, o.ref.id]))) continue;
    listed.add(quote([o.ref.source, o.ref.id]));
    withdrawals.push({ withdrawal: o.ref, outcome: 'notRead', reason: sources.includes(o.ref.source) ? 'NoRecordOfThisItem' : 'SourceNotDeclared' });
  }
  withdrawals.sort((a, b) => compareCodePoints(a.withdrawal.source, b.withdrawal.source) || compareCodePoints(a.withdrawal.id, b.withdrawal.id));
  return {
    query,
    accounting: entries,
    unidentified: s1.unidentified.filter((u) => u.kind === 'revision').map(({ inputIndex, reason }) => ({ inputIndex, reason })),
    unrecognizedFields: unrecognizedFields.sort((a, b) => compareNodes(a.record, b.record)),
    withdrawals,
    unidentifiedWithdrawals: s1.unidentified.filter((u) => u.kind === 'retraction').map(({ inputIndex, reason }) => ({ inputIndex, reason })),
    recordsNotRead: 0,
    withdrawalsNotRead: 0,
  };
}
