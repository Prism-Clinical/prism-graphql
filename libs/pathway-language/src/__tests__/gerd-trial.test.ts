/** Engineering expectations only; no clinical interpretation is approved by this trial. */
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { run } from '../try/try-ppl';
const ROOT = join(__dirname, '../..');
const DIR = 'try/gerd';
const load = (p: string) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const names = ['affirmed', 'denied', 'missing', 'conflicting', 'other-encounter', 'other-episode', 'patient-report', 'corrected', 'retracted'];
const expected = ['True', 'False', 'Missing', 'Conflicting', 'Inadmissible', 'Inadmissible', 'True', 'True', 'Missing'];
function execute(program: string, name: string, preview = false) {
  const r = run(['--program', program, '--scenario', `${DIR}/scenarios/${name}.json`, '--json', ...(preview ? ['--preview'] : [])], ROOT);
  expect(r.stderr).toBe('');
  expect(r.code).toBe(0);
  return JSON.parse(r.stdout).execution;
}
function status(program: string, name: string) {
  const s = execute(program, name).outputs['f.demo'].status;
  return s.value === 'Unknown' ? s.causes.join(',') : s.value;
}
it('pins the original source and preserves the existing clinical program except its citation path', () => {
  const p = load(`${DIR}/source-preview.ppl.json`);
  const original = load('../../docs/superpowers/records/pathway-language/programs/gerd-progressive-dysphagia.ppl.json');
  const ref = p.references[0];
  const bytes = readFileSync(resolve(ROOT, DIR, ref.file));
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(ref.sha256);
  const lines = bytes.toString('utf8').split('\n');
  for (const n of ref.lines) expect(lines[n - 1]).toBe(ref.quote[String(n)]);
  ref.file = original.references[0].file;
  expect(p).toEqual(original);
});
it.each(names)('clinical preview keeps unresolved meaning for %s; synthetic facts cannot fill holes', name => {
  const r = execute(`${DIR}/source-preview.ppl.json`, name, true);
  expect(r.outputs['f.alarm'].status).toEqual({ marker: { holes: ['H-EVIDENCE', 'H-SCOPE'] } });
  expect(r.outputs['f.alarm'].urgency).toEqual({ marker: { holes: ['H-URGENCY'] } });
  expect(r.publication).toBe('Blocked');
  expect(r.stagesRun).toEqual([]);
});
it('normal compilation refuses the clinical holes', () => {
  const r = run(['--program', `${DIR}/source-preview.ppl.json`, '--scenario', `${DIR}/scenarios/affirmed.json`, '--json'], ROOT);
  expect(r.code).toBe(1);
  expect(JSON.parse(r.stdout).execution).toBeNull();
});
it('the synthetic matrix matches independently specified expectations, including current revision support', () => {
  expect(names.map(n => status(`${DIR}/synthetic.ppl.json`, n))).toEqual(expected);
  expect(execute(`${DIR}/synthetic.ppl.json`, 'corrected').outputs['f.demo'].supportingEvidenceIds)
    .toEqual([{ revision: { source: 's1', localId: 'r1', revision: '2' } }]);
});
it('two independent edits change only predicted outcomes across the whole matrix', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gerd-edits-'));
  try {
    const p = load(`${DIR}/synthetic.ppl.json`);
    const c = p.nodes[0].contract;
    [c.establishes, c.refutes] = [c.refutes, c.establishes];
    const swapped = join(dir, 'swapped.json'); writeFileSync(swapped, JSON.stringify(p));
    expect(names.map(n => status(swapped, n))).toEqual(['False', 'True', 'Missing', 'Conflicting', 'Inadmissible', 'Inadmissible', 'False', 'False', 'Missing']);
    const restricted = load(`${DIR}/synthetic.ppl.json`);
    restricted.nodes[0].contract.admissible.assertionKind.in = ['ClinicianDocumented'];
    const file = join(dir, 'restricted.json'); writeFileSync(file, JSON.stringify(restricted));
    expect(names.map(n => status(file, n))).toEqual(['True', 'False', 'Missing', 'Conflicting', 'Inadmissible', 'Inadmissible', 'Inadmissible', 'True', 'Missing']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
