import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CharStream, CommonTokenStream } from 'antlr4ng';
import { buildCondition } from '../../text/conditions';
import { PplLexer } from '../../text/grammar/generated/PplLexer';
import { PplParser } from '../../text/grammar/generated/PplParser';
import { parseProgram } from '../../text/parse';
import type { ConditionNode } from '../../text/tree';

const spec = readFileSync(join(__dirname, '../programs/spec.ppl'), 'utf8');
const HEADER = "ppl 2\nlibrary X version '1'\n";

/** Columns `from` to `to` on line 1, with `to` the column just after the last character. */
const at = (from: number, to: number) => ({ file: 'x.ppl', start: { line: 1, column: from }, end: { line: 1, column: to } });

/** The node of one condition written on its own, and what was reported while building it. */
const build = (text: string) => {
  const parser = new PplParser(new CommonTokenStream(new PplLexer(CharStream.fromString(text))));
  const found: string[] = [];
  const node = buildCondition(parser.expression(), 'x.ppl', (code, span, message) =>
    found.push(`${code} ${span.start.column}-${span.end.column} ${message}`),
  );
  expect(parser.numberOfSyntaxErrors).toBe(0);
  return { node, found };
};
const node = (text: string) => {
  const { node: built, found } = build(text);
  expect(found).toEqual([]);
  return built;
};
/** A node with its spans left out, so that a shape is easy to read. */
const shape = (text: string) => JSON.parse(JSON.stringify(node(text), (key, value) => (key === 'span' ? undefined : value)));
const ref = (name: string) => ({ kind: 'reference', name: { value: name } });

/** Diagnostics of a program body as `CODE line:column`, lines counted from the body's first line. */
const errors = (body: string) =>
  parseProgram(HEADER + body, 'x.ppl').diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column}`);

describe('conditions', () => {
  it('builds each simple node with exact spans', () => {
    expect(node('true')).toEqual({ kind: 'literal', span: at(1, 5), value: true });
    expect(node('false')).toEqual({ kind: 'literal', span: at(1, 6), value: false });
    expect(node('"A b"')).toEqual({ kind: 'reference', span: at(1, 6), name: { span: at(1, 6), value: 'A b' } });
    expect(node('"A".value')).toEqual({
      kind: 'evidenceValue',
      span: at(1, 10),
      name: { span: at(1, 4), value: 'A' },
      member: { span: at(5, 10), value: 'value' },
    });
    expect(node('not "A"')).toEqual({
      kind: 'not',
      span: at(1, 8),
      operand: { kind: 'reference', span: at(5, 8), name: { span: at(5, 8), value: 'A' } },
    });
    expect(node('undecided "U"')).toEqual({ kind: 'undecided', span: at(1, 14), name: { span: at(11, 14), value: 'U' } });
  });

  it('makes one node of a chain of the same operator', () => {
    expect(shape('"A" and "B" and "C" and "D"')).toEqual({ kind: 'and', parts: ['A', 'B', 'C', 'D'].map(ref) });
    expect(shape('"A" or "B" or "C"')).toEqual({ kind: 'or', parts: ['A', 'B', 'C'].map(ref) });
    expect(node('"A" and "B"').span).toEqual(at(1, 12));
  });

  it('binds and tighter than or, and not tighter than and', () => {
    expect(shape('"A" or "B" and not "C" or "D"')).toEqual({
      kind: 'or',
      parts: [ref('A'), { kind: 'and', parts: [ref('B'), { kind: 'not', operand: ref('C') }] }, ref('D')],
    });
  });

  it('reads the two card examples of precedence', () => {
    expect(shape('not "A" and "B"')).toEqual({ kind: 'and', parts: [{ kind: 'not', operand: ref('A') }, ref('B')] });
    expect(shape('"A" or "B" and "C"')).toEqual({ kind: 'or', parts: [ref('A'), { kind: 'and', parts: [ref('B'), ref('C')] }] });
  });

  it('gives a comment no effect, whatever it holds', () => {
    expect(shape('"A" /* @undecided "U" */ and "B" // @undecided "V"')).toEqual(shape('"A" and "B"'));
    const tagged = parseProgram(HEADER + 'define "D": "A" /* @undecided */ and "B" // @undecided "U"\n', 'x.ppl');
    expect(tagged.diagnostics).toEqual([]);
    expect(tagged.tree).not.toBeNull();
  });

  it('reads a quoted name after or, and gives no tree for an unquoted one that begins a two-word token', () => {
    expect(shape('"a" or "after1"')).toEqual({ kind: 'or', parts: [ref('a'), ref('after1')] });
    const { tree, diagnostics } = parseProgram(HEADER + 'define "D": "a" or after1\n', 'x.ppl');
    expect(tree).toBeNull();
    expect(diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
    expect(diagnostics[0]!.message).toContain('double quotes');
  });

  it('keeps a nested node for parentheses', () => {
    expect(shape('"A" and ("B" and "C")')).toEqual({ kind: 'and', parts: [ref('A'), { kind: 'and', parts: [ref('B'), ref('C')] }] });
    expect(shape('("A" and "B") and "C"')).toEqual({ kind: 'and', parts: [{ kind: 'and', parts: [ref('A'), ref('B')] }, ref('C')] });
    expect(shape('(("A"))')).toEqual(ref('A'));
    // The span of a parenthesised node is the span of what is inside.
    expect(node('("A")').span).toEqual(at(2, 5));
  });

  it('builds a chain of 15,000 parts without deep recursion', () => {
    const built = node(Array.from({ length: 15_000 }, (_, i) => `"N${i}"`).join(' and '));
    expect(built.kind === 'and' && built.parts.length).toBe(15_000);
  });

  it('decodes escapes in a name and reports a bad one', () => {
    expect(shape('"A\\u0042\\"C"')).toEqual(ref('AB"C'));
    expect(build('"A\\qB"').found).toEqual([expect.stringMatching(/^SYNTAX_ERROR 3-5 \\q is not an escape/)]);
  });
});

describe('limits', () => {
  it('builds a limit on a quantity with exact spans', () => {
    expect(node('"R".quantity >= 38 weeks')).toEqual({
      kind: 'limit',
      span: at(1, 25),
      name: { span: at(1, 4), value: 'R' },
      reads: 'quantity',
      operator: '>=',
      value: { kind: 'quantity', span: at(17, 25), value: '38', unit: { span: at(20, 25), value: 'weeks', quoted: false } },
    });
  });

  it('builds a limit on elapsed time', () => {
    expect(shape('"E".elapsed < 18 hours')).toEqual({
      kind: 'limit',
      name: { value: 'E' },
      reads: 'elapsed',
      operator: '<',
      value: { kind: 'quantity', value: '18', unit: { value: 'hours', quoted: false } },
    });
  });

  it.each(['<', '<=', '>', '>='])('keeps the operator %s', (operator) => {
    expect(shape(`"R".quantity ${operator} 5 days`)).toMatchObject({ kind: 'limit', operator });
  });

  it.each([
    ['[', ']', true, true],
    ['[', ')', true, false],
    ['(', ']', false, true],
    ['(', ')', false, false],
  ])('builds the interval %s … %s', (open, close, lowClosed, highClosed) => {
    expect(shape(`"R".quantity in Interval${open}38 weeks, 42 weeks${close}`)).toEqual({
      kind: 'limit',
      name: { value: 'R' },
      reads: 'quantity',
      operator: 'in',
      value: {
        kind: 'interval',
        low: { kind: 'quantity', value: '38', unit: { value: 'weeks', quoted: false } },
        high: { kind: 'quantity', value: '42', unit: { value: 'weeks', quoted: false } },
        lowClosed,
        highClosed,
      },
    });
  });

  it('gives an interval its own span', () => {
    const built = node('"R".quantity in Interval[1 day, 2 days]');
    expect(built.kind === 'limit' && built.value.span).toEqual(at(17, 40));
  });

  it('keeps the text of a number and of a unit as written', () => {
    const value = (text: string) => (shape(text) as { value: unknown }).value;
    expect(value('"R".quantity >= 38 weeks')).toMatchObject({ value: '38' });
    expect(value('"R".quantity >= 38.0 weeks')).toMatchObject({ value: '38.0' });
    expect(value('"R".quantity >= 1 week')).toMatchObject({ unit: { value: 'week', quoted: false } });
    expect(value("\"R\".quantity >= 100 'mg'")).toMatchObject({ unit: { value: 'mg', quoted: true } });
  });

  it('refuses an interval whose low end is above its high end in the same unit', () => {
    expect(build('"R".quantity in Interval[42 weeks, 38 weeks]').found).toEqual([
      'SYNTAX_ERROR 17-45 The low end of this interval, 42 weeks, is above its high end, 38 weeks.',
    ]);
    expect(build('"R".quantity in Interval[2 weeks, 1 week]').found).toHaveLength(1);
    expect(build('"R".quantity in Interval[38.5 weeks, 38.45 weeks]').found).toHaveLength(1);
    expect(build('"R".quantity in Interval[100 weeks, 99 weeks]').found).toHaveLength(1);
    expect(build("\"R\".quantity in Interval[5 'mg', 4 'mg']").found).toHaveLength(1);
    // Beyond what a floating-point number can tell apart: the comparison is on the text.
    expect(build('"R".quantity in Interval[9007199254740993 days, 9007199254740992 days]').found).toHaveLength(1);
    expect(build('"R".quantity in Interval[0.00000002 days, 0.00000001 days]').found).toHaveLength(1);
  });

  it('compares the two ends with the number module (P3.0b)', () => {
    expect(build('"R".quantity in Interval[38.5 weeks, 38 weeks]').found).toEqual([
      'SYNTAX_ERROR 17-47 The low end of this interval, 38.5 weeks, is above its high end, 38 weeks.',
    ]);
    expect(build('"R".quantity in Interval[9007199254740993 days, 9007199254740992 days]').found).toEqual([
      'SYNTAX_ERROR 17-71 The low end of this interval, 9007199254740993 days, is above its high end, 9007199254740992 days.',
    ]);
    // 38.0 and 38 are one number, so neither end is above the other.
    expect(build('"R".quantity in Interval[38.0 weeks, 38 weeks]').found).toEqual([]);
    expect(build('"R".quantity in Interval[38 weeks, 38.00 weeks]').found).toEqual([]);
    expect(build('"R".quantity in Interval[038 weeks, 38.5 weeks]').found).toEqual([]);
  });

  it('refuses a number with more than 20 digits before the point or more than 8 after it (owner, 2027-01-01)', () => {
    const message = (number: string) => `A number in a care plan has at most 20 digits before the point and 8 after it. ${number} has more.`;
    expect(build('"R".quantity >= 0.123456789 days').found).toEqual([`SYNTAX_ERROR 17-28 ${message('0.123456789')}`]);
    expect(build('"R".quantity >= 123456789012345678901 days').found).toEqual([`SYNTAX_ERROR 17-38 ${message('123456789012345678901')}`]);
    expect(build("\"R\".quantity >= 1.000000001 'mg'").found).toEqual([`SYNTAX_ERROR 17-28 ${message('1.000000001')}`]);
    // Each end of an interval is refused by itself, and nothing is said about their order.
    expect(build('"R".quantity in Interval[0.10000000000000000002 days, 0.10000000000000000001 days]').found).toEqual([
      `SYNTAX_ERROR 26-48 ${message('0.10000000000000000002')}`,
      `SYNTAX_ERROR 55-77 ${message('0.10000000000000000001')}`,
    ]);
    // At the ceiling, and zeros at either end, which do not count against it.
    expect(build('"R".quantity >= 12345678901234567890.12345678 days').found).toEqual([]);
    expect(build('"R".quantity >= 0.12345678 days').found).toEqual([]);
    expect(build('"R".quantity >= 7.000000000 days').found).toEqual([]);
    expect(build('"R".quantity >= 000000000000000000000038 days').found).toEqual([]);
  });
  it('the ceiling holds wherever a quantity is written', () => {
    const reading = (step: string) =>
      `reading "G"\n  policy 'p' version '1'\n  records 'm/R' version '0.1'\n  sources 's1', 's2'\n  concept in "V"\n  corrections 'c' version '1'\n  admit episode same, encounter any, kind 'Documented'\n  unit days step ${step}\n  use agreed\n`;
    expect(errors(reading('1 day'))).toEqual([]);
    expect(errors(reading('0.000000001 days'))).toEqual(['SYNTAX_ERROR 8:18']);
  });

  it('accepts equal ends, a longer number that is smaller, and ends in different words', () => {
    expect(build('"R".quantity in Interval[38 weeks, 38.0 weeks]').found).toEqual([]);
    expect(build('"R".quantity in Interval[9 weeks, 10 weeks]').found).toEqual([]);
    expect(build('"R".quantity in Interval[7.10 weeks, 7.1 weeks]').found).toEqual([]);
    expect(build('"R".quantity in Interval[9007199254740992 days, 9007199254740993 days]').found).toEqual([]);
    expect(build('"R".quantity in Interval[038.45 weeks, 38.5 weeks]').found).toEqual([]);
    // Nothing is converted here, so days against weeks is left to the compiler.
    expect(build('"R".quantity in Interval[20 days, 2 weeks]').found).toEqual([]);
  });

  it('refuses an interval whose ends have different kinds of unit', () => {
    expect(build("\"R\".quantity in Interval[5 days, 100 'mg']").found).toEqual([
      "SYNTAX_ERROR 17-43 The two ends of an interval need the same kind of unit. 5 days and 100 'mg' do not have it.",
    ]);
  });

  it('reports the shapes that are not a limit and still returns a node', () => {
    const problem = (text: string) => {
      const { node: built, found } = build(text);
      expect(found).toHaveLength(1);
      return `${built.kind}: ${found[0]}`;
    };
    expect(problem('"R".quantity >= 38')).toBe(
      'limit: CQL_NOT_SUPPORTED 17-19 The bare number 38 is not supported in PPL. CQL gives unknown for it, without an error. Write the unit, such as 38 weeks.',
    );
    expect(problem('"R".value >= 38 weeks')).toMatch(/^unsupported: CQL_RESERVED 1-22 This use of '>=' is reserved/);
    expect(problem('"R" >= 38 weeks')).toMatch(/^unsupported: CQL_RESERVED 1-16 This use of '>='/);
    expect(problem('"R".quantity >= "S"')).toMatch(/^unsupported: CQL_RESERVED 1-20 This use of '>='/);
    expect(problem('"R".quantity in 38 weeks')).toMatch(/^unsupported: CQL_RESERVED 1-25 This use of 'in'/);
    expect(problem('"R".quantity in Interval["A", 2 weeks]')).toMatch(/^unsupported: CQL_RESERVED 17-39 This interval/);
    expect(problem('38 weeks')).toMatch(/^unsupported: CQL_RESERVED 1-9 A quantity outside a limit/);
    expect(problem('Interval[1 day, 2 days]')).toMatch(/^unsupported: CQL_RESERVED 1-24 An interval outside a limit/);
    expect(problem('"A".b.c')).toMatch(/^unsupported: SYNTAX_ERROR 1-8 Only one word/);
  });
});

describe('a limit stands alone in a define (R-LIM-2)', () => {
  it('accepts a define that is one limit, in parentheses or not', () => {
    expect(errors('define "Term": "GA".quantity >= 38 weeks\n')).toEqual([]);
    expect(errors('define "Term": ("GA".quantity in Interval[38 weeks, 42 weeks))\n')).toEqual([]);
  });

  it('refuses a limit inside and, or and not', () => {
    expect(errors('define "D": "A" and "GA".quantity >= 38 weeks\n')).toEqual(['LIMIT_NOT_ALONE 1:21']);
    expect(errors('define "D": "A" or "GA".quantity >= 38 weeks\n')).toEqual(['LIMIT_NOT_ALONE 1:20']);
    expect(errors('define "D": not ("GA".quantity >= 38 weeks)\n')).toEqual(['LIMIT_NOT_ALONE 1:18']);
    // As in CQL, 'not' binds tighter than a comparison, so this compares (not "GA".quantity) with 38 weeks.
    expect(errors('define "D": not "GA".quantity >= 38 weeks\n')).toEqual(['CQL_RESERVED 1:13']);
  });

  it('refuses two limits in one define, each at its own place', () => {
    expect(errors('define "D": "GA".quantity >= 38 weeks and\n  "GA".quantity < 42 weeks\n')).toEqual([
      'LIMIT_NOT_ALONE 1:13',
      'LIMIT_NOT_ALONE 2:3',
    ]);
  });

  it('refuses a limit in applicability and in indicated when', () => {
    expect(errors('applicability "Adults": "Age".quantity >= 18 weeks\n')).toEqual(['LIMIT_NOT_ALONE 1:25']);

    const changed = spec.replace('indicated when "Has reported GERD"', 'indicated when "GA".quantity >= 38 weeks');
    expect(changed).not.toBe(spec);
    const { tree, diagnostics } = parseProgram(changed, 'x.ppl');
    expect(tree).not.toBeNull();
    expect(diagnostics.map((d) => [d.code, d.rule, d.message])).toEqual([
      [
        'LIMIT_NOT_ALONE',
        'Smaller meals',
        'A limit must be the whole condition of a define of its own. Give this limit a name with define, and use that name here.',
      ],
    ]);
  });

  it('refuses a limit in a finding and in the requires and excluded when lists', () => {
    const finding = 'finding "F": "GA".quantity >= 38 weeks\n  label \'Term\'\n';
    expect(errors(finding)).toEqual(['LIMIT_NOT_ALONE 1:14']);
    const withList = (clause: string) => spec.replace(/^ {2}requires none$/m, `  ${clause}`).replace(/^ {2}excluded when none$/m, '  excluded when none');
    const requires = parseProgram(withList('requires "Has reported GERD", "GA".quantity >= 38 weeks'), 'x.ppl');
    expect(requires.diagnostics.map((d) => d.code)).toEqual(['LIMIT_NOT_ALONE']);
    const excluded = parseProgram(spec.replace(/^ {2}excluded when .*$/m, '  excluded when "GA".elapsed < 2 hours, "Has alarm symptom"'), 'x.ppl');
    expect(excluded.diagnostics.map((d) => d.code)).toEqual(['LIMIT_NOT_ALONE']);
  });

  it('cuts a very long number short in a message', () => {
    const long = '9'.repeat(60_000);
    const [message] = build(`"R".quantity in Interval[${long} days, 1 days]`).found;
    expect(message!.length).toBeLessThan(300);
    expect(message).toContain(`${'9'.repeat(40)}… has more.`);
  });

  it('reports a bad interval through parseProgram, at the interval, with the name of the define', () => {
    const { diagnostics } = parseProgram(HEADER + 'define "D": "GA".quantity in Interval[42 weeks, 38 weeks]\n', 'x.ppl');
    expect(diagnostics.map((d) => [d.code, d.rule, d.span.start.line, d.span.start.column, d.span.end.column])).toEqual([
      ['SYNTAX_ERROR', 'D', 3, 30, 58],
    ]);
  });

  it('still reads every program written before limits without a diagnostic', () => {
    for (const name of ['spec', 'uti', 'gerd-preview', 'gerd-synthetic', 'schematic']) {
      const text = readFileSync(join(__dirname, `../programs/${name}.ppl`), 'utf8');
      expect(parseProgram(text, `${name}.ppl`).diagnostics).toEqual([]);
    }
  });
});
