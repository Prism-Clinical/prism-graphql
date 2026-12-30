import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseProgram } from '../../text/parse';
import type { Span } from '../../text/span';
import type { RouteNode, SequenceNode } from '../../text/tree';

const routes = readFileSync(join(__dirname, '../programs/routes.ppl'), 'utf8');
const HEADER = "ppl 2\nlibrary X version '1'\n";
const parse = (body: string) => parseProgram(HEADER + body, 'x.ppl');
/** Diagnostics of a program body as `CODE line:column message`, lines counted from the body's first line. */
const errors = (body: string) => parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column} ${d.message}`);
const codes = (body: string) => parse(body).diagnostics.map((d) => d.code);
const first = <T>(body: string) => parse(body).tree!.statements[0] as unknown as T;
/** A node with its spans left out, so that a shape is easy to read. */
const shape = (node: unknown) => JSON.parse(JSON.stringify(node, (key, value) => (key === 'span' ? undefined : value)));
const ref = (name: string) => ({ kind: 'reference', name: { value: name } });
const leaf = { rationale: null, cites: [], stops: [], recommends: [], children: [] };
const ROOT_INSIDE =
  "This root begins inside the braces of another root, step or option. If a closing '}' is missing before it, add it. A root belongs at the top level of the program; inside a root, step or option, write 'step'.";

/** Line and column of an offset in `source`. */
const position = (source: string, offset: number) => {
  const before = source.slice(0, offset).split('\n');
  return { line: before.length, column: [...before.at(-1)!].length + 1 };
};
const spanOf = (source: string, from: number, to: number): Span => ({ file: 'x.ppl', start: position(source, from), end: position(source, to) });
const find = (source: string, needle: string, from = 0) => {
  const at = source.indexOf(needle, from);
  if (at < 0) throw new Error(`not found: ${needle}`);
  return at;
};
/** The offset just after the brace that closes the first brace at or after `from`. Found by counting, not by the parser. */
const closing = (source: string, from: number) => {
  let depth = 0;
  for (let i = find(source, '{', from); i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    if (source[i] === '}' && (depth -= 1) === 0) return i + 1;
  }
  throw new Error('no closing brace');
};

/** What a node of the routes program should be, written by hand: kind, name, the text after `when`, and what it holds. */
type Outline = { kind: 'root' | 'step'; name: string; when: string; recommends?: string[]; stops?: string[]; children?: Outline[] };

const OUTLINE: Outline[] = [
  { kind: 'root', name: 'At 36 weeks', when: '"In screening window"', stops: ['"Prophylaxis without screening"'], recommends: ['Screen for GBS'] },
  {
    kind: 'root',
    name: 'In labor',
    when: '"In labor"',
    children: [
      { kind: 'step', name: 'No screening was needed', when: '"Prophylaxis without screening"', recommends: ['Give prophylaxis'] },
      {
        kind: 'step',
        name: 'Status known',
        when: '"GBS status is known"',
        children: [
          { kind: 'step', name: 'Positive', when: '"GBS positive"', recommends: ['Give prophylaxis'] },
          { kind: 'step', name: 'Negative', when: 'not "GBS positive"', recommends: ['No prophylaxis'] },
        ],
      },
      {
        kind: 'step',
        name: 'Status not known',
        when: 'not "GBS status is known"',
        children: [
          { kind: 'step', name: 'Risk factor', when: '"Has a risk factor"', recommends: ['Give prophylaxis'] },
          {
            kind: 'step',
            name: 'No risk factor',
            when: 'not "Has a risk factor"',
            recommends: ['Observe'],
            children: [{ kind: 'step', name: 'No NAAT yet', when: 'not "NAAT result is known"', recommends: ['Point-of-care PCR'] }],
          },
          {
            kind: 'step',
            name: 'Earlier colonization',
            when: '"Colonized in earlier pregnancy"',
            recommends: ['Discuss prophylaxis'],
            children: [{ kind: 'step', name: 'Enough alone', when: 'undecided "Earlier colonization alone"', recommends: ['Give prophylaxis'] }],
          },
        ],
      },
    ],
  },
];

/** Checks one node against its outline, with every span worked out from the text alone. */
function expectNode(node: RouteNode, outline: Outline, source: string): void {
  const start = find(source, `${outline.kind} "${outline.name}"`);
  const nameAt = find(source, `"${outline.name}"`, start);
  const whenAt = find(source, outline.when, nameAt + outline.name.length + 2);
  const at = (needle: string) => {
    const from = find(source, needle, whenAt);
    return spanOf(source, from, from + needle.length);
  };

  expect({ kind: node.kind, span: node.span, name: node.name }).toEqual({
    kind: outline.kind,
    span: spanOf(source, start, closing(source, start)),
    name: { span: spanOf(source, nameAt, nameAt + outline.name.length + 2), value: outline.name },
  });
  expect(node.when!.span).toEqual(spanOf(source, whenAt, whenAt + outline.when.length));
  const written = (text: string) => {
    const name = /"(.*)"/.exec(text)![1]!;
    const inner = text.startsWith('undecided') ? { kind: 'undecided', name: { value: name } } : ref(name);
    return text.startsWith('not') ? { kind: 'not', operand: ref(name) } : inner;
  };
  expect(shape(node.when)).toEqual(written(outline.when));

  expect(node.stops).toHaveLength(outline.stops?.length ?? 0);
  (outline.stops ?? []).forEach((stop, i) => {
    expect(node.stops[i]!.span).toEqual(at(`stop when ${stop}`));
    expect(node.stops[i]!.condition.span).toEqual(at(stop));
    expect(shape(node.stops[i])).toEqual({ condition: written(stop), rationale: null, cites: [] });
  });
  expect(node.recommends).toEqual(
    (outline.recommends ?? []).map((name) => {
      const span = at(`recommend "${name}"`);
      return { span, name: { span: { ...span, start: { ...span.start, column: span.start.column + 'recommend '.length } }, value: name } };
    }),
  );
  expect(node.children).toHaveLength(outline.children?.length ?? 0);
  (outline.children ?? []).forEach((child, i) => expectNode(node.children[i]!, child, source));
}

describe('the routes program of the hand trial', () => {
  const { tree, diagnostics } = parseProgram(routes, 'x.ppl');

  it('gives a full tree with exact spans', () => {
    expect(diagnostics).toEqual([]);
    expect(tree!.statements).toHaveLength(2);
    tree!.statements.forEach((root, i) => expectNode(root as RouteNode, OUTLINE[i]!, routes));
  });

  it('has these spans for its first root, written out', () => {
    expect(tree!.statements[0]).toEqual({
      kind: 'root',
      span: { file: 'x.ppl', start: { line: 7, column: 1 }, end: { line: 10, column: 2 } },
      name: { span: { file: 'x.ppl', start: { line: 7, column: 6 }, end: { line: 7, column: 19 } }, value: 'At 36 weeks' },
      when: {
        kind: 'reference',
        span: { file: 'x.ppl', start: { line: 7, column: 25 }, end: { line: 7, column: 46 } },
        name: { span: { file: 'x.ppl', start: { line: 7, column: 25 }, end: { line: 7, column: 46 } }, value: 'In screening window' },
      },
      rationale: null,
      cites: [],
      stops: [
        {
          span: { file: 'x.ppl', start: { line: 8, column: 3 }, end: { line: 8, column: 44 } },
          condition: {
            kind: 'reference',
            span: { file: 'x.ppl', start: { line: 8, column: 13 }, end: { line: 8, column: 44 } },
            name: { span: { file: 'x.ppl', start: { line: 8, column: 13 }, end: { line: 8, column: 44 } }, value: 'Prophylaxis without screening' },
          },
          rationale: null,
          cites: [],
        },
      ],
      recommends: [
        {
          span: { file: 'x.ppl', start: { line: 9, column: 3 }, end: { line: 9, column: 29 } },
          name: { span: { file: 'x.ppl', start: { line: 9, column: 13 }, end: { line: 9, column: 29 } }, value: 'Screen for GBS' },
        },
      ],
      children: [],
    });
    expect(tree!.span.end).toEqual({ line: 28, column: 2 });
  });
});

describe('nodes', () => {
  it('reads a choice with its options, a group, and a stop with its rationale and cites', () => {
    const body = [
      'root "R" when "A" {',
      '  group "Part two" {',
      '    choice "C" one of {',
      '      option "P" when "B" { recommend "Y" }',
      '      option "Q" when "C holds" and not "B" { recommend "Z" stop when "F" }',
      '    }',
      '  }',
      '  stop when "F" or "G"',
      "    rationale 'why'",
      '    cites "C1", "C2"',
      '  stop when "H"',
      '  recommend "X"',
      '  recommend "Y"',
      '}',
      '',
    ].join('\n');
    expect(errors(body)).toEqual([]);
    const root = first<RouteNode>(body);
    expect(shape(root)).toEqual({
      kind: 'root',
      name: { value: 'R' },
      when: ref('A'),
      rationale: null,
      cites: [],
      stops: [
        { condition: { kind: 'or', parts: [ref('F'), ref('G')] }, rationale: { value: 'why' }, cites: [{ value: 'C1' }, { value: 'C2' }] },
        { condition: ref('H'), rationale: null, cites: [] },
      ],
      recommends: [{ name: { value: 'X' } }, { name: { value: 'Y' } }],
      children: [
        {
          kind: 'group',
          name: { value: 'Part two' },
          when: null,
          rationale: null,
          cites: [],
          stops: [],
          recommends: [],
          children: [
            {
              kind: 'choice',
              name: { value: 'C' },
              when: null,
              rationale: null,
              cites: [],
              stops: [],
              recommends: [],
              children: [
                { ...leaf, kind: 'option', name: { value: 'P' }, when: ref('B'), recommends: [{ name: { value: 'Y' } }] },
                {
                  ...leaf,
                  kind: 'option',
                  name: { value: 'Q' },
                  when: { kind: 'and', parts: [ref('C holds'), { kind: 'not', operand: ref('B') }] },
                  stops: [{ condition: ref('F'), rationale: null, cites: [] }],
                  recommends: [{ name: { value: 'Z' } }],
                },
              ],
            },
          ],
        },
      ],
    });
    const [group] = root.children;
    expect(group!.span).toMatchObject({ start: { line: 4, column: 3 }, end: { line: 9, column: 4 } });
    expect(group!.children[0]!.span).toMatchObject({ start: { line: 5, column: 5 }, end: { line: 8, column: 6 } });
    expect(group!.children[0]!.children[1]!.span).toMatchObject({ start: { line: 7, column: 7 }, end: { line: 7, column: 76 } });
    // A stop ends at its last cites.
    expect(root.stops[0]!.span).toMatchObject({ start: { line: 10, column: 3 }, end: { line: 12, column: 21 } });
  });

  it('reads the rationale and cites of each kind of node, before its opening brace, in either order (R-SHAPE-30)', () => {
    const body = [
      'group "Top" cites "C0"',
      "  rationale 'why top'",
      '{',
      '  root "R" when "A"',
      '    cites "C1", "C2"',
      "    rationale 'why root'",
      '  {',
      "    step \"S\" when not \"B\" rationale 'why step' cites \"C3\" { recommend \"X\" }",
      "    group \"G\" rationale 'why group' { }",
      '    choice "C" one of cites "C4" {',
      "      option \"P\" when \"B\" rationale 'why P' { }",
      '      option "Q" when "C" cites "C5" { }',
      '    }',
      "    stop when \"F\" rationale 'why stop'",
      '  }',
      '}',
      '',
    ].join('\n');
    expect(errors(body)).toEqual([]);
    const top = first<RouteNode>(body);
    const [root] = top.children;
    const [step, group, choice] = root!.children;
    const notes = (node: RouteNode) => [node.kind, node.rationale?.value ?? null, node.cites.map((c) => c.value)];
    expect([top, root!, step!, group!, choice!, ...choice!.children].map(notes)).toEqual([
      ['group', 'why top', ['C0']],
      ['root', 'why root', ['C1', 'C2']],
      ['step', 'why step', ['C3']],
      ['group', 'why group', []],
      ['choice', null, ['C4']],
      ['option', 'why P', []],
      ['option', null, ['C5']],
    ]);
    // The stop keeps its own rationale; it is not the root's.
    expect(root!.stops[0]!.rationale!.value).toBe('why stop');
    expect(root!.rationale!.span).toMatchObject({ start: { line: 8, column: 15 }, end: { line: 8, column: 25 } });
    expect(root!.cites[1]!.span).toMatchObject({ start: { line: 7, column: 17 }, end: { line: 7, column: 21 } });
    expect(root!.span).toMatchObject({ start: { line: 6, column: 3 }, end: { line: 17, column: 4 } });
    expect(step!.when!.span).toMatchObject({ start: { line: 10, column: 19 }, end: { line: 10, column: 26 } });
  });

  const KINDS = {
    root: (notes: string) => `root "N" when "A" ${notes} { }\n`,
    step: (notes: string) => `root "R" when "A" { step "N" when "A" ${notes} { } }\n`,
    option: (notes: string) => `root "R" when "A" { choice "C" one of { option "N" when "A" ${notes} { } option "Q" when "B" { } } }\n`,
    choice: (notes: string) => `root "R" when "A" { choice "N" one of ${notes} { option "P" when "A" { } option "Q" when "B" { } } }\n`,
    group: (notes: string) => `root "R" when "A" { group "N" ${notes} { } }\n`,
    'group of roots': (notes: string) => `group "N" ${notes} { }\n`,
  };
  const FORMS: [string, string | null, string[]][] = [
    ["rationale 'why'", 'why', []],
    ['cites "C1", "C2"', null, ['C1', 'C2']],
    ["rationale 'why' cites \"C1\", \"C2\"", 'why', ['C1', 'C2']],
    ["cites \"C1\", \"C2\" rationale 'why'", 'why', ['C1', 'C2']],
  ];
  const cases = Object.entries(KINDS).flatMap(([kind, write]) => FORMS.map(([notes, rationale, cites]) => [kind, notes, write(notes), rationale, cites] as const));

  it.each(cases)('gives a %s with %s its exact nodes [NS]', (kind, notes, body, rationale, cites) => {
    expect(errors(body)).toEqual([]);
    const source = HEADER + body;
    const named = (node: RouteNode): RouteNode | undefined => (node.name.value === 'N' ? node : node.children.map(named).find(Boolean));
    const node = named(first<RouteNode>(body))!;
    expect(node.kind).toBe(kind.split(' ')[0]);
    const at = (needle: string): Span => {
      const from = find(source, needle, find(source, notes));
      return spanOf(source, from, from + needle.length);
    };
    expect(node.rationale).toEqual(rationale === null ? null : { span: at(`'${rationale}'`), value: rationale });
    expect(node.cites).toEqual(cites.map((name) => ({ span: at(`"${name}"`), value: name })));
    // The node runs from its first word to its closing brace, whatever is written before the brace.
    const start = find(source, `${kind.split(' ')[0]} "N"`);
    expect(node.span).toEqual(spanOf(source, start, closing(source, start)));
  });

  it('gives the cites of the R-SHAPE-5a example to the step and to the stop [NS]', () => {
    const body = [
      'root "R" when "A" {',
      '  step "Status not known" when not "Status is known"',
      '    cites "Source plan"',
      "    rationale 'Why this branch exists'",
      '  {',
      '    stop when "F holds"',
      '      cites "Another source"',
      '    recommend "Advice X"',
      '  }',
      '}',
      '',
    ].join('\n');
    expect(errors(body)).toEqual([]);
    const [step] = first<RouteNode>(body).children;
    expect(shape(step)).toEqual({
      kind: 'step',
      name: { value: 'Status not known' },
      when: { kind: 'not', operand: ref('Status is known') },
      rationale: { value: 'Why this branch exists' },
      cites: [{ value: 'Source plan' }],
      stops: [{ condition: ref('F holds'), rationale: null, cites: [{ value: 'Another source' }] }],
      recommends: [{ name: { value: 'Advice X' } }],
      children: [],
    });
    expect(step!.cites[0]!.span).toMatchObject({ start: { line: 5, column: 11 }, end: { line: 5, column: 24 } });
    expect(step!.stops[0]!.cites[0]!.span).toMatchObject({ start: { line: 9, column: 13 }, end: { line: 9, column: 29 } });
  });

  it('gives one error for cites before when, first inside the braces, and after a recommend line [NS]', () => {
    expect(errors('root "R" cites "C" when "A" { }\n')).toEqual(["SYNTAX_ERROR 1:10 Expected 'when' after \"R\", but found 'cites'."]);
    expect(errors('root "R" when "A" { step "S" cites "C" when "B" { } }\n')).toEqual(["SYNTAX_ERROR 1:30 Expected 'when' after \"S\", but found 'cites'."]);
    expect(errors('root "R" when "A" {\n  cites "C"\n  recommend "X"\n}\nroot "Next" when "B" { }\n')).toEqual(["SYNTAX_ERROR 2:3 Expected '}' after '{', but found 'cites'."]);
    expect(errors('root "R" when "A" {\n  recommend "X"\n    cites "C"\n  step "S" when "B" { }\n}\nroot "Next" when "B" { }\n')).toEqual([
      "SYNTAX_ERROR 3:5 Expected '}' after \"X\", but found 'cites'.",
    ]);
  });

  it('still reads the next root after an unclosed node with a cites [NS]', () => {
    const body = 'root "One" when "A"\n  cites "C"\n{\n  step "S" when "B" cites "D" {\n    recommend "X"\n}\nroot "Two" when {\n}\n';
    expect(parse(body).diagnostics.map((d) => [d.rule, d.span.start.line - 2, d.message.slice(0, 24)])).toEqual([
      ['Two', 7, 'This root begins inside '],
      ['Two', 7, 'Expected a condition aft'],
    ]);
  });

  it('takes each of rationale and cites once on a node, and none on a recommend line or inside the braces', () => {
    expect(errors("root \"R\" when \"A\" rationale 'a'\n  rationale 'b'\n{ }\n")).toEqual(["REPEATED_CLAUSE 2:3 'rationale' is written twice for this root. The first is on line 3."]);
    expect(parse("root \"R\" when \"A\" rationale 'a'\n  rationale 'b'\n{ }\n").diagnostics[0]!.related).toMatchObject({ start: { line: 3, column: 19 }, end: { line: 3, column: 32 } });
    expect(errors('root "R" when "A" {\n  step "S" when "B" cites "C"\n    cites "D"\n  { }\n}\n')).toEqual(["REPEATED_CLAUSE 3:5 'cites' is written twice for this step. The first is on line 4."]);
    expect(codes('root "R" when "A" { step "S" when "B" cites "C" cites "D" { } }\n')).toEqual(['REPEATED_CLAUSE']);
    expect(codes('root "R" when "A" { choice "C" one of cites "C" cites "D" { option "P" when "B" { } option "Q" when "B" { } } }\n')).toEqual(['REPEATED_CLAUSE']);
    expect(codes('group "G" cites "C" cites "D" { }\n')).toEqual(['REPEATED_CLAUSE']);
    expect(errors("root \"R\" when \"A\" { recommend \"X\" rationale 'no' }\n")).toEqual(["SYNTAX_ERROR 1:35 Expected '}' after \"X\", but found 'rationale'."]);
    expect(codes("root \"R\" when \"A\" { rationale 'inside' }\n")).toEqual(['SYNTAX_ERROR']);
    expect(codes("root \"R\" rationale 'early' when \"A\" { }\n")).toEqual(['SYNTAX_ERROR']);
    expect(codes("root \"R\" when \"A\" { choice \"C\" rationale 'early' one of { } }\n")).toEqual(['SYNTAX_ERROR']);
  });

  it('reads an empty root, and a root that applies whenever the plan does', () => {
    expect(shape(first<RouteNode>('root "R" when true { }\n'))).toEqual({ ...leaf, kind: 'root', name: { value: 'R' }, when: { kind: 'literal', value: true } });
  });

  it('reads a group of roots at the top level', () => {
    const body = 'group "Labor" {\n  root "A" when "X" { recommend "R" }\n  group "Inner" { root "B" when "Y" { } }\n}\n';
    expect(errors(body)).toEqual([]);
    const group = first<RouteNode>(body);
    expect(shape(group)).toEqual({
      ...leaf,
      kind: 'group',
      name: { value: 'Labor' },
      when: null,
      children: [
        { ...leaf, kind: 'root', name: { value: 'A' }, when: ref('X'), recommends: [{ name: { value: 'R' } }] },
        { ...leaf, kind: 'group', name: { value: 'Inner' }, when: null, children: [{ ...leaf, kind: 'root', name: { value: 'B' }, when: ref('Y') }] },
      ],
    });
    expect(group.span).toMatchObject({ start: { line: 3, column: 1 }, end: { line: 6, column: 2 } });
  });

  it('reports two recommend lines for one recommendation in one node (R-SHAPE-5)', () => {
    const body = 'root "R" when "A" {\n  recommend "X"\n  step "S" when "B" { recommend "X" }\n  recommend "Y"\n  recommend "X"\n}\n';
    const { diagnostics } = parse(body);
    expect(errors(body)).toEqual([`REPEATED_CLAUSE 5:3 'recommend "X"' is written twice for this node. The first is on line 4.`]);
    expect(diagnostics[0]).toMatchObject({ rule: 'R', related: { start: { line: 4, column: 3 }, end: { line: 4, column: 16 } } });
    expect(errors('root "R" when "A" { step "S" when "B" { recommend "X" recommend "X" } }\n')).toEqual([
      `REPEATED_CLAUSE 1:55 'recommend "X"' is written twice for this node. The first is on line 3.`,
    ]);
    // The same recommendation in two nodes is two routes.
    expect(errors('root "R" when "A" { recommend "X" step "S" when "B" { recommend "X" } }\nroot "T" when "A" { recommend "X" }\n')).toEqual([]);
  });

  it('reports a rationale written twice on one stop', () => {
    expect(codes("root \"R\" when \"A\" { stop when \"F\" rationale 'a' rationale 'b' }\n")).toEqual(['REPEATED_CLAUSE']);
  });

  it.each([
    ['root', 'root "R" { }\n', 10],
    ['step', 'root "R" when "A" { step "S" { } }\n', 30],
    ['option', 'root "R" when "A" { choice "C" one of { option "P" { } option "Q" when "B" { } } }\n', 52],
  ])('is an error to leave out when on a %s', (_kind, body, column) => {
    expect(errors(body)).toEqual([`SYNTAX_ERROR 1:${column} Expected 'when' after ${/"[A-Z]"(?= \{ \})/.exec(body)![0]}, but found '{'.`]);
  });

  it('needs two options in a choice', () => {
    const choice = (options: string) => `root "R" when "A" {\n  choice "C" one of { ${options} }\n}\n`;
    const option = (name: string) => `option "${name}" when "B" { }`;
    expect(errors(choice(option('P')))).toEqual(['CHOICE_TOO_FEW_OPTIONS 2:3 A choice needs two options or more, and "C" has one. For one route, write a step.']);
    expect(errors(choice(''))).toEqual(['CHOICE_TOO_FEW_OPTIONS 2:3 A choice needs two options or more, and "C" has none. For one route, write a step.']);
    expect(parse(choice(option('P'))).diagnostics[0]!.span.end).toEqual({ line: 4, column: 13 });
    expect(errors(choice(`${option('P')} ${option('Q')}`))).toEqual([]);
    expect(errors(choice(`${option('P')} ${option('Q')} ${option('S')}`))).toEqual([]);
  });

  it('says where a step and a root belong', () => {
    expect(errors('step "S" when "A" { }\n')).toEqual(["SYNTAX_ERROR 1:1 'step' belongs inside a root, a step or an option, between its braces."]);
    // After a root is closed, a step is at the top level again, and is a statement of its own.
    expect(parse('root "R" when "A" { }\nstep "S" when "A" { }\n').diagnostics.map((d) => [d.rule, d.span.start.line])).toEqual([['S', 4]]);
    expect(errors('define "D": true\nrecommend "X"\n')).toEqual(["SYNTAX_ERROR 2:1 'recommend' belongs inside a root, a step or an option, between its braces."]);
    expect(errors('root "R" when "A" {\n  root "Inner" when "B" { }\n}\n')).toEqual([
      `SYNTAX_ERROR 2:3 ${ROOT_INSIDE}`,
    ]);
    // One diagnostic, whatever follows the inner root inside the outer one.
    expect(errors('root "R" when "A" { step "S" when "B" { root "Inner" when "B" { } } }\n')).toEqual([`SYNTAX_ERROR 1:41 ${ROOT_INSIDE}`]);
    expect(errors('root "R" when "A" {\n  root "Inner" when "B" { }\n  recommend "X"\n  step "S" when "B" { stop when "F" }\n}\nroot "Next" when {\n}\n')).toEqual([
      `SYNTAX_ERROR 2:3 ${ROOT_INSIDE}`,
      "SYNTAX_ERROR 6:18 Expected a condition after 'when', but found '{'.",
    ]);
    // Inside a group of roots the parser finds it, with the same words.
    expect(errors('group "G" {\n  root "R" when "A" {\n    root "Inner" when "B" { }\n  }\n}\n')).toEqual([`SYNTAX_ERROR 3:5 ${ROOT_INSIDE}`]);
    expect(parse('group "G" {\n  root "R" when "A" {\n    root "Inner" when "B" { }\n  }\n}\n').diagnostics[0]!.rule).toBe('G');
    expect(errors('root "R" when "A" { option "P" when "B" { } }\n')).toEqual(['SYNTAX_ERROR 1:21 An option belongs inside a choice: choice "Name" one of { option … }.']);
    expect(errors('root "R" when "A" { choice "C" one of { step "S" when "B" { } } }\n')).toEqual([
      "SYNTAX_ERROR 1:41 'step' belongs inside a root, a step or an option, between its braces.",
    ]);
    expect(errors('group "G" { step "S" when "B" { } }\n')).toEqual(["SYNTAX_ERROR 1:13 'step' belongs inside a root, a step or an option, between its braces."]);
  });

  it('takes braces 64 deep and refuses 65', () => {
    const nested = (depth: number) =>
      `root "R" when "A" {${Array.from({ length: depth - 1 }, (_, i) => ` step "S${i}" when "A" {`).join('')} recommend "X"${' }'.repeat(depth)}\n`;
    const deep = parse(nested(64));
    expect(deep.diagnostics).toEqual([]);
    let node = deep.tree!.statements[0] as RouteNode;
    let depth = 1;
    while (node.children.length > 0) {
      node = node.children[0]!;
      depth += 1;
    }
    expect(depth).toBe(64);
    expect(node.recommends.map((r) => r.name.value)).toEqual(['X']);
    expect(codes(nested(65))).toEqual(['NESTING_TOO_DEEP']);
    expect(parse(nested(65)).tree).toBeNull();
  });

  it.each([
    ['restate', 'root "R" when "A" {\n  restate "Fact A"\n    admit episode same\n}\n', '2:3', "'restate' is not available yet. Until it is, give the two facts two names."],
    [
      'all of',
      'root "R" when "A" {\n  choice "C" all of { option "P" when "B" { } }\n}\n',
      '2:14',
      "'all of' is not available yet. A choice is written 'one of'; for options that do not exclude each other, write steps.",
    ],
    [
      'any of',
      'root "R" when "A" {\n  choice "C" any of { option "P" when "B" { } }\n}\n',
      '2:14',
      "'any of' is not available yet. A choice is written 'one of'; for options that do not exclude each other, write steps.",
    ],
    [
      'again when',
      "recommendation \"X\"\n  action education 'x'\n  again when \"A\"\n",
      '3:3',
      "'again when' is not available yet. A recommendation cannot say when it is due again.",
    ],
  ])('says that %s is not available yet, at the word', (word, body, at, message) => {
    const { tree, diagnostics } = parse(body);
    expect(tree).toBeNull();
    expect(errors(body)).toEqual([`NOT_AVAILABLE_YET ${at} ${message}`]);
    expect(diagnostics[0]!.span.end.column - diagnostics[0]!.span.start.column).toBe(word.split(' ')[0]!.length);
  });

  it('keeps reading the next root after an error inside one', () => {
    const good = 'root "Two" when "B" {\n  recommend "X"\n}\n';
    expect(errors(`root "One" when "A" {\n  recommend\n}\n${good}`)).toEqual(['SYNTAX_ERROR 3:1 Expected a name after \'recommend\', but found \'}\'.']);
    expect(parse(`root "One" when "A" {\n  recommend\n}\n${good}`).diagnostics[0]!.rule).toBe('One');
    // The error in the second root is found too, so the second root was read.
    const two = parse(`root "One" when "A" {\n  recommend\n}\nroot "Two" when {\n}\n`).diagnostics;
    expect(two.map((d) => [d.rule, d.span.start.line])).toEqual([
      ['One', 5],
      ['Two', 6],
    ]);
  });

  it('gives one diagnostic for a step or a choice at the top level, whatever it holds', () => {
    const step = 'step "Status known" when "K" {\n  step "Positive" when "P" { recommend "Give" }\n  step "Negative" when not "P" { recommend "None" stop when "F" }\n}\n';
    expect(errors(step)).toEqual(["SYNTAX_ERROR 1:1 'step' belongs inside a root, a step or an option, between its braces."]);
    expect(errors('choice "C" one of {\n  option "P" when "B" { recommend "Y" }\n  option "Q" when "C" { recommend "Z" }\n}\n')).toEqual([
      "SYNTAX_ERROR 1:1 'choice' belongs inside a root, a step or an option, between its braces.",
    ]);
    // The root after it is read.
    expect(parse(`${step}root "R" when {\n}\n`).diagnostics.map((d) => [d.rule, d.span.start.line - 2])).toEqual([
      ['Status known', 1],
      ['R', 5],
    ]);
  });

  it('reads every root after a root whose closing brace is missing', () => {
    const body = 'root "One" when "A" {\n  recommend "X"\nroot "Two" when "B" { recommend "Y" }\nroot "Three" when {\n}\n';
    expect(errors(body)).toEqual([`SYNTAX_ERROR 3:1 ${ROOT_INSIDE}`, "SYNTAX_ERROR 4:19 Expected a condition after 'when', but found '{'."]);
    // The brace missing is an inner one.
    expect(errors('root "One" when "A" {\n  step "S" when "B" { recommend "X"\n}\nroot "Two" when "B" { recommend "Y" }\ndefine "D": true\n')).toEqual([`SYNTAX_ERROR 4:1 ${ROOT_INSIDE}`]);
    expect(errors('root "One" when "A" {\nroot "Two" when "B" {\nroot "Three" when "C" { }\n')).toEqual([`SYNTAX_ERROR 2:1 ${ROOT_INSIDE}`, `SYNTAX_ERROR 3:1 ${ROOT_INSIDE}`]);
  });

  it('gives one diagnostic for a missing opening brace, and names the brace', () => {
    const steps = Array.from({ length: 8 }, (_, i) => `  step "S${i}" when "c${i}" { recommend "R${i}" }\n`).join('');
    // On the root: every step after it would be at the top level.
    expect(errors(`root "A" when "x"\n${steps}}\nroot "B" when "y" { }\n`)).toEqual(["SYNTAX_ERROR 1:18 Expected '{' after \"x\", but the statement ends here."]);
    // On a step: its closing brace then closes the root too early.
    expect(errors(`root "A" when "x" {\n  step "First" when "c" recommend "R" }\n${steps}}\nroot "B" when {\n}\n`)).toEqual([
      "SYNTAX_ERROR 2:25 Expected '{' after \"c\", but found 'recommend'.",
      "SYNTAX_ERROR 12:15 Expected a condition after 'when', but found '{'.",
    ]);
    // On an option, on a group inside a node, and after 'one of'.
    const option = (name: string, brace = '{') => `    option "${name}" when "b" ${brace} recommend "Y" }\n`;
    expect(errors(`root "A" when "x" {\n  choice "C" one of {\n${option('P', '')}${option('Q')}${option('S')}  }\n}\n`)).toHaveLength(1);
    expect(errors(`root "A" when "x" {\n  choice "C" one of\n${option('P')}${option('Q')}${option('S')}  }\n}\n`)).toEqual(["SYNTAX_ERROR 3:5 Expected '{' after 'of', but found 'option'."]);
    expect(errors(`root "A" when "x" {\n  group "G"\n${steps}  }\n}\n`)).toEqual(["SYNTAX_ERROR 3:3 Expected '{' after \"G\", but found 'step'."]);
    // A step at the top level after a sound root is still its own mistake; what follows it is part of that one.
    expect(errors('root "A" when "x" { }\nstep "S" when "c" { }\nrecommend "R"\n')).toEqual(["SYNTAX_ERROR 2:1 'step' belongs inside a root, a step or an option, between its braces."]);
  });

  it('gives exactly one diagnostic when any one brace of the routes program is left out', () => {
    const braces = [...routes].flatMap((character, i) => (character === '{' || character === '}' ? [i] : []));
    expect(braces).toHaveLength(24);
    for (const i of braces) {
      const { tree, diagnostics } = parseProgram(routes.slice(0, i) + routes.slice(i + 1), 'x.ppl');
      expect([i, tree, diagnostics.length]).toEqual([i, null, 1]);
    }
  });

  it('gives at most one diagnostic when any one token of a program with every kind of node is left out', () => {
    const program = `${routes}
group "Labor" {
  root "G1" when "A" { choice "C" one of { option "P" when "B" { recommend "Y" } option "Q" when "C" { recommend "Z" stop when "F" } } }
  root "G2" when "A" { group "Inner" { step "S" when "B" { recommend "X" } } }
}
sequence "Order": "Q" after "P"
define "Tail": true
`;
    expect(parseProgram(program, 'x.ppl').diagnostics).toEqual([]);
    // Tokens are found here without the lexer: names, words, and single marks.
    const tokens = [...program.matchAll(/"[^"\n]*"|'[^'\n]*'|\/\/.*|[A-Za-z0-9.]+|[{}:]/g)].filter((m) => !m[0].startsWith('//'));
    expect(tokens.length).toBeGreaterThan(150);
    const counts = tokens.map((m) => {
      const damaged = program.slice(0, m.index) + ' '.repeat(m[0].length) + program.slice(m.index + m[0].length);
      const { tree, diagnostics } = parseProgram(damaged, 'x.ppl');
      // Never both a tree and a diagnostic for a syntax mistake, and never more than one diagnostic.
      return diagnostics.length > 1 || (diagnostics.length === 1 && tree !== null) ? `${m[0]} at ${m.index}: ${diagnostics.length}` : 'ok';
    });
    expect(counts.filter((c) => c !== 'ok')).toEqual([]);
    // Every brace is needed: leaving one out is always exactly one diagnostic.
    const braces = tokens.filter((m) => m[0] === '{' || m[0] === '}');
    expect(braces).toHaveLength(40);
    for (const m of braces) {
      expect(parseProgram(program.slice(0, m.index) + program.slice(m.index + 1), 'x.ppl').diagnostics).toHaveLength(1);
    }
  });

  it('gives one diagnostic for a root whose name is missing or in single quotes', () => {
    const inside = '{ recommend "R" step "S" when "y" { } }';
    expect(errors(`define "D": true\nroot 'A' when "x" ${inside}\n`)).toEqual(["SYNTAX_ERROR 2:6 Expected a name after 'root', but found 'A'."]);
    expect(errors(`define "D": true\nroot when "x" ${inside}\n`)).toEqual(["SYNTAX_ERROR 2:6 'when' is a word of the language, so it cannot be a name unless it is in double quotes."]);
    expect(errors(`define "D": true\ngroup { root "A" when "x" ${inside} }\n`)).toEqual(["SYNTAX_ERROR 2:7 Expected a name after 'group', but found '{'."]);
  });

  it('reports what follows the brace that closes an outer root, and a stop at the top level', () => {
    // A mistake of its own that happens to be found at a closing brace is still reported after a broken root.
    expect(errors('root "A" when { }\nroot "B" when "y" { recommend }\nroot "C" when "y" { stop when }\n').map((e) => e.slice(0, 17))).toEqual([
      'SYNTAX_ERROR 1:15',
      'SYNTAX_ERROR 2:31',
      'SYNTAX_ERROR 3:31',
    ]);
    // A stray brace is hidden only after a broken piece of the routes, so programs without routes are as before.
    expect(parse('define "D": true and\ndefine "E": true }\n').diagnostics.map((d) => [d.rule, d.span.start.line - 2])).toEqual([
      ['D', 1],
      ['E', 2],
    ]);
    // Only what directly follows a broken statement is taken as part of its mistake.
    expect(parse('root "A" when {\n}\ndefine "D": true\nstep "S" when "c" { }\n').diagnostics.map((d) => [d.rule, d.span.start.line - 2])).toEqual([
      ['A', 1],
      ['S', 4],
    ]);
    expect(errors('root "A" when "x" { root "B" when "y" { } } 5 5\n').map((e) => e.slice(0, 17))).toEqual(['SYNTAX_ERROR 1:21', 'SYNTAX_ERROR 1:45']);
    const stop = parse('define "D": true\nstop when "F"\n').diagnostics;
    expect(stop.map((d) => [d.rule, d.span.start.line, d.message])).toEqual([[null, 4, "'stop' belongs inside a root, a step or an option, between its braces."]]);
  });

  it('gives one diagnostic for an earlier statement written inside a root', () => {
    const body = "root \"R\" when \"A\" {\n  define \"D\": true\n  recommend \"X\"\n}\nroot \"Next\" when \"B\" { }\n";
    expect(parse(body).diagnostics.map((d) => [d.code, d.rule, d.span.start.line - 2])).toEqual([['SYNTAX_ERROR', 'R', 1]]);
    // The brace that closes the root belongs to the root, not to the define.
    expect(parse('root "R" when "A" {\n  define "D": true\n}\nroot "Next" when "B" { }\n').diagnostics.map((d) => [d.rule, d.span.start.line - 2])).toEqual([['R', 1]]);
    // What follows an inner root inside the outer one is not read as part of the inner root.
    expect(errors('root "R" when "A" {\n  root "Inner" when "B" { }\n  cites "C"\n}\n')).toEqual([`SYNTAX_ERROR 2:3 ${ROOT_INSIDE}`]);
  });

  it('leaves a word of the routes alone where it does not begin anything', () => {
    // One diagnostic each, worded as for any other word of the language.
    for (const word of ['step', 'root', 'group', 'sequence', 'stop', 'option', 'choice', 'recommend']) {
      expect(errors(`define ${word}: true\n`)).toEqual([`SYNTAX_ERROR 1:8 '${word}' is a word of the language, so it cannot be a name unless it is in double quotes.`]);
    }
    expect(errors('define "D": true cites step\n')).toHaveLength(1);
    expect(errors('define "D": step and "B"\n')).toHaveLength(1);
    expect(errors('}\n')).toEqual(["SYNTAX_ERROR 1:1 Expected a new statement after '1', but found '}'."]);
    expect(parse('define "D": true\ndefine "E": true }\n').diagnostics.map((d) => d.message)).toEqual(["Expected a new statement after 'true', but found '}'."]);
  });

  it('names an unbuilt form only where it could have been written', () => {
    expect(errors('root "R" when "A" restate "F" { }\n')).toEqual(["SYNTAX_ERROR 1:19 Expected '{' after \"A\", but found 'restate'."]);
    expect(errors('restate "Fact A"\n')).toEqual(["SYNTAX_ERROR 1:1 Expected a new statement after '1', but found 'restate'."]);
    expect(codes('group "G" { root "R" when "A" { restate "F" } }\n')).toEqual(['NOT_AVAILABLE_YET']);
    expect(codes('root "R" when "A" { choice "C" all { } }\n')).toEqual(['SYNTAX_ERROR']);
    expect(codes('define "D": "A" and all of\n')).not.toContain('NOT_AVAILABLE_YET');
    expect(codes("recommendation \"X\"\n  action education 'x'\n  again \"A\"\n")).toEqual(['SYNTAX_ERROR']);
    expect(codes('root "R" when "A" { again when "B" }\n')).toEqual(['SYNTAX_ERROR']);
  });

  it('reads the statement after a root whose brace is left open', () => {
    const body = 'root "One" when "A" {\n  recommend "X"\ndefine "D": true and\n';
    expect(parse(body).diagnostics.map((d) => [d.rule, d.span.start.line - 2])).toEqual([
      ['One', 2],
      ['D', 3],
    ]);
  });

  it('reports a limit written in a when, as in any condition (R-SHAPE-2)', () => {
    expect(codes('root "R" when "GA".quantity >= 38 weeks { }\n')).toEqual(['LIMIT_NOT_ALONE']);
    expect(codes('root "R" when "A" { stop when "GA".quantity >= 38 weeks }\n')).toEqual(['LIMIT_NOT_ALONE']);
  });

  it('reads the example of the care-plan shape design without its restate', () => {
    const body = [
      'root "Root 1" when "A holds" {',
      '  step "Step 1a" when "B holds" {',
      '    step "Step 1b" when "C holds" {',
      '      recommend "Advice X"',
      '    }',
      '  }',
      '}',
      'root "Root 2" when "D holds" {',
      '  stop when "F holds"',
      '  recommend "Advice X"',
      '}',
      'root "Root 4" when "A holds" {',
      '  group "Part two" {',
      '    choice "Choice 4" one of {',
      '      option "Option P" when "B holds" { recommend "Advice Y" }',
      '      option "Option Q" when "C holds" { recommend "Advice Z" }',
      '    }',
      '  }',
      '}',
      'recommendation "Advice X"',
      "  action education 'Advice X text'",
      '  direction for',
      '  strength none',
      '  indicated by routes',
      '  requires none',
      '  excluded when "E holds"',
      "  safety 'nonclinical-no-safety-checks' version '0'",
      '  review clinician',
      '',
    ].join('\n');
    const { tree, diagnostics } = parse(body);
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.map((s) => s.kind)).toEqual(['root', 'root', 'root', 'recommendation']);
  });
});

describe('sequence (R-SEQ-1)', () => {
  it.each(['after', 'before'] as const)('reads %s', (order) => {
    const body = `sequence "Order": "Event Q" ${order} "Event P"\n  rationale 'why'\n  cites "C"\n`;
    expect(errors(body)).toEqual([]);
    const node = first<SequenceNode>(body);
    expect(shape(node)).toEqual({
      kind: 'sequence',
      name: { value: 'Order' },
      event: { value: 'Event Q' },
      order: { value: order },
      other: { value: 'Event P' },
      rationale: { value: 'why' },
      cites: [{ value: 'C' }],
    });
    expect(node.span).toMatchObject({ start: { line: 3, column: 1 }, end: { line: 5, column: 12 } });
    expect(node.order.span).toMatchObject({ start: { line: 3, column: 29 }, end: { line: 3, column: 29 + order.length } });
    expect(node.event.span).toMatchObject({ start: { line: 3, column: 19 }, end: { line: 3, column: 28 } });
  });

  it('begins a statement of its own, and gives its name as the rule of its diagnostics', () => {
    const { tree, diagnostics } = parse('define "D": true\nsequence "O": "Q" after "P"\nroot "R" when "A" { }\nsequence "O2": "Q" before "P"\n');
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.map((s) => s.kind)).toEqual(['define', 'sequence', 'root', 'sequence']);
    const bad = parse("define \"D\": true\nsequence \"O\": \"Q\" after \"P\" rationale 'a' rationale 'b'\nsequence \"O2\": \"Q\" after\n").diagnostics;
    expect(bad.map((d) => [d.code, d.rule])).toEqual([
      ['SYNTAX_ERROR', 'O2'],
    ]);
    expect(parse("sequence \"O\": \"Q\" after \"P\" rationale 'a' rationale 'b'\n").diagnostics.map((d) => [d.code, d.rule])).toEqual([['REPEATED_CLAUSE', 'O']]);
  });

  it('ends at its last name when nothing follows, and takes no other word', () => {
    expect(first<SequenceNode>('sequence "O": "Q" after "P"\n').span.end).toEqual({ line: 3, column: 28 });
    expect(codes('sequence "O": "Q" beside "P"\n')).toEqual(['SYNTAX_ERROR']);
    expect(codes("sequence \"O\": \"Q\" after \"P\" rationale 'a' rationale 'b'\n")).toEqual(['REPEATED_CLAUSE']);
  });
});
