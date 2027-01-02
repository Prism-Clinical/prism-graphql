import { renameLine } from '../../text/rename';

/** B2.8: the cases settled while its tests were written, and a few that the builder found. */

const FILE = 'x.ppl';
const HEADER = "ppl 2\nlibrary X version '1'\n";

it('a part without a name gives null', () => {
  const text = `${HEADER}define "D": true\ncovers 'x' lines 1 to 2\n`;
  expect(renameLine(text, FILE, 2, 'N')).toBeNull();
  expect(renameLine(text, FILE, 1, 'N')).toHaveProperty('text');
});

it('the same name gives the text back, also when another part or a step has it too', () => {
  const text = `${HEADER}define D: true\ndefine "D": false\nroot "R" when D { step "D" when true { } }\n`;
  for (const part of [1, 2]) expect(renameLine(text, FILE, part, 'D')).toEqual({ text, unsure: [], gains: [] });
});

it('a name that looks like a name of a shared file gains only the uses that mean it', () => {
  const plan = (name: string): string =>
    `${HEADER}include S version '1'\ndefine ${name}: true\ndefine "A": S."Free"\ndefine "B": "S.\\"Free\\""\n`;
  expect(renameLine(plan('"D"'), FILE, 1, 'S."Free"')).toEqual({ text: plan('"S.\\"Free\\""'), unsure: [], gains: [3] });
});

it('a name that would turn a use into a name of a shared file is refused', () => {
  const plan = (rest: string): string => `${HEADER.trimEnd()}\ninclude S version '1'\nreading "D": "R" at "Ev"\n${rest}`;
  for (const use of ['"D".quantity >= 3 weeks', '"D".other']) {
    expect(renameLine(plan(`define "E": ${use}\n`), FILE, 1, 'S')).toEqual({ refused: 'other lines would change' });
  }
  // `.value` is a word of the language, so this still names the line.
  expect(renameLine(plan('define "E": "D".value\n'), FILE, 1, 'S')).toHaveProperty('text');
});

it('a text that becomes too large is refused', () => {
  const text = `${HEADER}define "D": true\n${'define "E": "D"\n'.repeat(6_000)}`;
  expect(renameLine(text, FILE, 1, 'a name that is longer than before')).toEqual({ refused: 'other lines would change' });
});
