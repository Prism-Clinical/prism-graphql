/**
 * Engineering expectations only; no clinical interpretation is approved by this trial.
 *
 * On text programs (P5.3): each test compiles the text program and runs the scenario itself, where it used to
 * call the `try:ppl` tool on the JSON program. That tool reads JSON until card P3.17. No test was dropped.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { compileText, compileTextPreview, experimentalExecuteFromRawRecords, experimentalExecutePreviewFromRawRecords } from '../index';
import { scenarioInput } from '../try/try-ppl';
const ROOT = join(__dirname, '../..');
const DIR = 'try/gerd';
const SOURCE = `${DIR}/source-preview.ppl`;
const load = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const SYNTHETIC = load(`${DIR}/synthetic.ppl`);
const names = ['affirmed', 'denied', 'missing', 'conflicting', 'other-encounter', 'other-episode', 'patient-report', 'corrected', 'retracted'];
const expected = ['True', 'False', 'Missing', 'Conflicting', 'Inadmissible', 'Inadmissible', 'True', 'True', 'Missing'];
/** Compiles the program text and runs one scenario. */
function execute(program: string, name: string, preview = false): any {
  const input = scenarioInput(JSON.parse(load(`${DIR}/scenarios/${name}.json`))).input;
  const r = preview ? compileTextPreview(program, 'x.ppl') : compileText(program, 'x.ppl');
  if (r.outcome === 'CompileFailure') throw new Error(JSON.stringify(r.diagnostics));
  return r.outcome === 'Compiled' ? experimentalExecuteFromRawRecords(r.package, input) : experimentalExecutePreviewFromRawRecords(r.package, input);
}
function status(program: string, name: string) {
  const s = execute(program, name).outputs['f.demo'].status;
  return s.value === 'Unknown' ? s.causes.join(',') : s.value;
}
/** `program` with `from` replaced by `to`. `from` must be written. */
function swap(program: string, from: string, to: string): string {
  if (!program.includes(from)) throw new Error(`${JSON.stringify(from)} is not written in the program`);
  return program.replace(from, to);
}
it('pins the original source and preserves the existing clinical program except its citation path', () => {
  const p = load(SOURCE);
  const r = compileTextPreview(p, SOURCE);
  if (r.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(r.diagnostics));
  const ref = r.package.references[0]!;
  const bytes = readFileSync(resolve(ROOT, DIR, ref.file));
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(ref.sha256);
  const lines = bytes.toString('utf8').split('\n');
  expect(ref.lines).toEqual([85, 86]);
  for (const n of ref.lines) expect(lines[n - 1]).toBe(ref.quote[String(n)]);
  const original = load('src/__tests__/programs/gerd-progressive-dysphagia.ppl');
  const file = (text: string) => /\n {4}file '([^']+)'\n/u.exec(text)![1]!;
  expect(swap(p, file(p), file(original))).toBe(original);
});
it.each(names)('clinical preview keeps unresolved meaning for %s; synthetic facts cannot fill holes', name => {
  const r = execute(load(SOURCE), name, true);
  expect(r.outputs['f.alarm'].status).toEqual({ marker: { holes: ['H-EVIDENCE', 'H-SCOPE'] } });
  expect(r.outputs['f.alarm'].urgency).toEqual({ marker: { holes: ['H-URGENCY'] } });
  expect(r.publication).toBe('Blocked');
  expect(r.stagesRun).toEqual([]);
});
it('normal compilation refuses the clinical holes', () => {
  const r = compileText(load(SOURCE), SOURCE);
  expect(r.outcome).toBe('CompileFailure');
  expect('package' in r).toBe(false);
  expect(r.diagnostics.map((d) => d.code)).toEqual(['UNDECIDED_ITEM', 'UNDECIDED_ITEM', 'UNDECIDED_ITEM']);
});
it('the synthetic matrix matches independently specified expectations, including current revision support', () => {
  expect(names.map(n => status(SYNTHETIC, n))).toEqual(expected);
  expect(execute(SYNTHETIC, 'corrected').outputs['f.demo'].supportingEvidenceIds)
    .toEqual([{ revision: { source: 's1', localId: 'r1', revision: '2' } }]);
});
it('two independent edits change only predicted outcomes across the whole matrix', () => {
  const swapped = swap(swap(swap(SYNTHETIC, "established when assertion = 'Affirmed'", "established when assertion = 'X'"), "refuted when assertion = 'Denied'", "refuted when assertion = 'Affirmed'"), "assertion = 'X'", "assertion = 'Denied'");
  expect(names.map(n => status(swapped, n))).toEqual(['False', 'True', 'Missing', 'Conflicting', 'Inadmissible', 'Inadmissible', 'False', 'False', 'Missing']);
  const restricted = swap(SYNTHETIC, "kind 'ClinicianDocumented', 'PatientReport'", "kind 'ClinicianDocumented'");
  expect(names.map(n => status(restricted, n))).toEqual(['True', 'False', 'Missing', 'Conflicting', 'Inadmissible', 'Inadmissible', 'Inadmissible', 'True', 'Missing']);
});
