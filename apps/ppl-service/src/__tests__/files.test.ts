import { roleOf } from '../files';

it.each([
  ['ppl 2\nlibrary X', 'plan'],
  ['// note\n\nppl 2\npart "A" of X', 'part'],
  ['ppl 2 // the language\n/* one\n two */ part "A" of X', 'part'],
  ['ppl 2\nlibrary part version \'1\'', 'plan'],
  ['// Fictional\ncase "refuted"\n', 'case'],
  ['/* ppl 2 */ A leaflet', 'document'],
  ['ppl is a language.', 'document'],
  ['', 'document'],
])('reads %j as a %s', (text, role) => {
  expect(roleOf(text)).toBe(role);
});

it('is quick on a long comment that never ends', () => {
  const started = Date.now();
  roleOf(`${'/* '.repeat(200_000)}`);
  roleOf(`${'// a\n'.repeat(200_000)}`);
  roleOf(`${' '.repeat(1_000_000)}x`);
  roleOf(`ppl 2${'/**/'.repeat(25)}`);
  roleOf(`ppl 2${'/**/'.repeat(475_000)}`);
  roleOf(`${'/**/'.repeat(475_000)}ppl 2`);
  expect(Date.now() - started).toBeLessThan(2000);
});
