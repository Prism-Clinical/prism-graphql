import { CLAUSES } from '../../text/build-tree';
import { parseProgram } from '../../text/parse';
import type { EventNode, KnownNode, OnlyOneNode, ReadingAtNode, ReadingNode, RootNode, StatementNode } from '../../text/tree';

const HEADER = "ppl 2\nlibrary X version '1'\n";
const parse = (body: string) => parseProgram(HEADER + body, 'x.ppl');
/** Diagnostics of a program body as `CODE line:column message`, lines counted from the body's first line. */
const errors = (body: string) => parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column} ${d.message}`);
/** The same without the message. */
const places = (body: string) => errors(body).map((e) => e.split(' ').slice(0, 2).join(' '));
const first = <T extends StatementNode>(body: string) => parse(body).tree!.statements[0] as T;
/** A node with its spans left out, so that a shape is easy to read. */
const shape = (node: unknown) => JSON.parse(JSON.stringify(node, (key, value) => (key === 'span' ? undefined : value)));
/** The span of the first place `needle` is written in the whole text of `body`, from `after` on. */
const spans = (body: string) => {
  const source = HEADER + body;
  return (needle: string, after = '') => {
    const from = source.indexOf(after);
    const at = source.indexOf(needle, from);
    if (from < 0 || at < 0) throw new Error(`not found: ${needle}`);
    const before = source.slice(0, at).split('\n');
    const column = [...before.at(-1)!].length + 1;
    return { file: 'x.ppl', start: { line: before.length, column }, end: { line: before.length, column: column + [...needle].length } };
  };
};

const SELECT = [
  "policy 'single-quantity' version '1'",
  "records 'demo-model/GestationalAge' version '0.1'",
  "sources 's1'",
  'concept in "Gestational age codes"',
  "corrections 'demo-policy/same-source-amend' version '1'",
  "admit episode same, encounter any, kind 'ClinicianDocumented'",
];
const block = (head: string, lines: readonly string[], extra: readonly string[], without: readonly string[]) =>
  `${head}\n  ${[...lines.filter((line) => !without.some((word) => line.startsWith(word))), ...extra].join('\n  ')}\n`;
/** A complete reading, with some clauses left out and others added at the end. */
const reading = (extra: readonly string[] = [], without: readonly string[] = []) =>
  block('reading "G"', [...SELECT, 'unit days step 1 day', 'use agreed'], extra, without);
/** A complete event, likewise. */
const event = (extra: readonly string[] = [], without: readonly string[] = []) =>
  block('event "T"', [...SELECT, 'dated by completed', 'use latest', 'elapsed days'], extra, without);
const ROOT = 'root "R" when "A" {\n  step "S" when "B" {\n    recommend "X"\n  }\n}\n';

/** The selecting clauses of SELECT as exact nodes. */
const selected = (at: ReturnType<typeof spans>) => ({
  policy: { span: at("policy 'single-quantity' version '1'"), id: { span: at("'single-quantity'"), value: 'single-quantity' }, version: { span: at("'1'", 'single-quantity'), value: '1' } },
  records: {
    span: at("records 'demo-model/GestationalAge' version '0.1'"),
    id: { span: at("'demo-model/GestationalAge'"), value: 'demo-model/GestationalAge' },
    version: { span: at("'0.1'"), value: '0.1' },
  },
  sources: { span: at("sources 's1'"), values: [{ span: at("'s1'"), value: 's1' }] },
  concept: { span: at('"Gestational age codes"'), value: 'Gestational age codes' },
  corrections: {
    span: at("corrections 'demo-policy/same-source-amend' version '1'"),
    id: { span: at("'demo-policy/same-source-amend'"), value: 'demo-policy/same-source-amend' },
    version: { span: at("'1'", 'corrections'), value: '1' },
  },
  admit: {
    span: at("admit episode same, encounter any, kind 'ClinicianDocumented'"),
    episode: { span: at('same', 'admit'), value: 'same' },
    encounter: { span: at('any', 'admit'), value: 'any' },
    kinds: { span: at("kind 'ClinicianDocumented'"), values: [{ span: at("'ClinicianDocumented'"), value: 'ClinicianDocumented' }] },
  },
  currentWithin: null,
  countsFrom: null,
  notWithin: [],
  ask: null,
});

describe('reading (clinical vocabulary design 5)', () => {
  it('gives the example of 5.1 its exact node', () => {
    const body = block('reading "Gestational age"', SELECT, ['unit days step 1 day', 'use agreed', 'advances daily while "Currently pregnant"', 'current within 14 days', 'cites "UTI 176"'], []);
    const at = spans(body);
    expect(errors(body)).toEqual([]);
    expect(first(body)).toEqual({
      kind: 'reading',
      span: { file: 'x.ppl', start: at('reading').start, end: at('cites "UTI 176"').end },
      name: { span: at('"Gestational age"'), value: 'Gestational age' },
      ...selected(at),
      currentWithin: { span: at('current within 14 days'), quantity: { kind: 'quantity', span: at('14 days'), value: '14', unit: { span: at('days', '14'), value: 'days', quoted: false } } },
      use: { span: at('use agreed'), choice: { span: at('agreed'), value: 'agreed' } },
      unit: {
        span: at('unit days step 1 day'),
        unit: { span: at('days', 'unit days'), value: 'days', quoted: false },
        step: { kind: 'quantity', span: at('1 day'), value: '1', unit: { span: at('day', 'step 1'), value: 'day', quoted: false } },
      },
      value: null,
      advances: { span: at('advances daily while "Currently pregnant"'), while: { span: at('"Currently pregnant"'), value: 'Currently pregnant' } },
      reaches: null,
      rationale: null,
      cites: [{ span: at('"UTI 176"'), value: 'UTI 176' }],
    });
  });

  it('reads the reading in a limit beside it, with .quantity', () => {
    const body = reading() + 'define "At term": "G".quantity in Interval[38 weeks, 42 weeks]\n';
    expect(errors(body)).toEqual([]);
    expect(parse(body).tree!.statements.map((s) => s.kind)).toEqual(['reading', 'define']);
  });

  it('reads value <field>, and a unit in UCUM text with a decimal step (R-READ-2, R-READ-8)', () => {
    const body = reading(["unit 'Cel' step 0.1", 'value systolic', "ask clinician 'What is it?' answers 'a', 'b'", "rationale 'why'"], ['unit']);
    expect(errors(body)).toEqual([]);
    expect(shape(first(body))).toMatchObject({
      unit: { unit: { value: 'Cel', quoted: true }, step: { value: '0.1', unit: null } },
      value: { value: 'systolic' },
      ask: { question: { value: 'What is it?' } },
      rationale: { value: 'why' },
    });
  });

  it.each(['use', 'unit', 'policy', 'records', 'sources', 'concept', 'corrections', 'admit'])('reports a reading without %s as MISSING_CLAUSE at its head', (clause) => {
    expect(errors(reading([], [clause]))).toEqual([`MISSING_CLAUSE 1:1 This reading has no '${clause}' clause.`]);
    const [diagnostic] = parse(reading([], [clause])).diagnostics;
    expect(diagnostic).toMatchObject({ rule: 'G', span: { start: { line: 3, column: 1 }, end: { line: 3, column: 12 } } });
  });

  it('reports each clause written twice, and keeps the first', () => {
    expect(places(reading(["unit 'Cel' step 0.1"]))).toEqual(['REPEATED_CLAUSE 10:3']);
    expect(places(reading(['use latest']))).toEqual(['REPEATED_CLAUSE 10:3']);
    expect(places(reading(['value systolic', 'value diastolic']))).toEqual(['REPEATED_CLAUSE 11:3']);
    expect(places(reading(['advances daily while "P"', 'advances daily while "Q"']))).toEqual(['REPEATED_CLAUSE 11:3']);
    const node = first<ReadingNode>(reading(["unit 'Cel' step 0.1", 'value systolic', 'value diastolic', 'advances daily while "P"', 'advances daily while "Q"']));
    expect(shape(node)).toMatchObject({ unit: { unit: { value: 'days' } }, value: { value: 'systolic' }, advances: { while: { value: 'P' } } });
  });

  it('says that advances daily needs while (R-ADV-0)', () => {
    expect(errors(reading(['advances daily']))).toEqual([
      'SYNTAX_ERROR 10:3 \'advances daily\' needs \'while\' and the name of a define, such as: advances daily while "Still counting". Without it the reading would go on growing after what it counts has ended.',
    ]);
    expect(first<ReadingNode>(reading(['advances daily'])).advances).toMatchObject({ while: null });
  });

  it.each(['established', 'refuted'])('says that %s when belongs to evidence', (word) => {
    expect(errors(reading([`${word} when assertion = 'Affirmed'`]))).toEqual([
      `SYNTAX_ERROR 10:3 '${word} when' belongs to evidence. A reading has a value, not a yes or a no, so take the clause out.`,
    ]);
  });

  it('does not read the clauses of an event', () => {
    expect(places(reading(['dated by completed']))).toEqual(['SYNTAX_ERROR 10:3']);
    expect(places(reading(['elapsed days']))).toEqual(['SYNTAX_ERROR 10:3']);
  });
});

describe('reaches and the short form (time addendum 5.2 and 6)', () => {
  it('gives the example of 5.2 its exact clause', () => {
    const body = reading(['reaches 40 weeks on dueDate while "Currently pregnant"']);
    const at = spans(body);
    expect(errors(body)).toEqual([]);
    const node = first<ReadingNode>(body);
    expect(node.reaches).toEqual({
      span: at('reaches 40 weeks on dueDate while "Currently pregnant"'),
      quantity: { kind: 'quantity', span: at('40 weeks'), value: '40', unit: { span: at('weeks'), value: 'weeks', quoted: false } },
      on: { span: at('dueDate'), value: 'dueDate' },
      while: { span: at('"Currently pregnant"'), value: 'Currently pregnant' },
    });
    expect(node).toMatchObject({ kind: 'reading', advances: null, value: null, use: { choice: { value: 'agreed' } } });
    expect(node.span.end).toEqual(at('"Currently pregnant"').end);
  });

  it('says that reaches needs while', () => {
    expect(errors(reading(['reaches 40 weeks on dueDate']))).toEqual([
      'SYNTAX_ERROR 10:3 \'reaches\' needs \'while\' and the name of a define, such as: reaches 10 weeks on plannedEnd while "Still counting". Without it the reading would go on growing after what it counts has ended.',
    ]);
  });

  it('refuses reaches with advances daily, and with value (R-DUE-1)', () => {
    const both = parse(reading(['advances daily while "P"', 'reaches 40 weeks on dueDate while "P"'])).diagnostics;
    expect(both.map((d) => [d.code, d.span.start.line - 2, d.span.start.column, d.related?.start.line])).toEqual([['SYNTAX_ERROR', 11, 3, 12]]);
    expect(both[0]!.message).toBe("A reading has 'advances daily' or 'reaches', never both. Both say how the value grows from day to day. Take one out.");
    // In the other order the diagnostic is still at 'reaches'.
    expect(places(reading(['reaches 40 weeks on dueDate while "P"', 'advances daily while "P"']))).toEqual(['SYNTAX_ERROR 10:3']);
    expect(errors(reading(['value systolic', 'reaches 40 weeks on dueDate while "P"']))).toEqual([
      "SYNTAX_ERROR 10:3 A reading with 'reaches' takes no 'value'. Its value is worked out from the date field after 'on', not read from a number of the record.",
    ]);
  });

  it('reports a repeated reaches as REPEATED_CLAUSE with both lines', () => {
    const { diagnostics } = parse(reading(['reaches 40 weeks on dueDate while "P"', 'reaches 41 weeks on dueDate while "P"']));
    expect(diagnostics.map((d) => [d.code, d.span.start.line, d.related?.start.line, d.message])).toEqual([
      ['REPEATED_CLAUSE', 13, 12, "'reaches' is written twice for this reading. The first is on line 12."],
    ]);
  });

  it('does not check that reaches has unit days: the readings slice does', () => {
    expect(errors(reading(["unit 'mm[Hg]' step 1", 'reaches 40 weeks on dueDate while "P"'], ['unit']))).toEqual([]);
  });

  it('gives the example of section 6 its exact nodes', () => {
    const body = 'reading "Age at diagnosis": "Gestational age" at "Hypertension diagnosed"\n\ndefine "Diagnosed before 20 weeks":\n  "Age at diagnosis".quantity < 20 weeks\n';
    const at = spans(body);
    const { tree, diagnostics } = parse(body);
    expect(diagnostics).toEqual([]);
    expect(tree!.statements[0]).toEqual({
      kind: 'reading at',
      span: at('reading "Age at diagnosis": "Gestational age" at "Hypertension diagnosed"'),
      name: { span: at('"Age at diagnosis"'), value: 'Age at diagnosis' },
      reading: { span: at('"Gestational age"'), value: 'Gestational age' },
      event: { span: at('"Hypertension diagnosed"'), value: 'Hypertension diagnosed' },
    });
    expect(shape(tree!.statements[1])).toMatchObject({ kind: 'define', condition: { kind: 'limit' } });
  });

  it('ends the short form at the name of the event, also when a clause wrongly follows', () => {
    const body = 'reading "A": "G" at "T"\n  use latest\n';
    expect(first<ReadingAtNode>(body).span).toEqual({ file: 'x.ppl', start: { line: 3, column: 1 }, end: { line: 3, column: 24 } });
  });

  it('never asks the short form for a clause', () => {
    expect(parse('reading "A": "G" at "T"\n').diagnostics.filter((d) => d.code === 'MISSING_CLAUSE')).toEqual([]);
    expect(CLAUSES.filter((c) => c.statement === 'reading at')).toEqual([]);
  });

  it.each(['use latest', 'unit days step 1 day', 'cites "C"', "rationale 'why'", 'advances daily while "P"', "policy 'p' version '1'"])('refuses the short form followed by %s', (clause) => {
    const word = clause.split(' ')[0];
    expect(errors(`reading "A": "G" at "T"\n  ${clause}\n  cites "D"\n`)).toEqual([
      `SYNTAX_ERROR 2:3 The short form 'reading "N": "Reading" at "Event"' takes no clause. Its clauses are those of "G". Take '${word}' and what follows it out.`,
    ]);
  });

  it('refuses admit episode earlier at the word, and reads episode any (R-HIST-7)', () => {
    const admit = (episode: string) => [`admit episode ${episode}, encounter any, kind none`];
    expect(errors(reading(admit('earlier'), ['admit']))).toEqual([
      "SYNTAX_ERROR 9:17 'episode earlier' is for evidence only. On a reading, two earlier episodes would give two values, and no rule says how to join them.",
    ]);
    expect(errors(event(admit('earlier'), ['admit']))).toEqual([
      "SYNTAX_ERROR 10:17 'episode earlier' is for evidence only. On an event, two earlier episodes would give two values, and no rule says how to join them.",
    ]);
    const [diagnostic] = parse(reading(admit('earlier'), ['admit'])).diagnostics;
    expect(diagnostic!.span.end.column).toBe(24);
    expect(errors(reading(admit('any'), ['admit']))).toEqual([]);
    expect(errors(event(admit('any'), ['admit']))).toEqual([]);
    expect(first<ReadingNode>(reading(admit('any'), ['admit'])).admit).toMatchObject({ episode: { value: 'any' } });
    expect(first<EventNode>(event(admit('any'), ['admit'])).admit).toMatchObject({ episode: { value: 'any' } });
  });

  it('gives counts from and not within their exact nodes on a reading (R-EARLY-1)', () => {
    const body = reading(['counts from 5 days after "Dose"', 'not within 4 hours after "D" counts when missing', 'not within 2 days after "Dose"']);
    const at = spans(body);
    expect(errors(body)).toEqual([]);
    const node = first<ReadingNode>(body);
    const quantity = (text: string, unit: string) => ({ kind: 'quantity', span: at(text), value: text.split(' ')[0], unit: { span: at(unit, text), value: unit, quoted: false } });
    expect(node.countsFrom).toEqual({
      span: at('counts from 5 days after "Dose"'),
      quantity: quantity('5 days', 'days'),
      event: { span: at('"Dose"'), value: 'Dose' },
      countsWhenMissing: false,
    });
    expect(node.notWithin).toEqual([
      { span: at('not within 4 hours after "D" counts when missing'), quantity: quantity('4 hours', 'hours'), event: { span: at('"D"'), value: 'D' }, countsWhenMissing: true },
      { span: at('not within 2 days after "Dose"'), quantity: quantity('2 days', 'days'), event: { span: at('"Dose"', 'not within 2'), value: 'Dose' }, countsWhenMissing: false },
    ]);
  });

  it('refuses counts from and not within on an event', () => {
    expect(errors(event(['counts from 5 days after "Dose"']))).toEqual(["SYNTAX_ERROR 11:3 'counts from' is a clause of evidence and of a reading. An event cannot have it."]);
    expect(errors(event(['not within 4 hours after "D"']))).toEqual(["SYNTAX_ERROR 11:3 'not within' is a clause of evidence and of a reading. An event cannot have it."]);
  });
});

describe('event (clinical vocabulary design 6.2)', () => {
  it('gives the example its exact node', () => {
    const body = block('event "Treatment completed"', SELECT, ['dated by completed', 'use latest', 'elapsed days', 'cites "UTI 289", "UTI 300"'], []);
    const at = spans(body);
    expect(errors(body)).toEqual([]);
    expect(first(body)).toEqual({
      kind: 'event',
      span: { file: 'x.ppl', start: at('event').start, end: at('"UTI 300"').end },
      name: { span: at('"Treatment completed"'), value: 'Treatment completed' },
      ...selected(at),
      use: { span: at('use latest'), choice: { span: at('latest'), value: 'latest' } },
      datedBy: { span: at('completed', 'dated by'), value: 'completed' },
      elapsed: { span: at('days', 'elapsed'), value: 'days' },
      rationale: null,
      cites: [
        { span: at('"UTI 289"'), value: 'UTI 289' },
        { span: at('"UTI 300"'), value: 'UTI 300' },
      ],
    });
  });

  it('reads elapsed hours, and the event in a limit with .elapsed', () => {
    const body = event(['elapsed hours'], ['elapsed']) + 'define "A week since": "T".elapsed >= 1 week\n';
    expect(errors(body)).toEqual([]);
    expect(first<EventNode>(body).elapsed).toMatchObject({ value: 'hours' });
    expect(places(event(['elapsed weeks'], ['elapsed']))).toEqual(['SYNTAX_ERROR 10:11']);
  });

  it.each(['use', 'dated by', 'elapsed', 'policy', 'admit'])('reports an event without %s as MISSING_CLAUSE at its head', (clause) => {
    expect(errors(event([], [clause]))).toEqual([`MISSING_CLAUSE 1:1 This event has no '${clause}' clause.`]);
    expect(parse(event([], [clause])).diagnostics[0]).toMatchObject({ rule: 'T', span: { end: { line: 3, column: 10 } } });
  });

  it('reports dated by and elapsed written twice', () => {
    expect(places(event(['dated by other']))).toEqual(['REPEATED_CLAUSE 11:3']);
    expect(places(event(['elapsed hours']))).toEqual(['REPEATED_CLAUSE 11:3']);
    expect(shape(first<EventNode>(event(['dated by other'])).datedBy)).toEqual({ value: 'completed' });
  });

  it.each(['established', 'refuted'])('says that %s when belongs to evidence', (word) => {
    expect(errors(event([`${word} when assertion = 'Affirmed'`]))).toEqual([
      `SYNTAX_ERROR 11:3 '${word} when' belongs to evidence. An event has a value, not a yes or a no, so take the clause out.`,
    ]);
  });

  it('does not read the clauses of a reading', () => {
    for (const clause of ['unit days step 1 day', 'value a', 'advances daily while "P"', 'reaches 40 weeks on dueDate while "P"']) {
      expect(places(event([clause]))).toEqual(['SYNTAX_ERROR 11:3']);
    }
  });
});

describe('use on a reading and an event (disagreement handling, R-DIS-8)', () => {
  it.each(['agreed', 'latest', 'first'])('reads use %s on both', (choice) => {
    expect(first<ReadingNode>(reading([`use ${choice}`], ['use'])).use).toMatchObject({ choice: { value: choice } });
    expect(first<EventNode>(event([`use ${choice}`], ['use'])).use).toMatchObject({ choice: { value: choice } });
  });

  it('refuses only when at the word, and says that classes exist only for evidence', () => {
    const only = ['use latest only when established follows indeterminate'];
    expect(errors(reading(only, ['use']))).toEqual([
      "SYNTAX_ERROR 9:14 'only when' goes on evidence only. Its classes, established, refuted and indeterminate, exist only for evidence, and a reading has none.",
    ]);
    expect(errors(event(only, ['use']))).toEqual([
      "SYNTAX_ERROR 10:14 'only when' goes on evidence only. Its classes, established, refuted and indeterminate, exist only for evidence, and an event has none.",
    ]);
    // One error, whatever else is wrong with the pairs or the choice.
    expect(places(reading(['use agreed only when refuted follows refuted, refuted follows refuted'], ['use']))).toEqual(['SYNTAX_ERROR 9:14']);
  });

  it('reads a reading that ends in use latest when an only one statement follows', () => {
    const { tree, diagnostics } = parse(reading(['use latest'], ['use']) + 'only one "N": "A", "B"\n');
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.map((s) => s.kind)).toEqual(['reading', 'only one']);
    expect(shape((tree!.statements[0] as ReadingNode).use)).toEqual({ choice: { value: 'latest' } });
  });
});

describe('step in a unit clause, beside the step of a route [NS]', () => {
  const stepOf = (body: string) => {
    expect(errors(body)).toEqual([]);
    return first<ReadingNode>(body).unit;
  };

  it('gives unit days step 1 day its exact node, on one line and on two', () => {
    const one = reading();
    expect(stepOf(one)).toEqual({
      span: spans(one)('unit days step 1 day'),
      unit: { span: spans(one)('days'), value: 'days', quoted: false },
      step: { kind: 'quantity', span: spans(one)('1 day'), value: '1', unit: { span: spans(one)('day', 'step'), value: 'day', quoted: false } },
    });
    const two = reading(['unit days\n  step 1 day'], ['unit']);
    const at = spans(two);
    expect(stepOf(two)).toEqual({
      span: { file: 'x.ppl', start: at('unit days').start, end: at('1 day').end },
      unit: { span: at('days'), value: 'days', quoted: false },
      step: { kind: 'quantity', span: at('1 day'), value: '1', unit: { span: at('day', 'step'), value: 'day', quoted: false } },
    });
  });

  it("gives unit 'mm[Hg]' step 1 its exact node, on one line and on two", () => {
    const one = reading(["unit 'mm[Hg]' step 1"], ['unit']);
    expect(stepOf(one)).toEqual({
      span: spans(one)("unit 'mm[Hg]' step 1"),
      unit: { span: spans(one)("'mm[Hg]'"), value: 'mm[Hg]', quoted: true },
      step: { kind: 'quantity', span: spans(one)('1', 'step'), value: '1', unit: null },
    });
    const two = reading(["unit 'mm[Hg]'\n  step 1"], ['unit']);
    const at = spans(two);
    expect(stepOf(two)).toEqual({
      span: { file: 'x.ppl', start: at('unit').start, end: at('1', 'step').end },
      unit: { span: at("'mm[Hg]'"), value: 'mm[Hg]', quoted: true },
      step: { kind: 'quantity', span: at('1', 'step'), value: '1', unit: null },
    });
  });

  it('reads a reading and a root that holds steps, one after the other', () => {
    const { tree, diagnostics } = parse(reading() + ROOT);
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.map((s) => s.kind)).toEqual(['reading', 'root']);
    expect((tree!.statements[1] as RootNode).children.map((c) => `${c.kind} ${c.name.value}`)).toEqual(['step S']);
  });

  it('gives one error at the reading when the step part is left out, and still reads the root', () => {
    const body = reading(['unit days'], ['unit']) + ROOT;
    expect(errors(body)).toEqual(["SYNTAX_ERROR 9:12 Expected 'step' after 'days', but the statement ends here."]);
    expect(parse(body).diagnostics[0]!.rule).toBe('G');
    // The root alone is sound, and damage inside it is reported in it.
    expect(errors(ROOT)).toEqual([]);
    expect(places(reading(['unit days'], ['unit']) + ROOT.replace('recommend "X"', 'recommend'))).toEqual(['SYNTAX_ERROR 9:12', 'SYNTAX_ERROR 13:3']);
  });
});

describe('known (language improvements design, section 5)', () => {
  it('gives the example its exact node', () => {
    const body = 'known "GBS status is known": "GBS culture"\n  false when missing, inadmissible\n  cites "GBS 122", "GBS 125"\n';
    const at = spans(body);
    expect(errors(body)).toEqual([]);
    expect(first(body)).toEqual({
      kind: 'known',
      span: { file: 'x.ppl', start: at('known').start, end: at('"GBS 125"').end },
      name: { span: at('"GBS status is known"'), value: 'GBS status is known' },
      fact: { span: at('"GBS culture"'), value: 'GBS culture' },
      falseWhen: [
        { span: at('missing'), value: 'missing' },
        { span: at('inadmissible'), value: 'inadmissible' },
      ],
      rationale: null,
      cites: [
        { span: at('"GBS 122"'), value: 'GBS 122' },
        { span: at('"GBS 125"'), value: 'GBS 125' },
      ],
    });
  });

  it('reads each allowed cause alone, and ends at the last cause without cites', () => {
    for (const cause of ['missing', 'inadmissible', 'indeterminate']) {
      const body = `known "K": "F" false when ${cause}\ndefine "D": "K"\n`;
      expect(errors(body)).toEqual([]);
      const node = first<KnownNode>(body);
      expect(node.falseWhen.map((c) => c.value)).toEqual([cause]);
      expect(node.span.end).toEqual(spans(body)(cause).end);
    }
  });

  it('refuses false when conflicting: the provider must settle it (R-KNOWN-3)', () => {
    expect(errors('known "K": "F" false when conflicting\n')).toEqual([
      "SYNTAX_ERROR 1:27 'false when conflicting' cannot be written. When records disagree, the provider must settle it; a plan cannot treat a disagreement as an answer.",
    ]);
  });

  it('refuses false when invalid: the record must be corrected (R-KNOWN-3)', () => {
    expect(errors('known "K": "F" false when missing, invalid\n')).toEqual([
      "SYNTAX_ERROR 1:36 'false when invalid' cannot be written. An unreadable record may hold the answer, so the record must be corrected; a plan cannot treat it as an answer.",
    ]);
  });

  it('refuses a cause listed twice, a missing list, and a repeated cites', () => {
    expect(errors('known "K": "F" false when missing, missing\n')).toEqual(["SYNTAX_ERROR 1:36 'missing' is listed twice in 'false when'."]);
    expect(places('known "K": "F"\ndefine "D": true\n')).toEqual(['SYNTAX_ERROR 1:15']);
    expect(places('known "K": "F" false when\n')).toEqual(['SYNTAX_ERROR 1:26']);
    expect(places('known "K": "F" false when missing cites "A" cites "B"\n')).toEqual(['REPEATED_CLAUSE 1:45']);
  });
});

describe('only one (language improvements design, 8.1)', () => {
  it('gives the example its exact node', () => {
    const body = 'only one "Penicillin allergy risk":\n  "No penicillin allergy", "Low-risk allergy", "High-risk allergy"\n';
    const at = spans(body);
    expect(errors(body)).toEqual([]);
    expect(first(body)).toEqual({
      kind: 'only one',
      span: { file: 'x.ppl', start: at('only').start, end: at('"High-risk allergy"').end },
      name: { span: at('"Penicillin allergy risk"'), value: 'Penicillin allergy risk' },
      names: [
        { span: at('"No penicillin allergy"'), value: 'No penicillin allergy' },
        { span: at('"Low-risk allergy"'), value: 'Low-risk allergy' },
        { span: at('"High-risk allergy"'), value: 'High-risk allergy' },
      ],
      rationale: null,
      cites: [],
    });
  });

  it('takes a rationale and cites', () => {
    const node = first<OnlyOneNode>('only one "O": "A", "B" rationale \'why\' cites "C"\n');
    expect(shape(node)).toMatchObject({ names: [{ value: 'A' }, { value: 'B' }], rationale: { value: 'why' }, cites: [{ value: 'C' }] });
  });

  it('refuses one name, at the head, with the name of the rule', () => {
    const { diagnostics } = parse('only one "O": "A"\n');
    expect(diagnostics).toEqual([
      {
        code: 'SYNTAX_ERROR',
        severity: 'error',
        span: { file: 'x.ppl', start: { line: 3, column: 1 }, end: { line: 3, column: 13 } },
        rule: 'O',
        message: '\'only one\' needs two names or more, and "O" has one. With one name there is nothing it could disagree with.',
      },
    ]);
  });

  it('names the rule in a syntax error too', () => {
    const { diagnostics } = parse('only one "O" "A"\n');
    expect(diagnostics.map((d) => [d.code, d.rule, d.span.start.column])).toEqual([['SYNTAX_ERROR', 'O', 14]]);
  });
});

describe('what is not built yet', () => {
  it('names an allergy statement, and reads what follows it', () => {
    const { diagnostics } = parse("allergy \"Penicillin\"\n  policy 'x' version '1'\ndefine \"D\": true\nfinding \"F\": \"D\"\n  label\n");
    expect(diagnostics.map((d) => [d.code, d.span.start.line - 2, d.span.start.column, d.span.end.column, d.message])).toEqual([
      ['NOT_AVAILABLE_YET', 1, 1, 8, "'allergy' is not available yet. It comes with medication actions, which are not built."],
      ['SYNTAX_ERROR', 5, 8, 8, "Expected text in single quotes after 'label', but the statement ends here."],
    ]);
    expect(diagnostics[0]!.rule).toBe('Penicillin');
    // As a name where a name fits, the word is not a statement.
    expect(errors('define "D": allergy and "B"\n')).toEqual([]);
  });

  it.each([
    ['lab test', 18],
    ['imaging', 17],
    ['procedure', 19],
  ])("names the action kind '%s'", (kind, end) => {
    const { diagnostics } = parse(`recommendation "R"\n  action ${kind} 'x'\n  direction for\n`);
    expect(diagnostics.map((d) => [d.code, d.rule, d.span.start.line - 2, d.span.start.column, d.span.end.column, d.message])).toEqual([
      ['NOT_AVAILABLE_YET', 'R', 2, 10, end, `The action kind '${kind}' is not available yet. The only action kind today is 'education'.`],
    ]);
  });

  it('gives any other word after action the plain error', () => {
    // The message may name 'medication' too, which is read since P6.35.
    for (const word of ['surgery', 'lab']) {
      const plain = new RegExp(`^SYNTAX_ERROR 2:10 Expected 'education'( or 'medication')? after 'action', but found '${word}'\\.$`);
      expect(errors(`recommendation "R"\n  action ${word} 'x'\n`)).toEqual([expect.stringMatching(plain)]);
    }
  });
});

describe('every statement kind together', () => {
  it('reads the new statements after one another, in any order, each as its own statement', () => {
    const body = 'define "D": true\n' + event() + 'known "K": "G" false when missing\n' + reading() + 'reading "A": "G" at "T"\n' + 'only one "O": "A", "B"\n' + event().replace('"T"', '"U"') + 'define "Z": true\n';
    const { tree, diagnostics } = parse(body);
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.map((s) => s.kind)).toEqual(['define', 'event', 'known', 'reading', 'reading at', 'only one', 'event', 'define']);
  });

  it('reports one mistake in one of them, with its name, and reads the rest', () => {
    const body = event() + 'known "K": "G" false missing\n' + reading() + 'only one "O": "A", "B"\n';
    const { diagnostics } = parse(body);
    expect(diagnostics.map((d) => [d.code, d.rule, d.span.start.line - 2, d.span.start.column])).toEqual([['SYNTAX_ERROR', 'K', 11, 22]]);
  });
});

describe('one diagnostic for each broken statement', () => {
  it('begins a new statement at event, reading and known, so that a mistake in each is reported', () => {
    const body = 'define "D": and\nevent "T"\n  dated\nreading "G"\n  unit\nknown "K": "G" false\nonly one "O" "A"\n';
    expect(parse(body).diagnostics.map((d) => [d.rule, d.span.start.line - 2])).toEqual([['D', 1], ['T', 3], ['G', 5], ['K', 6], ['O', 7]]);
  });
});

describe('value and elapsed as words of the language', () => {
  it('still reads them after a dot', () => {
    const body = 'define "D": "A".value and not "B".value\ndefine "E": "T".elapsed >= 1 week\n';
    expect(errors(body)).toEqual([]);
    expect(shape(first(body))).toMatchObject({ condition: { kind: 'and' } });
    expect(shape(parse(body).tree!.statements[1])).toMatchObject({ condition: { kind: 'limit', name: { value: 'T' }, reads: 'elapsed' } });
    expect(shape(first(body))).toMatchObject({ condition: { parts: [{ kind: 'evidenceValue', name: { value: 'A' } }, { kind: 'not' }] } });
  });

  it('does not read them as names', () => {
    expect(places('define "D": value\n')).toEqual(['SYNTAX_ERROR 1:13']);
    expect(places('define "D": elapsed\n')).toEqual(['SYNTAX_ERROR 1:13']);
  });
});
