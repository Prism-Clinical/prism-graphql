import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CLAUSES } from '../../text/build-tree';
import { parseProgram } from '../../text/parse';
import type { ApplicabilityNode, DefineNode, FindingNode, RecommendationNode, StatementNode, UndecidedItemNode } from '../../text/tree';

const spec = readFileSync(join(__dirname, '../programs/spec.ppl'), 'utf8');
const HEADER = "ppl 2\nlibrary X version '1'\n";
const parse = (body: string) => parseProgram(HEADER + body, 'x.ppl');
/** Diagnostics of a program body as `CODE line:column message`, lines counted from the body's first line. */
const errors = (body: string) => parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column} ${d.message}`);
const codes = (body: string) => parse(body).diagnostics.map((d) => d.code);
const first = <T extends StatementNode>(body: string) => parse(body).tree!.statements[0] as T;
/** A node with its spans left out, so that a shape is easy to read. */
const shape = (node: unknown) => JSON.parse(JSON.stringify(node, (key, value) => (key === 'span' ? undefined : value)));
/** The span of the first place `needle` is written in `source`, from `after` on. It must be on one line. */
const spanIn = (source: string, needle: string, after = '') => {
  const from = source.indexOf(after);
  const at = source.indexOf(needle, from);
  if (from < 0 || at < 0) throw new Error(`not found: ${needle}`);
  const before = source.slice(0, at).split('\n');
  const column = [...before.at(-1)!].length + 1;
  return { file: 'x.ppl', start: { line: before.length, column }, end: { line: before.length, column: column + [...needle].length } };
};
const ref = (name: string) => ({ kind: 'reference', name: { value: name } });

/** The first line of each statement kind, and one way to write each of its clauses. */
const HEAD: Record<string, string> = {
  applicability: 'applicability "S": true',
  define: 'define "S": true',
  undecided: 'undecided "S": Boolean',
  finding: 'finding "S": "A"',
  recommendation: 'recommendation "S"',
};
const SAMPLE: Record<string, Record<string, string>> = {
  applicability: { rationale: "rationale 'why'", cites: 'cites "C"' },
  define: { rationale: "rationale 'why'", cites: 'cites "C"' },
  undecided: { explains: "explains 'The source says two things.'", rationale: "rationale 'why'", cites: 'cites "C"' },
  finding: { label: "label 'Shown'", heading: "heading 'Group'", urgency: 'urgency undecided "U"', rationale: "rationale 'why'", cites: 'cites "C"' },
  recommendation: {
    action: "action education 'Eat smaller meals'",
    direction: 'direction for',
    strength: 'strength none',
    'indicated when': 'indicated when "A"',
    'indicated by routes': 'indicated by routes',
    requires: 'requires none',
    'excluded when': 'excluded when none',
    safety: "safety 'no-checks' version '0'",
    review: 'review clinician',
    overrides: 'overrides "Other"',
    rationale: "rationale 'why'",
    cites: 'cites "C"',
  },
};
/** A statement with its required clauses, some left out and others added. A recommendation needs one indication. */
const statement = (kind: string, { without = [] as string[], add = [] as string[] } = {}) => {
  const required = CLAUSES.filter((c) => c.statement === kind && c.state === 'required').map((c) => c.clause);
  const indication = kind === 'recommendation' && !add.includes('indicated by routes') ? ['indicated when'] : [];
  const clauses = [...required, ...indication, ...add].filter((clause) => !without.includes(clause));
  return `${HEAD[kind]}\n${clauses.map((clause) => `  ${SAMPLE[kind]![clause]}\n`).join('')}`;
};
const recommendation = (lines: readonly string[], without: readonly string[] = []) => {
  const base = statement('recommendation', { without: [...without] });
  return base + lines.map((line) => `  ${line}\n`).join('');
};

describe('the whole spec example', () => {
  const { tree, diagnostics } = parseProgram(spec, 'x.ppl');
  const at = (needle: string, after = '') => spanIn(spec, needle, after);

  it('gives a full tree with no diagnostic', () => {
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.map((s) => s.kind)).toEqual(['codesystem', 'valueset', 'valueset', 'expansion', 'expansion', 'citation', 'evidence', 'evidence', 'applicability', 'define', 'define', 'recommendation']);
  });

  it('gives applicability and the two defines their exact nodes', () => {
    expect(tree!.statements.filter((s) => s.kind === 'applicability' || s.kind === 'define')).toEqual([
      {
        kind: 'applicability',
        span: at('applicability "In scope": true'),
        name: { span: at('"In scope"'), value: 'In scope' },
        condition: { kind: 'literal', span: at('true', 'applicability'), value: true },
        rationale: null,
        cites: [],
      },
      {
        kind: 'define',
        span: at('define "Has reported GERD": "Reported GERD".value'),
        name: { span: at('"Has reported GERD"'), value: 'Has reported GERD' },
        condition: {
          kind: 'evidenceValue',
          span: at('"Reported GERD".value', 'define'),
          name: { span: at('"Reported GERD"', 'define'), value: 'Reported GERD' },
          member: { span: at('value', 'define "Has reported GERD"'), value: 'value' },
        },
        rationale: null,
        cites: [],
      },
      {
        kind: 'define',
        span: at('define "Has alarm symptom": "Alarm symptom".value'),
        name: { span: at('"Has alarm symptom"'), value: 'Has alarm symptom' },
        condition: {
          kind: 'evidenceValue',
          span: at('"Alarm symptom".value', 'define "Has alarm'),
          name: { span: at('"Alarm symptom"', 'define "Has alarm'), value: 'Alarm symptom' },
          member: { span: at('value', 'define "Has alarm symptom"'), value: 'value' },
        },
        rationale: null,
        cites: [],
      },
    ]);
  });

  it('gives the recommendation its exact node', () => {
    const from = 'recommendation "Smaller meals"';
    expect(tree!.statements.at(-1)).toEqual({
      kind: 'recommendation',
      span: { file: 'x.ppl', start: at(from).start, end: at('cites "GERD 104-110"', from).end },
      name: { span: at('"Smaller meals"'), value: 'Smaller meals' },
      action: {
        span: at("action education 'Eat smaller, more frequent meals'", from),
        kind: { span: at('education', from), value: 'education' },
        text: { span: at("'Eat smaller, more frequent meals'", from), value: 'Eat smaller, more frequent meals' },
      },
      direction: { span: at('for', 'direction'), value: 'for' },
      strength: { span: at('strength none'), words: null },
      indicated: {
        kind: 'when',
        span: at('indicated when "Has reported GERD"'),
        condition: { kind: 'reference', span: at('"Has reported GERD"', 'indicated'), name: { span: at('"Has reported GERD"', 'indicated'), value: 'Has reported GERD' } },
      },
      requires: { kind: 'none', span: at('none', 'requires') },
      excluded: {
        kind: 'conditions',
        span: at('"Has alarm symptom"', 'excluded when'),
        conditions: [{ kind: 'reference', span: at('"Has alarm symptom"', 'excluded when'), name: { span: at('"Has alarm symptom"', 'excluded when'), value: 'Has alarm symptom' } }],
      },
      overrides: null,
      safety: {
        kind: 'checks',
        span: at("safety 'nonclinical-no-safety-checks' version '0'"),
        id: { span: at("'nonclinical-no-safety-checks'"), value: 'nonclinical-no-safety-checks' },
        version: { span: at("'0'", 'safety'), value: '0' },
      },
      review: { span: at('review clinician'), withPatient: false },
      rationale: null,
      cites: [{ span: at('"GERD 104-110"', from), value: 'GERD 104-110' }],
    });
  });

  it('builds every statement of the other test programs', () => {
    for (const name of ['uti', 'gerd-preview', 'gerd-synthetic', 'schematic']) {
      const text = readFileSync(join(__dirname, `../programs/${name}.ppl`), 'utf8');
      const result = parseProgram(text, `${name}.ppl`);
      expect(result.diagnostics).toEqual([]);
      expect(result.tree!.statements.length).toBeGreaterThan(5);
    }
  });
});

describe('required and optional clauses, from the one list [PSC A2]', () => {
  const kinds = Object.keys(HEAD);
  const listed = CLAUSES.filter((c) => kinds.includes(c.statement));

  it('has a sample for every clause in the list, and no other', () => {
    for (const kind of kinds) {
      expect(Object.keys(SAMPLE[kind]!).sort()).toEqual(listed.filter((c) => c.statement === kind).map((c) => c.clause).sort());
    }
  });

  it.each(kinds)('reads a %s with its required clauses and nothing else', (kind) => {
    expect(errors(statement(kind))).toEqual([]);
  });

  it.each(listed.filter((c) => c.state === 'required').map((c) => [c.statement, c.clause]))('reports a %s without %s', (kind, clause) => {
    // 'cites' is added so that a statement with one required clause still has a clause to read.
    const [error, ...rest] = errors(statement(kind, { without: [clause], add: ['cites'] }));
    expect(rest).toEqual([]);
    expect(error).toMatch(new RegExp(`^MISSING_CLAUSE 1:1 This ${kind} has no '${clause}' clause\\.`));
  });

  it.each(listed.filter((c) => c.state === 'optional').map((c) => [c.statement, c.clause]))('reads a %s with %s, which is optional', (kind, clause) => {
    expect(errors(statement(kind, { add: clause === 'indicated when' ? [] : [clause] }))).toEqual([]);
  });

  it.each(listed.filter((c) => !c.repeats).map((c) => [c.statement, c.clause]))('reports a %s with %s twice', (kind, clause) => {
    const add = kind === 'recommendation' && clause.startsWith('indicated') ? (clause === 'indicated when' ? [clause] : [clause, clause]) : SAMPLE[kind]![clause] !== undefined && CLAUSES.some((c) => c.statement === kind && c.clause === clause && c.state === 'required') ? [clause] : [clause, clause];
    expect(codes(statement(kind, { add }))).toEqual(['REPEATED_CLAUSE']);
  });

  it('has no clause that depends on the policy version among these statements', () => {
    expect(listed.filter((c) => c.state === 'depends on policy version')).toEqual([]);
  });
});

describe('applicability and define', () => {
  it('reads rationale and cites after the condition', () => {
    const node = first<DefineNode>('define "D": "A" and "B"\n  rationale \'why\'\n  cites "C1", "C2"\n');
    expect(shape(node)).toEqual({ kind: 'define', name: { value: 'D' }, condition: { kind: 'and', parts: [ref('A'), ref('B')] }, rationale: { value: 'why' }, cites: [{ value: 'C1' }, { value: 'C2' }] });
    expect(node.span.end).toEqual({ line: 5, column: 19 });
    expect(shape(first<ApplicabilityNode>('applicability "In scope": "A" or undecided "U"\n').condition)).toEqual({
      kind: 'or',
      parts: [ref('A'), { kind: 'undecided', name: { value: 'U' } }],
    });
  });

  it('still reports what is wrong inside a condition', () => {
    expect(codes('define "D": "A" and "GA".quantity >= 38 weeks\n')).toEqual(['LIMIT_NOT_ALONE']);
    expect(codes('applicability "S": "GA".quantity >= 38 weeks\n')).toEqual(['LIMIT_NOT_ALONE']);
    expect(shape(first<DefineNode>('define "Term": "GA".quantity >= 38 weeks\n').condition)).toMatchObject({ kind: 'limit', operator: '>=' });
  });
});

describe('undecided items (R-UND-5)', () => {
  it.each(['Boolean', 'Conditions', 'Evidence', 'Urgency', 'Safety'])('reads the type %s', (type) => {
    const body = `undecided "U": ${type}\n  explains 'The source says two things.'\n  cites "C"\n`;
    const source = HEADER + body;
    expect(errors(body)).toEqual([]);
    expect(first<UndecidedItemNode>(body)).toEqual({
      kind: 'undecided',
      span: { file: 'x.ppl', start: { line: 3, column: 1 }, end: { line: 5, column: 12 } },
      name: { span: spanIn(source, '"U"'), value: 'U' },
      type: { span: spanIn(source, type), value: type },
      explains: { span: spanIn(source, "'The source says two things.'"), value: 'The source says two things.' },
      rationale: null,
      cites: [{ span: spanIn(source, '"C"'), value: 'C' }],
    });
  });

  it('refuses a type that is not one of the five', () => {
    expect(codes("undecided \"U\": Number explains 'x'\n")).toEqual(['SYNTAX_ERROR']);
  });

  it('reads an undecided item in each position (R-UND-1, R-UND-7, R-UND-9)', () => {
    const body = [
      'define "D": "A" and undecided "A condition"',
      'evidence "E": undecided "An evidence rule"',
      'finding "F": "D"',
      "  label 'Shown'",
      '  urgency undecided "An urgency"',
      statement('recommendation', { without: ['requires', 'excluded when', 'safety'] }).trimEnd(),
      '  requires undecided list "A list"',
      '  excluded when undecided "One condition", "B"',
      '  safety undecided "A safety check"',
      '',
    ].join('\n');
    expect(errors(body)).toEqual([]);
    const [define, evidence, finding, rec] = parse(body).tree!.statements;
    expect(shape((define as DefineNode).condition)).toEqual({ kind: 'and', parts: [ref('A'), { kind: 'undecided', name: { value: 'A condition' } }] });
    expect(shape(evidence)).toMatchObject({ kind: 'evidence', undecided: { value: 'An evidence rule' } });
    expect(shape((finding as FindingNode).urgency)).toEqual({ undecided: { value: 'An urgency' } });
    expect(shape((rec as RecommendationNode).requires)).toEqual({ kind: 'undecidedList', name: { value: 'A list' } });
    expect(shape((rec as RecommendationNode).excluded)).toEqual({ kind: 'conditions', conditions: [{ kind: 'undecided', name: { value: 'One condition' } }, ref('B')] });
    expect(shape((rec as RecommendationNode).safety)).toEqual({ kind: 'undecided', name: { value: 'A safety check' } });
  });
});

describe('findings (spec 5.4)', () => {
  it('gives its exact node', () => {
    const body = 'finding "F": "A" and "B"\n  label \'Shown\'\n  heading \'Group\'\n  cites "C"\n';
    const source = HEADER + body;
    expect(errors(body)).toEqual([]);
    expect(first<FindingNode>(body)).toMatchObject({
      kind: 'finding',
      span: { start: { line: 3, column: 1 }, end: { line: 6, column: 12 } },
      name: { span: spanIn(source, '"F"'), value: 'F' },
      label: { span: spanIn(source, "'Shown'"), value: 'Shown' },
      heading: { span: spanIn(source, "'Group'"), value: 'Group' },
      urgency: null,
      rationale: null,
      cites: [{ value: 'C' }],
    });
    expect(shape(first<FindingNode>(body).condition)).toEqual({ kind: 'and', parts: [ref('A'), ref('B')] });
  });

  it('is an error without label', () => {
    expect(errors('finding "F": "A"\n  heading \'Group\'\n')).toEqual(["MISSING_CLAUSE 1:1 This finding has no 'label' clause."]);
  });

  it('accepts only an undecided urgency (R-UND-9)', () => {
    expect(codes("finding \"F\": \"A\" label 'x' urgency 'high'\n")).toEqual(['SYNTAX_ERROR']);
  });
});

describe('recommendations', () => {
  const rec = (lines: readonly string[], without: readonly string[] = []) => {
    const body = recommendation(lines, without);
    expect(errors(body)).toEqual([]);
    return first<RecommendationNode>(body);
  };

  it('reads direction for and direction against, and refuses anything else [LI]', () => {
    expect(shape(rec(['direction for'], ['direction']).direction)).toEqual({ value: 'for' });
    expect(shape(rec(['direction against'], ['direction']).direction)).toEqual({ value: 'against' });
    expect(errors(recommendation(['direction maybe'], ['direction']))).toEqual([
      "SYNTAX_ERROR 9:13 Expected 'against' or 'for' after 'direction', but found 'maybe'.",
    ]);
  });

  it("reads the source's words of strength, and strength none; an empty strength is an error [LI]", () => {
    expect(shape(rec(["strength 'may be considered'"], ['strength']).strength)).toEqual({ words: { value: 'may be considered' } });
    expect(shape(rec(['strength none'], ['strength']).strength)).toEqual({ words: null });
    // The shared check of R-LANG-16 (P1.10) reports it, and says to write 'none'.
    const message = (what: string) => `This text ${what}. Text needs at least one character that can be seen. If something is absent on purpose, write 'none' where the clause allows it, or leave an optional clause out.`;
    expect(errors(recommendation(["strength ''"], ['strength']))).toEqual([`SYNTAX_ERROR 9:12 ${message('is empty')}`]);
    expect(errors(recommendation(["strength '  '"], ['strength']))).toEqual([`SYNTAX_ERROR 9:12 ${message('holds only spaces or characters that cannot be seen')}`]);
  });

  it('reads overrides, null when it is not written, and refuses one name twice [LI]', () => {
    expect(rec([]).overrides).toBeNull();
    expect(rec(['overrides "A"']).overrides!.map((n) => n.value)).toEqual(['A']);
    expect(rec(['overrides "A", "B"']).overrides!.map((n) => n.value)).toEqual(['A', 'B']);
    expect(errors(recommendation(['overrides "A", "B", "A"']))).toEqual([`SYNTAX_ERROR 10:23 "A" is listed twice in 'overrides'.`]);
  });

  it('reads both reviewers [LI]', () => {
    expect(shape(rec(['review clinician'], ['review']).review)).toEqual({ withPatient: false });
    const body = recommendation(['review clinician with patient'], ['review']);
    expect(first<RecommendationNode>(body).review).toEqual({ span: spanIn(HEADER + body, 'review clinician with patient'), withPatient: true });
    expect(codes(recommendation(['review patient'], ['review']))).toEqual(['SYNTAX_ERROR']);
  });

  it('reads the three forms of safety [LI]', () => {
    expect(shape(rec(["safety 'checks' version '2'"], ['safety']).safety)).toEqual({ kind: 'checks', id: { value: 'checks' }, version: { value: '2' } });
    expect(shape(rec(['safety none'], ['safety']).safety)).toEqual({ kind: 'none' });
    expect(shape(rec(['safety undecided "S"'], ['safety']).safety)).toEqual({ kind: 'undecided', name: { value: 'S' } });
  });

  it('tells requires none from a missing requires', () => {
    expect(shape(rec(['requires none'], ['requires']).requires)).toEqual({ kind: 'none' });
    const body = recommendation([], ['requires']);
    expect(first<RecommendationNode>(body).requires).toBeNull();
    expect(errors(body)).toEqual(["MISSING_CLAUSE 1:1 This recommendation has no 'requires' clause. If there is none, write 'requires none'."]);
    expect(shape(rec(['requires "A", "B" and "C"'], ['requires']).requires)).toEqual({
      kind: 'conditions',
      conditions: [ref('A'), { kind: 'and', parts: [ref('B'), ref('C')] }],
    });
  });

  it('suggests excluded when none when excluded when is left out', () => {
    expect(errors(recommendation([], ['excluded when']))).toEqual([
      "MISSING_CLAUSE 1:1 This recommendation has no 'excluded when' clause. If there is none, write 'excluded when none'.",
    ]);
  });

  it('needs exactly one of indicated when and indicated by routes [LI]', () => {
    expect(shape(rec([]).indicated)).toEqual({ kind: 'when', condition: ref('A') });
    const routes = statement('recommendation', { add: ['indicated by routes'] });
    expect(errors(routes)).toEqual([]);
    expect(first<RecommendationNode>(routes).indicated).toEqual({ kind: 'routes', span: spanIn(HEADER + routes, 'indicated by routes') });
    expect(errors(recommendation(['indicated by routes']))).toEqual([
      "SYNTAX_ERROR 10:3 A recommendation has 'indicated when' or 'indicated by routes', never both.",
    ]);
    expect(parse(recommendation(['indicated by routes'])).diagnostics[0]!.related!.start.line).toBe(11);
    expect(errors(statement('recommendation', { without: ['indicated when'] }))).toEqual([
      "MISSING_CLAUSE 1:1 This recommendation has neither 'indicated when' nor 'indicated by routes'. It needs exactly one of them.",
    ]);
  });

  it('reports a limit in a list, and keeps reading', () => {
    expect(codes(recommendation(['requires "GA".quantity >= 38 weeks'], ['requires']))).toEqual(['LIMIT_NOT_ALONE']);
  });

  it('reads 300 recommendations', () => {
    const body = Array.from({ length: 300 }, (_, i) => recommendation(['overrides "A", "B"', 'cites "C"']).replace('"S"', `"S${i}"`)).join('');
    const { tree, diagnostics } = parse(body);
    expect(diagnostics).toEqual([]);
    expect(tree!.statements).toHaveLength(300);
  });
});
