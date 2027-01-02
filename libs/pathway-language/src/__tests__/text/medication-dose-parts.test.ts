import { compileText, compileTextPreview } from '../../index';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { RecommendationNode } from '../../text/tree';
import { HEADER, recommendation } from './support';

/**
 * P6.49: a dose in parts, each an amount `of` a value set (R-MED-1 to R-MED-4). The parser keeps the parts as the
 * author wrote them, adds nothing up and converts nothing, and every medication is still refused.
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
const brief = (found: ReturnType<typeof parseProgram>['diagnostics']) => found.map(({ code, severity, rule, span }) => ({ code, severity, rule, span }));
const problems = (source: string) => brief(parseProgram(source, 'x.ppl').diagnostics);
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
const range = (low: unknown, high: unknown) => ({ kind: 'range', low, high });
const part = (amount: unknown, name: string) => ({ amount, of: { value: name } });
const parts = (...list: unknown[]) => ({ value: { kind: 'parts', parts: list } });

describe('P6.49 what the parser keeps', () => {
  it("reads the card's example, with every place", () => {
    const source =
      `${HEADER}recommendation "R"\n` + // line 3
      `  action medication 'Amoxicillin/clavulanate'\n` + // line 4: action 3, medication 10 to 20, the name 21 and 25 long
      `    dose 500 'mg' of "Amoxicillin", 125 'mg' of "Clavulanate"\n` + // line 5: dose 5, 500 at 10, 'mg' 14, of 19, the name 22 and 13 long, the comma 35, 125 at 37, 'mg' 41, of 46, the name 49 and 13 long
      `  direction for strength none indicated when "A" requires none excluded when none safety none review clinician\n`;
    const on = (line: number, from: number, to: number) => ({ file: 'x.ppl', start: { line, column: from }, end: { line, column: to } });
    expect(actionOf(source)).toEqual({
      span: { file: 'x.ppl', start: { line: 4, column: 3 }, end: { line: 5, column: 62 } },
      kind: { span: on(4, 10, 20), value: 'medication' },
      name: { span: on(4, 21, 46), value: 'Amoxicillin/clavulanate' },
      drug: null,
      dose: {
        span: on(5, 5, 62),
        value: {
          kind: 'parts',
          span: on(5, 10, 62),
          parts: [
            {
              span: on(5, 10, 35),
              amount: { kind: 'quantity', span: on(5, 10, 18), value: '500', unit: { span: on(5, 14, 18), value: 'mg', quoted: true } },
              of: { span: on(5, 22, 35), value: 'Amoxicillin' },
            },
            {
              span: on(5, 37, 62),
              amount: { kind: 'quantity', span: on(5, 37, 45), value: '125', unit: { span: on(5, 41, 45), value: 'mg', quoted: true } },
              of: { span: on(5, 49, 62), value: 'Clavulanate' },
            },
          ],
        },
      },
      route: null,
      frequency: null,
      duration: null,
      note: null,
    });
  });

  it('keeps one part as a tree with one part', () => {
    const source = med(`dose 65 'mg' of "Elemental iron"`);
    const written = `65 'mg' of "Elemental iron"`;
    expect(actionOf(source).dose).toEqual({
      span: at(source, `dose ${written}`),
      value: {
        kind: 'parts',
        span: at(source, written),
        parts: [
          {
            span: at(source, written),
            amount: { kind: 'quantity', span: at(source, "65 'mg'"), value: '65', unit: { span: at(source, "'mg'"), value: 'mg', quoted: true } },
            of: { span: at(source, '"Elemental iron"'), value: 'Elemental iron' },
          },
        ],
      },
    });
  });

  it.each([
    [`500 'mg' of "A", 125 'mg' of "B"`, [part(quantity('500', 'mg'), 'A'), part(quantity('125', 'mg'), 'B')]],
    [`500 'mg' of "A"`, [part(quantity('500', 'mg'), 'A')]],
    // A range, and two parts with two units.
    [`Interval[400 'mg', 500 'mg'] of "A", 125 'mL' of "B"`, [part(range(quantity('400', 'mg'), quantity('500', 'mg')), 'A'), part(quantity('125', 'mL'), 'B')]],
    [`1 'g' of "A", Interval[1 'mL', 2 'mL'] of "B"`, [part(quantity('1', 'g'), 'A'), part(range(quantity('1', 'mL'), quantity('2', 'mL')), 'B')]],
    // The low end above another part's high end is no error: only the two ends of one range are compared.
    [`Interval[500 'mg', 600 'mg'] of "A", Interval[1 'mg', 2 'mg'] of "B"`, [part(range(quantity('500', 'mg'), quantity('600', 'mg')), 'A'), part(range(quantity('1', 'mg'), quantity('2', 'mg')), 'B')]],
    // More than two, in the order they are written in. Equal amounts are no repeat, and they are not added up.
    [`5 'mg' of "C", 5 'mg' of "A", 5 'mg' of "B"`, [part(quantity('5', 'mg'), 'C'), part(quantity('5', 'mg'), 'A'), part(quantity('5', 'mg'), 'B')]],
    // The numbers keep their text, and a unit is any words without a space.
    [`0.250 'mg/kg' of "A", 007 '{puff}' of "B"`, [part(quantity('0.250', 'mg/kg'), 'A'), part(quantity('007', '{puff}'), 'B')]],
    // A name without quotes, as after 'drug in'. Names that differ in a capital letter are two names.
    [`5 'mg' of A, 5 'mg' of "a"`, [part(quantity('5', 'mg'), 'A'), part(quantity('5', 'mg'), 'a')]],
  ])('keeps dose %s as written', (written, list) => {
    expect(shape(med(`dose ${written}`)).dose).toEqual(parts(...list));
  });

  it("keeps the tree that dose 500 'mg' and a range have today", () => {
    expect(shape(med("dose 500 'mg'")).dose).toEqual({ value: quantity('500', 'mg') });
    expect(shape(med("dose Interval[400 'mg', 500 'mg']")).dose).toEqual({ value: range(quantity('400', 'mg'), quantity('500', 'mg')) });
  });

  it('keeps both halves of a name of a shared file', () => {
    const source = med(`dose 5 'mg' of Drugs."A", 5 'mg' of "A"`);
    const [first, second] = actionOf(source).dose.value.parts;
    expect(first.of).toEqual({
      span: at(source, 'Drugs."A"'),
      value: 'Drugs."A"',
      from: { shortName: { span: at(source, 'Drugs'), value: 'Drugs' }, name: { span: at(source, '"A"'), value: 'A' } },
    });
    // The same name of this file is another name.
    expect(second.of).toEqual({ span: at(source, '"A"', ', '), value: 'A' });
  });

  // P6.51 and P6.52 read these trees.
  it.each([
    [`dose 500 'mg' of "A"`, "dose 500 'mg'"],
    [`dose 500 'mg' of "A", 125 'mg' of "B"`, `dose 125 'mg' of "B", 500 'mg' of "A"`],
    [`dose 500 'mg' of "A", 125 'mg' of "B"`, `dose 500 'mg' of "A"`],
    [`dose 500 'mg' of "A", 125 'mg' of "B"`, `dose 500 'mg' of "B", 125 'mg' of "A"`],
    [`dose 1000 'mg' of "A"`, `dose 1 'g' of "A"`],
  ])('%s and %s give two different trees', (one, two) => {
    expect(shape(med(one))).not.toEqual(shape(med(two)));
  });

  it.each(['before', 'after', 'between'])('reads the other clauses %s the parts', (where) => {
    const dose = `dose 500 'mg' of "A", 125 'mg' of "B"`;
    // The drug may be a value set that a part names too: that is no repeat.
    const [drug, rest] = ['drug in "A"', "duration Interval[5 days, 7 days] frequency 2 per 1 day route 'oral' note 'N'"];
    const source = med({ before: `${drug} ${rest} ${dose}`, after: `${dose} ${drug} ${rest}`, between: `${drug} ${dose} ${rest}` }[where]!);
    const day = (value: string, unit: string) => ({ kind: 'length', value, unit: { value: unit } });
    expect(shape(source)).toEqual({
      kind: { value: 'medication' },
      name: { value: 'X' },
      drug: { valueSet: { value: 'A' } },
      dose: parts(part(quantity('500', 'mg'), 'A'), part(quantity('125', 'mg'), 'B')),
      route: { value: { value: 'oral' } },
      frequency: { value: { kind: 'per', times: { kind: 'count', value: '2' }, per: day('1', 'day') } },
      duration: { value: range(day('5', 'days'), day('7', 'days')) },
      note: { value: { value: 'N' } },
    });
    expect(actionOf(source).dose.span).toEqual(at(source, dose));
  });
});

describe('P6.49 what the parser refuses', () => {
  /** The clause, and the text the error covers: the first one after `after`. */
  it.each([
    // A dose is one amount or a list of parts. Every part says what it is of.
    [`dose 500 'mg' of "A", 125 'mg'`, 'direction', '125'],
    [`dose 500 'mg', 125 'mg' of "B"`, ',', 'dose'],
    [`dose 500 'mg', 125 'mg'`, ',', 'dose'],
    [`dose 500 'mg' of "A", route 'oral'`, 'route', '"A"'],
    [`dose 500 'mg' of route 'oral'`, 'route', 'of'],
    [`dose 500 'mg' "A"`, '"A"', 'dose'],
    [`dose 500 'mg' of "A" 125 'mg' of "B"`, '125', 'dose'],
    [`dose 500 'mg' of "A" of "B"`, 'of', '"A"'],
    [`dose of "A"`, 'of', 'dose'],
    // The parts stand side by side with a comma only.
    [`dose 500 'mg' of "A" and 125 'mg' of "B"`, 'and', 'dose'],
    // A value set is named, never written as text.
    [`dose 500 'mg' of 'A'`, "'A'", 'dose'],
    // A duration takes no list and no `of`.
    ['duration 5 days, 2 days', ',', 'duration'],
    ['duration 5 days of "A"', 'of', 'duration'],
    ['duration 5 days of "A", 2 days of "B"', 'of', 'duration'],
  ])('%s gives one error, at %s', (clause, place, after) => {
    const source = med(clause);
    const found = problems(source);
    expect(found.map((d) => d.severity)).toEqual(['error']);
    expect(found[0]!.span).toEqual(at(source, place, after));
  });

  /** An amount that is refused, its code, and the text the error covers. */
  const BAD = [
    ['125', 'SYNTAX_ERROR', '125'],
    ['2 days', 'SYNTAX_ERROR', 'days'],
    ['100 mg', 'SYNTAX_ERROR', 'mg'],
    ['3 months', 'CQL_NOT_SUPPORTED', 'months'],
    ["5 ''", 'SYNTAX_ERROR', "''"],
    ["5 'mg daily'", 'SYNTAX_ERROR', "'mg daily'"],
    ["0 'mg'", 'SYNTAX_ERROR', '0'],
    ["123456789012345678901 'mg'", 'SYNTAX_ERROR', '123456789012345678901'],
    ["Interval[5 'mg', 2 'mg']", 'SYNTAX_ERROR', "Interval[5 'mg', 2 'mg']"],
    ["Interval[10 'mg', 9 'mg']", 'SYNTAX_ERROR', "Interval[10 'mg', 9 'mg']"],
    ["Interval[1 'mg', 2 'g']", 'SYNTAX_ERROR', "Interval[1 'mg', 2 'g']"],
    ["Interval[0 'mg', 2 'mg']", 'SYNTAX_ERROR', '0'],
    ["Interval(1 'mg', 2 'mg']", 'SYNTAX_ERROR', '('],
  ] as const;
  it.each(BAD)('the amount %s is refused in a part as it is alone: %s, at %s', (amount, code, place) => {
    const alone = parseProgram(med(`dose ${amount}`), 'x.ppl').diagnostics;
    for (const [clause, after] of [
      [`dose ${amount} of "A"`, 'dose '],
      [`dose ${amount} of "A", 7 'mg' of "B"`, 'dose '],
      [`dose 7 'mg' of "B", ${amount} of "A"`, '"B", '],
    ] as const) {
      const source = med(clause);
      const { diagnostics } = parseProgram(source, 'x.ppl');
      expect(brief(diagnostics)).toEqual([error(code, at(source, place, after))]);
      // Where the grammar itself stops, the message lists what could follow, and 'of' can follow here.
      if (!/^Expected /.test(alone[0]!.message)) expect(diagnostics.map((d) => d.message)).toEqual(alone.map((d) => d.message));
    }
  });

  it('a fault in one part does not hide a fault in another', () => {
    const two = med(`dose 0 'mg' of "A", 125 of "B"`);
    expect(problems(two)).toEqual([error('SYNTAX_ERROR', at(two, '0', 'dose ')), error('SYNTAX_ERROR', at(two, '125'))]);

    // The ends of a range are compared only when both are sound, and a fault in another part does not count.
    const ends = med(`dose 0 'mg' of "A", Interval[5 'mg', 2 'mg'] of "B"`);
    expect(problems(ends)).toEqual([error('SYNTAX_ERROR', at(ends, '0', 'dose ')), error('SYNTAX_ERROR', at(ends, "Interval[5 'mg', 2 'mg']"))]);

    const repeat = med(`dose 500 'mg' of "A", 0 'mg' of "A"`);
    expect(problems(repeat)).toEqual([error('SYNTAX_ERROR', at(repeat, '0', ', ')), error('SYNTAX_ERROR', at(repeat, '"A"', ', '))]);
  });

  it.each([
    // The clause, and what stands directly before each later writing of the name.
    [`dose 500 'mg' of "A", 125 'mg' of "A"`, ["125 'mg' of "]],
    [`dose 500 'mg' of "A", 500 'mg' of "A"`, [", 500 'mg' of "]],
    [`dose 500 'mg' of "A", 5 'mL' of "B", 125 'mg' of "A"`, ["125 'mg' of "]],
    [`dose 500 'mg' of "A", 2 'mg' of "A", 3 'mg' of "A"`, ["2 'mg' of ", "3 'mg' of "]],
    // The same name without quotes.
    [`dose 500 'mg' of A, 125 'mg' of "A"`, ["125 'mg' of "]],
  ])('%s names a value set twice, an error at each later one', (clause, before) => {
    const source = med(clause);
    const { diagnostics } = parseProgram(source, 'x.ppl');
    expect(brief(diagnostics)).toEqual(before.map((text) => error('SYNTAX_ERROR', at(source, '"A"', text))));
    for (const { message, related } of diagnostics) {
      expect(message).toContain('"A" is listed twice');
      expect(related).toEqual(at(source, clause.includes('of A,') ? 'A' : '"A"', "500 'mg' of "));
    }
  });

  it.each([
    [`dose 500 'mg' of "A"`, "dose 1 'mg'"],
    ["dose 1 'mg'", `dose 500 'mg' of "A"`],
    [`dose 500 'mg' of "A"`, `dose 125 'mg' of "B"`],
  ])('%s and then %s is a repeated clause, at the second, with the first', (one, two) => {
    for (const between of ['', "note 'N' "]) {
      const source = med(`${one} ${between}${two}`);
      expect(problems(source)).toEqual([error('REPEATED_CLAUSE', at(source, two))]);
      expect(parseProgram(source, 'x.ppl').diagnostics[0]!.related).toEqual(at(source, one));
    }
  });

  it('an education action does not take a dose in parts', () => {
    expect(problems(`${HEADER}${APPLIES}${rec(`action education 'E' dose 500 'mg' of "A"`)}`)).not.toEqual([]);
  });
});

/** Two value sets, each with its codes, so that nothing but the medication is refused. */
const SETS = `definitions { codesystem "CS": 'cs'\n${['A', 'B']
  .map((name) => `valueset "${name}": 'vs/${name}' version '1'\nexpansion "${name}" covers "CS" codes { '${name}' from "CS" }\n`)
  .join('')}}\n`;

describe('P6.49 the name after of', () => {
  const BEFORE = `include Obstetrics version '1'\n${SETS}define "D": true\nevidence "E" concept in "A"\n`;
  /** The name errors of "R". */
  const nameErrors = (source: string) => resolveNames(parseProgram(source, 'x.ppl').tree!).diagnostics.filter((d) => d.rule === 'R');

  it('takes a value set, with no clause drug in beside it', () => {
    const source = med(`dose 500 'mg' of "A", 125 'mg' of B`, SETS);
    expect(shape(source)).toMatchObject({ drug: null, dose: parts(part(quantity('500', 'mg'), 'A'), part(quantity('125', 'mg'), 'B')) });
    expect(nameErrors(source)).toEqual([]);
  });

  it.each([
    ['nothing at all', '"Nope"', 'UNDEFINED_REFERENCE'],
    ['a value set in other letters', '"a"', 'UNDEFINED_REFERENCE'],
    ['a define', '"D"', 'TYPE_MISMATCH'],
    ['a code system', '"CS"', 'TYPE_MISMATCH'],
    ['evidence', '"E"', 'TYPE_MISMATCH'],
    ['the short name of a shared file', 'Obstetrics', 'UNDEFINED_REFERENCE'],
    ['a name of a shared file', 'Obstetrics."At term"', 'NOT_AVAILABLE_YET'],
  ])('refuses %s in any part, with the same error as drug in', (_, name, code) => {
    const drug = nameErrors(med(`drug in ${name}`, BEFORE));
    for (const clauses of [`dose 7 'mg' of ${name}`, `dose 7 'mg' of ${name}, 5 'mg' of "B"`, `dose 5 'mg' of "B", 7 'mg' of ${name}`, `drug in "A" dose 7 'mg' of ${name}`]) {
      actionOf(med(clauses)); // The clause itself is read.
      const source = med(clauses, BEFORE);
      const found = nameErrors(source);
      expect(brief(found)).toEqual([error(code, at(source, name, "7 'mg' of "))]);
      expect(found.map((d) => d.message)).toEqual(drug.map((d) => d.message));
    }
  });

  it('reports each part whose name is wrong, in the order they are written in', () => {
    const source = med(`dose 1 'mg' of "Nope", 2 'mg' of "A", 3 'mg' of "D"`, BEFORE);
    expect(brief(nameErrors(source))).toEqual([error('UNDEFINED_REFERENCE', at(source, '"Nope"')), error('TYPE_MISMATCH', at(source, '"D"', "3 'mg' of "))]);
  });
});

describe('P6.49 the ratio', () => {
  it('a ratio keeps the error it has today', () => {
    const source = med("dose 500 'mg' : 125 'mg'");
    const { diagnostics } = parseProgram(source, 'x.ppl');
    expect(brief(diagnostics)).toEqual([error('CQL_RESERVED', at(source, ':', 'dose '))]);
    expect(diagnostics[0]!.message).toBe('A ratio is reserved in PPL for a later version. No rule needs a ratio yet.');
  });

  it('a ratio is refused in a part too', () => {
    expect(problems(med(`dose 500 'mg' : 125 'mg' of "A"`))).not.toEqual([]);
  });
});

describe('P6.49 the compiler still refuses every medication', () => {
  /** What refuses it. Whether a value set that only a part names gets a warning is P6.51's. */
  const refused = (source: string, ...expected: unknown[]) => {
    for (const compile of [compileText, compileTextPreview]) {
      const result = compile(source, 'x.ppl');
      expect([result.outcome, 'package' in result]).toEqual(['CompileFailure', false]);
      expect(brief(result.diagnostics).filter((d) => d.severity === 'error')).toEqual(expected);
    }
  };

  it.each([`dose 500 'mg' of "A", 125 'mg' of "B"`, `dose 500 'mg' of "A"`, `drug in "A" dose 500 'mg' of "A", 125 'mg' of "B"`])('with %s, only for being a medication', (clauses) => {
    const source = med(clauses, SETS);
    refused(source, error('NOT_AVAILABLE_YET', at(source, 'medication')));
  });

  it('with a part that names nothing, for that as well', () => {
    const source = med(`dose 500 'mg' of "A", 125 'mg' of "Nope"`, SETS);
    refused(source, error('NOT_AVAILABLE_YET', at(source, 'medication')), error('UNDEFINED_REFERENCE', at(source, '"Nope"')));
  });
});
