/**
 * EXPERIMENTAL, NONCLINICAL. A patient made from answers (SUBMIT R-SUB-8, R-SUB-9).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { caseOutcomes, compileTextPreview, formFacts, parseCases, runCase, runPatient, writePatient, type FactAnswer, type FormPatient, type PreviewPackage } from '../../index';
import { parts, uti, written } from '../support/programs';

const PROGRAMS = join(__dirname, '../programs');
const compiled = (text: string): PreviewPackage => {
  const result = compileTextPreview(text, 'a.ppl');
  if (result.outcome !== 'PreviewPackage') throw new Error(result.diagnostics.map((d) => d.message).join('\n'));
  return result.package;
};
const patient = (answers: Record<string, FactAnswer>, more: Partial<FormPatient> = {}): FormPatient => ({ name: 'P', answers: new Map(Object.entries(answers)), unread: [], expects: [], ...more });
const valueOf = (pkg: PreviewPackage, given: FormPatient, rule: string) => {
  const file = parseCases(writePatient(pkg, given), 'a.pplcase');
  expect(file.diagnostics).toEqual([]);
  const { value, causes } = caseOutcomes(pkg, runPatient(file.tree!.cases[0]!, pkg)).find((o) => o.name === rule)!;
  return causes === null ? value : `${value} ${causes.join()}`;
};
/** A second evidence rule that reads the same codes. */
const TWO = (): PreviewPackage => {
  const p = parts();
  return compiled(written({ ...p, more: [['evidence "ev2"', ...Object.values(p.evidence).slice(1)].join('\n  ')] }));
};

const programs = readdirSync(PROGRAMS, { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith('.ppl'));
it.each(programs)('%s: each fact that is offered gives what was answered', (name) => {
  const result = compileTextPreview(readFileSync(join(PROGRAMS, name), 'utf8'), name);
  if (result.outcome !== 'PreviewPackage') return;
  const pkg = result.package;
  const facts = formFacts(pkg);
  expect(facts.map((f) => f.name)).toEqual(pkg.declarations.filter((d) => d.kind === 'EvidenceQuery').map((d) => d.id));
  for (const fact of facts.filter((f) => f.available)) {
    expect(valueOf(pkg, patient({ [fact.name]: 'yes' }), fact.name)).toBe('True');
    expect(valueOf(pkg, patient({ [fact.name]: 'no' }), fact.name)).toBe('False');
    expect(valueOf(pkg, patient({ [fact.name]: 'nothing' }), fact.name)).toBe('Unknown Missing');
    expect(valueOf(pkg, patient({}), fact.name)).toBe('Unknown Missing');
    expect(valueOf(pkg, patient({ [fact.name]: 'disagree' }), fact.name)).toBe('Unknown Conflicting');
  }
});

it('offers every fact of a complete program, and lists one with an undecided item as not available', () => {
  expect(formFacts(compiled(uti())).map((f) => f.available)).toEqual([true]);
  const open = compiled(readFileSync(join(PROGRAMS, 'uti.ppl'), 'utf8'));
  const facts = formFacts(open);
  expect(facts.filter((f) => !f.available).map((f) => f.name)).toEqual(['q.H-NITRO-T2', 'q.H-NITRO-T3', 'q.H-TMP-T2', 'q.H-TMP-T3']);
  expect(facts.filter((f) => f.available)).toHaveLength(11);
  expect(() => writePatient(open, patient({ 'q.H-NITRO-T2': 'yes' }))).toThrow('not available');
});

it('lists the record type and the sources of a fact', () => {
  expect(formFacts(compiled(written(parts())))).toEqual([{ name: 'ev', recordType: 'demo-model/DemoAssessment@0.1', sources: ['src-a', 'src-b'], available: true }]);
});

it('a source that could not be read makes every fact that uses it unknown', () => {
  const pkg = compiled(written(parts()));
  const unread = [{ recordType: 'demo-model/DemoAssessment@0.1', source: 'src-a' }];
  expect(valueOf(pkg, patient({ ev: 'yes' }, { unread }), 'ev')).toBe('Unknown Unavailable,InsufficientEvidence');
  const text = writePatient(pkg, patient({ ev: 'yes' }, { unread }));
  expect(text).toContain("record Tuple { source: 'src-b'");
  // Only what was read is said to be complete.
  expect(text.split('\n').filter((line) => line.includes('coverage Tuple')).join()).toMatch(/sources: \{ 'src-b' \}, status: 'Complete'/);
  const both = [...unread, { recordType: 'demo-model/DemoAssessment@0.1', source: 'src-b' }];
  expect(valueOf(pkg, patient({}, { unread: both }), 'ev')).toBe('Unknown Missing,Unavailable,InsufficientEvidence');
  expect(writePatient(pkg, patient({}, { unread: both }))).not.toContain('coverage');
  expect(() => writePatient(pkg, patient({ ev: 'yes' }, { unread: both }))).toThrow('No source of "ev" could be read');
  expect(() => writePatient(pkg, patient({}, { unread: [{ recordType: 'x', source: 'src-a' }] }))).toThrow('no source');
});

it('a fact with one source can still disagree', () => {
  const p = parts();
  const pkg = compiled(written({ ...p, evidence: { ...p.evidence, sources: "sources 'src-a'" } }));
  expect(valueOf(pkg, patient({ ev: 'disagree' }), 'ev')).toBe('Unknown Conflicting');
});

it('two facts that read the same codes are offered, and their answers affect each other', () => {
  const pkg = TWO();
  expect(formFacts(pkg).map((f) => f.available)).toEqual([true, true]);
  expect(valueOf(pkg, patient({ ev: 'yes', ev2: 'no' }), 'ev')).toBe('Unknown Conflicting');
});

it('writes expected results that the case then checks', () => {
  const pkg = compiled(written(parts()));
  const given = patient({ ev: 'yes' }, { expects: [{ rule: 'fd', value: 'True' }] });
  const run = (p: FormPatient) => runCase(parseCases(writePatient(pkg, p), 'a').tree!.cases[0]!, pkg);
  expect(run(given)).toMatchObject({ passed: true, errors: [] });
  expect(run({ ...given, answers: new Map([['ev', 'no']]) }).differences).toMatchObject([{ output: 'fd', expected: 'True', actual: 'False' }]);
  expect(run(patient({}, { expects: [{ rule: 'fd', value: 'Unknown', causes: ['Missing'] }] })).passed).toBe(true);
  for (const wrong of [{ rule: 'nobody', value: 'True' }, { rule: 'fd', value: 'Proposed' }, { rule: 'fd', value: 'True\n  failures none' }, { rule: 'fd', value: 'Unknown', causes: ['x\n'] }]) {
    expect(() => writePatient(pkg, patient({}, { expects: [wrong] }))).toThrow();
  }
});

it('no name can write a line of its own', () => {
  const p = parts();
  const odd = `it\\'s "odd" \\n`;
  const pkg = compiled(written({
    ...p,
    header: ['ppl 2', `library "a \\"b\\"" version '${"0\\'1"}'`],
    evidence: { ...p.evidence, sources: `sources '${odd.replaceAll('"', '\\"')}', 'src-b'` },
  }));
  expect(valueOf(pkg, patient({ ev: 'yes' }, { name: 'a "b" \\ c' }), 'ev')).toBe('True');
  expect(() => writePatient(pkg, patient({}, { name: 'a\n  retractions none' }))).toThrow('cannot be written');
  expect(() => writePatient(pkg, patient({}, { name: 'a\u202eb' }))).toThrow();
  expect(() => writePatient(pkg, patient({}, { name: ' ' }))).toThrow('name');
});

it('refuses what the program does not have, and gives the same text for the same answers', () => {
  const pkg = compiled(written(parts()));
  expect(() => writePatient(pkg, patient({ nobody: 'yes' }))).toThrow('"nobody"');
  expect(() => writePatient(pkg, patient({ ev: 'perhaps' as FactAnswer }))).toThrow('perhaps');
  const two = TWO();
  expect(writePatient(two, patient({ ev: 'yes', ev2: 'no' }))).toBe(writePatient(two, patient({ ev2: 'no', ev: 'yes' })));
});
