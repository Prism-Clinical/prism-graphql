import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CQL_LEDGER } from '../../text/cql-ledger';
import type { LedgerRowName } from '../../text/cql-ledger';
import { parseProgram } from '../../text/parse';

const HEADER = "ppl 2\nlibrary X version '1'\n";
const parse = (body: string) => parseProgram(HEADER + body, 'x.ppl');
/** Diagnostics of a program body as `CODE line:from-to`, lines counted from the body's first line. */
const errors = (body: string) =>
  parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column}-${d.span.end.column}`);
const messages = (body: string) => parse(body).diagnostics.map((d) => d.message);

/** One or more programs for each ledger row that refuses something: the body, and where the error is. */
const REFUSED: readonly (readonly [LedgerRowName, string, string])[] = [
  ['equality', 'define "B": "A".value = true\n', 'CQL_NOT_SUPPORTED 1:23-24'],
  ['equality', 'define "B": "A" != "C"\n', 'CQL_NOT_SUPPORTED 1:17-19'],
  ['exists', 'define "B": exists "A"\n', 'CQL_NOT_SUPPORTED 1:13-19'],
  ['unknownTest', 'define "B": "A".value is null\n', 'CQL_NOT_SUPPORTED 1:23-25'],
  ['unknownTest', 'define "B": "A".value is not null\n', 'CQL_NOT_SUPPORTED 1:23-25'],
  ['unknownTest', 'define "B": "A".value is true\n', 'CQL_NOT_SUPPORTED 1:23-25'],
  ['unknownTest', 'define "B": "A".value is false\n', 'CQL_NOT_SUPPORTED 1:23-25'],
  ['unknownTest', 'define "B": Coalesce("A".value, false)\n', 'CQL_NOT_SUPPORTED 1:13-21'],
  ['unknownTest', 'define "B": IsNull("A".value)\n', 'CQL_NOT_SUPPORTED 1:13-19'],
  ['null', 'define "B": null\n', 'CQL_NOT_SUPPORTED 1:13-17'],
  ['retrieve', 'define "B": [Condition: "Codes"]\n', 'CQL_NOT_SUPPORTED 1:13-14'],
  ['retrieve', 'define "B": from "A" C where "D"\n', 'CQL_NOT_SUPPORTED 1:13-17'],
  ['retrieve', 'define "B": "A" where "D"\n', 'CQL_NOT_SUPPORTED 1:17-22'],
  ['leftOut', 'define "B": if "A" then true else false\n', 'CQL_NOT_SUPPORTED 1:13-15'],
  ['leftOut', 'define "B": case when "A" then true else false end\n', 'CQL_NOT_SUPPORTED 1:13-17'],
  ['leftOut', 'define "B": "A" xor "C"\n', 'CQL_NOT_SUPPORTED 1:17-20'],
  ['leftOut', 'define "B": "A" implies "C"\n', 'CQL_NOT_SUPPORTED 1:17-24'],
  ['leftOut', 'define "B": AgeInYears()\n', 'CQL_NOT_SUPPORTED 1:13-23'],
  ['leftOut', 'define function "F"(a Integer): a\n', 'CQL_NOT_SUPPORTED 1:8-16'],
  ['leftOut', 'parameter "P" Integer default 5\n', 'CQL_NOT_SUPPORTED 1:1-10'],
  ['leftOut', 'context Patient\n', 'CQL_NOT_SUPPORTED 1:1-8'],
  ['leftOut', "using FHIR version '4.0.1'\n", 'CQL_NOT_SUPPORTED 1:1-6'],
  ['leftOut', 'concept "C": { "c1", "c2" } display \'C\'\n', 'CQL_NOT_SUPPORTED 1:1-8'],
  ['leftOut', 'code "c1": \'123\' from "S" display \'c\'\n', 'CQL_NOT_SUPPORTED 1:1-5'],
  ['timeQuantity', 'define "A": 5 days\n', 'CQL_RESERVED 1:13-19'],
  ['timeQuantity', 'define "A": "R".quantity >= 5 seconds\n', 'CQL_RESERVED 1:31-38'],
  ['inequality', 'define "A": "R".value >= 5 days\n', 'CQL_RESERVED 1:13-32'],
  ['interval', 'define "A": Interval[1 day, 2 days]\n', 'CQL_RESERVED 1:13-36'],
  ['interval', 'define "A": "R".quantity in 5 days\n', 'CQL_RESERVED 1:13-35'],
  ['dateLiteral', 'define "A": @2026-01-31\n', 'CQL_RESERVED 1:13-24'],
  ['dateLiteral', 'define "A": @2026-01-31T10:00:00Z\n', 'CQL_RESERVED 1:13-34'],
  ['todayNow', 'define "A": Today()\n', 'CQL_NOT_SUPPORTED 1:13-18'],
  ['todayNow', 'define "A": Now()\n', 'CQL_NOT_SUPPORTED 1:13-16'],
  ['arithmetic', 'define "A": "R".quantity + 1 day >= 5 days\n', 'CQL_RESERVED 1:26-27'],
  ['arithmetic', 'define "A": "R".quantity - 1 day >= 5 days\n', 'CQL_RESERVED 1:26-27'],
  ['arithmetic', 'define "A": "R".quantity * 2 >= 5 days\n', 'CQL_RESERVED 1:26-27'],
  ['arithmetic', 'define "A": "R".quantity / 2 >= 5 days\n', 'CQL_RESERVED 1:26-27'],
  ['arithmetic', 'define "A": difference in days between "S" and "E" >= 5\n', 'CQL_RESERVED 1:13-23'],
  ['bareNumber', 'define "A": "R".quantity >= 38\n', 'CQL_NOT_SUPPORTED 1:29-31'],
  ['bareNumber', 'define "A": 266 >= 38 weeks\n', 'CQL_NOT_SUPPORTED 1:13-16'],
  ['monthsYears', 'define "A": "R".quantity >= 3 months\n', 'CQL_NOT_SUPPORTED 1:31-37'],
  ['monthsYears', 'define "A": "R".quantity < 1 year\n', 'CQL_NOT_SUPPORTED 1:30-34'],
  ['ratio', "define \"A\": 1 'mg' : 2 'mL'\n", 'CQL_RESERVED 1:20-21'],
  ['otherQuantity', 'define "A": "R".quantity = 5 days\n', 'CQL_RESERVED 1:26-27'],
  ['otherQuantity', 'define "A": "R".quantity between 1 day and 5 days\n', 'CQL_RESERVED 1:26-33'],
  ['otherQuantity', 'define "A": "R".quantity > "S".quantity\n', 'CQL_RESERVED 1:13-40'],
  ['otherQuantity', 'define "A": @T10:30\n', 'CQL_RESERVED 1:13-20'],
  ['otherQuantity', 'define "A": Interval[1 day, 2 days] overlaps Interval[1 day, 3 days]\n', 'CQL_RESERVED 1:37-45'],
  // CQL's timing phrases between two facts: other interval operators (R-CQL-2; phase 1 review).
  ['otherQuantity', 'define "A": "B" after "C"\n', 'CQL_RESERVED 1:17-22'],
  ['otherQuantity', 'define "A": "B" before "C"\n', 'CQL_RESERVED 1:17-23'],
  ['otherQuantity', 'define "A": "B" within 2 days of "C"\n', 'CQL_RESERVED 1:17-23'],
  ['otherQuantity', 'define "A": "B" same day as "C"\n', 'CQL_RESERVED 1:17-21'],
  ['otherQuantity', 'define "A": "B" 2 days or more after "C"\n', 'CQL_RESERVED 1:17-18'],
  ['otherQuantity', 'define "A": ("B") 2 days before "C"\n', 'CQL_RESERVED 1:19-20'],
  ['otherQuantity', 'define "A": "B".value 3 weeks or less after "C".value\n', 'CQL_RESERVED 1:23-24'],
  ['otherQuantity', 'define "A": Count("R") >= 2\n', 'CQL_RESERVED 1:13-18'],
];

describe('the CQL ledger (T3)', () => {
  it.each(REFUSED)('%s: %s', (_row, body, expected) => {
    expect(errors(body)).toEqual([expected]);
  });

  it('has a test for every row that refuses something, and for no row that adopts', () => {
    const refusing = Object.entries(CQL_LEDGER).filter(([, row]) => row.code !== null);
    expect([...new Set(REFUSED.map(([row]) => row))].sort()).toEqual(refusing.map(([name]) => name).sort());
    for (const [row, , expected] of REFUSED) expect(expected.startsWith(CQL_LEDGER[row].code!)).toBe(true);
  });

  it('gives each decision its code', () => {
    for (const row of Object.values(CQL_LEDGER)) {
      if (row.decision === 'reject' || row.decision === 'leave out') expect(row.code).toBe('CQL_NOT_SUPPORTED');
      if (row.decision === 'reserve') expect(row.code).toBe('CQL_RESERVED');
      if (row.decision === 'adopt' || row.decision === 'no meaning') expect(row.code).toBeNull();
    }
  });

  it('says "not supported in PPL" or "reserved", names what was written and gives the reason', () => {
    expect(messages('define "B": exists "A"\n')).toEqual(['\'exists\' is not supported in PPL. It turns an empty chart into "no".']);
    expect(messages('define "A": 5 days\n')).toEqual([
      'A quantity outside a limit is reserved in PPL for a later version. A quantity is adopted only inside a limit or a time clause, and only in days, weeks, hours, minutes or a unit in single quotes.',
    ]);
    expect(messages('define "B": "A".value = true\n')).toEqual([
      "'=' here is not supported in PPL. '=' is adopted only between a record's choice field and one of its listed values. Other comparisons have no supported type yet.",
    ]);
    expect(messages('define "A": "R".quantity > "S".quantity\n')).toEqual(['Comparing two readings is reserved in PPL for a later version. No rule needs it yet.']);
    expect(messages('define "B": AgeInYears()\n')).toEqual(["The function 'AgeInYears' is not supported in PPL. There is no current need for it."]);
  });

  it("names 'known' for every way of testing for unknown", () => {
    for (const test of ['"A".value is null', '"A".value is not null', '"A".value is true', 'Coalesce("A".value, false)', 'IsNull("A".value)']) {
      const [message] = messages(`define "B": ${test}\n`);
      expect(message).toMatch(/ is not supported in PPL\. It turns unknown into an answer\. To ask whether a fact is known, write a 'known' rule\.$/);
    }
    expect(messages('define "B": "A".value is not null\n')[0]).toMatch(/^'is not null' /);
  });

  it('still accepts what the ledger adopts', () => {
    expect(errors('define "A": "R".quantity >= 38 weeks\n')).toEqual([]);
    expect(errors('define "A": "R".elapsed < 90 minutes\n')).toEqual([]);
    expect(errors("define \"A\": \"R\".quantity >= 100 'mg'\n")).toEqual([]);
    expect(errors('define "A": "R".quantity in Interval[36 weeks, 38 weeks)\n')).toEqual([]);
    expect(errors('define "A": not ("B" and "C".value) or true\n')).toEqual([]);
    // '=' inside an evidence rule is PPL's own, and 'concept' is a clause there (R-LANG-1).
    const spec = readFileSync(join(__dirname, '../programs/spec.ppl'), 'utf8');
    expect(spec).toMatch(/concept in /);
    expect(spec).toMatch(/established when \S+ = /);
    expect(parseProgram(spec, 'spec.ppl').diagnostics).toEqual([]);
  });

  it("uses CQL's 'include', and no longer refuses it (P6.26)", () => {
    expect(CQL_LEDGER.include).toMatchObject({ decision: 'adopt in part', code: null });
    expect(CQL_LEDGER.leftOut.feature).not.toContain('include');
    expect(errors("include FHIRHelpers version '4.0.1' called FHIRHelpers\n")).toEqual([]);
  });

  it('reads the statement before and after a CQL statement normally', () => {
    expect(errors('define "A": true\ncontext Patient\ndefine "B": "A" and\n')).toEqual(['CQL_NOT_SUPPORTED 2:1-8', 'SYNTAX_ERROR 3:20-20']);
  });

  it('names a CQL statement only where one begins: before a name, and for code and concept before a name and a colon', () => {
    // As a field name these words are words of the language, reported once, and the statement is not cut (phase 1 review, B1).
    const evidence = (field: string) =>
      `evidence "E"\n  policy 'p' version '1'\n  established when ${field} = 'A'\n  refuted when ${field} = 'D'\n`;
    for (const word of ['code', 'context', 'include', 'using', 'parameter']) {
      expect(messages(evidence(word))).toEqual([`'${word}' is a word of the language, so it cannot be a name unless it is in double quotes.`]);
      expect(parse(evidence(word)).diagnostics[0]).toMatchObject({ code: 'SYNTAX_ERROR', rule: 'E', span: { start: { line: 5, column: 20 } } });
      expect(parse(`define "D": true\n  cites ${word}, "B"\n`).diagnostics.map((d) => [d.code, d.rule])).toEqual([['SYNTAX_ERROR', 'D']]);
    }
    expect(errors(evidence('"code"'))).toEqual(expect.not.arrayContaining([expect.stringMatching(/^CQL_NOT_SUPPORTED/)]));
    // In a condition the word is not called a statement either.
    expect(errors('define "D": context and "B"\n')).toEqual(['SYNTAX_ERROR 1:13-20']);
    // A code definition needs its colon to be one.
    expect(parse('only one "O": "A", code "B"\n').diagnostics.map((d) => [d.code, d.rule, d.span.start.column])).toEqual([['SYNTAX_ERROR', 'O', 20]]);
    expect(errors('define "D": true\ncode "c": \'1\' from "S"\n')).toEqual(['CQL_NOT_SUPPORTED 2:1-5']);
  });

  it('has the words that are both CQL operators and words of a PPL clause (P6.7n)', () => {
    const { feature, reason } = CQL_LEDGER.periodWords;
    for (const word of ['starts', 'ends', 'during', 'before', 'after']) expect(feature).toContain(`'${word}'`);
    expect(reason).toContain("as it uses 'within' in 'current within'");
    // Between two facts they are still CQL's operators, and refused as before.
    for (const word of ['starts', 'ends', 'during']) {
      expect(messages(`define "A": "B" ${word} "C"\n`)).toEqual([`The interval operator '${word}' is reserved in PPL for a later version. No rule needs it yet.`]);
    }
  });

  it('names the timing phrases of CQL, and only between two facts of a condition', () => {
    expect(messages('define "A": "B" after "C"\n')).toEqual(["The timing operator 'after' is reserved in PPL for a later version. No rule needs it yet."]);
    expect(messages('define "A": "B" within 2 days of "C"\n')).toEqual(["The timing operator 'within … of' is reserved in PPL for a later version. No rule needs it yet."]);
    expect(messages('define "A": "B" same day as "C"\n')).toEqual(["The timing operator 'same … as' is reserved in PPL for a later version. No rule needs it yet."]);
    expect(messages('define "A": "B" 2 days or more after "C"\n')).toEqual(["The timing operator '2 days or more after' is reserved in PPL for a later version. No rule needs it yet."]);
    expect(messages('define "A": "B" 2 days before "C"\n')).toEqual(["The timing operator '2 days before' is reserved in PPL for a later version. No rule needs it yet."]);
    // PPL's own uses of the words are read as before.
    expect(errors('sequence "S": "Q" after "P"\nsequence "T": "Q" before "P"\n')).toEqual([]);
    // Misplaced in a clause of PPL, the word is not called CQL.
    expect(errors("evidence \"E\"\n  policy 'p' version '1' after\n")).toEqual(['SYNTAX_ERROR 2:26-31']);
    expect(errors('sequence "S": "Q" same "P"\n')).toEqual(['SYNTAX_ERROR 1:19-23']);
    expect(errors('define "D": true\n  cites "C" after "E"\n')).toEqual(['SYNTAX_ERROR 2:13-18']);
    // A clause of PPL with a word missing is not called CQL (review of the repairs, point 1).
    const evidence = (line: string) => `evidence "E"\n  policy 'p' version '1'\n  ${line}\n`;
    expect(parse(evidence('concept in "V"\n  within 14 days')).diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
    expect(parse(evidence('concept in "V" after "T"')).diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
    expect(parse(evidence("established when assertion before = 'x'")).diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
    expect(parse('define "D": true\n  cites "C", "E" within 2 days\n').diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
    expect(parse("recommendation \"R\"\n  overrides \"A\", \"B\" before \"C\"\n").diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
    expect(parse('expansion "V" covers "D", "E" within\n').diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
    // In the statements that hold conditions it is named, also inside a route.
    expect(parse("recommendation \"R\"\n  indicated when \"A\" after \"B\"\n").diagnostics.map((d) => d.code)).toEqual(['CQL_RESERVED']);
    expect(parse('root "R" when "A" {\n  step "S" when "B" before "C" { }\n}\n').diagnostics.map((d) => d.code)).toEqual(['CQL_RESERVED']);
    expect(parse('finding "F": "A" same day as "B"\n').diagnostics.map((d) => d.code)).toEqual(['CQL_RESERVED']);
    // A number that is not a length of time is not a timing phrase.
    expect(errors('define "A": "B" 2 \'mg\' after "C"\n')).toEqual(['SYNTAX_ERROR 1:17-18']);
    expect(errors('define "A": "B" 2\n')).toEqual(['SYNTAX_ERROR 1:17-18']);
    expect(errors('define "A": "B" 2 days\n')).toEqual(['SYNTAX_ERROR 1:17-18']);
  });

  it('reports a mistake in the statement before a CQL statement on its own', () => {
    expect(errors('define "A": "B" and\ncontext Patient\ncode "c": \'1\' from "S"\n')).toEqual([
      'SYNTAX_ERROR 1:20-20',
      'CQL_NOT_SUPPORTED 2:1-8',
      'CQL_NOT_SUPPORTED 3:1-5',
    ]);
  });

  it('does not call a misplaced PPL word CQL', () => {
    expect(errors('expansion "E" covers "V" codes { from "S" }\n').map((e) => e.split(' ')[0])).toEqual(['SYNTAX_ERROR']);
    expect(errors('citation "C" concept in "V"\n').map((e) => e.split(' ')[0])).toEqual(['SYNTAX_ERROR']);
    expect(errors('define "A": true cites "C" ("D")\n').map((e) => e.split(' ')[0])).toEqual(['SYNTAX_ERROR']);
  });
});

describe('CQL keywords as names (R-LANG-12)', () => {
  const grammar = readFileSync(join(__dirname, '../../text/grammar/Ppl.g4'), 'utf8');
  /** The words of one grammar rule. reservedWord and keywordIdentifier are copies of the pinned grammar's rules. */
  const words = (rule: string) => [...(new RegExp(`^${rule}\\n\\s*:([^;]*);`, 'm').exec(grammar)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]!);
  // Together the two rules hold exactly the 123 words of the pinned grammar's `keyword` rule.
  const keywords = [...words('reservedWord'), ...words('keywordIdentifier')];

  it('finds the 123 keywords of the pinned grammar', () => {
    expect(new Set(keywords).size).toBe(123);
    expect(keywords).toEqual(expect.arrayContaining(['implies', 'context', 'or after', 'such that']));
  });

  it.each(keywords)('rejects %s as an unquoted name', (keyword) => {
    expect(parse(`define ${keyword}: true\n`).diagnostics.length).toBeGreaterThan(0);
  });

  it.each(keywords)('accepts "%s" as a quoted name', (keyword) => {
    expect(parse(`define "${keyword}": true\ndefine "A": "${keyword}"\n`).diagnostics).toEqual([]);
  });

  it('says to quote the name', () => {
    const { diagnostics } = parse('define implies: true\n');
    expect(diagnostics.map((d) => [d.code, d.span.start.column, d.message])).toEqual([
      ['SYNTAX_ERROR', 8, "'implies' is a word of the language, so it cannot be a name unless it is in double quotes."],
    ]);
    expect(parse('define "implies": true\n').diagnostics).toEqual([]);
    expect(parse('define "A": true cites exists\n').diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
  });

  it('keeps every new PPL statement word clear of the keywords', () => {
    const pplWords = [
      ...['reading', 'event', 'known', 'only', 'covers', 'root', 'step', 'stop', 'choice', 'option', 'group', 'recommend', 'sequence'],
      ...['use', 'agreed', 'latest', 'first', 'follows', 'established', 'refuted', 'indeterminate'],
      ...['reaches', 'earlier', 'counts', 'part', 'parts'],
    ];
    expect(pplWords.filter((word) => keywords.includes(word))).toEqual([]);
  });
});
