/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.40: what an allergy list says about one drug (VOCAB R-ALG-3; FLEX R-FLEX-10).
 *
 * The expected values are two tables written by hand from the card: what one entry is, and what two entries give.
 * Neither is worked out by a function that could share a mistake with the code.
 *
 * Two points the card leaves open are not decided here. Each is marked OPEN.
 */
import { absent, malformed, present, type Field } from '../../index';
import { checkAllergy, type AllergyCheck, type AllergyEntry, type EntryWas } from '../../select/allergy';

type About = 'listed' | 'none-known' | 'another' | 'unreadable';
const ABOUT: readonly About[] = ['listed', 'none-known', 'another', 'unreadable'];

const entry = (about: About, clinicalStatus: Field<string> = present('active'), verificationStatus: Field<string> = present('confirmed')): AllergyEntry =>
  Object.freeze({ about, clinicalStatus, verificationStatus });
const bad = malformed({ number: '7' });

const listed = entry('listed');
const noneKnown = entry('none-known');
const another = entry('another');
const unreadable = entry('unreadable');
const refuted = (about: About) => entry(about, present('active'), present('refuted'));

const COMPLETE = true;
const INCOMPLETE = false;

type Verdict = 'stopped' | 'clear' | readonly string[];
/** The check without its entries: its state, or its causes when it is not known. */
const verdict = ({ entries: _entries, ...rest }: AllergyCheck): unknown => rest;
const says = (v: Verdict): unknown => (typeof v === 'string' ? { state: v } : { state: 'unknown', causes: v });

const orders = <T>(items: readonly T[]): T[][] =>
  items.length === 0 ? [[]] : items.flatMap((item, i) => orders([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));

describe('the examples of the card', () => {
  it.each<[string, AllergyEntry[], boolean, Verdict]>([
    ['listed', [listed], COMPLETE, 'stopped'],
    ['listed and unconfirmed', [entry('listed', present('active'), present('unconfirmed'))], COMPLETE, 'stopped'],
    ['listed with no verification status', [entry('listed', present('active'), absent)], COMPLETE, 'stopped'],
    ['listed, read incomplete', [listed], INCOMPLETE, 'stopped'],
    ['listed, and one unreadable', [listed, unreadable], COMPLETE, 'stopped'],
    ['listed, and none known', [listed, noneKnown], COMPLETE, ['Conflicting']],
    ['listed, and none known, read incomplete', [listed, noneKnown], INCOMPLETE, ['Conflicting', 'InsufficientEvidence']],
    ['none known', [noneKnown], COMPLETE, 'clear'],
    ['none known beside another', [noneKnown, another], COMPLETE, 'clear'],
    ['none known beside a refuted listed entry', [noneKnown, refuted('listed')], COMPLETE, 'clear'],
    ['none known, read incomplete', [noneKnown], INCOMPLETE, ['InsufficientEvidence']],
    ['none known, and one unreadable', [noneKnown, unreadable], COMPLETE, ['Invalid']],
    ['none known, inactive', [entry('none-known', present('inactive'))], COMPLETE, ['Missing']],
    ['none known, no verification status', [entry('none-known', present('active'), absent)], COMPLETE, ['Missing']],
    ['listed, refuted', [refuted('listed')], COMPLETE, ['Missing']],
    ['listed, inactive', [entry('listed', present('inactive'))], COMPLETE, ['Missing']],
    ['another', [another], COMPLETE, ['Missing']],
    ['no entries', [], COMPLETE, ['Missing']],
    ['no entries, read incomplete', [], INCOMPLETE, ['InsufficientEvidence']],
  ])('%s', (_name, entries, readComplete, expected) => {
    for (const order of orders(entries)) expect(verdict(checkAllergy(order, readComplete))).toEqual(says(expected));
  });
});

// What one entry is. Rows: clinicalStatus. Columns: verificationStatus.
const CLINICAL: { readonly [word: string]: Field<string> } = {
  active: present('active'), inactive: present('inactive'), resolved: present('resolved'), absent, malformed: bad,
};
const VERIFICATION: { readonly [word: string]: Field<string> } = {
  unconfirmed: present('unconfirmed'), confirmed: present('confirmed'), refuted: present('refuted'), absent, malformed: bad,
};
/**
 * OPEN 1: the card calls an entry about another substance 'another', and an entry that is inactive or refuted
 * 'set-aside'. It does not say which word an entry gets that is both. The check is the same with either word.
 */
const EITHER = 'another or set-aside';
type Cell = EntryWas | typeof EITHER;
const [s, c, a, o, M, I, e] = ['stops', 'clears', 'set-aside', 'another', 'Missing', 'Invalid', EITHER] as const;
const ONE_ENTRY: { readonly [K in About]: { readonly [clinical: string]: readonly Cell[] } } = {
  //                      unconfirmed, confirmed, refuted, absent, malformed
  listed: {
    active: /*    */ [s, s, a, s, I],
    inactive: /*  */ [a, a, a, a, a],
    resolved: /*  */ [a, a, a, a, a],
    absent: /*    */ [M, M, a, M, I],
    malformed: /* */ [I, I, a, I, I],
  },
  'none-known': {
    active: /*    */ [c, c, a, M, I],
    inactive: /*  */ [a, a, a, a, a],
    resolved: /*  */ [a, a, a, a, a],
    absent: /*    */ [M, M, a, M, I],
    malformed: /* */ [I, I, a, I, I],
  },
  another: {
    active: /*    */ [o, o, e, o, o],
    inactive: /*  */ [e, e, e, e, e],
    resolved: /*  */ [e, e, e, e, e],
    absent: /*    */ [o, o, e, o, o],
    malformed: /* */ [o, o, e, o, o],
  },
  unreadable: {
    active: /*    */ [I, I, a, I, I],
    inactive: /*  */ [a, a, a, a, a],
    resolved: /*  */ [a, a, a, a, a],
    absent: /*    */ [I, I, a, I, I],
    malformed: /* */ [I, I, a, I, I],
  },
};

const EVERY = ABOUT.flatMap((about) =>
  Object.keys(CLINICAL).flatMap((clinical) =>
    Object.keys(VERIFICATION).map((verification, column) => ({
      name: `${about}, ${clinical}, ${verification}`,
      about,
      entry: entry(about, CLINICAL[clinical]!, VERIFICATION[verification]!),
      is: ONE_ENTRY[about][clinical]![column]!,
    })),
  ),
);
type Case = (typeof EVERY)[number];

/** For the check, an entry that is set aside and one about another substance are the same: neither says anything. */
type Weight = 'stops' | 'clears' | 'nothing' | 'Missing' | 'Invalid';
const weight = ({ is }: Case): Weight => (is === 'set-aside' || is === 'another' || is === EITHER ? 'nothing' : is);

// One entry alone: [read complete, read incomplete].
const ALONE: { readonly [K in Weight]: readonly [Verdict, Verdict] } = {
  stops: ['stopped', 'stopped'],
  clears: ['clear', ['InsufficientEvidence']],
  nothing: [['Missing'], ['InsufficientEvidence']],
  Missing: [['Missing'], ['InsufficientEvidence', 'Missing']],
  Invalid: [['Invalid'], ['InsufficientEvidence', 'Invalid']],
};

// Two entries: [read complete, read incomplete]. Every pair of weights is here once.
const PAIRS: { readonly [pair: string]: readonly [Verdict, Verdict] } = {
  'stops+stops': ['stopped', 'stopped'],
  'stops+clears': [['Conflicting'], ['Conflicting', 'InsufficientEvidence']],
  'stops+nothing': ['stopped', 'stopped'],
  'stops+Missing': ['stopped', 'stopped'],
  'stops+Invalid': ['stopped', 'stopped'],
  'clears+clears': ['clear', ['InsufficientEvidence']],
  'clears+nothing': ['clear', ['InsufficientEvidence']],
  'clears+Missing': [['Missing'], ['InsufficientEvidence', 'Missing']],
  'clears+Invalid': [['Invalid'], ['InsufficientEvidence', 'Invalid']],
  'nothing+nothing': [['Missing'], ['InsufficientEvidence']],
  'nothing+Missing': [['Missing'], ['InsufficientEvidence', 'Missing']],
  'nothing+Invalid': [['Invalid'], ['InsufficientEvidence', 'Invalid']],
  'Missing+Missing': [['Missing'], ['InsufficientEvidence', 'Missing']],
  'Missing+Invalid': [['Invalid', 'Missing'], ['InsufficientEvidence', 'Invalid', 'Missing']],
  'Invalid+Invalid': [['Invalid'], ['InsufficientEvidence', 'Invalid']],
};
const pairOf = (x: Case, y: Case): readonly [Verdict, Verdict] =>
  (PAIRS[`${weight(x)}+${weight(y)}`] ?? PAIRS[`${weight(y)}+${weight(x)}`])!;

/**
 * OPEN 2: an entry that stops the drug, beside a "none known" that is in doubt because a status is missing. The
 * card says that one entry that stops the drug is enough, which gives "stopped", and that "none known" beside it
 * makes the check Conflicting. It does not say whether that holds for a "none known" that clears nothing.
 */
const isOpen = (x: Case, y: Case): boolean =>
  [[x, y], [y, x]].some(([p, q]) => p!.is === 'stops' && q!.about === 'none-known' && q!.is === 'Missing');

describe('one entry, over every mix of substance and status', () => {
  it.each(EVERY.map((one) => [one.name, one] as const))('%s', (_name, one) => {
    const allowed = one.is === EITHER ? ['another', 'set-aside'] : [one.is];
    [COMPLETE, INCOMPLETE].forEach((readComplete, i) => {
      const check = checkAllergy([one.entry], readComplete);
      expect(check.entries).toHaveLength(1);
      expect(allowed).toContain(check.entries[0]);
      expect(verdict(check)).toEqual(says(ALONE[weight(one)][i]!));
    });
  });
});

describe('every pair of entries, in both orders, over every mix of substance and status', () => {
  const pairs = EVERY.flatMap((x) => EVERY.map((y) => [x, y] as const));
  /** The names of the pairs for which `holds` is false. A list, so that a failure names the pairs. */
  const failing = (holds: (x: Case, y: Case, readComplete: boolean) => boolean): string[] =>
    pairs.flatMap(([x, y]) => [COMPLETE, INCOMPLETE].filter((r) => !holds(x, y, r)).map((r) => `${x.name} + ${y.name}, ${r ? 'complete' : 'incomplete'}`)).slice(0, 10);
  const text = (value: unknown) => JSON.stringify(value, (_key, v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));

  it('there are 10,000 of them', () => expect(pairs).toHaveLength(10_000));

  it('the check is the one in the table', () => {
    expect(failing((x, y, r) => isOpen(x, y) || text(verdict(checkAllergy([x.entry, y.entry], r))) === text(says(pairOf(x, y)[r ? 0 : 1])))).toEqual([]);
  });

  it('the order never changes the check, and the entries change places with it', () => {
    expect(
      failing((x, y, r) => {
        const [there, back] = [checkAllergy([x.entry, y.entry], r), checkAllergy([y.entry, x.entry], r)];
        return text(verdict(there)) === text(verdict(back)) && text(there.entries) === text([...back.entries].reverse());
      }),
    ).toEqual([]);
  });

  it('it is clear exactly when the read is complete, an entry clears it, and the other clears it too or says nothing', () => {
    expect(
      failing((x, y, r) => {
        const weights = [weight(x), weight(y)];
        const clear = r && weights.includes('clears') && weights.every((w) => w === 'clears' || w === 'nothing');
        return (checkAllergy([x.entry, y.entry], r).state === 'clear') === clear;
      }),
    ).toEqual([]);
  });

  it('what an entry is does not depend on the entry beside it', () => {
    expect(
      failing((x, y, r) => text(checkAllergy([x.entry, y.entry], r).entries) === text([...checkAllergy([x.entry], COMPLETE).entries, ...checkAllergy([y.entry], COMPLETE).entries])),
    ).toEqual([]);
  });
});

describe('three entries or more', () => {
  const noClinical = entry('listed', absent);
  it.each<[string, AllergyEntry[], boolean, Verdict]>([
    ['all four causes, in alphabetical order', [listed, noneKnown, unreadable, noClinical], INCOMPLETE, ['Conflicting', 'InsufficientEvidence', 'Invalid', 'Missing']],
    ['a conflict keeps the other causes when the read is complete', [listed, noneKnown, unreadable, noClinical], COMPLETE, ['Conflicting', 'Invalid', 'Missing']],
    ['one that stops, beside every kind of doubt', [listed, unreadable, noClinical, another], INCOMPLETE, 'stopped'],
    ['a refuted "none known" makes no conflict', [listed, refuted('none-known'), another], COMPLETE, 'stopped'],
    ['an unreadable "none known" makes no conflict', [listed, entry('none-known', present('active'), bad), another], COMPLETE, 'stopped'],
    ['each cause is named once', [unreadable, unreadable, noClinical, noClinical], COMPLETE, ['Invalid', 'Missing']],
    ['none known, beside entries that say nothing', [noneKnown, another, refuted('listed'), entry('unreadable', present('resolved'))], COMPLETE, 'clear'],
    ['one doubt among them is enough not to clear', [noneKnown, noneKnown, another, noClinical], COMPLETE, ['Missing']],
  ])('%s, in every order', (_name, entries, readComplete, expected) => {
    for (const order of orders(entries)) expect(verdict(checkAllergy(order, readComplete))).toEqual(says(expected));
  });
});

describe('a status that could not be read', () => {
  // The text that arrived is kept for display. It is not the status, whatever it says.
  it.each(['refuted', 'inactive', 'active', 'confirmed'])("a malformed status with the text '%s' is unreadable", (word) => {
    for (const about of ['listed', 'none-known'] as const) {
      expect(checkAllergy([entry(about, malformed(word))], COMPLETE)).toEqual({ entries: ['Invalid'], state: 'unknown', causes: ['Invalid'] });
      expect(checkAllergy([entry(about, present('active'), malformed(word))], COMPLETE)).toEqual({ entries: ['Invalid'], state: 'unknown', causes: ['Invalid'] });
    }
  });

  it('a null that was sent is unreadable, and is not a missing status', () => {
    expect(checkAllergy([entry('listed', present('active'), malformed(null))], COMPLETE)).toEqual({ entries: ['Invalid'], state: 'unknown', causes: ['Invalid'] });
  });
});

describe('with P6.63: the list of one patient, read completely', () => {
  // The two status fields as a DemoAllergy of P6.36 has them: present, absent or malformed.
  const resolved = entry('listed', present('resolved'));
  const activeNoVerification = entry('listed', present('active'), absent);

  it('the drug is stopped, and each entry says what it was, in the order given', () => {
    const list = [resolved, activeNoVerification, another];
    expect(checkAllergy(list, COMPLETE)).toEqual({ entries: ['set-aside', 'stops', 'another'], state: 'stopped' });
    const was = new Map<AllergyEntry, EntryWas>([[resolved, 'set-aside'], [activeNoVerification, 'stops'], [another, 'another']]);
    for (const order of orders(list)) expect(checkAllergy(order, COMPLETE)).toEqual({ entries: order.map((one) => was.get(one)), state: 'stopped' });
  });

  it('without the second entry it is not known, and never clear', () => {
    expect(checkAllergy([resolved, another], COMPLETE)).toEqual({ entries: ['set-aside', 'another'], state: 'unknown', causes: ['Missing'] });
    expect(checkAllergy([another, resolved], COMPLETE)).toEqual({ entries: ['another', 'set-aside'], state: 'unknown', causes: ['Missing'] });
  });
});

it('the list it is given is not changed', () => {
  const list = Object.freeze([unreadable, listed, noneKnown, another]);
  expect(checkAllergy(list, INCOMPLETE)).toEqual({ entries: ['Invalid', 'stops', 'clears', 'another'], state: 'unknown', causes: ['Conflicting', 'InsufficientEvidence', 'Invalid'] });
  expect(list).toEqual([unreadable, listed, noneKnown, another]);
});
