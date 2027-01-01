/** EXPERIMENTAL, NONCLINICAL. Card P3.11d: what a care plan asks for (EPIC R-EPIC-28, R-EPIC-29). */
import {
  absent,
  asksOf,
  AsksConfigurationError,
  buildRecord,
  compileText,
  compileTextPreview,
  DEMO_AUTHORITY_RULE,
  experimentalIdentifyCandidates,
  experimentalResolveRevisionHistory,
  malformed,
  mayAnswer,
  present,
  type Ask,
  type CompiledPackage,
  type EvidenceRecord,
  type Field,
  type RecordCode,
  type UnreadValue,
} from '../index';

const TYPE = 'demo-model/DemoAssessment@0.1';
const evidence = (id: string, concept: string, sources: string): string =>
  `evidence "${id}"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources ${sources}
  concept in "${concept}"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter same, kind 'ClinicianDocumented'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'`;
const program = (applicability: string, ...statements: string[]): string =>
  `ppl 2
library "asks.test" version '0'
definitions {
  codesystem "cs": 'cs'
  codesystem "ds": 'ds'
  valueset "X": 'vs/x' version '1'
  expansion "X" covers "cs" codes { 'a' from "cs", 'b' from "cs" }
  valueset "Y": 'vs/y' version '1'
  expansion "Y" covers "cs", "ds" codes { 'c' from "ds" }
}
applicability "scope": ${applicability}
${statements.join('\n')}
`;
const compiled = (text: string): CompiledPackage => {
  const r = compileText(text, 'asks.ppl');
  if (r.outcome !== 'Compiled') throw new Error(r.diagnostics.map((d) => d.message).join('\n'));
  return r.package;
};
const asks = (...statements: string[]) => asksOf(compiled(program('true', ...statements)));
const X = { id: 'vs/x@1', expansion: [{ system: 'cs', code: 'a' }, { system: 'cs', code: 'b' }], coveredSystems: ['cs'] };
const Y = { id: 'vs/y@1', expansion: [{ system: 'ds', code: 'c' }], coveredSystems: ['cs', 'ds'] };

describe('asksOf', () => {
  it('two items on one value set and one on another give two asks, with the codes and the covered systems', () => {
    expect(asks(evidence('q1', 'Y', "'s1'"), evidence('q2', 'X', "'s1'"), evidence('q3', 'Y', "'s1'"))).toEqual([
      { source: 's1', recordType: TYPE, valueSet: X },
      { source: 's1', recordType: TYPE, valueSet: Y },
    ]);
  });

  it('gives one ask for each source, in one order whatever the order of writing', () => {
    const named = (list: readonly Ask[]) => list.map((ask) => `${ask.source} ${ask.valueSet.id}`);
    const expected = ['s1 vs/x@1', 's1 vs/y@1', 's2 vs/x@1'];
    expect(named(asks(evidence('q1', 'X', "'s2', 's1'"), evidence('q2', 'Y', "'s1'")))).toEqual(expected);
    expect(named(asks(evidence('q2', 'Y', "'s1'"), evidence('q1', 'X', "'s1', 's2'")))).toEqual(expected);
  });

  it('lists an item that only decides whether the plan applies, and one that nothing uses', () => {
    expect(asksOf(compiled(program('"Has q"', evidence('q', 'X', "'s1'"), 'define "Has q": "q".value'))).map((ask) => ask.valueSet.id)).toEqual(['vs/x@1']);
    expect(asks(evidence('q', 'X', "'s1'")).map((ask) => ask.valueSet.id)).toEqual(['vs/x@1']);
  });

  it('is empty for a plan that selects no records', () => {
    expect(asks()).toEqual([]);
  });

  it('refuses a program with errors, one with something undecided, and a copy of a package', () => {
    const failed = compileText(program('"missing".value'), 'asks.ppl');
    const open = compileTextPreview(program('"Has q"', 'define "Has q": "q".value', 'undecided "H": Evidence explains \'x\'', 'evidence "q": undecided "H"'), 'asks.ppl');
    if (failed.outcome === 'Compiled' || open.outcome !== 'PreviewPackage') throw new Error('not the programs this test is about');
    for (const given of [failed, open.package, { ...compiled(program('true')) }, null]) expect(() => asksOf(given as never)).toThrow(AsksConfigurationError);
  });
});

const code = (system: string, value: string): RecordCode => ({ system: present(system), code: present(value) });
type Codes = Field<readonly RecordCode[]>;

describe('mayAnswer', () => {
  const ask: Ask = { source: 's1', recordType: TYPE, valueSet: X };
  it.each<[string, Codes, boolean]>([
    ['a listed code', present([code('cs', 'a')]), true],
    ['an unlisted code', present([code('cs', 'z')]), false],
    ['one of several listed', present([code('cs', 'z'), code('cs', 'b')]), true],
    ['no code', absent, true],
    ['an unreadable code', present([{ system: present('cs'), code: malformed({ number: '7' }) }]), true],
    ['a code of a system that is not covered', present([code('ds', 'z')]), true],
    // The builder refuses a list stated as unreadable that can be read in full, so some part of this one cannot be.
    // Stage S2 reads the parts that can be read, and one unlisted code of a covered system puts the record out.
    ['a list stated as unreadable, with an unlisted code and one that cannot be read', malformed([{ members: { system: 'cs', code: 'z' } }, { members: { system: 'cs', code: true } }]), false],
    ['a code stated as unreadable, with nothing else in the list', malformed([{ members: { system: 'cs', code: true } }]), true],
  ])('%s', (_what, codes, expected) => {
    expect(mayAnswer(ask, TYPE, 's1', codes)).toBe(expected);
  });

  it('another record type and another source are false, whatever the codes', () => {
    expect(mayAnswer(ask, 'epic/Measurement@0.1', 's1', present([code('cs', 'a')]))).toBe(false);
    expect(mayAnswer(ask, TYPE, 's2', present([code('cs', 'a')]))).toBe(false);
    expect(mayAnswer(ask, TYPE, 's2', absent)).toBe(false);
  });

  it('is false exactly where stage S2 puts the codes out, for 1,000 random lists', () => {
    let seed = 20270101;
    const below = (n: number): number => {
      seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
      return (seed >>> 16) % n;
    };
    const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;
    const word = (words: readonly string[]): Field<string> => pick<() => Field<string>>([() => present(pick(words)), () => present(pick(words)), () => present(pick(words)), () => absent, () => malformed({ number: '7' })])();
    const one = (): RecordCode => ({ system: word(['cs', 'cs', 'ds', 'other', ' ']), code: word(['a', 'c', 'z', 'z', 'A', '']) });
    // At least one part cannot be read: the builder refuses a readable code that is stated as unreadable.
    const unread = (): UnreadValue => ({ members: pick([() => ({ system: pick(['cs', 'ds', null]), code: true }), () => ({ system: null, code: pick(['a', 'z', true]) })])() });
    const concepts = Array.from({ length: 1000 }, (): Codes =>
      pick<() => Codes>([
        ...Array.from({ length: 8 }, () => () => present(Array.from({ length: 1 + below(4) }, one))),
        () => absent,
        () => malformed(pick<() => UnreadValue>([unread, () => [unread(), unread()], () => [unread()], () => 'text', () => null])()),
      ])(),
    );
    const record = (concept: Codes, index: number): EvidenceRecord =>
      buildRecord({
        key: { source: 's1', localId: String(index) },
        revision: '1',
        recordType: present(TYPE),
        subject: present('P1'),
        supersedes: absent,
        episode: absent,
        encounter: absent,
        concept,
        assertion: absent,
        assertionKind: absent,
        author: absent,
        provenance: absent,
        observed: absent,
        recorded: absent,
        storedAt: absent,
        unrecognized: [],
      });
    const s1 = experimentalResolveRevisionHistory({ envelope: { recordType: TYPE, subject: 'P1', sources: ['s1'] }, authorityRule: DEMO_AUTHORITY_RULE, revisions: concepts.map(record), retractions: [] });
    for (const expansion of [X, Y]) {
      const judged = experimentalIdentifyCandidates({ s1, valueSet: expansion.id, expansion }).keys;
      const out = new Map(judged.map(({ key, possibilities: [only] }) => [key.localId, only?.kind === 'node' ? only.candidacy : 'none']));
      expect(concepts.map((codes) => !mayAnswer({ ...ask, valueSet: expansion }, TYPE, 's1', codes))).toEqual(concepts.map((_, index) => out.get(String(index)) === 'OutOfDomain'));
      // The lists reach all three answers, each many times.
      for (const answer of ['InDomain', 'OutOfDomain', 'Unresolved']) expect([...out.values()].filter((found) => found === answer).length).toBeGreaterThan(20);
      expect(out.size).toBe(1000);
    }
  });
});
