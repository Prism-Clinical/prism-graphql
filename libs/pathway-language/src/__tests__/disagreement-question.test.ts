/**
 * Card P6.5 (SPEC R-FIX-1, R-FIX-4, T10, T13): a question exists only when an answer can settle the item, and
 * records that disagree are always asked about. Policy version '1' only.
 */
import { COMPLETE, CTX, evidence, fail as failure, pkg, rev, show, snap, source, type J } from './support/s6-records';
import { rDemo } from './support/programs';
import { executeTyped, needTyped } from './support/typed-records';

const ASKS = {
  'an ask that lists conflicting': "ask clinician 'Is it so?' answers 'Affirmed', 'Denied' settles conflicting, missing",
  'an ask that does not list it': "ask clinician 'Is it so?' answers 'Affirmed', 'Denied' settles missing",
  'no ask': null,
} as const;
const program = (ask: string | null) =>
  pkg(
    source({
      statements: [
        [evidence('q').replace("version '0'", "version '1'"), ...(ask ? [`  ${ask}`] : [])].join('\n'),
        'define "pv": "q".value',
        'finding "f.needs": "scope" and "pv"\n  label \'needs the evidence\'',
        'finding "f.free": "scope"\n  label \'does not need it\'',
        Object.values({ ...rDemo(), indicated: 'indicated when "pv"' }).map((line, i) => (i === 0 ? line : `  ${line}`)).join('\n'),
      ],
    }),
  );
const input = (revisions: J[], snapshot = snap()) => ({ revisions, retractions: [], snapshot, ...CTX });
const need = (ask: string | null, revisions: J[], snapshot = snap()) => needTyped(program(ask), 'q', input(revisions, snapshot));
const A = rev('r1');
const D = rev('r2', { assertion: 'Denied' }, 's2');
const N = rev('r7', { assertion: 'Indeterminate' }, 's2');

const listed = (r: ReturnType<typeof need>) => r.disagreement!.records.map((x) => `${show(x.node).replace(/#.*/, '#')} ${x.class}${x.possible ? ` possible:${x.possible.reasons.join()}` : ''}`);
const outputs = (ask: string | null, revisions: J[]) => executeTyped(program(ask), input(revisions)).outputs as J;

describe.each(Object.entries(ASKS))('records that disagree, in a program with %s', (name, ask) => {
  it.each([
    ['established-refuted', [A, D], ['s1/r1@1 Supporting', 's2/r2@1 Refuting']],
    ['established-indeterminate', [A, N], ['s1/r1@1 Supporting', 's2/r7@1 NonInformative']],
    ['refuted-indeterminate', [D, N], ['s2/r2@1 Refuting', 's2/r7@1 NonInformative']],
  ])('%s gives exactly one question, with the kind and the records', (kind, revisions, records) => {
    const r = need(ask, revisions);
    expect(r.queryEvidence.evidence).toMatchObject({ status: 'Unresolved', causes: ['Conflicting'] });
    expect(r.need.kind).toBe('evidence');
    expect(r.disagreement).toMatchObject({ evidence: 'q', kind, possible: false });
    expect(listed(r)).toEqual(records);
    expect(r.cannotAsk).toBeNull();
    // The plan's own question only when its ask lists `conflicting`; an ask for another problem is never borrowed.
    const own = name === 'an ask that lists conflicting';
    expect(r.disagreement).toMatchObject(own ? { from: 'plan', text: 'Is it so?', answers: ['Affirmed', 'Denied'] } : { from: 'default', text: 'The records disagree about: q', answers: ['Yes', 'No', 'Cannot tell'] });

    // Until it is answered, what needs the evidence is not decided, and what does not need it is as for records that agree.
    const o = outputs(ask, revisions);
    const agree = outputs(ask, [A]);
    expect(o['f.needs'].status).toEqual({ value: 'Unknown', causes: ['Conflicting'] });
    expect(o['r.demo'].indication.decision).toEqual({ value: 'Unknown', causes: ['Conflicting'] });
    expect(o['r.demo'].disposition).not.toEqual(agree['r.demo'].disposition);
    expect(agree['f.needs'].status).toEqual({ value: 'True' });
    expect(o['f.free']).toEqual(agree['f.free']);
  });
});

// The order by date is tested on the printed question (try-ppl.test.ts): the records of these tests carry no date.

describe('other causes: a question exists only when an answer can settle all of them (R-FIX-1)', () => {
  const MISSING = ASKS['an ask that does not list it'];
  const OTHER = "ask clinician 'Is it so?' answers 'Affirmed', 'Denied' settles indeterminate";
  const INCOMPLETE = snap([{ ...COMPLETE, sources: ['s1'] }]);

  it('an empty chart with complete coverage gives a question', () => {
    const r = need(MISSING, []);
    expect(r.queryEvidence.evidence).toMatchObject({ causes: ['Missing'] });
    expect([r.need.kind, r.disagreement, r.cannotAsk]).toEqual(['evidence', null, null]);
  });
  it('an incomplete source gives no question and names the source', () => {
    const r = need(MISSING, [], INCOMPLETE);
    expect(r.need).toEqual({ kind: 'none' });
    expect(r.cannotAsk).toEqual({ notSettled: [], gaps: ['cell:s2'] });
  });
  it('Missing with `missing` not listed, or with no ask at all, cannot be asked', () => {
    for (const ask of [OTHER, null]) {
      const r = need(ask, []);
      expect(r.need).toEqual({ kind: 'none' });
      expect(r.cannotAsk).toEqual({ notSettled: ['missing'], gaps: [] });
    }
  });
  it("under policy version '0' nothing changes: the question exists as it always did", () => {
    const r = needTyped(pkg(), 'q', input([], INCOMPLETE));
    expect([r.need.kind, r.disagreement, r.cannotAsk]).toEqual(['evidence', null, null]);
  });
});

describe('a disagreement beside another problem (point d)', () => {
  it('with an incomplete source: the question is asked, and the gap is shown with it, never covered', () => {
    const r = need(ASKS['an ask that lists conflicting'], [rev('r1'), rev('r2', { assertion: 'Denied' })], snap([{ ...COMPLETE, sources: ['s1'] }]));
    expect(r.need.kind).toBe('evidence');
    expect(r.disagreement).toMatchObject({ kind: 'established-refuted', from: 'plan' });
    expect(r.cannotAsk).toEqual({ notSettled: [], gaps: ['cell:s2'] });
  });
  it('with an unreadable record: the question is asked, and the other problem is shown unless the same ask lists it', () => {
    const unreadable = rev('r3', { assertion: undefined }, 's2');
    const r = need(null, [A, D, unreadable]);
    expect(r.disagreement).toMatchObject({ kind: 'established-refuted' });
    expect(r.cannotAsk).toEqual({ notSettled: ['missing'], gaps: [] });
    const listing = need("ask clinician 'Is it so?' answers 'Affirmed', 'Denied' settles conflicting, missing", [A, D, unreadable]);
    expect([listing.disagreement!.from, listing.cannotAsk]).toEqual(['plan', null]);
  });
});

describe('a disagreement that is only possible (point f)', () => {
  it('a record that only might be admitted: Unknown(Conflicting) with its own causes, and one question that marks it', () => {
    const r = need(null, [A, rev('r9', { assertion: 'Indeterminate', encounter: undefined }, 's2')]);
    expect(r.queryEvidence.evidence).toMatchObject({ status: 'Unresolved', causes: ['Missing', 'Conflicting'] });
    expect(r.disagreement).toMatchObject({ kind: 'established-indeterminate', possible: true });
    expect(listed(r)).toEqual(['s1/r1@1 Supporting', 's2/r9@1 NonInformative possible:AdmissibilityUnresolved']);
    expect(r.need.kind).toBe('evidence');
  });
  it('beside a source that was not fully read, the same two records give the same question (review of P6.5)', () => {
    const records = [A, rev('r9', { assertion: 'Indeterminate', encounter: undefined }, 's1')];
    const complete = need(null, records);
    const r = need(null, records, snap([{ ...COMPLETE, sources: ['s1'] }]));
    expect(complete.disagreement).toMatchObject({ kind: 'established-indeterminate', possible: true });
    expect(r.disagreement).toEqual(complete.disagreement);
    // The uncertain record's own causes are there too, as with complete sources, and the gap is shown beside the question.
    expect(r.queryEvidence.evidence).toMatchObject({ status: 'Unresolved', causes: ['Missing', 'Conflicting', 'InsufficientEvidence'] });
    expect(r.cannotAsk).toEqual({ notSettled: ['missing'], gaps: ['cell:s2'] });
    expect(r.need.kind).toBe('evidence');
  });
  it('the default question says the records may disagree when that is all that is known', () => {
    expect(need(null, [A, rev('r9', { assertion: 'Indeterminate', encounter: undefined }, 's2')]).disagreement!.text).toBe('The records may disagree about: q');
    expect(need(null, [A, D]).disagreement!.text).toBe('The records disagree about: q');
  });
  it('two versions of one record that conflict give one question that lists both', () => {
    const r = need(null, [rev('r1'), rev('r1', { assertion: 'Denied' })]);
    expect(r.queryEvidence.evidence.status === 'Unresolved' && r.queryEvidence.evidence.causes).toContain('Conflicting');
    expect(r.disagreement).toMatchObject({ kind: 'established-refuted', possible: true });
    expect(listed(r).sort()).toEqual(['s1/r1@1# Refuting possible:HistoryUnresolved', 's1/r1@1# Supporting possible:HistoryUnresolved']);
  });
  it('a record that might be admitted and agrees is no disagreement', () => {
    const r = need(null, [A, rev('r9', { encounter: undefined }, 's2')]);
    expect(r.queryEvidence.evidence.status).toBe('Known');
    expect(r.disagreement).toBeNull();
  });
});
void failure;
