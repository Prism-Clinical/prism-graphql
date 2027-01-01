/**
 * EXPERIMENTAL, NONCLINICAL. P6.11, SPEC R-FIX-6: a question only where its evidence matters to a finding or a
 * recommendation, and a disagreement question always. Off until P6.8.
 *
 * GAP: the three kinds of disagreement, and settling the records by answering, come with P6.3, P6.5 and P6.7.
 * Until then a disagreement is the `Conflicting` cause, and that is what is tested here.
 */
import { experimentalQueryNeed, type QueryNeedInput } from '../index';
import { alwaysAsked, questionsOnlyWhereTheyMatter } from '../need';
import { COMPLETE, CTX, pkg, query, rev, snap, source } from './support/s6-records';
import { recommendation } from './text/support';

// "q" reads only what the patient reported, and "k" only what a clinician documented, so one record can settle "k" and leave "q" open.
const Q = query('q', 'pv', { kinds: "'PatientReport'" });
const K = query('k', 'kv');
const K_FALSE = rev('k1', { assertion: 'Denied' });
const report = (id: string, assertion: string, from: string) => rev(id, { assertion, assertionKind: 'PatientReport' }, from);
const DISAGREE = [report('r1', 'Affirmed', 's1'), report('r2', 'Denied', 's2')];
const COVERED = snap([{ ...COMPLETE, appliesTo: { snapshot: 'snap-3' } }], [], 'snap-3');

const need = (program: { applicability?: string; statements: string[] }, revisions: unknown[] = [], on = true) => {
  questionsOnlyWhereTheyMatter.on = on;
  try {
    return experimentalQueryNeed({ package: pkg(source(program)), query: 'q', revisions, retractions: [], snapshot: COVERED, ...CTX } as QueryNeedInput).need;
  } finally {
    questionsOnlyWhereTheyMatter.on = false;
  }
};

const USES = recommendation('R', { indicated: 'indicated when "pv"' });
const SITUATIONS: [string, { applicability?: string; statements: string[] }, unknown[]][] = [
  ['applicability is false', { applicability: 'applicability "scope": false', statements: [Q, USES] }, []],
  ['the indication is already false', { statements: [Q, K, recommendation('R', { indicated: 'indicated when "kv" and "pv"' })] }, [K_FALSE]],
  ['nothing uses the evidence', { statements: [Q] }, []],
];

test('the switch is off until P6.8', () => expect(questionsOnlyWhereTheyMatter).toEqual({ on: false }));

describe.each(SITUATIONS)('when %s', (_name, program, revisions) => {
  test('no question for unknown evidence; off, the question is asked as before', () => {
    expect(need(program, revisions)).toEqual({ kind: 'none' });
    expect(need(program, revisions, false)).toMatchObject({ kind: 'evidence', causes: expect.not.arrayContaining(['Conflicting']) });
  });
  test('records that disagree still give the question', () => {
    expect(need(program, [...revisions, ...DISAGREE])).toMatchObject({ kind: 'evidence', causes: ['Conflicting'] });
  });
});

test('a question where the evidence matters, and for `A or not A` with A unknown', () => {
  expect(need({ statements: [Q, USES] })).toMatchObject({ kind: 'evidence' });
  expect(need({ statements: [Q, `finding "F": "pv" or not "pv" label 'x'`] })).toMatchObject({ kind: 'evidence' });
});

test('the exception is stated in one place, by cause', () => {
  expect(alwaysAsked(['Missing', 'Conflicting'])).toBe(true);
  expect(alwaysAsked(['Missing', 'Unavailable'])).toBe(false);
});
