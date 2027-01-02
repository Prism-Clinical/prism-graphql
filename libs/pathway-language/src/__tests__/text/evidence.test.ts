import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseProgram } from '../../text/parse';
import type { EvidenceNode } from '../../text/tree';

const spec = readFileSync(join(__dirname, '../programs/spec.ppl'), 'utf8');
const HEADER = "ppl 2\nlibrary X version '1'\n";

const BASE = [
  "policy 'explicit-assertion' version '1'",
  "records 'demo-model/DemoAssessment' version '0.1'",
  "sources 's1', 's2'",
  'concept in "V"',
  "corrections 'demo-policy/same-source-amend' version '1'",
  "admit episode same, encounter same, kind 'ClinicianDocumented'",
  "established when assertion = 'Affirmed'",
  "refuted when assertion = 'Denied'",
];
/** A complete evidence statement, with some clauses left out and others added at the end. */
const evidence = (extra: readonly string[] = [], without: readonly string[] = []) =>
  `evidence "E"\n  ${[...BASE.filter((line) => !without.some((word) => line.startsWith(word))), ...extra].join('\n  ')}\n`;

const parse = (body: string) => parseProgram(HEADER + body, 'x.ppl');
/** Diagnostics of a program body as `CODE line:column message`, lines counted from the body's first line. */
const errors = (body: string) => parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column} ${d.message}`);
const codes = (body: string) => parse(body).diagnostics.map((d) => d.code);
const first = (body: string) => parse(body).tree!.statements[0] as EvidenceNode;
/** The node of a statement with the extra clauses, which must give no diagnostic. */
const clean = (extra: readonly string[], without: readonly string[] = []) => {
  const body = evidence(extra, without);
  expect(errors(body)).toEqual([]);
  return first(body);
};

/** The span of the first place `needle` is written in `source`, from `after` on. It must be on one line. */
const spanIn = (source: string, needle: string, after = '') => {
  const from = source.indexOf(after);
  const at = source.indexOf(needle, from);
  if (from < 0 || at < 0) throw new Error(`not found: ${needle}`);
  const before = source.slice(0, at).split('\n');
  const line = before.length;
  const column = [...before.at(-1)!].length + 1;
  return { file: 'x.ppl', start: { line, column }, end: { line, column: column + [...needle].length } };
};
/** A node with its spans left out, so that a shape is easy to read. */
const shape = (node: unknown) => JSON.parse(JSON.stringify(node, (key, value) => (key === 'span' ? undefined : value)));

describe('the evidence of the spec example', () => {
  const { tree, diagnostics } = parseProgram(spec, 'x.ppl');
  const [reported, alarm] = tree!.statements.filter((s): s is EvidenceNode => s.kind === 'evidence');
  const at = (needle: string, after = 'evidence "Reported GERD"') => spanIn(spec, needle, after);

  it('has no diagnostic', () => {
    expect(diagnostics).toEqual([]);
  });

  it('gives the first block its exact node', () => {
    const start = at('evidence "Reported GERD"').start;
    const end = at("refuted when assertion = 'Denied'").end;
    expect(reported).toEqual({
      kind: 'evidence',
      span: { file: 'x.ppl', start, end },
      name: { span: at('"Reported GERD"'), value: 'Reported GERD' },
      undecided: null,
      policy: {
        span: at("policy 'explicit-assertion' version '1'"),
        id: { span: at("'explicit-assertion'"), value: 'explicit-assertion' },
        version: { span: at("'1'"), value: '1' },
      },
      records: {
        span: at("records 'demo-model/DemoAssessment' version '0.1'"),
        id: { span: at("'demo-model/DemoAssessment'"), value: 'demo-model/DemoAssessment' },
        version: { span: at("'0.1'"), value: '0.1' },
      },
      sources: { span: at("sources 's1', 's2'"), values: [{ span: at("'s1'"), value: 's1' }, { span: at("'s2'"), value: 's2' }] },
      concept: { span: at('"Reported GERD codes"'), value: 'Reported GERD codes' },
      corrections: {
        span: at("corrections 'demo-policy/same-source-amend' version '1'"),
        id: { span: at("'demo-policy/same-source-amend'"), value: 'demo-policy/same-source-amend' },
        version: { span: at("'1'", 'corrections'), value: '1' },
      },
      admit: {
        span: at("admit episode same, encounter same, kind 'ClinicianDocumented'"),
        episode: { span: at('same', 'admit episode'), value: 'same' },
        encounter: { span: at('same', 'encounter'), value: 'same' },
        kinds: { span: at("kind 'ClinicianDocumented'"), values: [{ span: at("'ClinicianDocumented'"), value: 'ClinicianDocumented' }] },
      },
      currentWithin: null,
      countsFrom: null,
      notWithin: [],
      use: null,
      ask: null,
      established: {
        kind: 'equals',
        span: at("assertion = 'Affirmed'"),
        field: { span: at('assertion', 'established when'), value: 'assertion' },
        value: { span: at("'Affirmed'"), value: 'Affirmed' },
      },
      refuted: {
        kind: 'equals',
        span: at("assertion = 'Denied'"),
        field: { span: at('assertion', 'refuted when'), value: 'assertion' },
        value: { span: at("'Denied'"), value: 'Denied' },
      },
      rationale: null,
      cites: [],
    });
  });

  it('gives the second block its question, answers and settles', () => {
    const from = 'evidence "Alarm symptom"';
    expect(alarm!.name.value).toBe('Alarm symptom');
    expect(shape(alarm!.sources)).toEqual({ values: [{ value: 's1' }, { value: 's2' }, { value: 's-assess' }] });
    expect(shape(alarm!.admit!.kinds)).toEqual({ values: [{ value: 'ClinicianDocumented' }, { value: 'PatientReport' }] });
    const askStart = at('ask clinician', from).start;
    const settles = at('settles missing, conflicting, invalid', from);
    expect(alarm!.ask).toEqual({
      span: { file: 'x.ppl', start: askStart, end: settles.end },
      question: { span: at("'Is an alarm symptom present?'", from), value: 'Is an alarm symptom present?' },
      answers: [
        { span: at("'Affirmed'", 'answers'), value: 'Affirmed' },
        { span: at("'Denied'", 'answers'), value: 'Denied' },
      ],
      settles: {
        span: settles,
        causes: [
          { span: at('missing', 'settles'), value: 'missing' },
          { span: at('conflicting', 'settles'), value: 'conflicting' },
          { span: at('invalid', 'settles'), value: 'invalid' },
        ],
      },
    });
  });
});

describe('required and optional clauses (R-LANG-4, R-LANG-5)', () => {
  it.each(['policy', 'records', 'sources', 'concept', 'corrections', 'admit', 'established when', 'refuted when'])(
    'reports a missing %s',
    (clause) => {
      expect(errors(evidence([], [clause]))).toEqual([`MISSING_CLAUSE 1:1 This evidence has no '${clause}' clause.`]);
    },
  );

  it.each(BASE)('reports a repeated %s', (line) => {
    const clause = /^(established when|refuted when|\w+)/.exec(line)![1];
    expect(errors(evidence([line]))).toEqual([`REPEATED_CLAUSE 10:3 '${clause}' is written twice for this evidence. The first is on line ${BASE.indexOf(line) + 4}.`]);
  });

  it('reports every missing clause of an evidence with none', () => {
    expect(codes('evidence "E"\n')).toEqual(Array(8).fill('MISSING_CLAUSE'));
  });

  it('accepts the clauses in any order, and keeps the first of a repeat', () => {
    expect(shape(first(evidence().split('\n').slice(0, 1).concat(evidence().split('\n').slice(1, 9).reverse()).join('\n') + '\n'))).toEqual(
      shape(first(evidence())),
    );
    expect(first(evidence(["sources 'other'"])).sources!.values.map((v) => v.value)).toEqual(['s1', 's2']);
  });

  it('needs no ask, and reads an ask with or without settles [PSC A2]', () => {
    expect(clean([]).ask).toBeNull();
    expect(clean(["ask clinician 'Q?' answers 'Affirmed', 'Denied'"]).ask!.settles).toBeNull();
    expect(shape(clean(["ask clinician 'Q?' answers 'Affirmed' settles inadmissible, indeterminate"]).ask)).toEqual({
      question: { value: 'Q?' },
      answers: [{ value: 'Affirmed' }],
      settles: { causes: [{ value: 'inadmissible' }, { value: 'indeterminate' }] },
    });
    expect(codes(evidence(["ask clinician 'Q?' answers 'A'", "ask clinician 'R?' answers 'B'"]))).toEqual(['REPEATED_CLAUSE']);
  });

  it('reads rationale and cites, and reports a repeat', () => {
    const node = clean(["rationale 'why'", 'cites "C1", "C2"']);
    expect(node.rationale!.value).toBe('why');
    expect(node.cites.map((c) => c.value)).toEqual(['C1', 'C2']);
    expect(codes(evidence(["rationale 'a'", "rationale 'b'"]))).toEqual(['REPEATED_CLAUSE']);
  });
});

describe('established when and refuted when', () => {
  it('reads an undecided rule', () => {
    const node = clean(['established when undecided "U"'], ['established']);
    expect(shape(node.established)).toEqual({ kind: 'undecided', name: { value: 'U' } });
  });

  it('accepts only = between a field and one value in quotes', () => {
    const wrong = (rule: string) => errors(evidence([`established when ${rule}`], ['established']));
    // A value without its quotes is an error at that value. Whether a quoted value is one the record model lists
    // is the compiler's check: the parser has no record model.
    expect(wrong('assertion = Affirmed')).toEqual(["SYNTAX_ERROR 9:32 Expected text in single quotes after '=', but found 'Affirmed'."]);
    expect(wrong("assertion != 'Affirmed'").map((e) => e.split(' ').slice(0, 2).join(' '))).toEqual(['CQL_NOT_SUPPORTED 9:30']);
    expect(wrong("assertion = 'Affirmed' or assertion = 'Denied'").map((e) => e.split(' ').slice(0, 2).join(' '))).toEqual(['SYNTAX_ERROR 9:43']);
    expect(wrong("assertion >= 'Affirmed'").map((e) => e.split(' ')[0])).toEqual(['SYNTAX_ERROR']);
    expect(wrong('"A".value').map((e) => e.split(' ')[0])).toEqual(['SYNTAX_ERROR']);
  });
});

describe('admit', () => {
  it('accepts encounter any (R-LANG-6) and kind none', () => {
    const node = clean(['admit episode same, encounter any, kind none'], ['admit']);
    expect(shape(node.admit)).toEqual({ episode: { value: 'same' }, encounter: { value: 'any' }, kinds: { values: [] } });
  });

  // P1.10: every part is always written (R-LANG-6), so the old `admit encounter any` case states all three.
  it('reads episode any and episode earlier with encounter any [TA]', () => {
    expect(shape(clean(['admit episode any, encounter any, kind none'], ['admit']).admit)).toEqual({ episode: { value: 'any' }, encounter: { value: 'any' }, kinds: { values: [] } });
    expect(shape(clean(['admit episode earlier, encounter any, kind none'], ['admit']).admit)).toEqual({ episode: { value: 'earlier' }, encounter: { value: 'any' }, kinds: { values: [] } });
    expect(shape(clean(["admit episode same, encounter any, kind 'final'"], ['admit']).admit)).toEqual({ episode: { value: 'same' }, encounter: { value: 'any' }, kinds: { values: [{ value: 'final' }] } });
  });

  it('refuses episode any and episode earlier with encounter same (R-HIST-6)', () => {
    expect(errors(evidence(['admit episode any, encounter same, kind none'], ['admit']))).toEqual([
      "SYNTAX_ERROR 9:17 'episode any' goes with 'encounter any' only. With 'encounter same' it would say no more than 'episode same'.",
    ]);
    expect(errors(evidence(['admit encounter same, episode earlier, kind none'], ['admit']))).toEqual([
      "SYNTAX_ERROR 9:33 'episode earlier' goes with 'encounter any' only. With 'encounter same' it could match nothing.",
    ]);
  });

  it('reports a rule written twice in one admit, and an unknown word', () => {
    expect(errors(evidence(['admit episode same, encounter any, episode any, kind none'], ['admit']))).toEqual([
      "SYNTAX_ERROR 9:38 'episode' is written twice in this 'admit'.",
    ]);
    expect(codes(evidence(['admit episode later, encounter any'], ['admit']))).toEqual(['SYNTAX_ERROR']);
    expect(codes(evidence(['admit episode same, encounter earlier'], ['admit']))).toEqual(['SYNTAX_ERROR']);
  });
});

describe('current within (R-TIME-5, R-AGE-1)', () => {
  it('gives its exact node, and none when left out [LI]', () => {
    const body = evidence(['current within 5 weeks']);
    const source = HEADER + body;
    expect(first(body).currentWithin).toEqual({
      span: spanIn(source, 'current within 5 weeks'),
      quantity: { kind: 'quantity', span: spanIn(source, '5 weeks'), value: '5', unit: { span: spanIn(source, 'weeks'), value: 'weeks', quoted: false } },
    });
    expect(errors(body)).toEqual([]);
    expect(clean([]).currentWithin).toBeNull();
  });

  it('keeps hours as written [TA]', () => {
    expect(shape(clean(['current within 72 hours']).currentWithin)).toEqual({ quantity: { kind: 'quantity', value: '72', unit: { value: 'hours', quoted: false } } });
    expect(shape(clean(['current within 1 day']).currentWithin!.quantity.unit)).toEqual({ value: 'day', quoted: false });
  });

  it('refuses months, and any unit that is not hours, days or weeks', () => {
    expect(errors(evidence(['current within 5 months']))).toEqual([
      "CQL_NOT_SUPPORTED 10:20 'months' is not supported in PPL. A month or a year has no fixed length, so a comparison with it misleads. Write days or weeks.",
    ]);
    const message = "'current within' takes a length of time in hours, days or weeks, such as 5 days.";
    expect(errors(evidence(['current within 30 minutes']))).toEqual([`SYNTAX_ERROR 10:18 ${message}`]);
    expect(errors(evidence(['current within 5']))).toEqual([`SYNTAX_ERROR 10:18 ${message}`]);
    expect(errors(evidence(["current within 5 'd'"]))).toEqual([`SYNTAX_ERROR 10:18 ${message}`]);
    expect(codes(evidence(['current within 5 days', 'current within 6 days']))).toEqual(['REPEATED_CLAUSE']);
  });
});

describe('counts from and not within (R-EARLY-1)', () => {
  it('gives exact nodes, with and without counts when missing [TA]', () => {
    const body = evidence(['counts from 5 days after "Dose changed"', 'not within 12 hours after "Dose taken" counts when missing']);
    const source = HEADER + body;
    const node = first(body);
    expect(errors(body)).toEqual([]);
    expect(node.countsFrom).toEqual({
      span: spanIn(source, 'counts from 5 days after "Dose changed"'),
      quantity: { kind: 'quantity', span: spanIn(source, '5 days'), value: '5', unit: { span: spanIn(source, 'days'), value: 'days', quoted: false } },
      event: { span: spanIn(source, '"Dose changed"'), value: 'Dose changed' },
      countsWhenMissing: false,
    });
    expect(node.notWithin).toEqual([
      {
        span: spanIn(source, 'not within 12 hours after "Dose taken" counts when missing'),
        quantity: { kind: 'quantity', span: spanIn(source, '12 hours'), value: '12', unit: { span: spanIn(source, 'hours'), value: 'hours', quoted: false } },
        event: { span: spanIn(source, '"Dose taken"'), value: 'Dose taken' },
        countsWhenMissing: true,
      },
    ]);
    expect(clean(['counts from 1 week after "E" counts when missing']).countsFrom!.countsWhenMissing).toBe(true);
    expect(clean(['not within 2 weeks after "E"']).notWithin[0]!.countsWhenMissing).toBe(false);
    expect(clean([]).notWithin).toEqual([]);
  });

  it('reads counts when missing and a following not within as two clauses [TA]', () => {
    const node = clean(['counts from 5 days after "E" counts when missing not within 12 hours after "F"']);
    expect(node.countsFrom!.countsWhenMissing).toBe(true);
    expect(node.notWithin.map((n) => n.event.value)).toEqual(['F']);
  });

  it('allows not within once for each event, and counts from once [TA]', () => {
    expect(clean(['not within 12 hours after "A"', 'not within 2 days after "B"']).notWithin.map((n) => n.event.value)).toEqual(['A', 'B']);
    expect(errors(evidence(['not within 12 hours after "A"', 'not within 2 days after "A"']))).toEqual([
      `REPEATED_CLAUSE 11:3 'not within after "A"' is written twice for this evidence. The first is on line 12.`,
    ]);
    expect(errors(evidence(['counts from 5 days after "A"', 'counts from 6 days after "B"']))).toEqual([
      "REPEATED_CLAUSE 11:3 'counts from' is written twice for this evidence. The first is on line 12.",
    ]);
  });

  it('takes hours, days or weeks only', () => {
    expect(codes(evidence(['counts from 5 years after "A"']))).toEqual(['CQL_NOT_SUPPORTED']);
    expect(errors(evidence(['not within 30 minutes after "A"']))).toEqual([
      "SYNTAX_ERROR 10:14 'not within' takes a length of time in hours, days or weeks, such as 5 days.",
    ]);
  });
});

describe('use (R-DIS-1, R-DIS-8)', () => {
  it.each(['agreed', 'latest', 'first'] as const)('gives use %s its exact node, with no list', (choice) => {
    const body = evidence([`use ${choice}`]);
    const source = HEADER + body;
    expect(errors(body)).toEqual([]);
    expect(first(body).use).toEqual({ span: spanIn(source, `use ${choice}`), choice: { span: spanIn(source, choice, 'use '), value: choice } });
    expect('onlyWhen' in first(body).use!).toBe(false);
  });

  it('needs no use, and reports two', () => {
    expect(clean([]).use).toBeNull();
    expect(errors(evidence(['use latest', 'use first']))).toEqual(["REPEATED_CLAUSE 11:3 'use' is written twice for this evidence. The first is on line 12."]);
  });

  it('reports an unknown word at the word', () => {
    expect(errors(evidence(['use newest']))).toEqual(["SYNTAX_ERROR 10:7 Expected 'agreed', 'first' or 'latest' after 'use', but found 'newest'."]);
  });

  const classes = ['established', 'refuted', 'indeterminate'] as const;
  const pairs = classes.flatMap((later) => classes.filter((earlier) => earlier !== later).map((earlier) => [later, earlier] as const));

  it.each(pairs)('reads the pair %s follows %s', (later, earlier) => {
    const body = evidence([`use latest only when ${later} follows ${earlier}`]);
    const source = HEADER + body;
    expect(errors(body)).toEqual([]);
    expect(first(body).use).toEqual({
      span: spanIn(source, `use latest only when ${later} follows ${earlier}`),
      choice: { span: spanIn(source, 'latest'), value: 'latest' },
      onlyWhen: [
        {
          span: spanIn(source, `${later} follows ${earlier}`),
          later: { span: spanIn(source, later, 'only when'), value: later },
          earlier: { span: spanIn(source, earlier, 'follows'), value: earlier },
        },
      ],
    });
  });

  it('reads a list of pairs in order', () => {
    const node = clean(['use latest only when established follows indeterminate, refuted follows indeterminate']);
    expect(node.use!.onlyWhen!.map((p) => `${p.later.value} follows ${p.earlier.value}`)).toEqual([
      'established follows indeterminate',
      'refuted follows indeterminate',
    ]);
  });

  it('refuses only when after agreed and after first', () => {
    expect(errors(evidence(['use agreed only when established follows indeterminate']))).toEqual([
      "SYNTAX_ERROR 10:14 'only when' goes with 'use latest', not with 'use agreed'.",
    ]);
    expect(errors(evidence(['use first only when established follows indeterminate']))).toEqual([
      "SYNTAX_ERROR 10:13 'only when' goes with 'use latest', not with 'use first'.",
    ]);
  });

  it('refuses a pair of one class, a pair listed twice, and only when with no pair', () => {
    expect(errors(evidence(['use latest only when established follows established']))).toEqual([
      'SYNTAX_ERROR 10:24 The two classes of a pair must differ. A record that is established does not replace another that is established.',
    ]);
    expect(errors(evidence(['use latest only when refuted follows established, refuted follows established']))).toEqual([
      "SYNTAX_ERROR 10:53 'refuted follows established' is listed twice in 'only when'.",
    ]);
    expect(codes(evidence(['use latest only when']))).toEqual(['SYNTAX_ERROR']);
    expect(codes(evidence(['use latest only when established']))).toEqual(['SYNTAX_ERROR']);
  });

  const list = 'use latest only when established follows indeterminate';
  it.each(['counts from 5 days after "A"', 'not within 5 days after "A"', "established when assertion = 'Affirmed'"])(
    'reads %s directly after the list and directly before use [TA, DH]',
    (clause) => {
      const without = clause.startsWith('established') ? ['established'] : [];
      for (const order of [`${list} ${clause}`, `${clause} ${list}`]) {
        const node = clean([order], without);
        expect(node.use!.onlyWhen).toHaveLength(1);
        expect(node.countsFrom !== null || node.notWithin.length === 1 || clause.startsWith('established')).toBe(true);
        expect(node.established).not.toBeNull();
      }
    },
  );

  it('reports counts follows established at counts [TA, DH]', () => {
    expect(errors(evidence([`${list}, counts follows established`])).map((e) => e.split(' ').slice(0, 2).join(' '))).toEqual(['SYNTAX_ERROR 10:59']);
  });

  it('reads an evidence that ends in use latest when a statement that begins with only follows', () => {
    // `only one` is a statement of its own (P1.8b), so `only` after `use latest` does not continue the clause.
    const { tree, diagnostics } = parse(evidence(['use latest']) + 'only one "N": "A", "B"\ndefine "D": true\n');
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.map((s) => s.kind)).toEqual(['evidence', 'only one', 'define']);
  });
});

describe('undecided evidence (spec 5.3)', () => {
  it('gives its node, with no clause required', () => {
    const body = 'evidence "X": undecided "Y" rationale \'not decided\' cites "C"\n';
    expect(errors(body)).toEqual([]);
    expect(shape(first(body))).toMatchObject({ kind: 'evidence', name: { value: 'X' }, undecided: { value: 'Y' }, policy: null, ask: null, rationale: { value: 'not decided' }, cites: [{ value: 'C' }] });
  });

  it('says that a question needs a written evidence rule [PSC D3]', () => {
    expect(errors('evidence "X": undecided "Y"\n  ask clinician \'Q?\' answers \'A\'\n')).toEqual([
      'SYNTAX_ERROR 2:3 A question needs a written evidence rule, and "X" is undecided. Write the rule first, or take the question out.',
    ]);
  });

  it('refuses any other clause, and a repeated rationale', () => {
    expect(errors("evidence \"X\": undecided \"Y\" sources 's1'\n")).toEqual([
      `SYNTAX_ERROR 1:29 "X" is undecided, so it has no clauses yet. Take 'sources' out, or write the whole evidence rule in place of 'undecided'.`,
    ]);
    expect(codes("evidence \"X\": undecided \"Y\" rationale 'a' rationale 'b'\n")).toEqual(['REPEATED_CLAUSE']);
  });
});

describe('robustness', () => {
  it('reads 150 evidence statements, each with every clause', () => {
    const one = (i: number) =>
      evidence(['current within 5 days', `counts from 1 day after "A${i}"`, `not within 2 days after "B${i}"`, 'use latest only when refuted follows established', "ask clinician 'Q?' answers 'A' settles missing"]).replace('"E"', `"E${i}"`);
    const { tree, diagnostics } = parse(Array.from({ length: 150 }, (_, i) => one(i)).join(''));
    expect(diagnostics).toEqual([]);
    expect(tree!.statements).toHaveLength(150);
  });
});
