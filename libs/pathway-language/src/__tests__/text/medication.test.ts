import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileText, compileTextPreview } from '../../index';
import { parseProgram } from '../../text/parse';
import type { RecommendationNode } from '../../text/tree';
import { HEADER, recommendation } from './support';

/**
 * P6.35: `action medication` with a dose, a route and a note (R-MED-2, R-MED-3 as the card changes it, R-LANG-16).
 * The parser keeps exactly what the author wrote, and the compiler still refuses it.
 */

const APPLIES = 'applicability "In scope": true\n';
const rec = (name: string, action: string, more: Record<string, string> = {}) => recommendation(name, { action, indicated: 'indicated when "In scope"', ...more });
/** A whole program with one recommendation "R", whose action is `action medication 'X'` and these clauses. */
const med = (clauses = '') => `${HEADER}${APPLIES}${rec('R', `action medication 'X' ${clauses}`)}`;

/** The span of `needle` in `source`, the first one from `after` on. Both must be on one line of plain letters. */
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
const quantity = (value: string, unit: string) => ({ kind: 'quantity', value, unit: { value: unit, quoted: true } });

describe('P6.35 what the parser keeps', () => {
  it("reads the card's example, with every place", () => {
    const source =
      `${HEADER}recommendation "R"\n` + // line 3
      `  action medication 'Nitrofurantoin'\n` + // line 4: action 3, medication 10 to 20, the name 21 and 16 long
      `    dose Interval[50 'mg', 100 'mg']\n` + // line 5: dose 5, Interval 10, 50 at 19, 'mg' at 22, 100 at 28, 'mg' at 32, ] at 36
      `    route 'oral'\n` + // line 6: route 5, 'oral' 11 and 6 long
      `    note 'Take with food'\n` + // line 7: note 5, the text 10 and 16 long
      `  direction for strength none indicated when "A" requires none excluded when none safety none review clinician\n`;
    const on = (line: number, from: number, to: number) => ({ file: 'x.ppl', start: { line, column: from }, end: { line, column: to } });
    expect(actionOf(source)).toEqual({
      span: { file: 'x.ppl', start: { line: 4, column: 3 }, end: { line: 7, column: 26 } },
      kind: { span: on(4, 10, 20), value: 'medication' },
      name: { span: on(4, 21, 37), value: 'Nitrofurantoin' },
      drug: null,
      dose: {
        span: on(5, 5, 37),
        value: {
          kind: 'range',
          span: on(5, 10, 37),
          low: { kind: 'quantity', span: on(5, 19, 26), value: '50', unit: { span: on(5, 22, 26), value: 'mg', quoted: true } },
          high: { kind: 'quantity', span: on(5, 28, 36), value: '100', unit: { span: on(5, 32, 36), value: 'mg', quoted: true } },
        },
      },
      route: { span: on(6, 5, 17), value: { span: on(6, 11, 17), value: 'oral' } },
      frequency: null,
      duration: null,
      note: { span: on(7, 5, 26), value: { span: on(7, 10, 26), value: 'Take with food' } },
    });
  });

  it('gives null for each clause that is not written, and ends the action at its last word', () => {
    const source = med();
    expect(actionOf(source)).toEqual({
      span: at(source, "action medication 'X'"),
      kind: { span: at(source, 'medication'), value: 'medication' },
      name: { span: at(source, "'X'"), value: 'X' },
      drug: null,
      dose: null,
      route: null,
      frequency: null,
      duration: null,
      note: null,
    });
  });

  it('gives one quantity its places', () => {
    const source = med("dose 0.25 'mg'");
    expect(actionOf(source).dose).toEqual({
      span: at(source, "dose 0.25 'mg'"),
      value: { kind: 'quantity', span: at(source, "0.25 'mg'"), value: '0.25', unit: { span: at(source, "'mg'"), value: 'mg', quoted: true } },
    });
  });

  it.each([
    ["0.25 'mg'", '0.25', 'mg'],
    ["20 'mg/kg'", '20', 'mg/kg'],
    ["1 '{puff}'", '1', '{puff}'],
    // The number keeps its text.
    ["0.250 'mg'", '0.250', 'mg'],
    ["007 'mg'", '007', 'mg'],
    // The smallest number that can be written, 8 digits after the point, is above zero.
    ["0.00000001 'g'", '0.00000001', 'g'],
    // There is no list of units, and nothing but a space is refused in one.
    ["5 '[iU]'", '5', '[iU]'],
    ["5 'tablets'", '5', 'tablets'],
    // A word of time in quotes is text like any other.
    ["2 'days'", '2', 'days'],
    ["2 'months'", '2', 'months'],
  ])('keeps dose %s as written', (dose, value, unit) => {
    expect(shape(med(`dose ${dose}`)).dose).toEqual({ value: quantity(value, unit) });
  });

  it.each([
    ['two equal ends', "50 'mg', 50 'mg'", ['50', '50']],
    ['two equal ends written differently, each with its own text', "50 'mg', 50.0 'mg'", ['50', '50.0']],
    // As text '9' comes after '10', and '100' before '20'.
    ['ends compared as numbers, not as text', "9 'mg', 10 'mg'", ['9', '10']],
    // These differ in the 28th digit, which a floating-point number does not hold.
    ['a low end below the high end by the last digit', "12345678901234567890.00000001 'mg', 12345678901234567890.00000002 'mg'", ['12345678901234567890.00000001', '12345678901234567890.00000002']],
    ['one unit spelled with an escape', "50 'mg', 100 'm\\u0067'", ['50', '100']],
  ])('reads a range with %s', (_, ends, [low, high]) => {
    expect(shape(med(`dose Interval[${ends}]`)).dose).toEqual({ value: { kind: 'range', low: quantity(low!, 'mg'), high: quantity(high!, 'mg') } });
  });

  it.each(['oral', 'intravenous', 'vaginal', 'into both eyes', 'Per OS'])("takes any words as a route: '%s'", (route) => {
    expect(shape(med(`route '${route}'`))).toEqual({ kind: { value: 'medication' }, name: { value: 'X' }, drug: null, dose: null, route: { value: { value: route } }, frequency: null, duration: null, note: null });
  });

  it('reads the escapes of a name, a route and a note', () => {
    const source = `${HEADER}${APPLIES}${rec('R', "action medication 'St John\\'s wort' route 'by\\u0020mouth' note 'Don\\'t crush'")}`;
    expect(shape(source)).toMatchObject({ name: { value: "St John's wort" }, route: { value: { value: 'by mouth' } }, note: { value: { value: "Don't crush" } } });
  });

  const CLAUSE = { dose: "dose 5 'mg'", route: "route 'oral'", note: "note 'N'" };
  it.each([
    ['dose', 'route', 'note'],
    ['dose', 'note', 'route'],
    ['route', 'dose', 'note'],
    ['route', 'note', 'dose'],
    ['note', 'dose', 'route'],
    ['note', 'route', 'dose'],
  ] as const)('reads the clauses in the order %s, %s, %s', (...order) => {
    const source = med(order.map((name) => CLAUSE[name]).join(' '));
    const action = actionOf(source);
    expect(shape(source)).toEqual({
      kind: { value: 'medication' },
      name: { value: 'X' },
      drug: null,
      dose: { value: quantity('5', 'mg') },
      route: { value: { value: 'oral' } },
      frequency: null,
      duration: null,
      note: { value: { value: 'N' } },
    });
    for (const name of order) expect(action[name].span).toEqual(at(source, CLAUSE[name]));
    expect(action.span).toEqual({ ...at(source, 'action'), end: at(source, CLAUSE[order[2]]).end });
  });

  it('leaves the clauses of the recommendation that follow to the recommendation', () => {
    const source = `${HEADER}${APPLIES}${rec('R', "action medication 'X' note 'N'", { last: "rationale 'why'" })}`;
    const { tree, diagnostics } = parseProgram(source, 'x.ppl');
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.at(-1)).toMatchObject({ kind: 'recommendation', direction: { value: 'for' }, requires: { kind: 'none' }, rationale: { value: 'why' } });
  });
});

describe('P6.35 what the parser refuses', () => {
  /** The clause, the code, and the text the error covers: the first one from the word `dose` on. */
  it.each([
    // The unit is missing: the whole quantity.
    ['dose 100', 'SYNTAX_ERROR', '100'],
    ["dose 100 route 'oral'", 'SYNTAX_ERROR', '100'],
    ["dose Interval[50, 100 'mg']", 'SYNTAX_ERROR', '50'],
    ["dose Interval[50 'mg', 100]", 'SYNTAX_ERROR', '100'],
    // The unit is a word without quotes: the unit.
    ['dose 2 days', 'SYNTAX_ERROR', 'days'],
    ['dose 1 day', 'SYNTAX_ERROR', 'day'],
    ['dose 2 weeks', 'SYNTAX_ERROR', 'weeks'],
    ['dose 2 hours', 'SYNTAX_ERROR', 'hours'],
    ['dose 2 minutes', 'SYNTAX_ERROR', 'minutes'],
    ['dose 100 mg', 'SYNTAX_ERROR', 'mg'],
    // A length word that is refused wherever a quantity stands keeps its code, and gives no second error.
    ['dose 3 months', 'CQL_NOT_SUPPORTED', 'months'],
    ['dose 1 month', 'CQL_NOT_SUPPORTED', 'month'],
    ['dose 3 years', 'CQL_NOT_SUPPORTED', 'years'],
    ['dose 3 seconds', 'CQL_RESERVED', 'seconds'],
    ['dose 3 milliseconds', 'CQL_RESERVED', 'milliseconds'],
    ["dose Interval[3 months, 100 'mg']", 'CQL_NOT_SUPPORTED', 'months'],
    ["dose Interval[3 'mg', 100 seconds]", 'CQL_RESERVED', 'seconds'],
    // A unit with a space in it: the unit.
    ["dose 2 'million units'", 'SYNTAX_ERROR', "'million units'"],
    ["dose 100 'mg daily'", 'SYNTAX_ERROR', "'mg daily'"],
    ["dose 100 ' mg'", 'SYNTAX_ERROR', "' mg'"],
    ["dose 100 'mg '", 'SYNTAX_ERROR', "'mg '"],
    ["dose 100 'mg\\u0020daily'", 'SYNTAX_ERROR', "'mg\\u0020daily'"],
    // Zero: the number, without its unit.
    ["dose 0 'mg'", 'SYNTAX_ERROR', '0'],
    ["dose 0.0 'mg'", 'SYNTAX_ERROR', '0.0'],
    ["dose 000 'mg'", 'SYNTAX_ERROR', '000'],
    ["dose 0.00000000 'mg'", 'SYNTAX_ERROR', '0.00000000'],
    ["dose Interval[0 'mg', 100 'mg']", 'SYNTAX_ERROR', '0'],
    // Two different units: the whole interval. Nothing is converted, so 100 mg is not called above 50 g.
    ["dose Interval[100 'mg', 50 'g']", 'SYNTAX_ERROR', "Interval[100 'mg', 50 'g']"],
    ["dose Interval[50 'mg', 100 'g']", 'SYNTAX_ERROR', "Interval[50 'mg', 100 'g']"],
    ["dose Interval[50 'mg', 100 'MG']", 'SYNTAX_ERROR', "Interval[50 'mg', 100 'MG']"],
    // The low end above the high end: the whole interval.
    ["dose Interval[100 'mg', 50 'mg']", 'SYNTAX_ERROR', "Interval[100 'mg', 50 'mg']"],
    ["dose Interval[100 'mg', 20 'mg']", 'SYNTAX_ERROR', "Interval[100 'mg', 20 'mg']"],
    ["dose Interval[0.3 'mg', 0.25 'mg']", 'SYNTAX_ERROR', "Interval[0.3 'mg', 0.25 'mg']"],
    [
      "dose Interval[12345678901234567890.00000002 'mg', 12345678901234567890.00000001 'mg']",
      'SYNTAX_ERROR',
      "Interval[12345678901234567890.00000002 'mg', 12345678901234567890.00000001 'mg']",
    ],
    // An empty unit: the unit.
    ["dose 5 ''", 'SYNTAX_ERROR', "''"],
    // A number of 21 digits, which `buildQuantity` refuses by itself.
    ["dose 123456789012345678901 'mg'", 'SYNTAX_ERROR', '123456789012345678901'],
    // A round bracket leaves an end out, which a dose cannot do: the bracket.
    ["dose Interval(50 'mg', 100 'mg']", 'SYNTAX_ERROR', '('],
    ["dose Interval[50 'mg', 100 'mg')", 'SYNTAX_ERROR', ')'],
  ])('%s gives one error, %s, at %s', (clause, code, place) => {
    const source = med(clause);
    expect(problems(source)).toEqual([error(code, at(source, place, 'dose '))]);
  });

  // R-LANG-16: empty, only spaces, or only a character that cannot be seen.
  describe.each(["''", "'   '", "'\\u200B'"])('the empty text %s', (empty) => {
    it.each([
      ['name', `action medication ${empty} route 'oral'`],
      ['route', `action medication 'X' route ${empty}`],
      ['note', `action medication 'X' note ${empty}`],
    ])('is an error as a %s', (_, action) => {
      const source = `${HEADER}${APPLIES}${rec('R', action)}`;
      expect(problems(source)).toEqual([error('SYNTAX_ERROR', at(source, empty))]);
    });
  });

  it.each([
    ['dose', "dose 5 'mg'", "dose 10 'mg'"],
    ['route', "route 'oral'", "route 'rectal'"],
    ['note', "note 'One'", "note 'Two'"],
  ])('%s written twice is a repeated clause, at the second, with the first', (_, one, two) => {
    for (const between of ['', one.startsWith('note') ? "route 'oral' " : "note 'N' "]) {
      const source = med(`${one} ${between}${two}`);
      expect(problems(source)).toEqual([error('REPEATED_CLAUSE', at(source, two))]);
      expect(parseProgram(source, 'x.ppl').diagnostics[0]!.related).toEqual(at(source, one));
    }
  });

  it('a recommendation has one action, of either kind', () => {
    for (const [one, two] of [["action education 'E'", "action medication 'X'"], ["action medication 'X'", "action education 'E'"]] as const) {
      const source = `${HEADER}${APPLIES}${rec('R', `${one} ${two}`)}`;
      expect(problems(source)).toEqual([error('REPEATED_CLAUSE', at(source, two))]);
    }
  });

  it('a medication needs its name', () => {
    const source = `${HEADER}${APPLIES}${rec('R', "action medication route 'oral'")}`;
    expect(problems(source)).toEqual([error('SYNTAX_ERROR', at(source, 'route'))]);
  });

  it('an education action takes none of the three clauses', () => {
    for (const clause of ["dose 5 'mg'", "route 'oral'", "note 'N'"]) {
      const source = `${HEADER}${APPLIES}${rec('R', `action education 'E' ${clause}`)}`;
      expect(problems(source)).not.toEqual([]);
    }
  });

  it.each([
    'dose 500 \'mg\' of "Amoxicillin", 125 \'mg\' of "Clavulanate"',
    "dose 500 'mg' : 125 'mg'",
    "dose as written 'one tablet'",
    'allergy "Penicillin"',
  ])('%s is not read yet, and is an error', (clause) => {
    expect(problems(med(clause))).not.toEqual([]);
  });

  it('safety none because is not read yet, and is an error', () => {
    expect(problems(`${HEADER}${APPLIES}${rec('R', "action medication 'X'", { safety: "safety none because 'x'" })}`)).not.toEqual([]);
  });
});

describe('P6.35 the new words of the language', () => {
  it.each(['medication', 'dose', 'route', 'note'])('%s is a name only in quotes', (word) => {
    const bare = `${HEADER}define ${word}: true\n`;
    const { diagnostics } = parseProgram(bare, 'x.ppl');
    expect(diagnostics.map((d) => [d.code, d.span])).toEqual([['SYNTAX_ERROR', at(bare, word)]]);
    expect(diagnostics[0]!.message).toContain('is a word of the language');

    const used = `${HEADER}define "D": ${word}\n`;
    expect(problems(used)).toEqual([error('SYNTAX_ERROR', at(used, word), 'D')]);

    expect(problems(`${HEADER}define "${word}": true\ndefine "D": "${word}"\n`)).toEqual([]);
  });
});

describe('P6.35 the compiler still refuses every medication', () => {
  const compiled = (source: string) =>
    [compileText, compileTextPreview].map((compile) => {
      const result = compile(source, 'x.ppl');
      return { outcome: result.outcome, package: 'package' in result, found: result.diagnostics.map(({ code, severity, rule, span }) => ({ code, severity, rule, span })) };
    });
  const refused = (source: string, ...found: unknown[]) => {
    for (const result of compiled(source)) expect(result).toEqual({ outcome: 'CompileFailure', package: false, found });
  };

  it('the same program with an education action compiles, so what follows is about the medication', () => {
    expect(compiled(`${HEADER}${APPLIES}${rec('R', "action education 'X'")}`).map((r) => [r.outcome, r.found])).toEqual([['Compiled', []], ['PreviewPackage', []]]);
  });

  // Moved from measures.test.ts, "names the action kind 'medication'": the same code and place, now from the compiler.
  it("names the action kind 'medication'", () => {
    const source = `${HEADER}${APPLIES}recommendation "R"\n  action medication 'x'\n  direction for strength none indicated when "In scope" requires none excluded when none safety 'nonclinical-no-safety-checks' version '0' review clinician\n`;
    // Line 5 is the second line of the recommendation: two header lines and the applicability stand before it.
    refused(source, error('NOT_AVAILABLE_YET', { file: 'x.ppl', start: { line: 5, column: 10 }, end: { line: 5, column: 20 } }));
  });

  it.each(['', "dose Interval[50 'mg', 100 'mg'] route 'oral' note 'Take with food'"])('with the clauses "%s"', (clauses) => {
    const source = med(clauses);
    refused(source, error('NOT_AVAILABLE_YET', at(source, 'medication')));
  });

  it.each([
    ['the same name', "action medication 'X'", "action medication 'X'"],
    ['the same name and different clauses', "action medication 'X' dose 5 'mg'", "action medication 'X' dose 7 'mg'"],
    ['names that differ only in capital letters', "action medication 'X'", "action medication 'x'"],
  ])('two medications with %s are not compared', (_, one, two) => {
    const source = `${HEADER}${APPLIES}${rec('R', one)}${rec('S', two)}`;
    refused(source, error('NOT_AVAILABLE_YET', at(source, 'medication')), error('NOT_AVAILABLE_YET', at(source, 'medication', 'recommendation "S"'), 'S'));
  });

  it('a medication is not compared with an education action of the same words', () => {
    const source = `${HEADER}${APPLIES}${rec('R', "action medication 'X'")}${rec('S', "action education 'X'")}`;
    refused(source, error('NOT_AVAILABLE_YET', at(source, 'medication')));
  });

  it('two education actions are still compared when a medication stands between them', () => {
    const source = `${HEADER}${APPLIES}${rec('Q', "action education 'E'")}${rec('R', "action medication 'E'")}${rec('S', "action education 'E'")}`;
    refused(source, error('NOT_AVAILABLE_YET', at(source, 'medication')), error('DUPLICATE_ACTION', at(source, "action education 'E'", 'recommendation "S"'), 'S'));
  });

  it('an override to or from a medication gives no second error', () => {
    for (const [r, s] of [[{ overrides: 'overrides "S"' }, {}], [{}, { overrides: 'overrides "R"' }]] as Record<string, string>[][]) {
      const source = `${HEADER}${APPLIES}${rec('R', "action medication 'X'", r)}${rec('S', "action education 'E'", s)}`;
      refused(source, error('NOT_AVAILABLE_YET', at(source, 'medication')));
    }
  });
});

describe('P6.35 existing programs', () => {
  const dir = join(__dirname, '../programs');
  it.each(readdirSync(dir).filter((file) => file.endsWith('.ppl')).sort())('%s keeps the form of its education actions', (file) => {
    const { tree, diagnostics } = parseProgram(readFileSync(join(dir, file), 'utf8'), file);
    expect(diagnostics).toEqual([]);
    for (const statement of tree!.statements) {
      if (statement.kind !== 'recommendation') continue;
      expect(Object.keys(statement.action!).sort()).toEqual(['kind', 'span', 'text']);
      expect(statement.action!.kind.value).toBe('education');
    }
  });
});
