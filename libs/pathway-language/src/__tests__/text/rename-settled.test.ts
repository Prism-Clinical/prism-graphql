import { renameLine } from '../../text/rename';

/** B2.8: the cases settled while its tests were written, and a few that the builder found. */

const FILE = 'x.ppl';
const HEADER = "ppl 2\nlibrary X version '1'\n";

it('a part without a name gives null', () => {
  const text = `${HEADER}define "D": true\ncovers 'x'\n`;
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
