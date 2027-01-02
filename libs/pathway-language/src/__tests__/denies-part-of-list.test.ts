/**
 * Card P6.116: a "no" about one code of a list is not a "no" about the whole list. Policy version '1' only.
 * Every expected value is worked out from the card's rules. The list has the codes A and B unless a test says so.
 */
import { createHash } from 'node:crypto';
import { descriptorDigest } from '../assessment';
import {
  experimentalBaseResult,
  experimentalNextAssessmentInput,
  experimentalReevaluateAssessmentTransition,
  experimentalValidateAssessmentResponse,
  type CompiledPackage,
} from '../index';
import { COMPLETE, CTX, evidence, fail as failure, history, pkg, rev, sel, show, snap, source, type J, type Rule } from './support/s6-records';
import { sha } from './support/digest';
import { accountLines } from '../try/try-ppl';
import { executeTyped, needTyped, typedContent, typedStatements } from './support/typed-records';

const NORMAL: Rule = {};
const REVERSED: Rule = { established: "assertion = 'Denied'", refuted: "assertion = 'Affirmed'" };

/** A program with one evidence item "q" over a list with the given codes of `demo-cs`. */
const program = (version: '0' | '1', rule: Rule = NORMAL, codes: readonly string[] = ['A', 'B']) => pkg(listed(source({ statements: [[evidence('q', rule).replace("version '0'", `version '${version}'`), 'define "pv": "q".value', 'finding "f": "scope" and "pv"\n  label \'the item\''].join('\n')] }), codes));
const listed = (text: string, codes: readonly string[]) => text.replace("codes { 'item-x' from \"demo-cs\" }", `codes { ${codes.map((c) => `'${c}' from "demo-cs"`).join(', ')} }`);

const code = (c: string, system = 'demo-cs') => ({ system, code: c });
const concept = (codes: readonly string[]) => (codes.length === 1 ? code(codes[0]!) : codes.map((c) => code(c)));
/** `yes('A')` is the record s1/yes-A; `yes('A', 'B')` is one record with both codes. */
const record = (word: string, assertion: string) => (...codes: string[]) => rev(`${word}-${codes.join('')}`, { concept: concept(codes), assertion });
const yes = record('yes', 'Affirmed');
const no = record('no', 'Denied');
const neither = record('neither', 'Indeterminate');
/** The same record, when its visit isn't known. */
const uncertain = (r: J): J => {
  const { encounter: _encounter, ...rest } = r;
  return { ...rest, key: { ...r.key, localId: `maybe-${r.key.localId}` } };
};

/** A record that says neither yes nor no. */
const SILENT = (c: string) => rev(`silent-${c}`, { concept: code(c), assertion: undefined });
const NO_CODE = rev('yes-nocode', { concept: undefined });
/** A yes with a code from a system that the list does not cover. */
const ELSEWHERE = rev('yes-elsewhere', { concept: code('B', 'other-cs') });

const input = (revisions: J[], snapshot = snap()) => ({ revisions, retractions: [], snapshot, ...CTX });
/** The result of the item in display form: what it is, which records it names, and what is asked. */
const result = (p: CompiledPackage, revisions: J[], snapshot = snap()) => {
  const r = needTyped(p, 'q', input(revisions, snapshot));
  const a = experimentalBaseResult({ package: p, query: 'q', s4: sel(revisions, [], snapshot, p) });
  const e = r.queryEvidence.evidence;
  return {
    answer: e.status === 'Known' ? (e.value ? 'yes' : 'no') : 'not known',
    causes: e.status === 'Known' ? [] : [...e.causes],
    names: (e.status === 'Known' ? e.supportingEvidenceIds : e.candidateEvidenceIds).map(show),
    S: a.supporting.map(show),
    R: a.refuting.map(show),
    part: a.keys.filter((k) => (k.role as string) === 'DeniesPartOfList').map((k) => `${k.key.source}/${k.key.localId}`),
    /** Every cause the item itself gives, with the records it lists. */
    reasons: r.queryEvidence.trace.attribution.filter((x) => x.origin.kind === 'query').map((x) => [x.cause, x.reason, ...(x.keys ?? []).map((k) => `${k.source}/${k.localId}`)].join(' ')).sort(),
    asked: r.disagreement === null ? null : { kind: r.disagreement.kind, possible: r.disagreement.possible, records: r.disagreement.records.map((x) => `${show(x.node)}${x.possible ? '?' : ''}`).sort() },
  };
};
/** A possible disagreement: the records it lists, and a question mark after each that only might count. */
const maybe = (...names: string[]) => ({ kind: 'established-refuted', possible: true, records: names.map((n) => (n.endsWith('?') ? `s1/${n.slice(0, -1)}@1?` : `s1/${n}@1`)).sort() });
const ids = (...names: string[]) => names.map((n) => `s1/${n}@1`);
const known = (answer: 'yes' | 'no', by: string[], side: 'S' | 'R', part: string[] = []) => ({ answer, causes: [], names: ids(...by), S: side === 'S' ? ids(...by) : [], R: side === 'R' ? ids(...by) : [], part: part.map((p) => `s1/${p}`), reasons: [], asked: null });
const partOnly = (...names: string[]) => ({
  answer: 'not known', causes: ['InsufficientEvidence'], names: ids(...names), S: [], R: [], part: names.map((n) => `s1/${n}`),
  reasons: [`InsufficientEvidence DeniesPartOfList ${names.map((n) => `s1/${n}`).join(' ')}`], asked: null,
});
const disagree = (yesIds: string[], noIds: string[], reversed: boolean, part: string[] = []) => ({
  answer: 'not known', causes: ['Conflicting'], names: ids(...[...yesIds, ...noIds, ...part].sort()),
  S: ids(...(reversed ? noIds : yesIds)), R: ids(...(reversed ? yesIds : noIds)), part: part.map((p) => `s1/${p}`),
  reasons: ['Conflicting AssertionConflict'],
  asked: { kind: 'established-refuted', possible: false, records: ids(...[...yesIds, ...noIds].sort()) },
});

describe.each([['as usual', NORMAL], ["reversed: established when assertion = 'Denied'", REVERSED]] as const)("version '1', %s", (_name, rule) => {
  const reversed = rule === REVERSED;
  const P = program('1', rule);
  /** What a whole-list "no", and a "yes", give in this plan. */
  const whole = (...names: string[]) => (reversed ? known('yes', names, 'S') : known('no', names, 'R'));
  const affirmed = (names: string[], part: string[] = []) => (reversed ? known('no', names, 'R', part) : known('yes', names, 'S', part));

  it('no to B: not known, DeniesPartOfList, with the record listed', () => {
    expect(result(P, [no('B')])).toEqual(partOnly('no-B'));
    expect(result(P, [no('A')])).toEqual(partOnly('no-A'));
  });
  it('no to A and no to B, in two records: the whole list is denied', () => {
    expect(result(P, [no('A'), no('B')])).toEqual(whole('no-A', 'no-B'));
  });
  it('one record with both codes, in either order: the whole list is denied', () => {
    expect(result(P, [no('A', 'B')])).toEqual(whole('no-AB'));
    expect(result(P, [no('B', 'A')])).toEqual(whole('no-BA'));
  });
  it('yes to A, no to B: the yes decides, and the no keeps its own role', () => {
    expect(result(P, [yes('A'), no('B')])).toEqual(affirmed(['yes-A'], ['no-B']));
  });
  it('yes to B, no to B: they disagree', () => {
    expect(result(P, [yes('B'), no('B')])).toEqual(disagree(['yes-B'], ['no-B'], reversed));
  });
  it('yes to A, no to B, yes to B: they disagree, with every record that counts', () => {
    expect(result(P, [yes('A'), no('B'), yes('B')])).toEqual(disagree(['yes-A', 'yes-B'], ['no-B'], reversed));
  });
  it('no to B, Indeterminate for A: not known, without a disagreement, and each record under its own reason', () => {
    expect(result(P, [no('B'), neither('A')])).toEqual({
      ...partOnly('no-B'),
      names: ids('neither-A', 'no-B'),
      reasons: ['InsufficientEvidence DeniesPartOfList s1/no-B', 'InsufficientEvidence NonInformativeSeen s1/neither-A'],
    });
  });
  it('no records: Missing', () => {
    expect(result(P, [])).toEqual({ answer: 'not known', causes: ['Missing'], names: [], S: [], R: [], part: [], reasons: ['Missing NoInDomainRecord'], asked: null });
  });

  describe('with a record whose visit is not known', () => {
    it('no to B, and an uncertain yes to B: not known, and the possible disagreement is asked about', () => {
      const r = result(P, [no('B'), uncertain(yes('B'))]);
      expect(r).toMatchObject({ answer: 'not known', causes: ['Missing', 'Conflicting'], part: [], asked: maybe('maybe-yes-B?', 'no-B') });
    });
    it('no to B, and an uncertain yes to A: not known, without that question', () => {
      const r = result(P, [no('B'), uncertain(yes('A'))]);
      expect(r).toMatchObject({ answer: 'not known', part: ['s1/no-B'], reasons: ['InsufficientEvidence DeniesPartOfList s1/no-B'], asked: null });
      expect(r.causes).toEqual(['Missing', 'InsufficientEvidence']); // the uncertain record's own cause is its missing visit
    });
    it('yes to A, and an uncertain no to B: not known, with that question', () => {
      const r = result(P, [yes('A'), uncertain(no('B'))]);
      expect(r).toMatchObject({ answer: 'not known', causes: ['Missing', 'Conflicting'], part: [], asked: maybe('maybe-no-B?', 'yes-A') });
    });
    it('yes to A, no to B, and an uncertain yes to B: the question lists all three, and it is never a certain disagreement', () => {
      const records = [yes('A'), no('B'), uncertain(yes('B'))];
      expect(result(P, records)).toMatchObject({ answer: 'not known', causes: ['Missing', 'Conflicting'], part: [], reasons: ['Conflicting PossibleAssertionConflict'], asked: maybe('yes-A', 'no-B', 'maybe-yes-B?') });
      // The no keeps its side, and the base waits for step C.
      const a = experimentalBaseResult({ package: P, query: 'q', s4: sel(records, [], snap(), P) });
      expect([a.rule, a.causes, a.baseCauses]).toEqual([4, 'DeferredToStepC', []]);
      expect([a.supporting.map(show), a.refuting.map(show)]).toEqual(reversed ? [ids('no-B'), ids('yes-A')] : [ids('yes-A'), ids('no-B')]);
    });
    it('no to B, Indeterminate for A, and an uncertain yes to B: not known, with that question', () => {
      expect(result(P, [no('B'), neither('A'), uncertain(yes('B'))])).toMatchObject({ answer: 'not known', causes: ['Missing', 'Conflicting'], part: [], reasons: ['Conflicting PossibleAssertionConflict'], asked: maybe('no-B', 'neither-A', 'maybe-yes-B?') });
    });
  });

  describe('with a record that cannot be judged', () => {
    it('no to B, and a record for B without an assertion: not known, with that question', () => {
      expect(result(P, [no('B'), SILENT('B')])).toMatchObject({ answer: 'not known', causes: ['Missing', 'Conflicting'], part: [], asked: maybe('no-B', 'silent-B?') });
    });
    it('no to B, and a record for A without an assertion: not known, without it', () => {
      expect(result(P, [no('B'), SILENT('A')])).toMatchObject({ answer: 'not known', causes: ['Missing', 'InsufficientEvidence'], part: ['s1/no-B'], asked: null });
    });
    it('no to B, and a yes without a code: it may name any code, so not known, with that question', () => {
      expect(result(P, [no('B'), NO_CODE])).toMatchObject({ answer: 'not known', causes: ['Missing', 'Conflicting'], part: [], asked: maybe('no-B', 'yes-nocode?') });
    });
    it('no to B, and a yes with a code from a system that the list does not cover: not known, without it', () => {
      expect(result(P, [no('B'), ELSEWHERE])).toMatchObject({ answer: 'not known', causes: ['Unavailable', 'InsufficientEvidence'], part: ['s1/no-B'], asked: null });
    });
    it('yes to A, no to B, and that same yes: the yes to A decides', () => {
      expect(result(P, [yes('A'), no('B'), ELSEWHERE])).toEqual(affirmed(['yes-A'], ['no-B']));
    });
  });

  // ---------- Cases beyond the card's table, each from its rules.

  it('three codes: two of them denied is still a part, and all three is the whole', () => {
    const three = program('1', rule, ['A', 'B', 'C']);
    expect(result(three, [no('A'), no('B')])).toEqual(partOnly('no-A', 'no-B'));
    expect(result(three, [no('A', 'B'), no('B', 'C')])).toEqual(whole('no-AB', 'no-BC'));
    // B is both affirmed and denied. The no to A names no affirmed code, so it takes no part in the disagreement.
    expect(result(three, [no('A'), no('B'), yes('B')])).toEqual(disagree(['yes-B'], ['no-B'], reversed, ['no-A']));
    // One record denies A and B, and A is affirmed: that record counts.
    expect(result(three, [no('A', 'B'), yes('A')])).toEqual(disagree(['yes-A'], ['no-AB'], reversed));
  });
  it('the whole list is denied and one code is affirmed: every record is in the disagreement', () => {
    expect(result(P, [no('A'), no('B'), yes('A')])).toEqual(disagree(['yes-A'], ['no-A', 'no-B'], reversed));
  });
  it('a code outside the list says nothing about the list, wherever it stands in the record', () => {
    expect(result(P, [no('Z', 'B')])).toEqual(partOnly('no-ZB'));
    expect(result(P, [no('B', 'Z')])).toEqual(partOnly('no-BZ'));
    expect(result(P, [no('Z', 'B'), yes('Z', 'A')])).toEqual(affirmed(['yes-ZA'], ['no-ZB'])); // both name Z, which is not in the list
  });
  it('a second code of a record is read, not only the first', () => {
    expect(result(P, [yes('A', 'B'), no('B')])).toEqual(disagree(['yes-AB'], ['no-B'], reversed));
  });
  it('a no of another visit does not help to deny the whole list', () => {
    const other = { ...no('A'), encounter: 'N0' };
    expect(result(P, [other, no('B')])).toMatchObject({ answer: 'not known', part: ['s1/no-B'], asked: null });
  });
  it('an uncertain no does not help to deny the whole list', () => {
    expect(result(P, [uncertain(no('A')), no('B')])).toMatchObject({ answer: 'not known', part: ['s1/no-B'], asked: null });
  });
  it('three codes, yes and no to A, no to B, and an uncertain yes to B: a certain disagreement about A, which leaves the no to B out', () => {
    const r = result(program('1', rule, ['A', 'B', 'C']), [yes('A'), no('A'), no('B'), uncertain(yes('B'))]);
    expect(r).toMatchObject({ answer: 'not known', part: [], reasons: ['Conflicting AssertionConflict'], asked: { kind: 'established-refuted', possible: false, records: ids('no-A', 'yes-A') } });
    expect(reversed ? r.S : r.R).toEqual(ids('no-A', 'no-B')); // it keeps its role
  });
  it('three codes, no to A, no to B, and an uncertain yes to B: only the no to B may be contradicted', () => {
    expect(result(program('1', rule, ['A', 'B', 'C']), [no('A'), no('B'), uncertain(yes('B'))])).toMatchObject({ answer: 'not known', part: ['s1/no-A'], asked: maybe('no-B', 'maybe-yes-B?') });
  });
  it('no to both codes, and an uncertain yes to B: as today, with that question', () => {
    expect(result(P, [no('A'), no('B'), uncertain(yes('B'))])).toMatchObject({ answer: 'not known', causes: ['Missing', 'Conflicting'], part: [], asked: maybe('no-A', 'no-B', 'maybe-yes-B?') });
  });
  it('yes to A, no to B, and a record for B without an assertion: not known, with that question', () => {
    expect(result(P, [yes('A'), no('B'), SILENT('B')])).toMatchObject({ answer: 'not known', part: [], reasons: ['Conflicting PossibleAssertionConflict'], asked: maybe('yes-A', 'no-B', 'silent-B?') });
  });
  it('an uncertain yes that names a code of the list names no other, though another code of it cannot be read', () => {
    const half = uncertain(rev('yes-half', { concept: [code('A'), { system: 'demo-cs' }] }));
    expect(result(P, [no('B'), half])).toMatchObject({ answer: 'not known', part: ['s1/no-B'], asked: null });
  });
  it('a yes whose only code cannot be read in part may name any code', () => {
    expect(result(P, [no('B'), rev('yes-half', { concept: { system: 'demo-cs' } })])).toMatchObject({ answer: 'not known', part: [], asked: maybe('no-B', 'yes-half?') });
  });
  it('a version that may be the current one affirms, and not when that version is of another visit', () => {
    const two = (encounter: string) => history('two', { concept: code('B'), encounter }, { concept: code('B'), assertion: 'Denied' });
    expect(result(P, [no('B'), ...two('N1')])).toMatchObject({ answer: 'not known', part: [], asked: { kind: 'established-refuted', possible: true } });
    expect(result(P, [no('B'), ...two('N0')])).toMatchObject({ answer: 'not known', part: ['s1/no-B'], asked: null });
  });
  it('an unreadable record beside "no to A, no to B" has the effect it has today', () => {
    // Its assertion is missing, so it could be a yes: the item is not known, and the possible disagreement is asked about.
    const r = result(P, [no('A'), no('B'), rev('unread', { concept: code('A'), assertion: undefined })]);
    expect(r).toMatchObject({ answer: 'not known', causes: ['Missing', 'Conflicting'], part: [], asked: maybe('no-A', 'no-B', 'unread?') });
  });
  it('a read that failed keeps its effect, and a partial no beside it makes no disagreement', () => {
    const failed = snap([COMPLETE], [failure('f1', { sources: ['s2'] })]);
    expect(result(P, [no('A'), no('B')], failed)).toMatchObject({ answer: 'not known', causes: ['Unavailable'], part: [], asked: null });
    expect(result(P, [yes('A'), no('B')], failed)).toMatchObject({ answer: 'not known', causes: ['Unavailable'], part: ['s1/no-B'], asked: null });
    expect(result(P, [no('B')], failed)).toMatchObject({ answer: 'not known', causes: ['Unavailable', 'InsufficientEvidence'], part: ['s1/no-B'], asked: null });
  });
  it('the order the records were sent in changes nothing', () => {
    const all = [yes('A'), no('B'), neither('A')];
    expect(result(P, [...all].reverse())).toEqual(result(P, all));
  });
  it('a list with one code gives what it gives today', () => {
    expect(result(program('1', rule, ['A']), [no('A')])).toEqual(whole('no-A'));
    expect(result(program('1', rule, ['A']), [no('A'), yes('A')])).toEqual(disagree(['yes-A'], ['no-A'], reversed));
  });
  it('the same code of two systems is two codes', () => {
    const text = listed(source({ statements: [[evidence('q', rule).replace("version '0'", "version '1'"), 'define "pv": "q".value'].join('\n')] }), ['A'])
      .replace("codesystem \"demo-cs\": 'demo-cs'", "codesystem \"demo-cs\": 'demo-cs'\n  codesystem \"two\": 'two-cs'")
      .replace('covers "demo-cs" codes { \'A\' from "demo-cs" }', 'covers "demo-cs", "two" codes { \'A\' from "demo-cs", \'A\' from "two" }');
    const two = pkg(text);
    expect(result(two, [no('A')])).toEqual(partOnly('no-A'));
    expect(result(two, [no('A'), rev('no-A2', { concept: code('A', 'two-cs'), assertion: 'Denied' })])).toEqual(whole('no-A', 'no-A2'));
  });
});

describe("a plan that does not list both words, under version '1'", () => {
  it('Denied listed nowhere: a no does neither, as today, and the new role does not apply', () => {
    const P = program('1', { established: "assertion = 'Affirmed'", refuted: "assertion = 'Indeterminate'" });
    expect(result(P, [no('B')])).toMatchObject({ answer: 'not known', part: [], reasons: ['InsufficientEvidence NonInformativeSeen s1/no-B'], asked: null });
    expect(result(P, [yes('A'), no('B')])).toMatchObject({ answer: 'not known', part: [], asked: { kind: 'established-indeterminate', possible: false, records: ids('no-B', 'yes-A') } });
  });
  it('Affirmed listed nowhere: a yes still affirms its code', () => {
    const P = program('1', { established: "assertion = 'Denied'", refuted: "assertion = 'Indeterminate'" });
    expect(result(P, [yes('B'), no('B')])).toMatchObject({ answer: 'not known', part: [], asked: { kind: 'established-indeterminate', possible: false, records: ids('no-B', 'yes-B') } });
    expect(result(P, [yes('A'), no('B')])).toMatchObject({ answer: 'not known', part: ['s1/no-B'], asked: null });
  });
});

// ---------- Whole plans: every row of the card's three tables, with the accounting of its records (R-FIX-3).

const USED = 'used';
const UNKNOWN = 'contributed to unknown';
const PART = 'set aside, says no about only part of the list';
/** What the plan gives (as usual; reversed is the opposite), and what the accounting prints for each record. */
const PLANS: [string, J[], 'yes' | 'no' | string[], { [line: string]: string[] }][] = [
  ['no to B', [no('B')], ['InsufficientEvidence'], { [UNKNOWN]: ['no-B'] }],
  ['no to A, no to B', [no('A'), no('B')], 'no', { [USED]: ['no-A', 'no-B'] }],
  ['one record with both codes, no', [no('A', 'B')], 'no', { [USED]: ['no-AB'] }],
  ['yes to A, no to B', [yes('A'), no('B')], 'yes', { [USED]: ['yes-A'], [PART]: ['no-B'] }],
  ['yes to B, no to B', [yes('B'), no('B')], ['Conflicting'], { [UNKNOWN]: ['no-B', 'yes-B'] }],
  ['yes to A, no to B, yes to B', [yes('A'), no('B'), yes('B')], ['Conflicting'], { [UNKNOWN]: ['no-B', 'yes-A', 'yes-B'] }],
  ['no to B, Indeterminate for A', [no('B'), neither('A')], ['InsufficientEvidence'], { [UNKNOWN]: ['no-B'], 'set aside, indeterminate': ['neither-A'] }],
  ['none', [], ['Missing'], {}],
  ['no to B, and an uncertain yes to B', [no('B'), uncertain(yes('B'))], ['Missing', 'Conflicting'], { [UNKNOWN]: ['maybe-yes-B', 'no-B'] }],
  ['no to B, and an uncertain yes to A', [no('B'), uncertain(yes('A'))], ['Missing', 'InsufficientEvidence'], { [UNKNOWN]: ['maybe-yes-A', 'no-B'] }],
  ['yes to A, no to B, and an uncertain yes to B', [yes('A'), no('B'), uncertain(yes('B'))], ['Missing', 'Conflicting'], { [UNKNOWN]: ['maybe-yes-B', 'no-B', 'yes-A'] }],
  ['yes to A, and an uncertain no to B', [yes('A'), uncertain(no('B'))], ['Missing', 'Conflicting'], { [UNKNOWN]: ['maybe-no-B', 'yes-A'] }],
  ['no to B, and a record for B without an assertion', [no('B'), SILENT('B')], ['Missing', 'Conflicting'], { [UNKNOWN]: ['no-B', 'silent-B'] }],
  ['no to B, and a record for A without an assertion', [no('B'), SILENT('A')], ['Missing', 'InsufficientEvidence'], { [UNKNOWN]: ['no-B', 'silent-A'] }],
  ['no to B, and a yes without a code', [no('B'), NO_CODE], ['Missing', 'Conflicting'], { [UNKNOWN]: ['no-B', 'yes-nocode'] }],
  ['no to B, and a yes from another system', [no('B'), ELSEWHERE], ['Unavailable', 'InsufficientEvidence'], { [UNKNOWN]: ['no-B', 'yes-elsewhere'] }],
  ['yes to A, no to B, and a yes from another system', [yes('A'), no('B'), ELSEWHERE], 'yes', { [USED]: ['yes-A'], 'set aside, could not change the result': ['yes-elsewhere'], [PART]: ['no-B'] }],
];

describe.each([['as usual', NORMAL], ['reversed', REVERSED]] as const)("a whole run of a plan under version '1', %s", (_name, rule) => {
  const run = (revisions: J[]) => executeTyped(program('1', rule), input(revisions));
  it.each(PLANS)('%s', (_row, records, gives, accounting) => {
    const r = run(records);
    const expected = typeof gives === 'string' ? { value: (gives === 'yes') === (rule === NORMAL) ? 'True' : 'False' } : { value: 'Unknown', causes: gives };
    expect((r.outputs as J).f.status).toEqual(expected);
    const item = r.recordAccounting[0]!;
    expect(accountLines(item).sort()).toEqual(records.length === 0 ? ['no record was sent'] : Object.entries(accounting).map(([line, names]) => `${line}: ${ids(...names).join(', ')}`).sort());
    expect(item.accounting.map((l) => show(l.record))).toEqual(records.map((x) => `s1/${x.key.localId}@1`).sort());
  });
  it('no to B, Indeterminate for A, and an uncertain yes to B', () => {
    const r = run([no('B'), neither('A'), uncertain(yes('B'))]);
    expect((r.outputs as J).f.status).toEqual({ value: 'Unknown', causes: ['Missing', 'Conflicting'] });
    const lines = r.recordAccounting[0]!.accounting;
    expect(lines.map((l) => show(l.record))).toEqual(ids('maybe-yes-B', 'neither-A', 'no-B'));
    // How the Indeterminate record is accounted for is not this card's to say.
    for (const at of [0, 2]) expect(lines[at]!.status).toBe('contributedToUnknown');
  });
  it('the partial no is set aside under its own reason', () => {
    expect(run([yes('A'), no('B')]).recordAccounting[0]!.accounting.find((l) => show(l.record) === 's1/no-B@1')).toMatchObject({ status: 'setAside', reason: 'deniesPartOfList', copies: 1 });
  });
});

// ---------- With P6.118 and P6.59: the question and answer that exist today.

describe('a question about "kidney infection" {B}, and "any infection" {A, B} without a question', () => {
  const item = (id: string, list: string, ask: string[]) =>
    [evidence(id, { sources: "'s1', 's2', 's-assess'" }).replace("version '0'", "version '1'").replace('"item-x"', `"${list}"`), ...ask].join('\n');
  const P = pkg(
    source({
      statements: [
        item('kidney infection', 'kidney', ["  ask clinician 'Is there a kidney infection?' answers 'Affirmed', 'Denied' settles missing"]),
        item('any infection', 'any', []),
        'define "pk": "kidney infection".value',
        'define "pa": "any infection".value',
      ],
    }).replace(/ {2}valueset "item-x"[^]*?\n\}/, [
      "  valueset \"kidney\": 'demo-vs/kidney' version '1'",
      '  expansion "kidney" covers "demo-cs" codes { \'B\' from "demo-cs" }',
      "  valueset \"any\": 'demo-vs/any' version '1'",
      '  expansion "any" covers "demo-cs" codes { \'A\' from "demo-cs", \'B\' from "demo-cs" }',
      '}',
    ].join('\n')),
  );
  const statements = (id: string) => ({ id, failures: [], rejectedItems: [], coverage: [{ ...COMPLETE, id: `chart-${id}`, appliesTo: { snapshot: id } }, { ...COMPLETE, id: `answers-${id}`, appliesTo: { snapshot: id }, sources: ['s-assess'], attestedBy: 'assessment-harness@1' }] });
  /** The provider is asked about the empty chart, answers, and the plan is evaluated again with the answer in it. */
  const answered = (answer: 'affirmed' | 'denied') => {
    const parent = { revisions: [], retractions: [], snapshot: statements('snap-1') };
    const { need } = needTyped(P, 'kidney infection', { ...parent, ...CTX });
    if (need.kind !== 'evidence') throw new Error(`no question: ${need.kind}`);
    const decl = P.declarations.find((d) => d.id === 'kidney infection');
    if (decl?.kind !== 'EvidenceQuery') throw new Error('no item');
    const digest = descriptorDigest(decl.assessment!, (m) => { throw new Error(m); });
    const binding = { needKey: need.key, descriptorDigest: digest, originSnapshot: 'snap-1' };
    const requests = [{ requestId: 'req-1', ...binding }];
    const { snapshot: s, ...lists } = parent;
    const registry = [{ snapshotId: 'snap-1', parent: null, accepted: [], contentDigest: { scheme: 'ppl-snapshot-content/1', sha256: sha({ scheme: 'ppl-snapshot-content/1', ...lists, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems }) } }];
    const accepted = experimentalValidateAssessmentResponse({
      package: P, ...CTX, ...typedContent(parent), requests, registry,
      actor: { actorId: 'provider-1', grants: [{ action: 'respond-assessment', subject: 'P1' }] },
      submission: { envelope: 'ppl-assessment-response/1', requestId: 'req-1', responseId: 'resp-1', binding, answer },
    } as never);
    if (accepted.outcome !== 'accepted') throw new Error(JSON.stringify(accepted));
    const transition = experimentalNextAssessmentInput({ package: P, parent: typedContent(parent), requests, registry, accepted: [accepted], next: typedStatements(statements('snap-2')) } as never);
    const r = experimentalReevaluateAssessmentTransition({ package: P, query: 'kidney infection', transition, ...CTX });
    return { outputs: r.after.execution.outputs as J, node: { revision: r.responses[0]!.record }, results: r.after.execution };
  };
  it('the answer no: "kidney infection" is no, and "any infection" is not known, with the answer listed', () => {
    const { outputs, node, results } = answered('denied');
    expect(outputs['kidney infection'].evidence).toMatchObject({ status: 'Known', value: false, supportingEvidenceIds: [node] });
    expect(outputs['any infection'].evidence).toEqual({ status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: [node] });
    if (results.scope !== 'multi-query-program-from-raw-records') throw new Error(results.scope);
    const any = results.queryEvidenceResults.find((q) => q.query === 'any infection')!;
    expect(any.trace.attribution).toMatchObject([{ cause: 'InsufficientEvidence', reason: 'DeniesPartOfList', keys: [{ source: 's-assess', localId: node.revision.localId }] }]);
    expect(any.trace.attribution).toHaveLength(1);
    const kept = results.recordAccounting.find((x) => x.query === 'any infection')!.accounting;
    expect(kept).toMatchObject([{ record: node, status: 'contributedToUnknown' }]);
  });
  it('the answer yes: both are yes', () => {
    const { outputs, node } = answered('affirmed');
    for (const id of ['kidney infection', 'any infection']) expect(outputs[id].evidence).toMatchObject({ status: 'Known', value: true, supportingEvidenceIds: [node] });
  });
});

// ---------- Version '0' stays as it is, to the byte.

describe("version '0'", () => {
  const ROWS: [string, J[]][] = [
    ['no to B', [no('B')]],
    ['no to A, no to B', [no('A'), no('B')]],
    ['one record with both codes, no', [no('A', 'B')]],
    ['yes to A, no to B', [yes('A'), no('B')]],
    ['yes to B, no to B', [yes('B'), no('B')]],
    ['yes to A, no to B, yes to B', [yes('A'), no('B'), yes('B')]],
    ['no to B, Indeterminate for A', [no('B'), neither('A')]],
    ['none', []],
    ['no to B, and an uncertain yes to B', [no('B'), uncertain(yes('B'))]],
    ['no to B, and an uncertain yes to A', [no('B'), uncertain(yes('A'))]],
    ['yes to A, and an uncertain no to B', [yes('A'), uncertain(no('B'))]],
  ];
  const ANSWERS = ['no', 'no', 'no', 'not known', 'not known', 'not known', 'no', 'not known', 'not known', 'not known', 'not known'];
  /** The whole result as text: evidence, every stage's trace, the accounting and the question's identity. */
  const bytes = (rule: Rule, records: J[]) => {
    const p = program('0', rule);
    const text = JSON.stringify([executeTyped(p, input(records)), needTyped(p, 'q', input(records))]);
    return createHash('sha256').update(text).digest('hex').slice(0, 16);
  };
  it('one no is still a no about the whole list', () => {
    expect(ROWS.map(([, records]) => result(program('0'), records).answer)).toEqual(ANSWERS);
    const swapped = { no: 'yes', yes: 'no', 'not known': 'not known' } as J;
    expect(ROWS.map(([, records]) => result(program('0', REVERSED), records).answer)).toEqual(ANSWERS.map((a) => swapped[a]));
  });
  // Recorded from 7bfd899b, before this card. Not worked out by hand: they hold that nothing changed.
  it('every result and identity is the same as before this card, to the byte', () => {
    expect(ROWS.map(([name, records]) => `${name}: ${bytes(NORMAL, records)} ${bytes(REVERSED, records)}`)).toEqual([
      'no to B: 0aae3696232f75c5 c1194bc560eb2259',
      'no to A, no to B: ae1c8c4c01cb7cec 6566f1090fa3e82c',
      'one record with both codes, no: af32aa6b87b584ce 0e66efcb8370e217',
      'yes to A, no to B: ca1ca9e870dc04a0 363d97014ac03f95',
      'yes to B, no to B: 2f9c78aecebf2a91 153f0b45ec5b3cfa',
      'yes to A, no to B, yes to B: 470eb1cf10c66c80 ea5b4ad24a2258d9',
      'no to B, Indeterminate for A: 73d592616af5eca0 c7e22a850175ea30',
      'none: f2814528981e7868 d0e8f7c6d7a7a831',
      'no to B, and an uncertain yes to B: 34146df133ea3b50 ca8d63abab8af495',
      'no to B, and an uncertain yes to A: eb56b98947d0eac2 73cbfb2c98e421c1',
      'yes to A, and an uncertain no to B: 28ce7b2e84046c15 f1a7575b569cdeea',
    ]);
  });
});
