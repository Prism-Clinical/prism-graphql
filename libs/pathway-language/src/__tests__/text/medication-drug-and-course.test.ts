import { compileText, compileTextPreview } from '../../index';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { RecommendationNode } from '../../text/tree';
import { HEADER, recommendation, VALUE_SET } from './support';

/**
 * P6.39: the clauses `drug in`, `frequency` and `duration` of `action medication` (R-MED-1 to R-MED-3, R-FLEX-14).
 * The parser keeps exactly what the author wrote, works nothing out, and every medication is still refused.
 */

const APPLIES = 'applicability "In scope": true\n';
const rec = (action: string) => recommendation('R', { action, indicated: 'indicated when "In scope"' });
/** A whole program with one recommendation "R", whose action is `action medication 'X'` and these clauses. */
const med = (clauses: string, before = '') => `${HEADER}${before}${APPLIES}${rec(`action medication 'X' ${clauses}`)}`;

/** The span of `needle` in `source`, the first one after `after`. Both must be on one line of plain letters. */
const at = (source: string, needle: string, after = '') => {
  const from = source.indexOf(after);
  const index = source.indexOf(needle, from + after.length);
  if (from < 0 || index < 0) throw new Error(`not found: ${needle}`);
  const lines = source.slice(0, index).split('\n');
  const column = lines.at(-1)!.length + 1;
  return { file: 'x.ppl', start: { line: lines.length, column }, end: { line: lines.length, column: column + needle.length } };
};
const problems = (source: string) => parseProgram(source, 'x.ppl').diagnostics.map(({ code, severity, rule, span }) => ({ code, severity, rule, span }));
const error = (code: string, span: ReturnType<typeof at>, rule = 'R') => ({ code, severity: 'error', rule, span });

/** The action of the recommendation "R", of a program that must read without a problem. */
const actionOf = (source: string): any => {
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  expect(diagnostics).toEqual([]);
  return (tree!.statements.find((s) => s.kind === 'recommendation') as RecommendationNode).action;
};
/** The same without its places. */
const shape = (source: string) => JSON.parse(JSON.stringify(actionOf(source), (key, value) => (key === 'span' ? undefined : value)));
const count = (value: string) => ({ kind: 'count', value });
const length = (value: string, unit: string) => ({ kind: 'length', value, unit: { value: unit } });
const range = (low: unknown, high: unknown) => ({ kind: 'range', low, high });

/** R-FLEX-14: from `seconds` to `years`, singular or plural. */
const PAIRS = [
  ['second', 'seconds'],
  ['minute', 'minutes'],
  ['hour', 'hours'],
  ['day', 'days'],
  ['week', 'weeks'],
  ['month', 'months'],
  ['year', 'years'],
] as const;
const WORDS = PAIRS.flat();

describe('P6.39 what the parser keeps', () => {
  it("reads the card's example, with every place", () => {
    const source =
      `${HEADER}recommendation "R"\n` + // line 3
      `  action medication 'Nitrofurantoin'\n` + // line 4: action 3, medication 10 to 20, the name 21 and 16 long
      `    drug in "Nitrofurantoin products"\n` + // line 5: drug 5, in 10, the name 13 and 25 long
      `    frequency 2 per 1 day\n` + // line 6: frequency 5, 2 at 15, per 17, 1 at 21, day 23 to 26
      `    duration Interval[5 days, 7 days]\n` + // line 7: duration 5, Interval 14, 5 at 23, days 25, 7 at 31, days 33, ] at 37
      `  direction for strength none indicated when "A" requires none excluded when none safety none review clinician\n`;
    const on = (line: number, from: number, to: number) => ({ file: 'x.ppl', start: { line, column: from }, end: { line, column: to } });
    expect(actionOf(source)).toEqual({
      span: { file: 'x.ppl', start: { line: 4, column: 3 }, end: { line: 7, column: 38 } },
      kind: { span: on(4, 10, 20), value: 'medication' },
      name: { span: on(4, 21, 37), value: 'Nitrofurantoin' },
      drug: { span: on(5, 5, 38), valueSet: { span: on(5, 13, 38), value: 'Nitrofurantoin products' } },
      dose: null,
      route: null,
      frequency: {
        span: on(6, 5, 26),
        value: {
          kind: 'per',
          span: on(6, 15, 26),
          times: { kind: 'count', span: on(6, 15, 16), value: '2' },
          per: { kind: 'length', span: on(6, 21, 26), value: '1', unit: { span: on(6, 23, 26), value: 'day' } },
        },
      },
      duration: {
        span: on(7, 5, 38),
        value: {
          kind: 'range',
          span: on(7, 14, 38),
          low: { kind: 'length', span: on(7, 23, 29), value: '5', unit: { span: on(7, 25, 29), value: 'days' } },
          high: { kind: 'length', span: on(7, 31, 37), value: '7', unit: { span: on(7, 33, 37), value: 'days' } },
        },
      },
      note: null,
    });
  });

  it('gives the places of the other forms: once, a range of times, none and one length', () => {
    const once = med('frequency once duration none');
    expect(actionOf(once).frequency).toEqual({ span: at(once, 'frequency once'), value: { kind: 'once', span: at(once, 'once') } });
    expect(actionOf(once).duration).toEqual({ span: at(once, 'duration none'), value: { kind: 'none', span: at(once, 'none', 'duration ') } });

    const other = med('frequency Interval[2, 4] per 1 day duration 6 months');
    expect(actionOf(other).frequency).toEqual({
      span: at(other, 'frequency Interval[2, 4] per 1 day'),
      value: {
        kind: 'per',
        span: at(other, 'Interval[2, 4] per 1 day'),
        times: {
          kind: 'range',
          span: at(other, 'Interval[2, 4]'),
          low: { kind: 'count', span: at(other, '2', 'Interval['), value: '2' },
          high: { kind: 'count', span: at(other, '4', 'Interval['), value: '4' },
        },
        per: { kind: 'length', span: at(other, '1 day'), value: '1', unit: { span: at(other, 'day', 'per 1 '), value: 'day' } },
      },
    });
    expect(actionOf(other).duration).toEqual({
      span: at(other, 'duration 6 months'),
      value: { kind: 'length', span: at(other, '6 months'), value: '6', unit: { span: at(other, 'months'), value: 'months' } },
    });
  });

  it.each([
    ['1 per 8 hours', count('1'), length('8', 'hours')],
    ['1 per 1 month', count('1'), length('1', 'month')],
    ['1 per 1.5 hours', count('1'), length('1.5', 'hours')],
    // The numbers keep their text.
    ['007 per 01.50 days', count('007'), length('01.50', 'days')],
    ['Interval[2, 4] per 1 day', range(count('2'), count('4')), length('1', 'day')],
    ['Interval[2, 2] per 1 day', range(count('2'), count('2')), length('1', 'day')],
    ['Interval[2, 02] per 1 day', range(count('2'), count('02')), length('1', 'day')],
    // As text '9' comes after '10'.
    ['Interval[9, 10] per 1 week', range(count('9'), count('10')), length('1', 'week')],
  ])('keeps frequency %s as written', (written, times, per) => {
    expect(shape(med(`frequency ${written}`)).frequency).toEqual({ value: { kind: 'per', times, per } });
  });

  it.each([
    ['7 days', length('7', 'days')],
    ['6 months', length('6', 'months')],
    ['1.5 days', length('1.5', 'days')],
    ['07.50 days', length('07.50', 'days')],
    // The smallest number that can be written, 8 digits after the point, is above zero.
    ['0.00000001 years', length('0.00000001', 'years')],
    ['Interval[5 days, 7 days]', range(length('5', 'days'), length('7', 'days'))],
    ['Interval[1 day, 7 days]', range(length('1', 'day'), length('7', 'days'))],
    ['Interval[1 days, 7 day]', range(length('1', 'days'), length('7', 'day'))],
    ['Interval[7 days, 7 days]', range(length('7', 'days'), length('7', 'days'))],
    ['Interval[1 day, 1.0 days]', range(length('1', 'day'), length('1.0', 'days'))],
    ['Interval[9 days, 10 days]', range(length('9', 'days'), length('10', 'days'))],
    ['Interval[0.5 hours, 1.5 hours]', range(length('0.5', 'hours'), length('1.5', 'hours'))],
    // These differ in the 28th digit, which a floating-point number does not hold.
    [
      'Interval[12345678901234567890.00000001 days, 12345678901234567890.00000002 days]',
      range(length('12345678901234567890.00000001', 'days'), length('12345678901234567890.00000002', 'days')),
    ],
  ])('keeps duration %s as written', (written, value) => {
    expect(shape(med(`duration ${written}`)).duration).toEqual({ value });
  });

  it.each(WORDS)("takes the word '%s' as a length, in both clauses", (word) => {
    const { frequency, duration } = shape(med(`frequency 1 per 3 ${word} duration 3 ${word}`));
    expect(frequency.value.per).toEqual(length('3', word));
    expect(duration.value).toEqual(length('3', word));
  });

  it.each(PAIRS)("'%s' and '%s' are one word at the two ends of a duration", (one, many) => {
    expect(shape(med(`duration Interval[1 ${one}, 2 ${many}]`)).duration.value).toEqual(range(length('1', one), length('2', many)));
  });

  // P6.49 to P6.52 and P6.55 compare these trees: two medications are the same only if every field is.
  it.each([
    ['frequency 2 per 1 day', 'frequency 1 per 12 hours'],
    ['duration 14 days', 'duration 2 weeks'],
    ['duration 1 day', 'duration 1 days'],
    ['frequency 1 per 1 day', 'frequency 1 per 1 days'],
  ])('%s and %s give two different trees', (one, two) => {
    expect(shape(med(one))).not.toEqual(shape(med(two)));
  });

  const CLAUSE = {
    drug: 'drug in "VS"',
    dose: "dose 5 'mg'",
    route: "route 'oral'",
    frequency: 'frequency 2 per 1 day',
    duration: 'duration Interval[5 days, 7 days]',
    note: "note 'N'",
  };
  const KEYS = Object.keys(CLAUSE) as (keyof typeof CLAUSE)[];
  // Each clause first, each last, and each pair in both orders.
  const ORDERS = [KEYS, [...KEYS].reverse()].flatMap((keys) => keys.map((_, i) => [...keys.slice(i), ...keys.slice(0, i)]));
  it.each(ORDERS.map((order) => [order.join(', '), order] as const))('reads the clauses in the order %s', (_, order) => {
    const source = med(order.map((key) => CLAUSE[key]).join(' '));
    expect(shape(source)).toEqual({
      kind: { value: 'medication' },
      name: { value: 'X' },
      drug: { valueSet: { value: 'VS' } },
      dose: { value: { kind: 'quantity', value: '5', unit: { value: 'mg', quoted: true } } },
      route: { value: { value: 'oral' } },
      frequency: { value: { kind: 'per', times: count('2'), per: length('1', 'day') } },
      duration: { value: range(length('5', 'days'), length('7', 'days')) },
      note: { value: { value: 'N' } },
    });
    const action = actionOf(source);
    for (const key of order) expect(action[key].span).toEqual(at(source, CLAUSE[key]));
    expect(action.span).toEqual({ ...at(source, 'action'), end: at(source, CLAUSE[order.at(-1)!]).end });
  });
});

describe('P6.39 what the parser refuses', () => {
  /** The clause, and the text the error covers: the first one after the clause's own word. */
  it.each([
    // `once` stands alone.
    ['frequency once per 1 day', 'per'],
    // No number after `per`.
    ['frequency 2 per day', 'day'],
    // The times are whole numbers above zero: the number.
    ['frequency 0 per 1 day', '0'],
    ['frequency 000 per 1 day', '000'],
    ['frequency 1.5 per 1 day', '1.5'],
    ['frequency Interval[0, 4] per 1 day', '0'],
    ['frequency Interval[2, 4.5] per 1 day', '4.5'],
    // The low end above the high end: the whole interval, without what follows it. As text '10' comes before '9'.
    ['frequency Interval[4, 2] per 1 day', 'Interval[4, 2]'],
    ['frequency Interval[10, 9] per 1 day', 'Interval[10, 9]'],
    // A round bracket leaves an end out: the bracket, as in a dose.
    ['frequency Interval[2, 4) per 1 day', ')'],
    ['frequency Interval(2, 4] per 1 day', '('],
    // The length after `per` is above zero and has a word.
    ['frequency 1 per 0 days', '0'],
    ['frequency 1 per 0.0 hours', '0.0'],
    ['frequency 1 per 8', '8'],
    ["frequency 1 per 8 route 'oral'", '8'],
    ["frequency 1 per 1 'd'", "'d'"],
    ['frequency 1 per 500 milliseconds', 'milliseconds'],
    ['frequency 1 per 1 millisecond', 'millisecond'],
    // `none` is for a duration only.
    ['frequency none', 'none'],

    ['duration 0 days', '0'],
    ['duration 0.00 days', '0.00'],
    ['duration Interval[0 days, 5 days]', '0'],
    ["duration 7 'd'", "'d'"],
    ["duration 7 'days'", "'days'"],
    ["duration Interval[5 'd', 7 days]", "'d'"],
    ['duration 7 milliseconds', 'milliseconds'],
    ['duration 1 millisecond', 'millisecond'],
    ['duration Interval[5 days, 7 milliseconds]', 'milliseconds'],
    // A length without a unit: the number.
    ['duration 7', '7'],
    ["duration 7 route 'oral'", '7'],
    ['duration Interval[5, 7 days]', '5'],
    ['duration Interval[5 days, 7]', '7'],
    // Two different words: the whole interval. Nothing is converted, so equal lengths do not help.
    ['duration Interval[5 days, 2 weeks]', 'Interval[5 days, 2 weeks]'],
    ['duration Interval[7 days, 1 week]', 'Interval[7 days, 1 week]'],
    ['duration Interval[1 minute, 2 months]', 'Interval[1 minute, 2 months]'],
    // The low end above the high end: the whole interval. As text '10' comes before '9'.
    ['duration Interval[7 days, 5 days]', 'Interval[7 days, 5 days]'],
    ['duration Interval[10 days, 9 days]', 'Interval[10 days, 9 days]'],
    ['duration Interval[2 days, 1 day]', 'Interval[2 days, 1 day]'],
    [
      'duration Interval[12345678901234567890.00000002 days, 12345678901234567890.00000001 days]',
      'Interval[12345678901234567890.00000002 days, 12345678901234567890.00000001 days]',
    ],
    ['duration Interval[5 days, 7 days)', ')'],
    ['duration Interval(5 days, 7 days]', '('],
    // `once` is for a frequency only.
    ['duration once', 'once'],

    // A value set is named, never written as text.
    ["drug in 'VS'", "'VS'"],
    ['drug in none', 'none'],
  ])('%s gives one error, at %s', (clause, place) => {
    const source = med(clause);
    expect(problems(source)).toEqual([error('SYNTAX_ERROR', at(source, place, `${clause.split(' ')[0]} `))]);
  });

  // The low end comes first. A number too long for the number module must not slip past that comparison.
  it.each(['frequency Interval[123456789012345678901, 1] per 1 day', 'duration Interval[123456789012345678901 days, 1 day]'])('%s is an error', (clause) => {
    const found = problems(med(clause));
    expect(found).not.toEqual([]);
    expect(new Set(found.map((d) => d.code))).toEqual(new Set(['SYNTAX_ERROR']));
  });

  it.each([
    ['drug in "VS"', 'drug in "Other"'],
    ['frequency once', 'frequency 2 per 1 day'],
    ['duration none', 'duration 5 days'],
  ])('%s and then %s is a repeated clause, at the second, with the first', (one, two) => {
    for (const between of ['', "note 'N' "]) {
      const source = med(`${one} ${between}${two}`);
      expect(problems(source)).toEqual([error('REPEATED_CLAUSE', at(source, two))]);
      expect(parseProgram(source, 'x.ppl').diagnostics[0]!.related).toEqual(at(source, one));
    }
  });

  // These hold before the card as well, and must go on holding.
  it.each([
    'frequency 1 per Interval[6 hours, 8 hours]',
    "frequency as written 'at bedtime'",
    'frequency undecided "U"',
    "duration as written 'until delivery'",
    'duration undecided "U"',
    'drug in "VS", "Other"',
    'drug "VS"',
  ])('%s is not read, and is an error', (clause) => {
    expect(problems(med(clause))).not.toEqual([]);
  });

  it.each(['drug in "VS"', 'frequency once', 'duration none'])('an education action does not take %s', (clause) => {
    expect(problems(`${HEADER}${APPLIES}${rec(`action education 'E' ${clause}`)}`)).not.toEqual([]);
  });
});

describe('P6.39 the name after drug in', () => {
  const BEFORE = `include Obstetrics version '1'\n${VALUE_SET}`;
  const EVIDENCE = `evidence "E" concept in "VS"\n`;
  /** The name errors of a program, without their places. */
  const nameErrors = (source: string, rule: string) => {
    const { tree } = parseProgram(source, 'x.ppl');
    return resolveNames(tree!).diagnostics.filter((d) => d.rule === rule);
  };

  it('takes a value set, with quotes or without', () => {
    for (const name of ['"VS"', 'VS']) {
      const source = med(`drug in ${name}`, BEFORE);
      expect(actionOf(source).drug).toEqual({ span: at(source, `drug in ${name}`), valueSet: { span: at(source, name, 'drug in '), value: 'VS' } });
      expect(nameErrors(source, 'R')).toEqual([]);
    }
  });

  it.each([
    ['nothing at all', '"Nope"', 'UNDEFINED_REFERENCE'],
    ['a value set in other letters', '"vs"', 'UNDEFINED_REFERENCE'],
    ['a code system', '"CS"', 'TYPE_MISMATCH'],
    ['the applicability', '"In scope"', 'TYPE_MISMATCH'],
    ['evidence', '"E"', 'TYPE_MISMATCH'],
    ['the recommendation itself', '"R"', 'TYPE_MISMATCH'],
    ['the short name of a shared file', 'Obstetrics', 'UNDEFINED_REFERENCE'],
    ['a name of a shared file', 'Obstetrics."At term"', 'NOT_AVAILABLE_YET'],
  ])('refuses %s, with the same error as concept in', (_, name, code) => {
    const source = med(`drug in ${name}`, `${BEFORE}${EVIDENCE}`);
    actionOf(`${HEADER}${APPLIES}${rec(`action medication 'X' drug in ${name}`)}`); // The clause itself is read.
    const found = nameErrors(source, 'R');
    expect(found.map(({ code: c, severity, rule, span }) => ({ code: c, severity, rule, span }))).toEqual([error(code, at(source, name, 'drug in '))]);

    const concept = nameErrors(med('', `${BEFORE}${EVIDENCE.replace('"VS"', name)}`), 'E');
    expect(concept.map((d) => [d.code, d.message])).toEqual(found.map((d) => [d.code, d.message]));
  });

  it('keeps both parts of a name of a shared file', () => {
    const source = med('drug in Obstetrics."At term"', BEFORE);
    expect(actionOf(source).drug.valueSet).toEqual({
      span: at(source, 'Obstetrics."At term"'),
      value: 'Obstetrics."At term"',
      from: { shortName: { span: at(source, 'Obstetrics', 'drug in '), value: 'Obstetrics' }, name: { span: at(source, '"At term"'), value: 'At term' } },
    });
  });
});

describe('P6.39 the new words of the language', () => {
  it.each(['drug', 'frequency', 'once'])('%s is a name only in quotes', (word) => {
    const bare = `${HEADER}define ${word}: true\n`;
    const { diagnostics } = parseProgram(bare, 'x.ppl');
    expect(diagnostics.map((d) => [d.code, d.span])).toEqual([['SYNTAX_ERROR', at(bare, word)]]);
    expect(diagnostics[0]!.message).toContain('is a word of the language');

    const used = `${HEADER}define "D": ${word}\n`;
    expect(problems(used)).toEqual([error('SYNTAX_ERROR', at(used, word), 'D')]);

    expect(problems(`${HEADER}define "${word}": true\ndefine "D": "${word}"\n`)).toEqual([]);
  });
});

describe('P6.39 the compiler still refuses every medication', () => {
  const found = (source: string) =>
    [compileText, compileTextPreview].map((compile) => {
      const result = compile(source, 'x.ppl');
      return { outcome: result.outcome, package: 'package' in result, found: result.diagnostics.map(({ code, severity, rule, span }) => ({ code, severity, rule, span })) };
    });

  it('with all three clauses sound, only for being a medication', () => {
    const source = med('drug in "VS" frequency 2 per 1 day duration Interval[5 days, 7 days]', VALUE_SET);
    for (const result of found(source)) expect(result).toEqual({ outcome: 'CompileFailure', package: false, found: [error('NOT_AVAILABLE_YET', at(source, 'medication'))] });
  });

  it('with a drug that names nothing, for that as well', () => {
    const source = med('drug in "Nope"', VALUE_SET);
    const both = [error('NOT_AVAILABLE_YET', at(source, 'medication')), error('UNDEFINED_REFERENCE', at(source, '"Nope"'))];
    for (const result of found(source)) expect(result).toEqual({ outcome: 'CompileFailure', package: false, found: both });
  });
});
