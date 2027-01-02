/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.41: a limit becomes whole numbers of steps, or an error at the exact word
 * (VOCAB R-LIM-1 to R-LIM-4 and the table of R-LIM-7). Every expected value is worked out by hand from the card.
 * Messages are not held, because the card gives codes and places only.
 */
import type { LimitContract, LimitEndContract, ReadingContract } from '../../compile/types';
import { idHash } from '../../identity/encode';
import type { IdValue } from '../../identity/encode';
import { meets } from '../../reading/limit';
import { compileText, compileTextPreview } from '../../text/compile';
import { limitsIn } from '../../text/conditions';
import { lowerLimit } from '../../text/lower-limit';
import { lowerReading } from '../../text/lower-reading';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { Span } from '../../text/span';
import type { LimitNode } from '../../text/tree';

const HEADER = "ppl 2\nlibrary X version '1'\ninclude Obs version '1'\ndefinitions { codesystem \"CS\": 'cs'\nvalueset \"VS\": 'vs/x' version '1' }\n";
const readingText = (name: string, unit: string) => `reading "${name}"
  policy 'single-quantity' version '1'
  records 'demo-model/DemoMeasurement' version '0.1'
  sources 's1'
  concept in "VS"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter same, kind 'Measured'
  unit ${unit}
  use latest
`;
const DEFINE = 'define "L": ';

/** The contract of every reading in the text, by its name. */
function readingsOf(source: string): Map<string, ReadingContract> {
  const tree = parseProgram(source, 'x.ppl').tree!;
  const { names } = resolveNames(tree);
  const readings = new Map<string, ReadingContract>();
  for (const s of tree.statements) {
    if (s.kind !== 'reading') continue;
    const contract = lowerReading(s, names);
    if (contract === null) throw new Error(`"${s.name.value}" has no contract`);
    readings.set(s.name.value, contract);
  }
  return readings;
}
const limitNodes = (source: string): LimitNode[] =>
  parseProgram(source, 'x.ppl').tree!.statements.flatMap((s) => (s.kind === 'define' ? limitsIn(s.condition) : []));

/** One whole condition, such as `"R".quantity >= 38 weeks`, over readings that are written as text. */
function lowerCondition(condition: string, readings: string) {
  const source = `${HEADER}${readings}${DEFINE}${condition}\n`;
  const lines = source.split('\n');
  /** `CODE place the text it covers`. The place counts from the first character of the condition's first line. */
  const first = lines.findIndex((line) => line.startsWith(DEFINE));
  const shown = ({ start, end }: Span) => {
    expect(end.line).toBe(start.line);
    const column = start.line === first + 1 ? start.column - DEFINE.length : start.column;
    return `${start.line - first}:${column} ${lines[start.line - 1]!.slice(start.column - 1, end.column - 1)}`;
  };
  const errors: string[] = [];
  const [node, ...others] = limitNodes(source);
  if (node === undefined || others.length > 0) throw new Error(`not one limit: ${condition}`);
  const contract: LimitContract | null = lowerLimit(node, readingsOf(source), (code, span, message) => {
    expect(message).not.toBe('');
    errors.push(`${code} ${shown(span)}`);
  });
  return { contract, errors, parser: parseProgram(source, 'x.ppl').diagnostics.map((d) => d.code as string), line: first + 1 };
}
const R = '"R".quantity ';
const lower = (unit: string, limit: string) => lowerCondition(`${R}${limit}`, readingText('R', unit));

/** The contract of a limit that has no error. */
function contractOf(unit: string, limit: string): LimitContract {
  const { contract, errors, parser } = lower(unit, limit);
  expect({ errors, parser }).toEqual({ errors: [], parser: [] });
  return contract!;
}
/** A limit the parser accepts and `lowerLimit` refuses with one error, at `word`, which the limit holds once. */
function refused(unit: string, limit: string, code: string, word: string) {
  const column = `${R}${limit}`.indexOf(word) + 1;
  if (column < 1 || `${R}${limit}`.lastIndexOf(word) + 1 !== column) throw new Error(`not there once: ${word}`);
  const { contract, errors, parser } = lower(unit, limit);
  expect({ contract, errors, parser }).toEqual({ contract: null, errors: [`${code} 1:${column} ${word}`], parser: [] });
}

const DAYS = 'days step 1 day';
const WEEKS = 'weeks step 1 week';
const WEEKS_BY_DAY = 'weeks step 1 day';
const MG = "'mg/dL' step 0.01";

/** `comparison steps nearestFalse nearestTrue` of each end, as in the card's table. */
const ends = (contract: LimitContract) => contract.ends.map((e) => `${e.comparison} ${e.steps} ${e.nearestFalse} ${e.nearestTrue}`);

describe('a limit becomes whole numbers of steps', () => {
  it.each<[string, string, string[]]>([
    // The card's table. 38 × 7 = 266, 36 × 7 = 252, 2 × 7 = 14.
    [DAYS, '>= 38 weeks', ['>= 266 265 266']],
    [DAYS, '>= 38.0 weeks', ['>= 266 265 266']],
    [DAYS, "< 266 'd'", ['< 266 266 265']],
    [DAYS, 'in Interval[36 weeks, 38 weeks)', ['>= 252 251 252', '< 266 266 265']],
    [DAYS, 'in Interval[14 days, 2 weeks]', ['>= 14 13 14', '<= 14 15 14']],
    [WEEKS, '>= 266 days', ['>= 38 37 38']], // 266 / 7
    [WEEKS_BY_DAY, '>= 265 days', ['>= 265 264 265']],
    [MG, ">= 7.50 'mg/dL'", ['>= 750 749 750']], // 7.50 / 0.01
    [MG, ">= 0 'mg/dL'", ['>= 0 -1 0']],
    // Added: the two comparisons the table leaves out, alone and as the low end that is left out.
    [DAYS, '> 38 weeks', ['> 266 266 267']],
    [DAYS, '<= 42 weeks', ['<= 294 295 294']], // 42 × 7
    [DAYS, 'in Interval(38 weeks, 42 weeks]', ['> 266 266 267', '<= 294 295 294']],
    // Added: a zero after the point, and a step that is not one of a power of ten.
    [WEEKS, '< 38.0 weeks', ['< 38 38 37']],
    ["'mg/dL' step 0.5", "> 7.5 'mg/dL'", ['> 15 15 16']], // 7.5 / 0.5
    // Added: past 2^53 the last digit is kept, so no number goes through the 64-bit type.
    [DAYS, '>= 9007199254740993 days', ['>= 9007199254740993 9007199254740992 9007199254740993']],
    // Twenty nines and a step of 0.01: text, and no exponent such as 1e+22.
    [MG, "<= 99999999999999999999 'mg/dL'", ['<= 9999999999999999999900 9999999999999999999901 9999999999999999999900']],
    // Added: an interval that one value or no value meets is not refused.
    [DAYS, 'in Interval[38 weeks, 38 weeks]', ['>= 266 265 266', '<= 266 267 266']],
    [DAYS, 'in Interval(266 days, 38 weeks)', ['> 266 266 267', '< 266 266 265']],
  ])('unit %s: %s', (unit, limit, expected) => expect(ends(contractOf(unit, limit))).toEqual(expected));

  it('the whole contract, and nothing more', () => {
    const { contract, line } = lower(DAYS, '>= 38.0 weeks');
    const end: LimitEndContract = {
      comparison: '>=',
      written: { value: '38.0', unit: { value: 'weeks', quoted: false } },
      steps: '266',
      nearestFalse: '265',
      nearestTrue: '266',
      location: `x.ppl:${line}:${DEFINE.length + `${R}>= `.length + 1}`,
    };
    expect(contract).toStrictEqual({ reading: 'R', ends: [end], location: `x.ppl:${line}:${DEFINE.length + 1}` });
  });

  it('each end of an interval has its own amount as written, and its own place', () => {
    const limit = "in Interval[14 days, 2.0 'wk']";
    const { contract, line } = lower(DAYS, limit);
    const at = (word: string) => `x.ppl:${line}:${`${DEFINE}${R}${limit}`.indexOf(word) + 1}`;
    expect(contract!.ends.map(({ written, location }) => ({ written, location }))).toStrictEqual([
      { written: { value: '14', unit: { value: 'days', quoted: false } }, location: at('14 days') },
      { written: { value: '2.0', unit: { value: 'wk', quoted: true } }, location: at("2.0 'wk'") },
    ]);
  });

  it.each(['38', '38.0'])('%s weeks is kept as written', (value) => expect(contractOf(DAYS, `>= ${value} weeks`).ends[0]!.written.value).toBe(value));

  it('the amount is on another line than the limit: each has its own place', () => {
    const { contract, line } = lower(DAYS, '>=\n  38 weeks');
    expect([contract!.location, contract!.ends[0]!.location]).toEqual([`x.ppl:${line}:${DEFINE.length + 1}`, `x.ppl:${line + 1}:3`]);
  });

  it('the limit takes the unit of the reading it names, not of another', () => {
    const both = readingText('Age', WEEKS) + readingText('R', DAYS);
    for (const [name, steps] of [['Age', '38'], ['R', '266']] as const) {
      const { contract, errors } = lowerCondition(`"${name}".quantity >= 38 weeks`, both);
      expect([contract?.reading, contract?.ends[0]!.steps, errors]).toEqual([name, steps, []]);
    }
  });
});

describe('a limit that does not fit the reading: one error, at the exact word', () => {
  it.each<[string, string, string, string]>([
    // The card's table.
    [DAYS, 'in Interval[3 weeks, 14 days]', 'SYNTAX_ERROR', 'Interval[3 weeks, 14 days]'], // 21 days above 14
    [DAYS, '>= 38.5 weeks', 'UNIT_MISMATCH', '38.5 weeks'], // 269.5 days
    [DAYS, '>= 38 hours', 'UNIT_MISMATCH', 'hours'],
    [DAYS, ">= 38 'mg'", 'UNIT_MISMATCH', "'mg'"],
    [WEEKS, '>= 265 days', 'UNIT_MISMATCH', '265 days'], // 37 weeks and 6 days
    [MG, ">= 7.005 'mg/dL'", 'UNIT_MISMATCH', "7.005 'mg/dL'"], // 700.5 steps
    [MG, ">= 7 'mg/dl'", 'UNIT_MISMATCH', "'mg/dl'"],
    [MG, "in Interval[1.005 'mg/dL', 5 'kg']", 'UNIT_MISMATCH', "1.005 'mg/dL'"], // 100.5 steps
    // Added: the high end alone, and the low end's unit when both ends are wrong.
    [MG, "in Interval[1 'mg/dL', 5 'kg']", 'UNIT_MISMATCH', "'kg'"],
    [MG, "in Interval[1 'mg/dL', 5.005 'mg/dL']", 'UNIT_MISMATCH', "5.005 'mg/dL'"],
    [MG, "in Interval[1 'kg', 5.005 'mg/dL']", 'UNIT_MISMATCH', "'kg'"],
    [MG, "in Interval[1 'kg', 5 'g']", 'UNIT_MISMATCH', "'kg'"],
    // Added: a round bracket leaves an end out, and it must still fit.
    [DAYS, 'in Interval(38.5 weeks, 42 weeks)', 'UNIT_MISMATCH', '38.5 weeks'],
    [DAYS, 'in Interval(3 weeks, 14 days)', 'SYNTAX_ERROR', 'Interval(3 weeks, 14 days)'],
    // Added: the high end does not convert, so it is not said to be below the low one. 41.5 weeks are 290.5 days.
    [DAYS, 'in Interval[300 days, 41.5 weeks]', 'UNIT_MISMATCH', '41.5 weeks'],
    // Added: a word and UCUM text, where the reading has neither days nor weeks.
    [MG, '>= 7 days', 'UNIT_MISMATCH', 'days'],
    [DAYS, ">= 7 'days'", 'UNIT_MISMATCH', "'days'"],
  ])('unit %s: %s is %s at %s', refused);

  it("both ends have one unit that does not fit: the low one is named", () => {
    const limit = "in Interval[1 'kg', 5 'kg']";
    expect(lower(MG, limit).errors).toEqual([`UNIT_MISMATCH 1:${`${R}${limit}`.indexOf("'kg'") + 1} 'kg'`]);
  });

  it('on another line than the limit, the error is on that line', () => {
    expect(lower(DAYS, '>=\n  38 hours').errors).toEqual(['UNIT_MISMATCH 2:6 hours']);
  });

  it('the report may be left out', () => {
    const source = (limit: string) => `${HEADER}${readingText('R', DAYS)}${DEFINE}${R}${limit}\n`;
    const made = ['>= 38 weeks', '>= 38 hours', '>= 38.5 weeks', 'in Interval[3 weeks, 14 days]'].map((limit) => lowerLimit(limitNodes(source(limit))[0]!, readingsOf(source(limit)))?.ends[0]!.steps ?? null);
    expect(made).toEqual(['266', null, null, null]);
  });
});

describe('a name without a contract', () => {
  it.each(['>= 38 weeks', '>= 38.5 weeks', ">= 38 'mg'", 'in Interval[3 weeks, 14 days]'])('a reading that is not in `readings`: null and no error, %s', (limit) => {
    expect(lowerCondition(`"Nope".quantity ${limit}`, readingText('R', DAYS))).toMatchObject({ contract: null, errors: [], parser: [] });
  });
  it.each(['>= 38 weeks', ">= 38 'mg'"])('a name from a shared file: null and no error, also when this file has a reading of that name, %s', (limit) => {
    expect(lowerCondition(`Obs."R".quantity ${limit}`, readingText('R', DAYS))).toMatchObject({ contract: null, errors: [], parser: [] });
  });
  // `.elapsed` is refused as today: once, at the whole limit, whatever the amount is.
  it.each(['"E".elapsed < 18 hours', '"E".elapsed >= 38.5 weeks', '"R".elapsed >= 38 weeks', "\"R\".elapsed in Interval[5 'mg', 10 'mg']"])('%s: NOT_AVAILABLE_YET at the limit', (limit) => {
    expect(lowerCondition(limit, readingText('R', DAYS))).toMatchObject({ contract: null, errors: [`NOT_AVAILABLE_YET 1:1 ${limit}`], parser: [] });
  });
});

describe('after an error of the parser', () => {
  // A second error is allowed here, so what is reported is not held.
  const REFUSED = [
    // A number that is not exact: nine decimals, and 21 digits.
    ">= 1.123456789 'mg/dL'",
    '< 123456789012345678901 days',
    "in Interval[1.123456789 'mg/dL', 5 'mg/dL']",
    "in Interval[1 'mg/dL', 5.123456789 'mg/dL']",
    'in Interval[1 days, 123456789012345678901 days]',
    // No unit.
    '>= 7',
    '>= 1.123456789',
    'in Interval[7, 8]',
    "in Interval[7, 8 'mg/dL']",
    "in Interval[7 'mg/dL', 8]",
    'in Interval[7 days, 8]',
    'in Interval[7, 1.123456789 weeks]',
    // A length word that no care plan can hold, and a blank unit.
    '>= 9 months',
    '>= 1 year',
    '>= 30 seconds',
    'in Interval[1 week, 9 months]',
    ">= 7 ''",
    // Two kinds of unit, and the low end above the high end in one unit.
    "in Interval[5 days, 100 'mg']",
    'in Interval[42 weeks, 38 weeks]',
    "in Interval[7 'mg/dL', 5 'mg/dL']",
  ];
  it.each(REFUSED.flatMap((limit) => [DAYS, WEEKS, MG].map((unit) => [limit, unit])))('%s, with unit %s: null, and nothing is thrown', (limit, unit) => {
    const { contract, parser } = lower(unit!, limit!);
    expect({ contract, reported: parser.length > 0 }).toEqual({ contract: null, reported: true });
  });
  it("Interval[5 days, 2 'wk'], which the parser refuses and which converts: nothing is thrown", () => {
    // What is returned is left open: no contract of a program with an error is used.
    expect(lower(DAYS, "in Interval[5 days, 2 'wk']").parser).toEqual(['SYNTAX_ERROR']);
  });
  it('a limit on a reading without a contract, and one on elapsed time: null, and nothing is thrown', () => {
    for (const limit of ['"Nope".quantity >= 7', '"Nope".quantity >= 1.123456789 days', '"E".elapsed >= 7', '"E".elapsed >= 1.123456789 hours']) {
      expect(lowerCondition(limit, readingText('R', DAYS)).contract).toBeNull();
    }
  });
});

describe('the compiler does not call it yet', () => {
  const program = (limit: string) => `${HEADER.replace("include Obs version '1'\n", '')}${readingText('R', MG)}${DEFINE}${R}${limit}\n${APPLIES}`;
  const APPLIES = 'applicability "A": "L"\n';
  const compile = (source: string) => [compileText(source, 'x.ppl'), compileTextPreview(source, 'x.ppl')].map(({ outcome, diagnostics }) => [outcome, diagnostics.map((d) => d.code)]);

  it("a number the parser refuses gives the parser's one error, from the compiler and from the preview", () => {
    expect(compile(program(">= 1.123456789 'mg/dL'"))).toEqual([['CompileFailure', ['SYNTAX_ERROR']], ['CompileFailure', ['SYNTAX_ERROR']]]);
  });
  // One error at the reading's name and one at the limit, whether the unit fits or not.
  it.each([">= 7.50 'mg/dL'", ">= 7 'mg/dl'"])('a program with %s is refused as before', (limit) => {
    const once = ['CompileFailure', ['NOT_AVAILABLE_YET', 'NOT_AVAILABLE_YET']];
    expect(compile(program(limit))).toEqual([once, once]);
  });
});

describe('with the cards that use it', () => {
  const MADE: [string, string][] = [
    [DAYS, '>= 38 weeks'],
    [DAYS, 'in Interval[36 weeks, 38 weeks)'],
    [WEEKS, '>= 266 days'],
    [MG, ">= 7.50 'mg/dL'"],
    [MG, ">= 0 'mg/dL'"],
  ];
  // P6.43 puts the contract into a compiled program.
  it.each(MADE)('unit %s: %s has an identity, and JSON gives it back unchanged', (unit, limit) => {
    const contract = contractOf(unit, limit);
    const back = JSON.parse(JSON.stringify(contract)) as LimitContract;
    expect(back).toStrictEqual(contract);
    expect(idHash(contract as unknown as IdValue)).toMatch(/^[0-9a-f]{64}$/);
    expect(idHash(back as unknown as IdValue)).toBe(idHash(contract as unknown as IdValue));
  });

  // P6.44 compares a record's steps with the numbers read back from the text.
  const metBy = (unit: string, limit: string, steps: bigint) => {
    const { ends } = JSON.parse(JSON.stringify(contractOf(unit, limit))) as LimitContract;
    return meets(steps, { ends: ends.map((e) => ({ comparison: e.comparison, steps: BigInt(e.steps), nearestFalse: BigInt(e.nearestFalse), nearestTrue: BigInt(e.nearestTrue) })) });
  };
  it('250 steps against >= 38 weeks is no, and 266 is yes', () => {
    expect([250n, 265n, 266n].map((steps) => metBy(DAYS, '>= 38 weeks', steps))).toEqual([false, false, true]);
  });
  it('both ends of Interval[36 weeks, 38 weeks) are read back', () => {
    expect([251n, 252n, 265n, 266n].map((steps) => metBy(DAYS, 'in Interval[36 weeks, 38 weeks)', steps))).toEqual([false, true, true, false]);
  });
  it("0 steps against >= 0 'mg/dL' is yes, and -1 is read back as a number", () => {
    expect([-1n, 0n].map((steps) => metBy(MG, ">= 0 'mg/dL'", steps))).toEqual([false, true]);
  });
});
