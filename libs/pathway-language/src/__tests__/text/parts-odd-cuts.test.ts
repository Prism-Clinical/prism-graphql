import { parseProgram } from '../../text/parse';
import { partsOf } from '../../text/parts';

/** B1.1: texts where the pieces that the parser cuts are not the parts that the author wrote. */

const HEADER = "ppl 2\nlibrary X version '1'\n";
const BROKEN = 'define "Last": and\n';
/** `kind name` and the messages of each part after the header. */
const outline = (text: string) => {
  const result = partsOf(text, 'x.ppl');
  expect(result.diagnostics).toEqual(parseProgram(text, 'x.ppl').diagnostics);
  return result.parts!.slice(1).map((part) => [`${part.kind ?? 'broken'} ${part.name}`, ...part.diagnostics.map(({ message }) => message)]);
};
const last = ['broken Last', expect.stringContaining('Expected')];

describe('a statement with a brace of the definitions section in the middle', () => {
  const split = `${HEADER}definitions {\ncodesystem "C": 'c' }\nrationale 'r'\n`;

  it('is broken, and says its mistake once', () => {
    expect(outline(split)).toEqual([['broken C', expect.stringContaining("found 'rationale'")]]);
  });

  it('has its mistake also when another part is broken, which parseProgram then reports alone', () => {
    expect(outline(split + BROKEN)).toEqual([['broken C', expect.stringContaining("found 'rationale'")], last]);
  });
});

describe('words inside braces that an earlier statement left open', () => {
  it('are a broken part of their own after a sound statement, which keeps its node', () => {
    const text = `${HEADER}root "A" when "X" {\ndefine "D": "X"\nstep "S" when "Y" { recommend "P" }\n}\ndefine "E": "X"\n`;
    expect(outline(text)).toEqual([
      ['broken A', expect.any(String)],
      ['define D'],
      ['broken S', expect.stringContaining('an earlier statement left open')],
      ['define E'],
    ]);
  });
});

describe('an `include` that does not stand at the top', () => {
  const include = "include Shapes version '1'\n";

  it('is a part with its mistake, whether the statement before it is sound or broken', () => {
    const late = ['broken null', expect.stringContaining('stands at the top of the file')];
    expect(outline(`${HEADER}define "D": Shapes."R"\n${include}`)).toEqual([['define D'], late]);
    expect(outline(`${HEADER}${BROKEN}${include}`)).toEqual([last, late]);
  });
});

it('a definition outside its section that is also broken has both mistakes', () => {
  expect(outline(`${HEADER}codesystem "C" 'c'\n`)).toEqual([['broken C', expect.stringContaining('belongs in the definitions section'), expect.stringContaining("Expected ':'")]]);
});

it('a text that begins with a statement has no header, and its statements can be read', () => {
  const { parts, diagnostics } = partsOf('\ndefine "D": "X"\n', 'x.ppl');
  expect(parts).toMatchObject([{ kind: 'define', name: 'D', diagnostics: [] }]);
  expect(diagnostics).toHaveLength(1);
});

describe('a character that is no word', () => {
  const cannot = (character: string) => `The character '${character}' cannot be used here.`;
  const sound = 'define "C": "D"\n';

  it.each([
    ['after another mistake', 'define "A": "B" and ½', [expect.stringContaining("Expected a condition after 'and'"), cannot('½')]],
    ['after the last word of a statement that ends too early', 'define "A": #', [expect.stringContaining('Expected'), cannot('#')]],
    ['after another one', 'define "A": "B" # $', [cannot('#'), cannot('$')]],
    ['between two words, after another mistake', 'define "A": and $ "B"', [expect.stringContaining('Expected'), cannot('$')]],
    ['in a statement on the wrong side of the braces', `codesystem "A": 'c' #`, [expect.stringContaining('belongs in the definitions section'), cannot('#')]],
    ['in a step that is the rest of the mistake before it', 'root "A" when "X" recommend "P" }\nstep "S" when and # { }', [expect.any(String), cannot('#')]],
  ])('is a mistake of its part: %s', (_what, statement, messages) => {
    const [part, ...others] = outline(`${HEADER}${statement}\n${sound}`);
    expect(part!.slice(1)).toEqual(messages);
    expect(others).toEqual([['define C']]);
  });

  it('is a mistake of the header, in its own lines and in an `include` line that has another mistake', () => {
    for (const header of [HEADER.replace("'1'", '1 #'), `${HEADER}include A version 3 #\n`, `include A version 3 #\n`]) {
      const { parts } = partsOf(header + sound, 'x.ppl');
      expect(parts!.map((part) => part.kind)).toEqual([null, 'define']);
      expect(parts![0]!.diagnostics.map(({ message }) => message)).toEqual(expect.arrayContaining([expect.stringContaining('Expected'), cannot('#')]));
    }
  });

  it('is named by a part wherever it stands, whatever else is wrong', () => {
    const plan = `${HEADER}include S version '1' // i\ndefinitions {\n  codesystem "C": 'c' // c\n  expansion "V" covers "C" codes { 'x' from "C" }\n}\n/* d */\ndefine "D": "A" and not S."B"\nroot "R" when "D" {\n  step "T" when "A" { recommend "P" }\n  step "U" when "B" { recommend "P" }\n}\nonly one "O": "A", "B"\n`;
    expect(parseProgram(plan, 'x.ppl').diagnostics).toEqual([]);
    const words = plan.match(/'[^']*'|"[^"]*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*|\w+|\s+|[^\s\w]/g)!;
    const damaged = words.flatMap((word, i) => {
      const [start, end] = [words.slice(0, i).join(''), words.slice(i + 1).join('')];
      // Put before a word, in the place of it, in the place of it and of the word before, and twice with a wrong word between.
      return [`${start} # ${word}${end}`, `${start} ½ ${end}`, `${words.slice(0, Math.max(0, i - 2)).join('')} # $ ${end}`, `${start} # and $ ${end}`, `${start} and ½`];
    });
    let seen = 0;
    for (const text of damaged) {
      const { parts } = partsOf(text, 'x.ppl');
      const named = new Set(parts!.flatMap((part) => part.diagnostics.map(({ span, message }) => `${span.start.line}:${span.start.column} ${message}`)));
      // Comments and quoted text are blanked out, so that what is left of these characters stands outside every word.
      const open = text.replace(/'[^']*'|"[^"]*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (found) => found.replace(/[^\n]/g, ' '));
      open.split('\n').forEach((line, i) =>
        [...line].forEach((character, column) => {
          if (!'#$½'.includes(character)) return;
          seen += 1;
          expect([text, [...named]]).toEqual([text, expect.arrayContaining([`${i + 1}:${column + 1} ${cannot(character)}`])]);
        }),
      );
    }
    expect(seen).toBeGreaterThan(800);
  });
});

describe('the name of a broken part with a short name in it', () => {
  it.each([
    ['expansion S."V" covers "C" codes', 'S."V"'], // as in its sound form, below
    ['expansion "V" covers "C" codes', 'V'],
    ['expansion S. covers "C" codes', null],
    ['define S."D": "E"', 'D'],
    ['define S. : "E"', null],
  ])('%s', (statement, name) => {
    expect(partsOf(`${HEADER}definitions { ${statement} }\n`, 'x.ppl').parts![1]).toMatchObject({ kind: null, name });
  });

  it('is for an expansion the name of its sound form', () => {
    expect(outline(`${HEADER}definitions { expansion S."V" covers "C" codes { 'x' from "C" } }\n`)).toEqual([['expansion S."V"']]);
  });
});

describe('an `include` or `parts` line inside the braces of the definitions', () => {
  it.each([
    ['a bad escape', HEADER, String.raw`include A version '\q'`, String.raw`\q`],
    ['a name listed twice', HEADER, 'parts "A", "A"', 'twice'],
    ['a line that belongs in the main file', 'ppl 2\npart "P" of X\n', "include A version '1'", 'belongs in the main file of the plan'],
  ])('keeps its other mistake: %s', (_what, header, line, message) => {
    const [part] = outline(`${header}definitions { ${line} }\n`);
    expect(part).toEqual(expect.arrayContaining(['broken null', expect.stringContaining('does not belong in the definitions section'), expect.stringContaining(message)]));
  });
});

it('the list of a part stops after 100 mistakes, and then says how many follow', () => {
  const part = (count: number) => outline(`${HEADER}define "A": and ${'#'.repeat(count)}\ndefine "C": "D"\n`)[0]!.slice(1);
  // The word `and` is a mistake too.
  expect(part(100)).toHaveLength(101);
  expect(part(100).at(-1)).toBe("The character '#' cannot be used here.");
  expect(part(150)).toHaveLength(101);
  expect(part(150).at(-1)).toBe('This part has 51 more problems, from here on. They are not listed one by one.');
  const whole = parseProgram('define :\n'.repeat(150), 'x.ppl').diagnostics;
  expect(whole).toHaveLength(101);
  expect(whole.at(-1)!.message).toMatch(/^This file has \d+ more problems, from here on\. They are not listed one by one\.$/);
});

it('names every character that is no word before an `include` line that begins the text', () => {
  const { parts } = partsOf(`# $\ninclude A version '1'\ndefine "C": "D"\n`, 'x.ppl');
  expect(parts!.map((part) => part.kind)).toEqual([null, 'define']);
  const messages = parts![0]!.diagnostics.map(({ message }) => message);
  expect(messages).toEqual(expect.arrayContaining(["The character '#' cannot be used here.", "The character '$' cannot be used here."]));
});

it('a comment between two statements on one line stands before the second (R-BLD-4)', () => {
  const { comments } = partsOf(`${HEADER}define "A": "X" /* c */ define "B": "Y"\n`, 'x.ppl');
  expect(comments).toMatchObject([{ part: 2, where: 'before' }]);
});

it('a part of a plan whose header is broken is still read as a part, so every short name is known', () => {
  const statement = 'define "D": S."R"\n';
  const { parts } = partsOf(`ppl 2\npart "P" of\n${statement}`, 'x.ppl');
  const sound = partsOf(`ppl 2\npart "P" of X\n${statement}`, 'x.ppl').parts!;
  expect(parts![0]!.kind).toBeNull();
  expect(sound[1]!.node).toMatchObject({ condition: { kind: 'reference' } });
  expect(parts![1]!.node).toEqual(sound[1]!.node);
});

it('a broken statement inside the braces of the definitions also says that it is on the wrong side', () => {
  expect(outline(`${HEADER}definitions { define "D": and }\n`)).toEqual([
    ['broken D', expect.stringContaining('does not belong in the definitions section'), expect.stringContaining('Expected')],
  ]);
});

it('a text that begins with a step has its mistake in that part, though there is no part before it', () => {
  const { parts } = partsOf('\nstep "S" when "A" { recommend "P" }\ndefine "D": "X"\n', 'x.ppl');
  expect(parts).toMatchObject([{ kind: null, name: 'S', diagnostics: [{ message: expect.stringContaining("'step' belongs inside") }] }, { kind: 'define' }]);
});
