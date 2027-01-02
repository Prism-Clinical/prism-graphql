/**
 * EXPERIMENTAL, NONCLINICAL. Cards P3.3 and P3.4: a case file's case line, program line, context, records,
 * retractions and snapshot statements.
 */
import { parseCases } from '../../case/parse';
import type { CaseNode, CaseValueNode } from '../../case/tree';
import { builtKind } from '../../record/build';
import { MAX_SOURCE_BYTES } from '../../text/source';

const read = (text: string) => parseCases(text, 'a.pplcase');
const NONE = `  failures none retractions none rejected none\n`;
const START = `case "C"\n  program Demo version '0.1.0'\n  subject 'p1' episode 'e1' encounter 'n1'\n  snapshot 'snap-1'\n`;
/** A whole case with nothing in it. Its four lines come first, so a statement added after it is on line 6. */
const HEAD = `${START}${NONE}`;
const KEY = "source: 's1', localId: 'r1', revision: '1'";
/** One case with one record that has the given fields after its key. */
const withFields = (fields: string) => read(`${HEAD}  record Tuple { ${KEY}${fields === '' ? '' : `, ${fields}`} }\n`);
const only = (result: ReturnType<typeof read>): CaseNode => {
  expect(result.diagnostics).toEqual([]);
  expect(result.tree!.cases).toHaveLength(1);
  return result.tree!.cases[0]!;
};
const record = (fields: string) => only(withFields(fields)).records[0]!.built!;
/** The one diagnostic of a case, as code, line:column and message. */
const problem = (result: ReturnType<typeof read>) => {
  expect(result.diagnostics).toHaveLength(1);
  const { code, span, message } = result.diagnostics[0]!;
  return { code, at: `${span.start.line}:${span.start.column}`, message };
};
const fieldProblem = (fields: string) => problem(withFields(fields));

describe('the example of SPEC 4.4', () => {
  const EXAMPLE = `case "Alarm status conflicts"
  program GerdAdvice version '0.1.0'
  subject 'p1' episode 'e1' encounter 'n1'
  snapshot 'snap-1'
  record Tuple { source: 's1', localId: 'r1', revision: '1', assertion: 'Affirmed' }
  record Tuple { source: 's1', localId: 'r2', revision: '1', assertion: 'Denied' }
  expect evidence "Alarm symptom" Unknown because Conflicting
  expect recommendation "Smaller meals" Unresolved
`;
  const WITH_NONE = `${EXAMPLE}  failures none\n  retractions none\n  rejected none\n`;
  it('parses', () => {
    const node = only(read(WITH_NONE));
    expect(node.name.value).toBe('Alarm status conflicts');
    expect(node.program).toMatchObject({ library: 'GerdAdvice', version: '0.1.0' });
    expect(node.snapshot!.value).toBe('snap-1');
    expect(node.context).toEqual({ subject: 'p1', episode: { known: 'e1' }, encounter: { known: 'n1' } });
    expect(builtKind(node.context)).toBe('EvaluationContext');
    expect(node.records.map((r) => [r.built!.key.localId, r.built!.assertion])).toEqual([
      ['r1', { state: 'present', value: 'Affirmed' }],
      ['r2', { state: 'present', value: 'Denied' }],
    ]);
    expect(node.records.every((r) => builtKind(r.built) === 'EvidenceRecord')).toBe(true);
    expect(node.span.start).toEqual({ line: 1, column: 1 });
  });
  it('without the three none lines it is an error (R-CASE-10)', () => {
    const result = read(EXAMPLE);
    expect(result.diagnostics.map((d) => [d.code, d.message])).toEqual([
      ['MISSING_CLAUSE', "This case states no retraction and does not write 'retractions none'. A case states its failures, retractions and rejected items, or says that there are none."],
      ['MISSING_CLAUSE', "This case states no failure and does not write 'failures none'. A case states its failures, retractions and rejected items, or says that there are none."],
      ['MISSING_CLAUSE', "This case states no rejected item and does not write 'rejected none'. A case states its failures, retractions and rejected items, or says that there are none."],
    ]);
    expect(result.diagnostics.every((d) => d.span.start.line === 1 && d.rule === 'Alarm status conflicts')).toBe(true);
  });
  it('an omitted field is absent', () => {
    const { key, revision, assertion, unrecognized, ...rest } = only(read(WITH_NONE)).records[0]!.built!;
    expect(Object.keys(rest)).toHaveLength(12);
    for (const field of Object.values(rest)) expect(field).toEqual({ state: 'absent' });
    expect([key, revision, unrecognized]).toEqual([{ source: 's1', localId: 'r1' }, '1', []]);
  });
  it('a dotted library name and several cases', () => {
    const result = read(`${HEAD.replace('Demo', 'Prism.Demo.X')}case "D"\n  program Demo version '2'\n  subject 'p2' episode 'e' encounter 'n' snapshot 's'\n${NONE}`);
    expect(result.diagnostics).toEqual([]);
    expect(result.tree!.cases.map((c) => [c.name.value, c.program!.library, c.context!.subject])).toEqual([
      ['C', 'Prism.Demo.X', 'p1'],
      ['D', 'Demo', 'p2'],
    ]);
  });
});

describe('a full record', () => {
  it('every field of the record model', () => {
    const built = record(
      `recordType: 'demo-model/DemoAssessment@0.1', subject: 'p1', episode: 'e1', encounter: 'n1', ` +
        `supersedes: Tuple { source: 's1', localId: 'r0', revision: '1' }, concept: Tuple { system: 'demo-cs', code: 'item-x' }, ` +
        `assertion: 'Affirmed', assertionKind: 'ClinicianDocumented', author: Tuple { actor: 'u1', permissions: { 'amend', 'retract' } }, ` +
        `provenance: Tuple { acquisition: 'a0', sourceRecordRef: 's1:r1:1' }, observed: @2026-12-27, recorded: @2026-12`,
    );
    expect(built).toMatchObject({
      recordType: { state: 'present', value: 'demo-model/DemoAssessment@0.1' },
      supersedes: { state: 'present', value: { source: { state: 'present', value: 's1' }, revision: { state: 'present', value: '1' } } },
      concept: { state: 'present', value: [{ system: { state: 'present', value: 'demo-cs' }, code: { state: 'present', value: 'item-x' } }] },
      assertionKind: { state: 'present', value: 'ClinicianDocumented' },
      author: { state: 'present', value: { actor: { state: 'present', value: 'u1' }, permissions: { state: 'present', value: ['amend', 'retract'] } } },
      provenance: { state: 'present', value: { acquisition: { state: 'present', value: 'a0' } } },
      observed: { state: 'present', value: { date: '2026-12-27', time: null } },
      recorded: { state: 'present', value: '2026-12' },
      storedAt: { state: 'absent' },
    });
  });
  it('an omitted member of a Tuple is absent, and an empty list of texts is a list', () => {
    expect(record(`author: Tuple { permissions: { } }`).author).toEqual({ state: 'present', value: { actor: { state: 'absent' }, permissions: { state: 'present', value: [] } } });
  });
  it('fields named as words of the language parse (R-CASE-7)', () => {
    const built = record(`episode: 'e1', encounter: 'n1', kind: unrecognized 'k', concept: Tuple { system: 's', code: 'c' }, code: unrecognized 'x', version: unrecognized '', Tuple: unrecognized 'y', define: unrecognized 'z'`);
    expect(built.episode).toEqual({ state: 'present', value: 'e1' });
    expect(built.unrecognized.map((u) => u.name)).toEqual(['kind', 'code', 'version', 'Tuple', 'define']);
  });
});

describe('malformed values (R-CASE-1)', () => {
  it.each([
    ['malformed null', { kind: 'null', text: 'null' }],
    [`malformed number '1.0'`, { kind: 'number', text: '1' }],
    [`malformed number '1e400'`, { kind: 'number', text: '1e400' }],
    [`malformed number '9007199254740993'`, { kind: 'number', text: '9007199254740993' }],
    [`malformed boolean 'true'`, { kind: 'boolean', text: 'true' }],
    [`malformed text 'Maybe'`, { kind: 'text', text: 'Maybe' }],
    [`malformed structure 'Tuple{a:1,b:2}'`, { kind: 'structure', text: 'Tuple{a:1,b:2}' }],
    [`malformed structure '{1,\\'x\\',null}'`, { kind: 'structure', text: "{1,'x',null}" }],
    [`malformed structure 'Tuple{:}'`, { kind: 'structure', text: 'Tuple{:}' }],
  ])('assertion: %s', (written, kept) => {
    expect(record(`assertion: ${written}`).assertion).toEqual({ state: 'malformed', ...kept });
  });
  it('malformed with no kind is an error', () => {
    expect(fieldProblem(`assertion: malformed 'Maybe'`)).toMatchObject({ code: 'SYNTAX_ERROR', at: '6:73' });
    expect(fieldProblem(`assertion: malformed 'Maybe'`).message).toContain("malformed text '…'");
    expect(fieldProblem(`assertion: malformed`).code).toBe('SYNTAX_ERROR');
    expect(fieldProblem(`assertion: malformed list '{}'`)).toMatchObject({ code: 'SYNTAX_ERROR', at: '6:83' });
  });
  it("a value that is not allowed, written without 'malformed', is an error that says how to write it", () => {
    expect(fieldProblem(`assertion: 'Maybe'`)).toEqual({
      code: 'TYPE_MISMATCH',
      at: '6:73',
      message: "'assertion' may be 'Affirmed', 'Denied', 'Indeterminate', and 'Maybe' is none of them. If the chart really holds it, write malformed text 'Maybe'.",
    });
    expect(fieldProblem(`assertion: true`).message).toBe("'true' is not a value that a field may hold. If the chart really holds it, write malformed boolean 'true'.");
    expect(fieldProblem(`assertion: null`).message).toContain('write malformed null');
    expect(fieldProblem(`assertion: { 'Affirmed' }`).code).toBe('TYPE_MISMATCH');
    expect(fieldProblem(`author: 'u1'`).message).toContain("'author' holds a Tuple with actor, permissions.");
    expect(fieldProblem(`subject: @2026-12-27`).message).toContain("'subject' holds text in single quotes.");
    expect(fieldProblem(`author: Tuple { permissions: 'amend' }`).message).toContain('a list of texts in braces');
  });
  it("'malformed' on a value the field allows is an error", () => {
    expect(fieldProblem(`assertion: malformed text 'Affirmed'`)).toEqual({ code: 'TYPE_MISMATCH', at: '6:73', message: "'assertion' allows this value, so it is not malformed. Write it without 'malformed'." });
    expect(fieldProblem(`subject: malformed text 'p1'`).code).toBe('TYPE_MISMATCH');
    expect(fieldProblem(`observed: malformed text '2026-12-27'`).code).toBe('TYPE_MISMATCH');
    expect(fieldProblem(`observed: malformed text '2019'`).code).toBe('TYPE_MISMATCH');
    expect(fieldProblem(`author: Tuple { permissions: malformed structure '{\\'a\\'}' }`).code).toBe('TYPE_MISMATCH');
    // The same kinds on values the field does not allow are accepted.
    expect(record(`observed: malformed text 'last spring'`).observed).toEqual({ state: 'malformed', kind: 'text', text: 'last spring' });
    expect(record(`author: Tuple { permissions: malformed structure '{1}' }`).author).toMatchObject({ value: { permissions: { state: 'malformed', text: '{1}' } } });
    expect(record(`subject: malformed number '7'`).subject).toEqual({ state: 'malformed', kind: 'number', text: '7' });
  });
  it('the text of a structure is in its normal form, and the error shows it', () => {
    for (const written of ['Tuple{a:1, b:2}', 'Tuple{b:2,a:1}', 'Tuple { a:1,b:2 }', 'Tuple{a:1.0,b:2}', 'Tuple{"a":1,b:2}']) {
      const found = fieldProblem(`assertion: malformed structure '${written}'`);
      expect(found.code).toBe('SYNTAX_ERROR');
      expect(found.message).toContain("Write 'Tuple{a:1,b:2}'.");
    }
    expect(fieldProblem(`assertion: malformed structure 'Tuple{a:1'`).message).toContain('is not the text of a structure');
    expect(fieldProblem(`assertion: malformed structure '7'`).message).toContain('is not the text of a structure');
  });
  it('the other kinds check their text', () => {
    expect(fieldProblem(`assertion: malformed null 'x'`).message).toBe("'malformed null' takes no text.");
    expect(fieldProblem(`assertion: malformed boolean 'yes'`).message).toContain("takes 'true' or 'false'");
    expect(fieldProblem(`assertion: malformed number 'seven'`).message).toContain("'seven' is not a number.");
    expect(fieldProblem(`assertion: malformed text`).message).toContain('is followed by the value as text');
  });
});

describe('quantities', () => {
  // No field of demo-model holds a quantity yet, so the value is read from the tree, beside the error that
  // says the field does not allow it.
  const quantity = (written: string): CaseValueNode => {
    const result = withFields(`assertion: ${written}`);
    expect(result.diagnostics.map((d) => d.code)).toEqual(['TYPE_MISMATCH']);
    return result.tree!.cases[0]!.records[0]!.fields.at(-1)!.value;
  };
  it('7.0 and 7.00 are one value with places 1 and 2', () => {
    expect(quantity(`7.0 'mg'`)).toMatchObject({ kind: 'quantity', quantity: { value: '7', places: 1, unit: 'mg' } });
    expect(quantity(`7.00 'mg'`)).toMatchObject({ kind: 'quantity', quantity: { value: '7', places: 2, unit: 'mg' } });
    expect(quantity(`265 days`)).toMatchObject({ kind: 'quantity', quantity: { value: '265', places: 0, unit: 'days' } });
  });
  it("a quantity past the ceiling is an error without 'malformed'", () => {
    const result = withFields(`assertion: 6.99999999999999999 'mg'`);
    expect(result.diagnostics[0]).toMatchObject({ code: 'SYNTAX_ERROR', span: { start: { line: 6, column: 73 } } });
    expect(result.diagnostics[0]!.message).toContain("write malformed number '6.99999999999999999'");
    expect(record(`assertion: malformed number '6.99999999999999999'`).assertion).toEqual({ state: 'malformed', kind: 'number', text: '699999999999999999e-17' });
  });
});

describe('unrecognized fields (R-CASE-9)', () => {
  it("label: unrecognized 'x' is kept as unrecognized", () => {
    expect(record(`label: unrecognized 'x', note: unrecognized ''`).unrecognized).toEqual([
      { name: 'label', text: 'x' },
      { name: 'note', text: '' },
    ]);
  });
  it("an unknown field name without 'unrecognized' is an error at the name", () => {
    expect(fieldProblem(`label: 'x'`)).toEqual({
      code: 'SYNTAX_ERROR',
      at: '6:62',
      message: "A record has no field 'label'. If the chart holds a field the model does not know, write it on purpose: label: unrecognized '…'.",
    });
  });
  it("a field of the record model cannot be written as unrecognized, and 'unrecognized' needs its text", () => {
    expect(fieldProblem(`assertion: unrecognized 'x'`).code).toBe('TYPE_MISMATCH');
    expect(fieldProblem(`label: unrecognized`).message).toContain("'unrecognized' is followed by the text");
    expect(fieldProblem(`label: unrecognized text 'x'`).message).toContain("'unrecognized' is followed by the text");
    expect(fieldProblem(`concept: Tuple { system: 's', label: unrecognized 'x' }`).message).toBe("This Tuple has no field 'label'. Its fields are system, code.");
  });
});

describe('codes', () => {
  const ONE = `Tuple { system: 'demo-cs', code: 'a' }`;
  const TWO = `Tuple { system: 'demo-cs', code: 'b' }`;
  it('one code without the outer braces is a list of one', () => {
    expect(record(`concept: ${ONE}`)).toEqual(record(`concept: { ${ONE} }`));
    expect(record(`concept: ${ONE}`).concept).toMatchObject({ value: [{ code: { value: 'a' } }] });
  });
  it('two codes keep their order', () => {
    const codes = (written: string) => (record(written).concept as any).value.map((c: any) => c.code.value);
    expect(codes(`concept: { ${ONE}, ${TWO} }`)).toEqual(['a', 'b']);
    expect(codes(`concept: { ${TWO}, ${ONE}, ${TWO} }`)).toEqual(['b', 'a', 'b']);
  });
  it('an empty list is an error that says to leave the field out', () => {
    expect(fieldProblem(`concept: {}`)).toEqual({ code: 'TYPE_MISMATCH', at: '6:71', message: "'concept' is an empty list. A record with no code leaves the field out." });
  });
  it('a part of a code may be malformed or left out', () => {
    expect(record(`concept: Tuple { code: malformed number '7' }`).concept).toEqual({
      state: 'present',
      value: [{ system: { state: 'absent' }, code: { state: 'malformed', kind: 'number', text: '7' } }],
    });
  });
});

describe('repeats and names (R-CASE-2)', () => {
  it('a repeated field gives REPEATED_CLAUSE with both lines', () => {
    const result = read(`${HEAD}  record Tuple { ${KEY},\n    assertion: 'Affirmed',\n    assertion: 'Denied' }\n`);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0]).toMatchObject({ code: 'REPEATED_CLAUSE', rule: 'C', span: { start: { line: 8, column: 5 } }, related: { start: { line: 7, column: 5 } } });
    expect(result.diagnostics[0]!.message).toBe("The field 'assertion' is written twice in this Tuple. The first is on line 7.");
  });
  it.each(['program Demo version \'2\'', "subject 'p2'", "episode 'e2'", "encounter unknown because Missing", "snapshot 's2'", 'today @2026-12-27\n  today @2026-12-28'])('a repeated statement: %s', (statement) => {
    const found = problem(read(`${HEAD}  ${statement}\n`));
    expect(found.code).toBe('REPEATED_CLAUSE');
    expect(found.message).toMatch(/is written twice in this case\. The first is on line \d\./);
  });
  it('two cases with one name give DUPLICATE_NAME', () => {
    const result = read(`${HEAD}${HEAD}`);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0]).toMatchObject({ code: 'DUPLICATE_NAME', span: { start: { line: 6, column: 6 } }, related: { start: { line: 1, column: 6 } } });
  });
  it('a statement a case must have is not filled in', () => {
    const found = problem(read(`case "C"\n  subject 'p1'\n${NONE}`));
    expect(found).toMatchObject({ code: 'MISSING_CLAUSE', at: '1:6' });
    expect(found.message).toContain("does not state 'program', 'episode', 'encounter', 'snapshot'");
  });
  it('a record needs its source, local ID and revision', () => {
    expect(problem(read(`${HEAD}  record Tuple { source: 's1', assertion: 'Affirmed' }\n`))).toMatchObject({ code: 'MISSING_CLAUSE', at: '6:10' });
    expect(problem(read(`${HEAD}  record Tuple { source: 's', localId: malformed null, revision: '1' }\n`)).message).toBe(
      "A record needs a readable 'localId': text in single quotes that is not empty. Without one it is no record: write it as a rejected statement.",
    );
    expect(problem(read(`${HEAD}  record Tuple { source: '', localId: 'r', revision: '1' }\n`)).code).toBe('TYPE_MISMATCH');
  });
});

describe('context', () => {
  const body = (lines: string) => read(`case "C"\n  program Demo version '1'\n  snapshot 's'\n  subject 'p1'\n  ${lines}\n${NONE}`);
  it('an unknown episode or encounter is written with its cause', () => {
    expect(only(body(`episode unknown because Conflicting\n  encounter unknown because Missing, Invalid`)).context).toEqual({
      subject: 'p1',
      episode: { unknown: ['Conflicting'] },
      encounter: { unknown: ['Missing', 'Invalid'] },
    });
    expect(problem(body(`episode unknown because Confused encounter 'n'`))).toMatchObject({ code: 'SYNTAX_ERROR', at: '5:27' });
    expect(problem(body(`episode unknown since Missing encounter 'n'`)).message).toContain('episode unknown because Conflicting');
  });
  it("after a known episode, 'started' is optional", () => {
    expect(only(body(`episode 'e1' started @2026-05-01 encounter 'n1'`)).context).toMatchObject({ episode: { known: 'e1' }, episodeStarted: '2026-05-01' });
    expect(problem(body(`episode unknown because Missing started @2026-05-01 encounter 'n1'`)).message).toContain("'started' says when a known episode began");
    expect(problem(body(`episode 'e1' encounter 'n1' started @2026-05-01`)).code).toBe('SYNTAX_ERROR');
    expect(problem(body(`episode 'e1' started @2026-05 encounter 'n1'`)).message).toBe("'started' takes a full date, with its month and day, and @2026-05 is not one.");
  });
  it("'today' gives the run date, and is never defaulted", () => {
    expect(only(body(`episode 'e' encounter 'n' today @2026-12-27`)).context!.runDate).toEqual({ date: '2026-12-27', time: null });
    expect(only(body(`episode 'e' encounter 'n'`)).context!.runDate).toBeUndefined();
  });
  it.each([
    ['today @2026-02-30', /@2026-02-30 is not a date/],
    ['today @2026-12', /'today' takes a full date, with its month and day, and @2026-12 is not one\./],
    ['today @2019', /takes a full date/],
    ['today @2026-12-27T20:00:00.000-05:00', /'today' takes a date without a time/],
  ])('%s is an error', (line, message) => {
    const found = problem(body(`episode 'e' encounter 'n' ${line}`));
    expect(found.code).toBe('SYNTAX_ERROR');
    expect(found.message).toMatch(message);
  });
  it('a time of day is the clinic\'s local time with its offset, and the zone is stated once (owner, 2027-01-01)', () => {
    const NY = `${HEAD}  zone 'America/New_York'\n`;
    const EIGHT_PM = { date: '2026-12-27', time: { utc: '2026-12-28T01:00:00.000Z', zone: 'America/New_York' } };
    const timed = only(read(`${NY}  now @2026-12-27T20:00:00.000-05:00\n  record Tuple { ${KEY}, observed: @2026-12-27T20:00:00.000-05:00, recorded: @2026-07-04T09:30:00.000-04:00, storedAt: @2026-12-27T20:00:05.250-05:00 }\n`));
    expect(timed.context!.runDate).toEqual(EIGHT_PM);
    expect(timed.records[0]!.built).toMatchObject({
      observed: { state: 'present', value: EIGHT_PM },
      recorded: { state: 'present', value: { date: '2026-07-04', time: { utc: '2026-07-04T13:30:00.000Z' } } },
      storedAt: { state: 'present', value: '2026-12-28T01:00:05.250Z' },
    });
    // The zone line may come after the time that needs it.
    expect(only(read(`${HEAD}  record Tuple { ${KEY}, observed: @2026-12-27T20:00:00.000-05:00 }\n  zone 'America/New_York'\n`)).records[0]!.built!.observed).toEqual({ state: 'present', value: EIGHT_PM });

    // A case may state the fallback zone of a clinic with none filled in.
    expect(only(read(`${HEAD}  zone 'UTC'\n  now @2026-12-28T01:00:00.000+00:00\n`)).context!.runDate).toEqual({ date: '2026-12-28', time: { utc: '2026-12-28T01:00:00.000Z', zone: 'UTC' } });
    const inNY = (fields: string) => problem(read(`${NY}  record Tuple { ${KEY}, ${fields} }\n`));
    expect(inNY(`observed: @2026-12-27T20:00:00.000-06:00`)).toEqual({ code: 'SYNTAX_ERROR', at: '7:72', message: "@2026-12-27T20:00:00.000-06:00 does not match the time zone America/New_York: at that moment the clinic's clock shows 2026-12-27T21:00:00. Check the offset." });
    expect(inNY(`observed: @2026-07-04T09:30:00.000-05:00`).message).toContain('does not match the time zone');
    expect(inNY(`observed: @2026-12-28T01:00:00.000Z`).message).toContain('is written in UTC');
    expect(inNY(`observed: @2026-12-27T20:00:00.000`).message).toContain('is not a time a case can write (no-offset)');
    expect(inNY(`storedAt: @2026-12-27`).message).toContain("'storedAt' holds a time.");
    expect(fieldProblem(`observed: @2026-12-27T20:00:00.000-05:00`)).toMatchObject({ code: 'SYNTAX_ERROR', at: '6:72', message: expect.stringContaining('states no time zone') });
    expect(problem(read(`${HEAD}  zone 'New York'\n`))).toMatchObject({ code: 'SYNTAX_ERROR', at: '6:8', message: "'New York' is not a time zone. A clinic's time zone is a region name, such as 'America/New_York', or 'UTC' for a clinic with none filled in." });
    expect(problem(read(`${HEAD}  zone 'Etc/UTC'\n`)).code).toBe('SYNTAX_ERROR');
    expect(problem(read(`${NY}  zone 'America/Chicago'\n`)).code).toBe('REPEATED_CLAUSE');
    expect(problem(read(`${NY}  today @2026-12-27\n  now @2026-12-27T20:00:00.000-05:00\n`))).toMatchObject({ code: 'REPEATED_CLAUSE', message: expect.stringContaining("both 'today' and 'now'") });
    expect(problem(read(`${NY}  now @2026-12-27\n`)).message).toContain("'now' takes a time.");
    expect(record(`storedAt: malformed text 'yesterday'`).storedAt).toEqual({ state: 'malformed', kind: 'text', text: 'yesterday' });
  });
});

describe('dates in a record', () => {
  it('a full date, a month and a year', () => {
    expect(record(`observed: @2019`).observed).toEqual({ state: 'present', value: '2019' });
    expect(record(`observed: @2026-12`).observed).toEqual({ state: 'present', value: '2026-12' });
    expect(record(`recorded: @2019`).recorded).toEqual({ state: 'present', value: '2019' });
    expect(record(`recorded: @2026-12-27`).recorded).toEqual({ state: 'present', value: { date: '2026-12-27', time: null } });
  });
  it('a date that is no date is an error', () => {
    expect(fieldProblem(`observed: @2026-02-30`)).toMatchObject({ code: 'SYNTAX_ERROR', at: '6:72' });
    expect(fieldProblem(`observed: @2026-13`).code).toBe('SYNTAX_ERROR');
    expect(fieldProblem(`observed: '2026-12-27'`).message).toContain("'observed' holds a date, such as @2026-12-27");
  });
});

describe('source rules are those of a program (R-CASE-12)', () => {
  it("'\\q' and half of a character pair are errors", () => {
    expect(fieldProblem(`assertion: malformed text '\\q'`).message).toContain('\\q is not an escape');
    expect(fieldProblem(`assertion: malformed text '\\uD800'`).message).toContain('half of a character pair');
    expect(problem(read(HEAD.replace('"C"', '"\\q"'))).message).toContain('\\q is not an escape');
  });
  it('a case file over 131,072 bytes is refused', () => {
    const result = read(`${HEAD}// ${'x'.repeat(MAX_SOURCE_BYTES)}\n`);
    expect(result.tree).toBeNull();
    expect(result.diagnostics.map((d) => d.code)).toEqual(['SOURCE_TOO_LARGE']);
  });
  it('chart text may be empty, only spaces, or hold an invisible character as an escape', () => {
    expect(record(`assertion: malformed text ''`).assertion).toEqual({ state: 'malformed', kind: 'text', text: '' });
    expect(record(`assertion: malformed text ' '`).assertion).toEqual({ state: 'malformed', kind: 'text', text: ' ' });
    expect(record(`note: unrecognized ''`).unrecognized).toEqual([{ name: 'note', text: '' }]);
    expect(record(`assertion: malformed text 'a\\u200Bb'`).assertion).toEqual({ state: 'malformed', kind: 'text', text: 'a\u200Bb' });
  });
  it('a case with an empty name, and a raw U+200B anywhere, are errors', () => {
    expect(problem(read(HEAD.replace('"C"', '""'))).message).toContain('This name is empty');
    const hidden = withFields(`assertion: malformed text 'a\u200Bb'`);
    expect(hidden.tree).toBeNull();
    expect(hidden.diagnostics.map((d) => d.code)).toEqual(['HIDDEN_CHARACTER']);
    expect(problem(read(HEAD.replace("'p1'", "''"))).message).toContain('This text is empty');
  });
  it('text left open is reported once, and the next case is still read', () => {
    const result = read(`${HEAD}  record Tuple { ${KEY}, assertion: 'Affirmed }\n`);
    expect(result.tree).toBeNull();
    expect(result.diagnostics).toHaveLength(1);
    expect(result.diagnostics[0]!.message).toContain('not closed before the end of its line');
  });
});

describe('syntax errors', () => {
  it('one mistake gives one diagnostic, and no tree', () => {
    const result = read(`${HEAD}  record Tuple { ${KEY} assertion: 'Affirmed' }\n  record Tuple { ${KEY} }\n`);
    expect(result.tree).toBeNull();
    expect(problem(result)).toMatchObject({ code: 'SYNTAX_ERROR', at: '6:61' });
  });
  it.each([
    ['', "The file is empty. A case file starts with 'case' and the name of the case in double quotes."],
    ["subject 'p1'", "A case file starts with 'case' and the name of the case in double quotes, but found 'subject'."],
    ['case', "Expected a name in double quotes or a word after 'case', but the statement ends here."],
    [`${HEAD}  record 'x'`, "'record' is followed by a Tuple: record Tuple { … }."],
    [`${HEAD}  subject Tuple { }`, "'subject' is not followed by a Tuple. The statements of a case are 'program', 'subject', 'episode', 'encounter', 'snapshot', 'zone', 'today', 'now', 'record', 'retraction', 'coverage', 'failure', 'rejected' and 'expect'. A case of the assessment loop also states 'request', 'answer', 'actor' and 'registry'."],
    [`${HEAD}  today 'x'`, "'today' is followed by a date, such as @2026-12-27."],
  ])('%j', (text, message) => {
    const result = read(text);
    expect(result.diagnostics.map((d) => d.message)).toContain(message);
  });
  it('a name of a case that is not in double quotes', () => {
    expect(problem(read(HEAD.replace('"C"', 'C'))).message).toBe('The name of a case is written in double quotes: case "C".');
  });
  it('never throws on arbitrary text', () => {
    for (const text of ['case "C" record', 'case "C" record Tuple {', '}}}', 'case case case', 'case "C" episode', `case "C" record Tuple { a: { { { } } }`, 'Tuple { : }', `case "C" record Tuple { 'x': 'y' }`]) {
      expect(() => read(text)).not.toThrow();
      expect(read(text).diagnostics.length).toBeGreaterThan(0);
    }
  });
});

describe('the other statements (P3.4, R-CASE-5)', () => {
  const STATEMENT = `recordType: 'demo-model/DemoAssessment@0.1', subject: 'p1', sources: { 's1', 's2' }`;
  const COVERAGE = `coverage Tuple { id: 'cov-all', appliesTo: 'snap-1', ${STATEMENT}, status: 'Complete', attestedBy: 'demo-adapter@1' }`;
  const FAILURE = `failure Tuple { id: 'f1', attempt: 'a1', appliesTo: 'snap-1', outcome: 'TimedOut', ${STATEMENT}, valueSet: 'vs', episode: 'e1', encounter: 'n1' }`;
  const REJECTED = `rejected Tuple { id: 'x1', appliesTo: 'snap-1', reason: 'UnreadableKey', ${STATEMENT} }`;
  const RETRACTION =
    `retraction Tuple { id: 't1', source: 's1', localId: 'r1', target: Tuple { source: 's1', localId: 'r1', revision: '1' }, ` +
    `author: Tuple { actor: 'u1', permissions: { 'retract' } }, provenance: Tuple { acquisition: 'a0', sourceRecordRef: 's1:t1' } }`;
  const lines = (...statements: string[]) => read(`${START}${statements.map((statement) => `  ${statement}\n`).join('')}`);
  const text = (value: unknown) => ({ state: 'present', value });

  it('one full example of each', () => {
    const node = only(lines(COVERAGE, FAILURE, REJECTED, RETRACTION));
    expect(node.coverage[0]!.built).toEqual({
      id: 'cov-all',
      appliesTo: text('snap-1'),
      recordType: text('demo-model/DemoAssessment@0.1'),
      subject: text('p1'),
      sources: text(['s1', 's2']),
      status: text('Complete'),
      attestedBy: text('demo-adapter@1'),
      unrecognized: [],
    });
    expect(node.failures[0]!.built).toMatchObject({ id: 'f1', attempt: text('a1'), outcome: text('TimedOut'), valueSet: text('vs'), episode: text('e1'), encounter: text('n1'), sources: text(['s1', 's2']) });
    expect(node.rejected[0]!.built).toMatchObject({ id: 'x1', appliesTo: text('snap-1'), reason: text('UnreadableKey') });
    expect(node.retractions[0]!.built).toMatchObject({
      id: 't1',
      key: { source: 's1', localId: text('r1') },
      target: text({ source: text('s1'), localId: text('r1'), revision: text('1') }),
      author: text({ actor: text('u1'), permissions: text(['retract']) }),
      storedAt: { state: 'absent' },
    });
    expect([node.coverage[0]!.built, node.failures[0]!.built, node.rejected[0]!.built, node.retractions[0]!.built].map(builtKind)).toEqual(['CoverageStatement', 'AcquisitionFailure', 'RejectedItem', 'Retraction']);
  });
  it('each with a missing member keeps it absent', () => {
    const node = only(lines(`coverage Tuple { id: 'c' }`, `failure Tuple { id: 'f' }`, `rejected Tuple { id: 'x' }`, `retraction Tuple { id: 't', source: 's1' }`));
    const fieldsOf = ({ id, key, unrecognized, ...fields }: any) => Object.values({ ...fields, ...(key === undefined ? {} : { localId: key.localId }) });
    for (const [built, count] of [[node.coverage[0]!.built, 6], [node.failures[0]!.built, 9], [node.rejected[0]!.built, 5], [node.retractions[0]!.built, 5]] as const) {
      expect(fieldsOf(built)).toHaveLength(count);
      for (const field of fieldsOf(built)) expect(field).toEqual({ state: 'absent' });
    }
  });
  it('a second statement with the same ID and different content stays separate', () => {
    const node = only(lines(COVERAGE, COVERAGE.replace('Complete', 'Incomplete'), 'failures none retractions none rejected none'));
    expect(node.coverage.map((c) => [c.built!.id, c.built!.status])).toEqual([
      ['cov-all', text('Complete')],
      ['cov-all', text('Incomplete')],
    ]);
  });
  it.each([
    ['failure', 'failures', FAILURE],
    ['retraction', 'retractions', RETRACTION],
    ['rejected item', 'rejected', REJECTED],
  ])('a case with no %s and no none line is an error, and both together are an error', (one, plural, statement) => {
    const others = ['failures', 'retractions', 'rejected'].filter((word) => word !== plural).map((word) => `${word} none`);
    expect(problem(lines(...others))).toEqual({
      code: 'MISSING_CLAUSE',
      at: '1:6',
      message: `This case states no ${one} and does not write '${plural} none'. A case states its failures, retractions and rejected items, or says that there are none.`,
    });
    only(lines(...others, statement));
    only(lines(...others, `${plural} none`));
    const both = lines(...others, statement, `${plural} none`);
    expect(problem(both)).toMatchObject({ code: 'REPEATED_CLAUSE', at: '8:3' });
    expect(both.diagnostics[0]!.message).toBe(`This case writes '${plural} none' and also states a ${one} on line 7. Write one or the other.`);
    expect(problem(lines(...others, `${plural} none`, `${plural} none`)).code).toBe('REPEATED_CLAUSE');
  });
  it('a coverage statement with sources parses, and members named as words of the language (R-CASE-7)', () => {
    const node = only(lines(`coverage Tuple { id: 'c', sources: { 's1' }, version: unrecognized 'v', define: unrecognized '' }`, 'failures none retractions none rejected none'));
    expect(node.coverage[0]!.built).toMatchObject({ sources: text(['s1']), unrecognized: [{ name: 'version', text: 'v' }, { name: 'define', text: '' }] });
  });
  it('malformed and unrecognized members work as in a record', () => {
    const node = only(lines(`coverage Tuple { id: 'c', status: malformed text 'Maybe', sources: malformed null }`, 'failures none retractions none rejected none'));
    expect(node.coverage[0]!.built).toMatchObject({ status: { state: 'malformed', kind: 'text', text: 'Maybe' }, sources: { state: 'malformed', kind: 'null' } });
    expect(problem(lines(`coverage Tuple { id: 'c', status: 'Maybe' }`, 'failures none retractions none rejected none')).message).toContain("'status' may be 'Complete', 'Incomplete', 'Unknown'");
    expect(problem(lines(`coverage Tuple { id: 'c', revision: '1' }`, 'failures none retractions none rejected none')).message).toContain("A coverage statement has no field 'revision'.");
  });
  it('a statement needs its readable members', () => {
    const rest = 'failures none retractions none';
    expect(problem(lines(`rejected Tuple { reason: 'x' }`, rest)).message).toBe("This rejected item does not state 'id'. Without one no rejected item can be stated.");
    expect(problem(lines(`rejected Tuple { id: malformed null }`, rest)).message).toContain("A rejected item needs a readable 'id'");
    expect(problem(lines(`retraction Tuple { id: 't' }`, 'failures none rejected none')).message).toContain("does not state 'source'");
    only(lines(`retraction Tuple { id: 't', source: 's', localId: malformed number '7' }`, 'failures none rejected none'));
  });
  it('wrong forms say what fits', () => {
    const rest = 'failures none retractions none rejected none';
    expect(lines('failures Tuple { }', rest).diagnostics.map((d) => d.message)).toContain("'failures' is followed by 'none'. One failure is written 'failure Tuple { … }'.");
    expect(lines('subject none', rest).diagnostics.map((d) => d.message)).toContain("'subject none' is not a statement. A case may write 'failures none', 'retractions none' and 'rejected none'.");
    expect(lines("coverage 'x'", rest).diagnostics.map((d) => d.message)).toContain("'coverage' is followed by a Tuple: coverage Tuple { … }.");
  });
});
