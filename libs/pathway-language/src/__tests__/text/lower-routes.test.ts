import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimentalCompilePreview, type JsonValue } from '../../index';
import { type Answer, build, fact, HEADER, recommendation, run, VALUE_SET } from './support';

const LIB = join(__dirname, '../../..');
const withoutLocations = (value: unknown) => JSON.parse(JSON.stringify(value, (key, v) => (key === 'location' || key === 'locations' ? undefined : v)));
const byId = <T extends { id: string }>(list: readonly T[]) => [...list].sort((a, b) => (a.id < b.id ? -1 : 1));
const ANSWERS: readonly Answer[] = ['T', 'F', 'U'];
/** Every way of answering the given facts. */
const cases = (facts: readonly string[]): Record<string, Answer>[] =>
  facts.reduce<Record<string, Answer>[]>((all, name) => all.flatMap((c) => ANSWERS.map((a) => ({ ...c, [name]: a }))), [{}]);
const program = (facts: string, rest: string, applicability = 'true') => `${HEADER}${VALUE_SET}applicability "In scope": ${applicability}\n${[...facts].map(fact).join('')}${rest}`;
const value = (output: { decision: { value: string; causes?: string[] } }) => output.decision.value;
const disposition = (output: { disposition: { value: string; reason: string } }) => `${output.disposition.value} ${output.disposition.reason}`;
/** A small deterministic random source, so that a failure can be run again. */
const random = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const shuffled = <T>(list: readonly T[], next: () => number): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

describe('P2.7a the join: a recommendation is indicated by the "or" of its routes (TS1; R-SHAPE-18, R-SHAPE-20)', () => {
  const two = program('ABE', `${recommendation('X', { excluded: 'excluded when "E holds"' })}root "R1" when "A holds" { recommend "X" }\nroot "R2" when "B holds" { recommend "X" }\n`);
  const three = `${two}${fact('C')}root "R3" when "C holds" { recommend "X" }\n`;
  // Each row of the table in 7.4: the routes, the exclusion, the indication and the result.
  const ROWS: readonly [string, Record<string, Answer>, string, string][] = [
    ['at least one open', { A: 'T', B: 'F', C: 'F', E: 'F' }, 'True', 'Proposed ELIGIBLE'],
    ['at least one open, and a true exclusion still withholds', { A: 'T', B: 'F', C: 'F', E: 'T' }, 'True', 'Withheld EXCLUSION_ESTABLISHED'],
    ['at least one open, and an unknown exclusion leaves it unresolved', { A: 'T', B: 'F', C: 'F', E: 'U' }, 'True', 'Unresolved ELIGIBILITY_UNRESOLVED'],
    ['one open, another closed', { A: 'F', B: 'T', C: 'F', E: 'F' }, 'True', 'Proposed ELIGIBLE'],
    ['one open, another cannot decide', { A: 'T', B: 'U', C: 'U', E: 'F' }, 'True', 'Proposed ELIGIBLE'],
    ['none open, one cannot decide', { A: 'F', B: 'U', C: 'F', E: 'F' }, 'Unknown', 'Unresolved ELIGIBILITY_UNRESOLVED'],
    ['all closed', { A: 'F', B: 'F', C: 'F', E: 'F' }, 'False', 'NotApplicable NOT_INDICATED'],
  ];
  describe.each([
    ['two routes', two],
    ['three routes', three],
  ])('%s', (_, source) => {
    const { pkg, errors } = build(source);
    const routes = source === two ? ['A', 'B'] : ['A', 'B', 'C'];
    it('compiles', () => expect(errors).toEqual([]));
    it.each(ROWS)('%s', (_row, answers, indication, result) => {
      const x = run(pkg, answers)['X'];
      expect(value(x.indicationLocal)).toBe(indication);
      expect(disposition(x)).toBe(result);
    });
    it('none open, one cannot decide: the causes of the undecided route reach the result', () => {
      expect(run(pkg, { A: 'F', B: 'U', C: 'F', E: 'F' })['X'].indicationLocal.decision.causes).toEqual(['Missing']);
    });
    it('a true exclusion withholds it with one, two and all routes open (TS3)', () => {
      for (const open of cases(routes).filter((c) => Object.values(c).includes('T'))) expect(disposition(run(pkg, { ...open, E: 'T' })['X'])).toBe('Withheld EXCLUSION_ESTABLISHED');
    });
  });
  it('one route is that node alone, and several are an "or" in name order', () => {
    const one = build(program('A', `${recommendation('X')}root "R1" when "A holds" { recommend "X" }\n`)).lowered.declarations.find((d) => d.id === 'X');
    expect(withoutLocations(one)).toMatchObject({ indication: { form: 'ref', target: 'R1' } });
    const several = build(three).lowered.declarations.find((d) => d.id === 'X');
    expect(withoutLocations(several)).toMatchObject({ indication: { form: 'any', args: [{ form: 'ref', target: 'R1' }, { form: 'ref', target: 'R2' }, { form: 'ref', target: 'R3' }] } });
  });
});

describe('P2.7a nodes: open, closed, cannot decide (TS4, TS5; R-SHAPE-7, R-SHAPE-10 to R-SHAPE-12)', () => {
  // The stop is written after the step it also closes: where it stands in its node does not matter (R-SHAPE-11).
  const source = program(
    'ABF',
    `${recommendation('X')}${recommendation('Y')}root "R" when "A holds" { step "S" when "B holds" { recommend "X" } stop when "F holds" }\nroot "R2" when "A holds" { recommend "Y" }\n`,
  );
  const { pkg, errors } = build(source);
  const states = (answers: Record<string, Answer>) => {
    const out = run(pkg, answers);
    return [value(out['R']), value(out['S']), value(out['R2'])];
  };
  it('compiles', () => expect(errors).toEqual([]));
  it('a stop closes its node and everything inside it, and nothing else', () => {
    expect(states({ A: 'T', B: 'T', F: 'F' })).toEqual(['True', 'True', 'True']);
    expect(states({ A: 'T', B: 'T', F: 'T' })).toEqual(['False', 'False', 'True']);
  });
  it('an unknown stop makes them unknown, and nothing else', () => {
    expect(states({ A: 'T', B: 'T', F: 'U' })).toEqual(['Unknown', 'Unknown', 'True']);
  });
  it('every stop of a node counts, not only the first: each one closes it alone, and each one unknown leaves it undecided', () => {
    const two = build(program('ABF', `${recommendation('X')}root "R" when "A holds" { stop when "B holds" stop when "F holds" recommend "X" }\n`));
    expect(two.errors).toEqual([]);
    const x = (B: Answer, F: Answer) => disposition(run(two.pkg, { A: 'T', B, F })['X']);
    expect(x('F', 'F')).toBe('Proposed ELIGIBLE');
    for (const [B, F] of [['T', 'F'], ['F', 'T'], ['T', 'U'], ['U', 'T'], ['T', 'T']] as const) expect(x(B, F)).toBe('NotApplicable NOT_INDICATED');
    for (const [B, F] of [['U', 'F'], ['F', 'U'], ['U', 'U']] as const) expect(x(B, F)).toBe('Unresolved ELIGIBILITY_UNRESOLVED');
  });
  it('a node is closed when its own condition is false, whatever is before it', () => {
    expect(states({ A: 'T', B: 'F', F: 'F' })).toEqual(['True', 'False', 'True']);
    expect(states({ A: 'F', B: 'T', F: 'F' })).toEqual(['False', 'False', 'False']);
  });
  it('an unknown guard is never open and never closed, and its causes reach the result', () => {
    const out = run(pkg, { A: 'U', B: 'T', F: 'F' });
    expect(out['R'].decision).toEqual({ value: 'Unknown', causes: ['Missing'] });
    expect(out['S'].decision).toEqual({ value: 'Unknown', causes: ['Missing'] });
    expect(out['X'].indication.decision).toEqual({ value: 'Unknown', causes: ['Missing'] });
    expect(disposition(out['X'])).toBe('Unresolved ELIGIBILITY_UNRESOLVED');
  });
  it('a root is open only when the plan applies (R-SHAPE-7)', () => {
    const scoped = build(program('AB', `define "Scope": "B holds"\n${recommendation('X')}root "R" when "A holds" { recommend "X" }\n`).replace('applicability "In scope": true', 'applicability "In scope": "Scope"'));
    expect(scoped.errors).toEqual([]);
    expect(value(run(scoped.pkg, { A: 'T', B: 'F' })['R'])).toBe('False');
    expect(value(run(scoped.pkg, { A: 'T', B: 'T' })['R'])).toBe('True');
  });
  it('a group adds nothing, around roots or inside a node', () => {
    const grouped = build(program('AB', `${recommendation('X')}group "G" { root "R" when "A holds" { group "G2" { step "S" when "B holds" { recommend "X" } } } }\n`));
    expect(grouped.errors).toEqual([]);
    expect(grouped.lowered.declarations.filter((d) => d.kind === 'Predicate').map((d) => d.id)).toEqual(['In scope', 'A holds', 'B holds', 'R', 'S']);
    expect(withoutLocations(grouped.lowered.declarations.find((d) => d.id === 'S'))).toMatchObject({ expr: { form: 'all', args: [{ form: 'ref', target: 'R' }, { form: 'ref', target: 'B holds' }] } });
  });
  it('an undecided item in a node marks the node, what is inside it and the recommendation', () => {
    const undecided = build(program('A', `undecided "U": Boolean explains 'Not decided.'\n${recommendation('X')}root "R" when undecided "U" { step "S" when "A holds" { recommend "X" } }\n`));
    expect(undecided.errors).toEqual([]);
    expect(Object.fromEntries(undecided.pkg.markers.map((m) => [m.output, m.holes]))).toMatchObject({ R: ['U'], S: ['U'], 'X.indication': ['U'], 'X.disposition': ['U'] });
    run(undecided.pkg, { A: 'T' });
  });
  it('evidence is not read in a node: it is named through a define (R-SHAPE-2)', () => {
    const direct = build(program('A', `${recommendation('X')}root "R" when "Fact A".value { stop when "Fact A".value recommend "X" }\n`));
    expect(direct.errors.map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['TYPE_MISMATCH 18:15 [R]', 'TYPE_MISMATCH 18:42 [R]']);
    expect(direct.lowered.declarations.some((d) => d.id === 'R' || d.id === 'X')).toBe(false);
  });
  it('a choice is still refused, and nothing is made of a recommendation it leads to', () => {
    const choice = build(program('A', `${recommendation('X')}root "R" when "A holds" { recommend "X" choice "Ch" one of { option "O1" when "A holds" { recommend "X" } option "O2" when "A holds" { recommend "X" } } }\n`));
    expect(choice.errors.map((e) => e.split(' ')[0])).toEqual(['NOT_AVAILABLE_YET']);
    expect(choice.lowered.declarations.some((d) => d.id === 'X' || d.id === 'O1')).toBe(false);
  });
});

describe('P2.7a the example of section 6 equals a flat program written by hand (TS10; R-SHAPE-27)', () => {
  const adviceW = recommendation('Advice W', { indicated: 'indicated when "A holds" and not "B holds"' });
  const routed = program(
    'ABCDEF',
    `${recommendation('Advice X', { excluded: 'excluded when "E holds"' })}${adviceW}` +
      `root "Root 1" when "A holds" { step "Step 1a" when "B holds" { step "Step 1b" when "C holds" { recommend "Advice X" } } }\n` +
      `root "Root 2" when "D holds" { stop when "F holds" recommend "Advice X" }\n`,
  );
  const flat = program(
    'ABCDEF',
    `define "Root 1": "In scope" and "A holds"\ndefine "Step 1a": "Root 1" and "B holds"\ndefine "Step 1b": "Step 1a" and "C holds"\ndefine "Root 2": "In scope" and "D holds" and not "F holds"\n` +
      `${recommendation('Advice X', { indicated: 'indicated when "Root 2" or "Step 1b"', excluded: 'excluded when "E holds"' })}${adviceW}`,
  );
  const a = build(routed);
  const b = build(flat);
  it('both compile', () => expect([...a.errors, ...b.errors]).toEqual([]));
  it('field by field, ignoring location', () => {
    expect(withoutLocations(byId(a.lowered.declarations))).toEqual(withoutLocations(byId(b.lowered.declarations)));
    expect(a.lowered.declarations.filter((d) => ['Root 1', 'Step 1a', 'Step 1b', 'Root 2'].includes(d.id))).toHaveLength(4);
  });
  it('on every case: all 729 ways of answering six facts', () => {
    const all = cases(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(all).toHaveLength(729);
    const seen = new Set<string>();
    for (const answers of all) {
      const out = run(a.pkg, answers);
      expect(out).toEqual(run(b.pkg, answers));
      seen.add(disposition(out['Advice X']));
    }
    expect([...seen].sort()).toEqual(['NotApplicable NOT_INDICATED', 'Proposed ELIGIBLE', 'Unresolved ELIGIBILITY_UNRESOLVED', 'Withheld EXCLUSION_ESTABLISHED']);
  });
  it('every result names something the author wrote, never a made-up name (TS12; R-SHAPE-29)', () => {
    const written = new Set(['In scope', ...[...'ABCDEF'].flatMap((f) => [`Fact ${f}`, `${f} holds`]), 'Advice X', 'Advice W', 'Root 1', 'Step 1a', 'Step 1b', 'Root 2']);
    expect(Object.keys(run(a.pkg)).filter((name) => !written.has(name))).toEqual([]);
    expect(Object.keys(run(a.pkg))).toEqual(expect.arrayContaining(['Root 1', 'Step 1a', 'Step 1b', 'Root 2']));
  });
  it('a condition that is an "and" chain joins the chain, as an author would write it; one in an "or" stays a part', () => {
    const chained = build(program('ABC', `${recommendation('X')}root "R" when "A holds" and "B holds" { step "S" when "A holds" or "C holds" { recommend "X" } }
`));
    const byHand = build(program('ABC', `define "R": "In scope" and "A holds" and "B holds"
define "S": "R" and ("A holds" or "C holds")
${recommendation('X', { indicated: 'indicated when "S"' })}`));
    expect([...chained.errors, ...byHand.errors]).toEqual([]);
    expect(withoutLocations(byId(chained.lowered.declarations))).toEqual(withoutLocations(byId(byHand.lowered.declarations)));
  });
  it('every part of a made rule keeps the position of the clause it came from', () => {
    const root2 = a.lowered.declarations.find((d) => d.id === 'Root 2') as unknown as { expr: { args: { location: string }[] }; location: string };
    const line = routed.split('\n').findIndex((l) => l.startsWith('root "Root 2"')) + 1;
    // The root, its name (for "the plan applies"), the condition after `when`, and the `stop when` clause.
    expect([root2.location, ...root2.expr.args.map((part) => part.location)]).toEqual([`x.ppl:${line}:1`, `x.ppl:${line}:6`, `x.ppl:${line}:20`, `x.ppl:${line}:32`]);
  });
});

describe('P2.7a order is free (TS2; R-SHAPE-4)', () => {
  const statements = [
    'applicability "In scope": true\n',
    ...[...'ABCF'].map(fact),
    recommendation('X'),
    recommendation('Y', { excluded: 'excluded when "C holds"', overrides: 'overrides "X"' }),
  ];
  // What each node holds, shuffled as well: stops, recommend lines and steps.
  const root1 = ['stop when "F holds"', 'recommend "X"', 'step "S1" when "B holds" { recommend "Y" }', 'step "S2" when "C holds" { recommend "X" }'];
  const root2 = ['recommend "Y"', 'stop when "C holds" and "F holds"'];
  const source = (next: () => number) =>
    `${HEADER}${VALUE_SET}${shuffled([...statements, `root "R1" when "A holds" { ${shuffled(root1, next).join(' ')} }\n`, `root "R2" when "B holds" { ${shuffled(root2, next).join(' ')} }\n`], next).join('')}`;
  it('300 shuffles of the statements and of what each node holds give the same program and the same results', () => {
    const first = build(source(() => 0.999));
    expect(first.errors).toEqual([]);
    const all = cases(['A', 'B', 'C', 'F']);
    const expected = all.map((answers) => run(first.pkg, answers));
    const next = random(7);
    const texts = new Set<string>();
    for (let i = 0; i < 300; i += 1) {
      const text = source(next);
      texts.add(text);
      const other = build(text);
      expect(other.errors).toEqual([]);
      // Stops stand in written order inside one rule, so the rules are compared by what they give, on every case.
      const sortKeys = (out: Record<string, unknown>) => Object.fromEntries(Object.entries(out).sort(([x], [y]) => (x < y ? -1 : 1)));
      all.forEach((answers, n) => expect(sortKeys(run(other.pkg, answers))).toEqual(sortKeys(expected[n]!)));
    }
    expect(texts.size).toBeGreaterThan(290);
  });
});

describe('P2.7a flat programs are untouched (TS11; R-SHAPE-28)', () => {
  it.each([
    ['schematic.ppl', 'try/programs/schematic.ppl.json'],
    ['gerd-synthetic.ppl', 'try/gerd/synthetic.ppl.json'],
    ['gerd-preview.ppl', 'try/gerd/source-preview.ppl.json'],
    // The UTI draft is left to P2.10: its JSON has an "all" of one part, which text writes as that part alone.
    ['r6-gerd-education.ppl', '../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/gerd-education.companion.ppl.json'],
  ])('%s gives the declarations the JSON compiler gives, and no made rule', (textFile, jsonFile) => {
    const json = experimentalCompilePreview(JSON.parse(readFileSync(join(LIB, jsonFile), 'utf8')) as JsonValue);
    if (json.outcome !== 'PreviewPackage') throw new Error('the JSON program must compile as a preview');
    const text = build(readFileSync(join(LIB, 'src/__tests__/programs', textFile), 'utf8'));
    expect([...text.errors, ...text.warnings]).toEqual([]);
    expect(withoutLocations(byId(text.lowered.declarations))).toEqual(withoutLocations(byId(json.package.declarations)));
  });
});

describe('P2.7a a rationale and citations on a node change no result (TS13, first half; R-SHAPE-5a, R-SHAPE-30)', () => {
  const CITATION = `citation "C" file 'f.md' sha256 '${'a'.repeat(64)}' lines 1 to 9\ncitation "C2" file 'g.md' sha256 '${'b'.repeat(64)}' lines 1 to 9\n`;
  const source = (node: string, stop: string) =>
    program('ABF', `${CITATION}${recommendation('X')}root "R" when "A holds"${node} { stop when "F holds"${stop} step "S" when "B holds" { recommend "X" } }\n`);
  const plain = build(source('', ''));
  const variants = [
    source(" rationale 'Why this root is here' cites \"C\"", ''),
    source(' cites "C", "C2"', " rationale 'Why it stops' cites \"C2\""),
    source(" rationale 'Other words'", ' cites "C"'),
  ].map(build);
  it('all compile', () => expect([plain, ...variants].flatMap((v) => v.errors)).toEqual([]));
  it('every result is equal, on every case', () => {
    for (const answers of cases(['A', 'B', 'F'])) for (const variant of variants) expect(run(variant.pkg, answers)).toEqual(run(plain.pkg, answers));
  });
  it('every evidence contract, and so every contract digest, is equal; so is everything but the citation list', () => {
    const strip = (v: ReturnType<typeof build>) => withoutLocations(v.lowered.declarations.map((d) => (d.id === 'R' ? { ...d, cites: [] } : d)));
    for (const variant of variants) expect(strip(variant)).toEqual(strip(plain));
  });
  it('the made rule keeps the citations of its node and of its stops, each once', () => {
    const cites = (v: ReturnType<typeof build>) => (v.lowered.declarations.find((d) => d.id === 'R') as unknown as { cites: string[] }).cites;
    expect([plain, ...variants].map(cites)).toEqual([[], ['C'], ['C', 'C2'], ['C']]);
  });
});

describe('P2.7a what is refused about routes, each by its smallest example (7.7, R-SHAPE-21, R-SHAPE-25)', () => {
  const errorsOf = (rest: string) => build(program('A', rest));
  it('ROUTE_REACHES_NOTHING: a node with no "recommend" in it or inside it; only the outermost is reported', () => {
    const { errors } = errorsOf(`${recommendation('X')}root "R" when "A holds" { recommend "X" step "S" when "A holds" { step "S2" when "A holds" { } } }\nroot "R2" when "A holds" { }\n`);
    expect(errors).toEqual([
      `ROUTE_REACHES_NOTHING 18:46 [S] The step "S" leads to no recommendation: there is no 'recommend' in it or in anything inside it. Add one, or remove the step.`,
      `ROUTE_REACHES_NOTHING 19:6 [R2] The root "R2" leads to no recommendation: there is no 'recommend' in it or in anything inside it. Add one, or remove the root.`,
    ]);
  });
  it('ROUTE_REACHES_NOTHING is not said of a group, but of a root inside it', () => {
    expect(errorsOf(`group "G" { root "R" when "A holds" { } }\n`).errors.map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['ROUTE_REACHES_NOTHING 17:18 [R]']);
  });
  it('RECOMMENDATION_NOT_REACHED: indicated by routes, and no route names it', () => {
    expect(errorsOf(recommendation('X')).errors).toEqual([
      `RECOMMENDATION_NOT_REACHED 17:74 [X] "X" is indicated by routes, and no route leads to it. Write recommend "X" in a root or a step, or give it a condition with 'indicated when'.`,
    ]);
  });
  it('RECOMMENDATION_FLAT_AND_ROUTED: a route leads to a recommendation written with "indicated when"', () => {
    const { errors, lowered } = errorsOf(`${recommendation('X', { indicated: 'indicated when "A holds"' })}root "R" when "A holds" { recommend "X" }\n`);
    expect(errors).toEqual([
      `RECOMMENDATION_FLAT_AND_ROUTED 18:37 [R] "X" is written with 'indicated when', so no route can lead to it. Write 'indicated by routes' on it, and give its present condition a root of its own.`,
    ]);
    expect(lowered.diagnostics[0]!.related!.start).toMatchObject({ line: 17, column: 74 });
  });
  it('MERGE_NOT_AT_RECOMMENDATION: "recommend" names something that is not a recommendation', () => {
    const { errors } = errorsOf(`${recommendation('X')}root "R" when "A holds" { recommend "X" step "S" when "A holds" { recommend "R" recommend "A holds" } }\n`);
    expect(errors).toEqual([
      `MERGE_NOT_AT_RECOMMENDATION 18:77 [S] 'recommend' names a recommendation, and "R" is not one. Routes come together only at a recommendation.`,
      `MERGE_NOT_AT_RECOMMENDATION 18:91 [S] 'recommend' names a recommendation, and "A holds" is not one. Routes come together only at a recommendation.`,
    ]);
  });
  it('a "recommend" that names nothing is an undefined reference, once', () => {
    expect(errorsOf(`root "R" when "A holds" { recommend "Nope" }\n`).errors.map((e) => e.split(' ')[0])).toEqual(['UNDEFINED_REFERENCE']);
  });
  it("a 'stop' or a 'recommend' written straight in a group inside a node is refused, and nothing is made of it", () => {
    const stop = errorsOf(`${recommendation('X')}root "R" when "A holds" { group "G" { stop when "A holds" step "S" when "A holds" { recommend "X" } } }\n`);
    expect(stop.errors.map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['SYNTAX_ERROR 18:39 [G]']);
    expect(stop.errors[0]).toContain(`'stop' belongs straight inside a root, a step or an option. The group "G" is only a label around nodes`);
    const line = errorsOf(`${recommendation('X')}root "R" when "A holds" { group "G" { recommend "X" } }\n`);
    expect(line.errors.map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['SYNTAX_ERROR 18:39 [G]']);
    expect(line.lowered.declarations.filter((d) => d.kind === 'Recommendation')).toEqual([]);
    // Reached also from a real node: still nothing is made from the other route alone.
    const both = errorsOf(`${recommendation('X')}root "R" when "A holds" { recommend "X" group "G" { recommend "X" } }\n`);
    expect(both.errors.map((e) => e.split(' ')[0])).toEqual(['SYNTAX_ERROR']);
    expect(both.lowered.declarations.filter((d) => d.kind === 'Recommendation')).toEqual([]);
  });
  it('DUPLICATE_ACTION: of three with one action, the second and the third each name the first', () => {
    const flat = (name: string) => recommendation(name, { indicated: 'indicated when "A holds"', action: "action education 'same'" });
    expect(errorsOf(`${flat('X')}${flat('Y')}${flat('Z')}`).errors.map((e) => e.split(' ').slice(2, 6).join(' '))).toEqual(['[X] "X" and "X"', '[Y] "Y" and "X"', '[Z] "Z" and "X"'].slice(1));
  });
  it('an overridden recommendation is left out when the overriding one did not compile', () => {
    const { errors, lowered } = errorsOf(`${recommendation('Over', { indicated: 'indicated when "Nope"', overrides: 'overrides "Under"' })}${recommendation('Under', { indicated: 'indicated when "A holds"' })}`);
    expect(errors.map((e) => e.split(' ')[0])).toEqual(['UNDEFINED_REFERENCE']);
    expect(lowered.declarations.filter((d) => d.kind === 'Recommendation')).toEqual([]);
  });
  it('the loop search visits each recommendation once: 40, each overriding all later ones, are checked at once', () => {
    const names = Array.from({ length: 40 }, (_, i) => `N${String(i).padStart(2, '0')}`);
    const text = names.map((name, i) => recommendation(name, { indicated: 'indicated when "A holds"', ...(i < 39 ? { overrides: `overrides ${names.slice(i + 1).map((n) => `"${n}"`).join(', ')}` } : {}) })).join('');
    const started = Date.now();
    expect(errorsOf(text).errors).toEqual([]);
    expect(Date.now() - started).toBeLessThan(30000); // Only to catch a hang: the old search would not finish.
  });
  it('DUPLICATE_ACTION: the same action, word for word, under two names', () => {
    const { errors, warnings } = errorsOf(`${recommendation('X', { indicated: 'indicated when "A holds"' })}${recommendation('Y', { indicated: 'indicated when "A holds"', action: "action education 'X text'" })}`);
    expect(errors).toEqual([`DUPLICATE_ACTION 18:20 [Y] "Y" and "X" have the same action, word for word. One action is one recommendation: join them, and give each reason for it a route of its own.`]);
    expect(warnings).toEqual([]);
  });
  it('SIMILAR_ACTION: a warning when only capital letters or spacing differ, and the program still compiles', () => {
    const { errors, warnings, lowered } = errorsOf(`${recommendation('X', { indicated: 'indicated when "A holds"' })}${recommendation('Y', { indicated: 'indicated when "A holds"', action: "action education ' x  TEXT'" })}`);
    expect(errors).toEqual([]);
    expect(warnings).toEqual([`SIMILAR_ACTION 18:20 [Y] "Y" and "X" have the same action but for capital letters or spacing. If they are one action, join them. If not, make the wording differ plainly.`]);
    expect(lowered.declarations.filter((d) => d.kind === 'Recommendation')).toHaveLength(2);
  });
  it('actions that differ in a word are two actions', () => {
    const { errors, warnings } = errorsOf(`${recommendation('X', { indicated: 'indicated when "A holds"' })}${recommendation('Y', { indicated: 'indicated when "A holds"' })}`);
    expect([...errors, ...warnings]).toEqual([]);
  });
});

describe('P2.7a overrides (R-OVR-1 to R-OVR-3, R-OVR-5)', () => {
  // "Give" overrides "Hold". "Give" stands when the plan applies, A holds, B holds and C does not.
  const give = recommendation('Give', { indicated: 'indicated when "A holds"', requires: 'requires "B holds"', excluded: 'excluded when "C holds"', overrides: 'overrides "Hold"' });
  const hold = recommendation('Hold', { indicated: 'indicated when "D holds"' });
  const { pkg, errors, lowered } = build(program('ABCD', `${hold}${give}`));
  const result = (answers: Record<string, Answer>) => disposition(run(pkg, { D: 'T', ...answers })['Hold']);
  it('compiles, and adds one exclusion to the overridden recommendation: "the overriding one stands"', () => {
    expect(errors).toEqual([]);
    expect(withoutLocations(lowered.declarations.find((d) => d.id === 'Hold'))).toMatchObject({
      exclusions: {
        kind: 'elements',
        elements: [{ form: 'all', args: [{ form: 'ref', target: 'In scope' }, { form: 'ref', target: 'A holds' }, { form: 'ref', target: 'B holds' }, { form: 'not', arg: { form: 'ref', target: 'C holds' } }] }],
      },
    });
    expect(withoutLocations(lowered.declarations.find((d) => d.id === 'Give'))).toMatchObject({ exclusions: { elements: [{ form: 'ref', target: 'C holds' }] } });
  });
  it('the exclusion is found at the name after "overrides"', () => {
    const element = (lowered.declarations.find((d) => d.id === 'Hold') as unknown as { exclusions: { elements: { location: string }[] } }).exclusions.elements[0]!;
    expect(element.location).toBe('x.ppl:48:225');
  });
  describe('each row of the table in R-OVR-2', () => {
    it('stands: the overridden one is withheld', () => expect(result({ A: 'T', B: 'T', C: 'F' })).toBe('Withheld EXCLUSION_ESTABLISHED'));
    it.each([
      ['its indication is false', { A: 'F', B: 'T', C: 'F' }],
      ['a requirement is false', { A: 'T', B: 'F', C: 'F' }],
      ['one of its own exclusions is true', { A: 'T', B: 'T', C: 'T' }],
      ['one part is false and the rest unknown', { A: 'U', B: 'F', C: 'U' }],
    ] as const)('does not stand, because %s: the overridden one is decided by its own conditions', (_, answers) => {
      expect(result(answers)).toBe('Proposed ELIGIBLE');
      expect(disposition(run(pkg, { D: 'F', ...answers })['Hold'])).toBe('NotApplicable NOT_INDICATED');
    });
    it.each([
      ['its indication', { A: 'U', B: 'T', C: 'F' }],
      ['a requirement', { A: 'T', B: 'U', C: 'F' }],
      ['one of its own exclusions', { A: 'T', B: 'T', C: 'U' }],
    ] as const)('cannot tell, because of %s: the overridden one is unresolved, with the causes of the overriding one', (_, answers) => {
      const out = run(pkg, { D: 'T', ...answers })['Hold'];
      expect(disposition(out)).toBe('Unresolved ELIGIBILITY_UNRESOLVED');
      expect(out.exclusions.decision).toEqual({ value: 'Unknown', causes: ['Missing'] });
    });
    it('an overridden recommendation that does not apply anyway stays not applicable', () => {
      expect(disposition(run(pkg, { D: 'F', A: 'T', B: 'T', C: 'F' })['Hold'])).toBe('NotApplicable NOT_INDICATED');
    });
    it.each([
      ['a condition', { indicated: 'indicated when undecided "U"' }, "undecided \"U\": Boolean explains 'Not decided.'\n"],
      ['its list of requirements', { requires: 'requires undecided list "U"' }, "undecided \"U\": Conditions explains 'Not decided.'\n"],
      ['its list of exclusions', { excluded: 'excluded when undecided list "U"' }, "undecided \"U\": Conditions explains 'Not decided.'\n"],
    ])('depends on an undecided item, in %s: the overridden one is undecided, naming the item', (_, clause, item) => {
      const undecided = build(program('ABCD', `${item}${hold}${recommendation('Give', { indicated: 'indicated when "A holds"', overrides: 'overrides "Hold"', ...clause })}`));
      expect(undecided.errors).toEqual([]);
      const markers = Object.fromEntries(undecided.pkg.markers.map((m) => [m.output, m.holes]));
      expect(markers).toMatchObject({ 'Hold.exclusions': ['U'], 'Hold.disposition': ['U'] });
      expect(markers['Hold.indication']).toBeUndefined();
      // The engine throws if its own markers differ from these.
      expect(run(undecided.pkg, { A: 'T', B: 'T', C: 'F', D: 'T' })['Hold'].disposition).toEqual({ marker: { holes: ['U'] } });
    });
  });
  it('an overriding recommendation reached by routes stands when a route is open', () => {
    const routed = build(program('ABD', `${hold}${recommendation('Give', { overrides: 'overrides "Hold"' })}root "R1" when "A holds" { recommend "Give" }\nroot "R2" when "B holds" { recommend "Give" }\n`));
    expect(routed.errors).toEqual([]);
    const held = (answers: Record<string, Answer>) => disposition(run(routed.pkg, { D: 'T', ...answers })['Hold']);
    expect([held({ A: 'F', B: 'T' }), held({ A: 'F', B: 'F' }), held({ A: 'F', B: 'U' })]).toEqual(['Withheld EXCLUSION_ESTABLISHED', 'Proposed ELIGIBLE', 'Unresolved ELIGIBILITY_UNRESOLVED']);
  });
  it('one recommendation may override several, and be named twice without a second exclusion', () => {
    const several = build(program('A', `${recommendation('P', { indicated: 'indicated when "A holds"' })}${recommendation('Q', { indicated: 'indicated when "A holds"' })}${recommendation('Top', { indicated: 'indicated when "A holds"', overrides: 'overrides "P", "Q"' })}`));
    expect(several.errors).toEqual([]);
    const out = run(several.pkg, { A: 'T' });
    expect(['P', 'Q', 'Top'].map((name) => disposition(out[name]))).toEqual(['Withheld EXCLUSION_ESTABLISHED', 'Withheld EXCLUSION_ESTABLISHED', 'Proposed ELIGIBLE']);
  });
  it('a chain of three proposes only the last: one that is itself overridden still overrides (R-OVR-3)', () => {
    const chain = build(
      program(
        'A',
        `${recommendation('First', { indicated: 'indicated when "A holds"' })}${recommendation('Second', { indicated: 'indicated when "A holds"', overrides: 'overrides "First"' })}${recommendation('Third', { indicated: 'indicated when "A holds"', overrides: 'overrides "Second"' })}`,
      ),
    );
    expect(chain.errors).toEqual([]);
    const out = run(chain.pkg, { A: 'T' });
    expect(['First', 'Second', 'Third'].map((name) => disposition(out[name]))).toEqual(['Withheld EXCLUSION_ESTABLISHED', 'Withheld EXCLUSION_ESTABLISHED', 'Proposed ELIGIBLE']);
  });
  it('the chain gives the same results whichever order it is written in', () => {
    const parts = [
      recommendation('First', { indicated: 'indicated when "A holds"' }),
      recommendation('Second', { indicated: 'indicated when "A holds"', overrides: 'overrides "First"' }),
      recommendation('Third', { indicated: 'indicated when "A holds"', overrides: 'overrides "Second"' }),
    ];
    for (const order of [[2, 1, 0], [1, 2, 0], [0, 2, 1], [2, 0, 1]]) {
      const chain = build(program('A', order.map((i) => parts[i]).join('')));
      const out = run(chain.pkg, { A: 'T' });
      expect(['First', 'Second', 'Third'].map((name) => disposition(out[name]))).toEqual(['Withheld EXCLUSION_ESTABLISHED', 'Withheld EXCLUSION_ESTABLISHED', 'Proposed ELIGIBLE']);
    }
  });
  it('OVERRIDE_LOOP: a chain that leads back to itself is listed, once', () => {
    const loop = build(
      program(
        'A',
        `${recommendation('First', { indicated: 'indicated when "A holds"', overrides: 'overrides "Third"' })}${recommendation('Second', { indicated: 'indicated when "A holds"', overrides: 'overrides "First"' })}${recommendation('Third', { indicated: 'indicated when "A holds"', overrides: 'overrides "Second"' })}${recommendation('Fourth', { indicated: 'indicated when "A holds"', overrides: 'overrides "First"' })}`,
      ),
    );
    expect(loop.errors).toEqual([
      `OVERRIDE_LOOP 17:217 [First] These overrides lead back to where they start: "First", which overrides "Third", which overrides "Second", which overrides "First". Each would set the others aside, so none could be offered. Remove one 'overrides'.`,
    ]);
    expect(loop.lowered.declarations.filter((d) => d.kind === 'Recommendation').map((d) => d.id)).toEqual(['Fourth']);
  });
  it('OVERRIDE_LOOP: a recommendation that overrides itself', () => {
    const self = build(program('A', recommendation('Only', { indicated: 'indicated when "A holds"', overrides: 'overrides "Only"' })));
    expect(self.errors.map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['OVERRIDE_LOOP 17:215 [Only]']);
  });
  it('an override of a recommendation whose exclusions are an undecided list is refused, not dropped', () => {
    const refused = build(
      program('A', `undecided "U": Conditions explains 'Not decided.'\n${recommendation('Low', { indicated: 'indicated when "A holds"', excluded: 'excluded when undecided list "U"' })}${recommendation('High', { indicated: 'indicated when "A holds"', overrides: 'overrides "Low"' })}`),
    );
    expect(refused.errors.map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['NOT_AVAILABLE_YET 19:215 [High]']);
    expect(refused.lowered.declarations.some((d) => d.id === 'Low')).toBe(false);
  });
  it('what "overrides" names must be a recommendation', () => {
    const wrong = build(program('A', recommendation('Only', { indicated: 'indicated when "A holds"', overrides: 'overrides "A holds"' })));
    expect(wrong.errors.map((e) => e.split(' ')[0])).toEqual(['TYPE_MISMATCH']);
  });

  it('for 5,000 random programs, no overridden recommendation is proposed while the overriding one is true or unknown', () => {
    const next = random(20261231);
    const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
    const FACTS = ['A', 'B', 'C', 'D'];
    const term = () => `${next() < 0.3 ? 'not ' : ''}"${pick(FACTS)} holds"`;
    const condition = () => (next() < 0.5 ? term() : `${term()} ${pick(['and', 'or'])} ${term()}`);
    // One or two conditions, about different facts: a list may not hold the same condition twice.
    const list = (word: string) => {
      if (next() < 0.4) return `${word} none`;
      const [first, second] = shuffled(FACTS, next);
      const sign = () => (next() < 0.3 ? 'not ' : '');
      return `${word} ${sign()}"${first} holds"${next() < 0.3 ? `, ${sign()}"${second} holds"` : ''}`;
    };
    const facts = FACTS.map(fact).join('');
    const seen = { withheldByOverride: 0, proposedBeside: 0, unknown: 0, overrides: 0 };
    for (let n = 0; n < 5000; n += 1) {
      const count = 2 + Math.floor(next() * 3);
      const clauses = Array.from({ length: count }, () => ({ indicated: `indicated when ${condition()}`, requires: list('requires'), excluded: list('excluded when') }));
      // A recommendation overrides only later ones, so there is no loop.
      const targets = clauses.map((_, i) => clauses.map((__, j) => j).filter((j) => j > i && next() < 0.5));
      const scoped = next() < 0.2;
      const source = (withOverrides: boolean) =>
        `${HEADER}${VALUE_SET}applicability "In scope": ${scoped ? '"Scope"' : 'true'}\n${facts}define "Scope": "A holds"\n` +
        clauses.map((c, i) => recommendation(`R${i}`, { ...c, ...(withOverrides && targets[i]!.length > 0 ? { overrides: `overrides ${targets[i]!.map((j) => `"R${j}"`).join(', ')}` } : {}) })).join('');
      const real = build(source(true));
      // The same program without any override says, for each recommendation, whether it stands on what was written.
      const bare = build(source(false));
      expect([...real.errors, ...bare.errors]).toEqual([]);
      const answers = Object.fromEntries(FACTS.map((f) => [f, pick(ANSWERS)]));
      const out = run(real.pkg, answers);
      const written = run(bare.pkg, answers);
      const stands = (i: number): string => {
        const parts = [value(written[`R${i}`].indication), value(written[`R${i}`].prerequisites), { True: 'False', False: 'True', Unknown: 'Unknown' }[value(written[`R${i}`].exclusions)]!];
        return parts.includes('False') ? 'False' : parts.includes('Unknown') ? 'Unknown' : 'True';
      };
      for (let i = 0; i < count; i += 1) {
        const overriding = clauses.map((_, k) => k).filter((k) => targets[k]!.includes(i));
        const over = overriding.map(stands);
        const got = out[`R${i}`].disposition.value;
        seen.overrides += overriding.length;
        if (over.some((s) => s !== 'False')) {
          expect(got).not.toBe('Proposed');
          if (over.includes('True') && value(written[`R${i}`].indication) !== 'False') {
            expect(got).toBe('Withheld');
            seen.withheldByOverride += written[`R${i}`].disposition.value === 'Proposed' ? 1 : 0;
          } else seen.unknown += 1;
        } else {
          // No overriding recommendation stands: the result is the one its own conditions give.
          expect(out[`R${i}`].disposition).toEqual(written[`R${i}`].disposition);
          seen.proposedBeside += overriding.length > 0 && got === 'Proposed' ? 1 : 0;
        }
      }
    }
    // The run met each kind of case many times; otherwise it would prove little.
    expect(seen.overrides).toBeGreaterThan(3000);
    expect(seen.withheldByOverride).toBeGreaterThan(100);
    expect(seen.proposedBeside).toBeGreaterThan(100);
    expect(seen.unknown).toBeGreaterThan(100);
  }, 300000);
});
