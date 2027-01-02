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
