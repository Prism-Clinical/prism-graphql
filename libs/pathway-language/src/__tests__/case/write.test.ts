/**
 * EXPERIMENTAL, NONCLINICAL. Card P3.16: the case writer, and the assessment statements of a case file.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { caseData, writeDataStatement } from '../../case/assessment';
import { parseCases } from '../../case/parse';
import { writeCase, writeText, writeValue } from '../../case/write';
import type { CaseNode } from '../../case/tree';
import { RESPONSE_ENVELOPE, SNAPSHOT_CONTENT_SCHEME, descriptorDigest } from '../../assessment';
import { experimentalNeedIdentity as needIdentity, experimentalValidateAssessmentResponse as validate } from '../../index';
import { compileText } from '../../text/compile';
import { checkSource } from '../../text/source';
import { sha } from '../support/digest';
import { gerd } from '../support/programs';
import { typedCoverage } from '../support/typed-records';

const LIB = join(__dirname, '..', '..', '..');
/** Every case file of the library, the converted ones of card P3.6 among them. */
function caseFiles(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (name === 'node_modules' || name === 'dist') return [];
    return statSync(path).isDirectory() ? caseFiles(path) : name.endsWith('.pplcase') ? [path] : [];
  });
}
/** A tree without its positions, so that two readings of different text compare. */
const bare = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(bare) : v !== null && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'span').map(([k, x]) => [k, bare(x)])) : v;
function read(text: string, errors: readonly string[] = []): readonly CaseNode[] {
  const parsed = parseCases(text, 'x.pplcase');
  expect(parsed.diagnostics.map((d) => d.code)).toEqual(errors);
  return parsed.tree!.cases;
}
/** Parse, write, parse: an equal tree, text that passes the source checks, and a second writing that changes nothing. */
function roundTrip(text: string, errors: readonly string[] = []): string {
  const first = read(text, errors);
  const written = first.map(writeCase).join('\n');
  expect(checkSource(written, 'x.pplcase')).toEqual([]);
  const second = read(written, errors);
  expect(bare(second)).toEqual(bare(first));
  expect(second.map(writeCase).join('\n')).toBe(written);
  return written;
}

const HEAD = `case "c"\n  program P version '1'\n  subject 'P1' episode 'E1' encounter 'N1'\n  snapshot 'snap-1'\n`;
const NONE = `  retractions none\n  failures none\n  rejected none\n`;
const RECORD = `source: 's1', localId: 'r1', revision: '1'`;

describe('writeCase (card P3.16)', () => {
  const files = caseFiles(LIB);
  it('finds the converted case files', () => {
    expect(files.length).toBeGreaterThanOrEqual(28);
  });
  it.each(files.map((path) => [path.slice(LIB.length + 1), path]))('%s: parse, write, parse gives an equal tree', (_name, path) => {
    roundTrip(readFileSync(path, 'utf8'));
  });

  it('each malformed kind, an unrecognized field and the three none statements round-trip', () => {
    const written = roundTrip(
      `${HEAD}  record Tuple { ${RECORD}, subject: malformed null, episode: malformed number '1.0', encounter: malformed boolean 'true', assertion: malformed text 'Maybe', author: malformed structure 'Tuple{a:1,b:\\'x\\'}', colour: unrecognized 'blue', empty: unrecognized '' }\n${NONE}`,
    );
    for (const form of ['malformed null', "malformed number '1'", "malformed boolean 'true'", "malformed text 'Maybe'", "malformed structure 'Tuple{a:1,b:\\'x\\'}'", "unrecognized 'blue'", "unrecognized ''", 'retractions none', 'failures none', 'rejected none']) {
      expect(written).toContain(form);
    }
  });

  it('quotes, backslashes, line breaks, hidden characters and non-English text are written as the reader reads them', () => {
    const hard = "it's a \\ back\nline\r\n\ttab \u200b zero\u00a0width 日本語 žluťoučký 😀";
    const text = `case ${writeText('say "hi" \\ 日本語', '"')}\n  program P version '1'\n  subject 'P1' episode 'E1' encounter 'N1'\n  snapshot 'snap-1'\n  record Tuple { ${RECORD}, assertion: malformed text ${writeText(hard)}, note: unrecognized ${writeText(hard)} }\n${NONE}`;
    const [node] = read(text);
    expect(node!.name.value).toBe('say "hi" \\ 日本語');
    expect((node!.records[0]!.fields[4]!.value as { text: string }).text).toBe(hard);
    const written = roundTrip(text);
    expect(written).toContain('\\n');
    expect(written).toContain('\\u200b');
    expect(written).toContain('\\u00a0');
    expect(written.split('\n')).toHaveLength(9);
  });

  it('text that no case file can hold is refused, never written wrongly', () => {
    expect(() => writeText('half \ud800 pair')).toThrow(/half of a character pair/);
    expect(() => writeText('name\u200b', '"')).toThrow(/hidden character U\+200B/);
    expect(writeText('a\ud83d\ude00b')).toBe("'a😀b'");
  });

  it('a time zone, a run time, a start date, times in records and an unknown binding round-trip', () => {
    const written = roundTrip(
      `case "t"\n  program "a.b-c" version '0'\n  subject 'P1' episode 'E1' started @2026-05-01 encounter unknown because Conflicting, Missing\n  zone 'America/New_York'\n  now @2026-12-27T20:00:00.000-05:00\n  snapshot 's'\n` +
        `  record Tuple { ${RECORD}, observed: @2026-12-27T08:30:00.000-05:00, recorded: @2026-12 }\n${NONE}`,
    );
    expect(written).toContain(`program "a.b-c" version '0'`);
    expect(written).toContain(`subject 'P1' episode 'E1' started @2026-05-01 encounter unknown because Conflicting, Missing`);
    expect(written).toContain("zone 'America/New_York'");
    expect(written).toContain('now @2026-12-27T20:00:00.000-05:00');
    roundTrip(`${HEAD}  today @2026-12-27\n${NONE}`);
  });

  it('one code is written without the outer braces, and a longer list in its own order', () => {
    const code = (c: string) => `Tuple { system: 'cs', code: '${c}' }`;
    const one = read(`${HEAD}  record Tuple { ${RECORD}, concept: { ${code('a')} } }\n${NONE}`);
    const written = one.map(writeCase).join('');
    expect(written).toContain(`concept: ${code('a')} }`);
    expect(read(written)[0]!.records[0]!.built).toEqual(one[0]!.records[0]!.built);
    expect(read(written).map(writeCase).join('')).toBe(written);
    expect(roundTrip(`${HEAD}  record Tuple { ${RECORD}, concept: { ${code('b')}, ${code('a')} } }\n${NONE}`)).toContain(`concept: { ${code('b')}, ${code('a')} }`);
  });

  it('a quantity is written with its places', () => {
    const quantity = (text: string) => read(`${HEAD}  record Tuple { ${RECORD}, subject: ${text} }\n${NONE}`, ['TYPE_MISMATCH'])[0]!.records[0]!.fields[3]!.value;
    expect(writeValue(quantity("7.10 'g/dL'"))).toBe("7.10 'g/dL'");
    expect(writeValue(quantity("5 'mg'"))).toBe("5 'mg'");
    expect(writeValue(quantity('12'))).toBe('12');
    expect(bare(quantity(writeValue(quantity("7.10 'g/dL'"))))).toEqual(bare(quantity("7.10 'g/dL'")));
  });

  // A base excess of -7.1 mmol/L is an ordinary result (card P3.16a).
  const MEASURED = (value: string) => `${HEAD}  record Tuple { source: 's', localId: 'a', revision: '1', recordType: 'epic/Measurement@0.1', value: ${value}, status: 'final' }\n${NONE}`;
  it.each([
    ["-7.1 'mmol/L'", '-7.1', 1, "-7.1 'mmol/L'"],
    ["-7.10 'mmol/L'", '-7.1', 2, "-7.10 'mmol/L'"],
    ["-12 'mmol/L'", '-12', 0, "-12 'mmol/L'"],
    ['-0.5', '-0.5', 1, '-0.5'],
    ["- 3 'mmol/L'", '-3', 0, "-3 'mmol/L'"],
    // Zero has no sign, as the number module reads it; its places stay.
    ["-0.0 'mmol/L'", '0', 1, "0.0 'mmol/L'"],
  ])('a measured %s is read, written and read back to the same record', (text, value, places, written) => {
    const [first] = read(MEASURED(text));
    expect(first!.records[0]!.built).toMatchObject({ value: { state: 'present', value: { value, places } } });
    const again = roundTrip(MEASURED(text));
    expect(again).toContain(`value: ${written}, `);
    expect(read(again)[0]!.records[0]!.built).toEqual(first!.records[0]!.built);
  });
  it.each(["- 'x'", '-@2026-01-01', '--7', "+7 'mmol/L'", '- malformed null', '-{ 7 }', '-'])('a sign before anything but one number is a syntax error: %s', (text) => {
    expect(parseCases(MEASURED(text), 'x.pplcase').diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
  });
  it('the errors do not offer a sign of its own, and a number past the ceiling shows its sign', () => {
    const message = (text: string) => parseCases(MEASURED(text), 'x.pplcase').diagnostics.map((d) => d.message).join();
    expect(message('=')).not.toContain("'-'");
    expect(message("- 'x'")).toBe("Expected a number after '-', but found 'x'.");
    expect(message('-6.99999999999999999')).toContain("malformed number '-6.99999999999999999'");
  });
  it('a program takes no sign, as before: a quantity there is CQL\'s own', () => {
    const program = (length: string) =>
      compileText(`ppl 2\nlibrary X version '1'\nnonclinical\ndefinitions {\n  period "P"\n    starts on "Q"\n    lasts at most ${length}\n}\napplicability "In scope": true\n`, 'x.ppl').diagnostics.map((d) => d.code);
    expect(program('-7 days')).toEqual(['CQL_RESERVED']);
    expect(program('7 days')).not.toContain('CQL_RESERVED');
  });

  it('a case that was read with an error is not written', () => {
    const [node] = read(`case "c"\n  program P version '1'\n${NONE}`, ['MISSING_CLAUSE']);
    expect(() => writeCase(node!)).toThrow(/read with an error/);
  });
});

describe('assessment statements in a case (card P3.16, R-CASE-5)', () => {
  const digest = (scheme: string, sha256: string) => `Tuple { scheme: '${scheme}', sha256: '${sha256}' }`;
  const KEY = `Tuple { query: Tuple { package: 'p', id: 'q.demo' }, contractDigest: ${digest('ppl-query-contract-digest/0', 'c'.repeat(64))}, subject: 'P1', episode: 'E1', encounter: 'N1' }`;
  const LOOP =
    `  request Tuple { requestId: 'req-1', needKey: ${KEY}, descriptorDigest: ${digest('d/0', 'd'.repeat(64))}, originSnapshot: 'snap-1' }\n` +
    `  answer Tuple { envelope: 'ppl-assessment-response/0', requestId: 'req-1', responseId: 'resp-1', binding: Tuple { needKey: ${KEY}, originSnapshot: 'snap-1' }, answer: 'affirmed' }\n` +
    `  actor Tuple { actorId: 'u1', grants: { Tuple { action: 'respond-assessment', subject: 'P1' } } }\n` +
    `  registry Tuple { snapshotId: 'snap-1', contentDigest: ${digest('ppl-snapshot-content/0', 'e'.repeat(64))}, accepted: { } }\n` +
    `  registry Tuple { snapshotId: 'snap-2', contentDigest: ${digest('ppl-snapshot-content/0', 'f'.repeat(64))}, parent: 'snap-1', accepted: { Tuple { requestId: 'req-1', responseId: 'resp-1' } } }\n`;

  it('request, answer, actor and registry are read as plain data and round-trip', () => {
    const text = `${HEAD}${NONE}${LOOP}`;
    const [node] = read(text);
    expect(node!.requests.map((r) => r.built)).toEqual([
      { requestId: 'req-1', needKey: { query: { package: 'p', id: 'q.demo' }, contractDigest: { scheme: 'ppl-query-contract-digest/0', sha256: 'c'.repeat(64) }, subject: 'P1', episode: 'E1', encounter: 'N1' }, descriptorDigest: { scheme: 'd/0', sha256: 'd'.repeat(64) }, originSnapshot: 'snap-1' },
    ]);
    expect(node!.actor!.built).toEqual({ actorId: 'u1', grants: [{ action: 'respond-assessment', subject: 'P1' }] });
    expect(node!.answers[0]!.built).toMatchObject({ responseId: 'resp-1', answer: 'affirmed' });
    expect(node!.registry.map((r) => [r.built!['snapshotId'], r.built!['parent'], r.built!['accepted']])).toEqual([['snap-1', undefined, []], ['snap-2', 'snap-1', [{ requestId: 'req-1', responseId: 'resp-1' }]]]);
    expect(roundTrip(text)).toContain(LOOP);
  });

  it('a submitted answer can hold what a real one might: null, a boolean, a number, an empty Tuple, nested lists', () => {
    const text = `${HEAD}${NONE}  answer Tuple { answer: malformed null, a: malformed boolean 'false', n: malformed number '-0.5', same: malformed number '5.0', big: malformed number '1e+21', t: Tuple { }, l: { { }, { 'x', malformed null } }, __proto__: 'own' }\n`;
    const [node] = read(text);
    const data = node!.answers[0]!.built!;
    expect(JSON.stringify(data)).toBe('{"answer":null,"a":false,"n":-0.5,"same":5,"big":1e+21,"t":{},"l":[[],["x",null]],"__proto__":"own"}');
    expect(Object.getPrototypeOf(data)).toBe(Object.prototype);
    roundTrip(text);
    // Written from the data, it reads back as the same data.
    const again = read(`${HEAD}${NONE}  ${writeDataStatement('answer', data)}\n`)[0]!.answers[0]!.built;
    expect(JSON.stringify(again)).toBe(JSON.stringify(data));
  });

  it.each([
    ["d: @2026-12-27", /A date is not a value of an assessment statement/],
    ["q: 5 'mg'", /A quantity is not a value of an assessment statement/],
    ["u: unrecognized 'x'", /no member of it is unrecognized/],
    ["t: malformed text 'x'", /Text is a value an assessment statement may hold, so it is not malformed. Write 'x'\./],
    ["s: malformed structure '{1,2}'", /written as a Tuple or as a list in braces/],
    ["n: malformed number '0.1000000000000000000001'", /cannot be held exactly in 64 bits/],
    ["n: malformed number '123456789012345678901234567891'", /cannot be held exactly in 64 bits.*It is not rounded\./],
  ])('%s is refused where it stands', (member, message) => {
    const parsed = parseCases(`${HEAD}${NONE}  request Tuple { a: 'x', ${member} }\n`, 'x.pplcase');
    expect(parsed.diagnostics).toHaveLength(1);
    expect(parsed.diagnostics[0]).toMatchObject({ code: 'TYPE_MISMATCH', span: { start: { line: 8 } } });
    expect(parsed.diagnostics[0]!.message).toMatch(message);
    expect(parsed.tree!.cases[0]!.requests[0]!.built).toBeNull();
  });

  it('one actor answers in a case; a second is a repeated clause', () => {
    read(`${HEAD}${NONE}  actor Tuple { actorId: 'u1' }\n  actor Tuple { actorId: 'u2' }\n`, ['REPEATED_CLAUSE']);
  });

  it('caseData reports through the callback it is given', () => {
    const [node] = read(`${HEAD}${NONE}  request Tuple { d: @2026-12-27 }\n`, ['TYPE_MISMATCH']);
    const seen: string[] = [];
    expect(caseData(node!.requests[0]!.fields, (code) => void seen.push(code))).toBeNull();
    expect(seen).toEqual(['TYPE_MISMATCH']);
  });

  it('a whole assessment scenario stated as a case is accepted by the validator, and a hand-edited one is refused as before', () => {
    const compiled = compileText(gerd(), 'x.ppl');
    if (compiled.outcome !== 'Compiled') throw new Error(JSON.stringify(compiled.diagnostics));
    const pkg = compiled.package;
    // The JSON loop of today, run once to learn the digests, then written as a case and run again from the text.
    const record = 'demo-model/DemoAssessment@0.1';
    const coverage = [
      { id: 'cov-chart', appliesTo: { snapshot: 'snap-1' }, recordType: record, subject: 'P1', sources: ['s1', 's2'], status: 'Complete', attestedBy: 'demo-adapter@1' },
      { id: 'cov-resp', appliesTo: { snapshot: 'snap-1' }, recordType: record, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' },
    ];
    const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v));
    const needKey = plain((needIdentity({ package: pkg, query: 'q.demo', subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } }) as unknown as { key: { [k: string]: never } }).key);
    const query = pkg.declarations.find((d) => d.id === 'q.demo') as unknown as { assessment: Parameters<typeof descriptorDigest>[0] };
    const descriptor = plain(descriptorDigest(query.assessment, (m) => { throw new Error(m); }));
    const contentDigest = { scheme: SNAPSHOT_CONTENT_SCHEME, sha256: sha({ scheme: SNAPSHOT_CONTENT_SCHEME, revisions: [], retractions: [], coverage, failures: [], rejectedItems: [] }) };
    const state = {
      request: { requestId: 'req-g-1', needKey, descriptorDigest: descriptor, originSnapshot: 'snap-1' },
      answer: { envelope: RESPONSE_ENVELOPE, requestId: 'req-g-1', responseId: 'resp-g-1', binding: { needKey, descriptorDigest: descriptor, originSnapshot: 'snap-1' }, answer: 'affirmed' },
      actor: { actorId: 'synthetic-provider-1', grants: [{ action: 'respond-assessment', subject: 'P1' }] },
      registry: { snapshotId: 'snap-1', contentDigest, parent: null, accepted: [] },
    };
    const text = (answer: unknown) =>
      `case "loop"\n  program "trial.gerd.synthetic-assessment" version '0'\n  subject 'P1' episode 'E1' encounter 'N1'\n  snapshot 'snap-1'\n${NONE}` +
      (['request', 'answer', 'actor', 'registry'] as const).map((word) => `  ${writeDataStatement(word, (word === 'answer' ? { ...state.answer, answer: answer as never } : state[word]) as never)}\n`).join('');
    const run = (answer: unknown) => {
      const [node] = read(text(answer));
      return validate({
        package: pkg, subject: node!.context!.subject, contextEpisode: node!.context!.episode, contextEncounter: node!.context!.encounter,
        revisions: node!.records.map((r) => r.built), retractions: [], snapshot: { id: node!.snapshot!.value, coverage: coverage.map(typedCoverage), failures: [], rejectedItems: [] },
        requests: node!.requests.map((r) => r.built), registry: node!.registry.map((r) => r.built), actor: node!.actor!.built, submission: node!.answers[0]!.built,
      } as never);
    };
    expect(run('affirmed')).toMatchObject({ outcome: 'accepted', requestId: 'req-g-1', responseId: 'resp-g-1', reportedAssertion: 'Affirmed' });
    for (const edited of ['perhaps', null, 5]) expect(run(edited)).toMatchObject({ outcome: 'rejected', reason: 'AnswerNotInDescriptor' });
  });
});
