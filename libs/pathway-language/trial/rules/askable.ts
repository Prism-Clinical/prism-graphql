/**
 * Trial, throwaway, nonclinical (P0.11): whether a question about one evidence item is put to the provider, written
 * from the text of R-FIX-1, with R-FIX-4's exception for records that disagree and R-FIX-6's "only if it matters".
 * Two owner points are open, so the caller chooses each way and both are reported. Nothing here chooses.
 */
export type Word = 'missing' | 'conflicting' | 'invalid' | 'inadmissible' | 'indeterminate';
export interface Cause { cause: string; reason: string }
export type Mapped = { word: Word } | 'gap' | 'no word';

/**
 * Each engine cause and reason, and what the R-FIX-1 table calls it. A cause that is not here is not mapped: the
 * caller gets an error, to report. `CellUnknown` and `CellAbsent` are left out on purpose: the spec names neither.
 */
export const TABLE: Record<string, Mapped> = {
  // "No record matches, and coverage is complete"
  'Missing / NoInDomainRecord': { word: 'missing' },
  // "Records disagree, or versions of one record do". Only records that disagree are here; versions wait on point f.
  'Conflicting / AssertionConflict': { word: 'conflicting' },
  // "A matching record has a missing or unreadable field". The engine calls the missing field Missing.
  'Missing / FieldAbsent:assertion': { word: 'invalid' },
  'Invalid / FieldMalformed:assertion': { word: 'invalid' },
  // "Records exist, but from another episode or encounter, or of a kind not admitted"
  'Inadmissible / InadmissibleSeen': { word: 'inadmissible' },
  // "The engine reports this as InsufficientEvidence with reason NonInformativeSeen"
  'InsufficientEvidence / NonInformativeSeen': { word: 'indeterminate' },
  // "InsufficientEvidence caused by coverage is a gap, not indeterminate."
  'InsufficientEvidence / CellIncomplete': 'gap',
  // "a gap: incomplete coverage, a failed source or a rejected item"
  'Unavailable / AcquisitionFailed': 'gap',
  'Invalid / ItemRejected': 'gap',
  // None of the five words describes these. The second is the builder's reading; the card does not give it.
  'Unavailable / TerminologyUnavailable': 'no word',
  'Missing / CorrectionTargetAbsent': 'no word',
};
export const key = (c: Cause) => `${c.cause} / ${c.reason}`;

export interface Options {
  /** R-FIX-6: does the evidence matter to a recommendation or finding for this patient. */
  matters: boolean;
  /** Open owner point: may an answer settle an `invalid` record. */
  invalid: 'answerable' | 'not answerable';
  /** Open point d: records disagree and the same evidence has another cause or a gap. */
  conflictWithOther: 'asked' | 'not asked';
}
export interface Outcome { asked: boolean; question: 'disagreement' | 'ask' | null; correct: string[]; why: string }

/** `settles` is the `ask`'s list, or null if the evidence has no `ask`. */
export function askable(settles: readonly Word[] | null, causes: readonly Cause[], o: Options): Outcome {
  const mapped = causes.map((c) => {
    const m = TABLE[key(c)];
    if (m === undefined) throw new Error(`${key(c)}: the spec gives this cause no word and does not call it a gap`);
    return { name: key(c), m };
  });
  const no = (why: string, correct: string[] = []): Outcome => ({ asked: false, question: null, correct, why });
  const word = (m: Mapped) => (typeof m === 'object' ? m.word : null);
  const disagree = mapped.some((c) => word(c.m) === 'conflicting');
  const others = mapped.filter((c) => word(c.m) !== 'conflicting');

  // R-FIX-4: every disagreement is put to the provider, whatever `settles` lists, with or without an `ask`,
  // and whether or not the evidence matters.
  if (disagree) {
    if (others.length === 0) return { asked: true, question: 'disagreement', correct: [], why: 'the records disagree, and only the provider can settle that' };
    if (o.conflictWithOther === 'asked') return { asked: true, question: 'disagreement', correct: others.map((c) => c.name), why: 'the records disagree; another cause is also present (open point d, taken as: still asked)' };
    return no('the records disagree, but another cause is also present (open point d, taken as: not asked)', others.map((c) => c.name));
  }
  if (settles === null) return no('the evidence has no question written for it', mapped.map((c) => c.name));
  // R-FIX-6: "ask only if the evidence matters".
  if (!o.matters) return no('no answer could change a result for this patient');
  // R-FIX-1: "If a gap exists, or a current cause is not listed in settles, the question is not asked."
  const gaps = mapped.filter((c) => c.m === 'gap');
  if (gaps.length > 0) return no('a gap exists, and an answer never settles a gap', gaps.map((c) => c.name));
  const unlisted = mapped.filter((c) => {
    const w = word(c.m);
    return w === null || !settles.includes(w) || (w === 'invalid' && o.invalid === 'not answerable');
  });
  if (unlisted.length > 0) return no('a current cause is not one the question may settle', unlisted.map((c) => c.name));
  return { asked: true, question: 'ask', correct: [], why: 'every current cause is one the question may settle' };
}
