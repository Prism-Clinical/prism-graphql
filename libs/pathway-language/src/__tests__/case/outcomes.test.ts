/**
 * EXPERIMENTAL, NONCLINICAL. What a run gave for each rule, as a screen needs it (SUBMIT R-SUB-14).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { caseOutcomes, compileTextPreview, parseCases, runPatient } from '../../index';
import { expectLines } from '../../case/run';

const TRY = join(__dirname, '../../../try');
const read = (path: string) => readFileSync(join(TRY, path), 'utf8');
const run = (program: string, scenario: string) => {
  const compiled = compileTextPreview(read(program), 'a.ppl');
  if (compiled.outcome !== 'PreviewPackage') throw new Error('does not compile');
  const node = parseCases(read(scenario), 'a.pplcase').tree!.cases[0]!;
  return { pkg: compiled.package, result: runPatient(node, compiled.package) };
};

it('gives each rule in the order of the package, with its value, causes and records', () => {
  const refuted = run('programs/schematic.ppl', 'scenarios/refuted.pplcase');
  expect(caseOutcomes(refuted.pkg, refuted.result)).toEqual([
    { name: 'applicability', kind: 'define', value: 'True', causes: null, supportedBy: [] },
    { name: 'q.demo', kind: 'evidence', value: 'False', causes: null, supportedBy: ['s1/r2@1'] },
    { name: 'p.demo', kind: 'define', value: 'False', causes: null, supportedBy: ['s1/r2@1'] },
    { name: 'f.demo', kind: 'finding', value: 'False', causes: null, supportedBy: ['s1/r2@1'] },
  ]);
  const conflicting = run('programs/schematic.ppl', 'scenarios/conflicting.pplcase');
  expect(caseOutcomes(conflicting.pkg, conflicting.result)).toContainEqual({ name: 'f.demo', kind: 'finding', value: 'Unknown', causes: ['Conflicting'], supportedBy: null });
});

it('says marker for a rule that is not finished, and agrees with the expect lines', () => {
  const { pkg, result } = run('programs/schematic-preview.ppl', 'scenarios/preview-refuted.pplcase');
  const outcomes = caseOutcomes(pkg, result);
  expect(outcomes.some((o) => o.value === 'marker' && o.causes === null)).toBe(true);
  expect(expectLines(pkg, result).map((line) => line.startsWith('expect marker'))).toEqual(outcomes.map((o) => o.value === 'marker'));
});
