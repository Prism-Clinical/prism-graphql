/**
 * EXPERIMENTAL, NONCLINICAL. First-program acceptance examples: I1 compile/preview checks, I2
 * isolated program-expression and preview-output checks (query results SUPPLIED from each example's
 * own expectations), and raw-input checks of one-query programs (query evidence COMPUTED from the
 * example's records; a bounded I6 slice, not I6 completion), raw-input preview checks of PPL-04 (holed
 * query), complete-query preview checks of PPL-06a–c (complete query beside an unrelated hole), and
 * multi-query raw-input checks of PPL-07a–d (two complete queries over one shared snapshot), and
 * multi-query raw-input preview checks of PPL-08a–c (complete and holed queries over one captured input).
 *
 * The program of each example is `programs/examples/<id>.ppl`, and its patient `<id>.pplcase`, where it has one (card
 * P3.7). Its hand-derived expectations, and the patient again, are in the JSON document of the example under `docs/`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCases } from '../case/parse';
import { runCase, runPatient } from '../case/run';
import { compileText, compileTextPreview } from '../text/compile';
import { PROGRAM_DIR, runProgramExamples } from './support/program-runner';
import { executeTyped, previewTyped } from './support/typed-records';

type Json = { [key: string]: any }; // example documents are untyped JSON

describe('the 16 program examples', () => {
  const TEXTS = join(__dirname, 'programs', 'examples');
  /** Examples that text cannot write, each with the reason. Every other example has its files. */
  const NOT_CONVERTED: { readonly [id: string]: string } = {
    'PPL-05b':
      "Its mistake is an enum value (AssertionValue.Affirmed) as an operand of 'all'. Text has no enum values outside an evidence criterion, " +
      "so the operand cannot be written: a text value after 'and' is a syntax error, not a wrong type. A name of the wrong type as an operand is tested in compile.test.ts.",
  };
  const examples = readdirSync(join(PROGRAM_DIR, 'examples'))
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(readFileSync(join(PROGRAM_DIR, 'examples', file), 'utf8')) as Json);
  const converted = examples.filter((ex) => !(ex['id'] in NOT_CONVERTED));
  const read = (file: string) => readFileSync(join(TEXTS, file), 'utf8');
  /** The example's patient as the engine reads it, or null when it has none. */
  const patientOf = (ex: Json) => {
    if (ex['input'] === null) return null;
    const { supersedesSnapshot, context, ...s } = ex['input'] as Json;
    if (supersedesSnapshot !== null) throw new Error(`${ex['id']} supersedes a snapshot, which a case cannot say yet`);
    return { subject: context.subject, revisions: s['records'], retractions: s['retractions'], contextEncounter: context.encounter, contextEpisode: context.episode, snapshot: { id: s['snapshot'], coverage: s['coverage'], failures: s['failures'], rejectedItems: s['rejectedItems'] } };
  };
  /** The text program's package: complete when it compiles, else its preview. */
  const packageOf = (file: string) => {
    const complete = compileText(read(file), file);
    if (complete.outcome === 'Compiled') return complete.package;
    const preview = compileTextPreview(read(file), file);
    if (preview.outcome !== 'PreviewPackage') throw new Error(`${file} does not compile: ${JSON.stringify(preview.diagnostics)}`);
    return preview.package;
  };

  it('are 16, each written in text or listed with its reason, and the folder holds their files and no other', () => {
    expect(examples).toHaveLength(16);
    expect(converted).toHaveLength(15);
    expect(Object.keys(NOT_CONVERTED)).toEqual(['PPL-05b']);
    const files = converted.flatMap((ex) => [`${ex['id']}.ppl`, ...(patientOf(ex) === null ? [] : [`${ex['id']}.pplcase`])]);
    expect(readdirSync(TEXTS).sort()).toEqual(files.sort());
    expect(files.filter((file) => file.endsWith('.pplcase'))).toHaveLength(14);
  });

  it.each(converted.filter((ex) => patientOf(ex) !== null).map((ex) => [ex['id'] as string, ex] as const))('%s: the case gives what the patient of the example gives, passes, and leaves nothing unchecked', (id, ex) => {
    const pkg = packageOf(`${id}.ppl`);
    const parsed = parseCases(read(`${id}.pplcase`), `${id}.pplcase`);
    expect(parsed.diagnostics).toEqual([]);
    const [node, ...others] = parsed.tree!.cases;
    expect(others).toEqual([]);
    const { expects, ...patient } = node!;
    const input = patientOf(ex)!;
    expect(runPatient(patient, pkg)).toEqual(pkg.kind === 'CompiledPackage' ? executeTyped(pkg, input) : previewTyped(pkg, input));
    expect(runCase(node!, pkg)).toEqual({ passed: true, differences: [], notChecked: [], errors: [] });
    expect(expects).toHaveLength(pkg.declarations.length);
  });

  // The hand-derived expectations of each example.
  const reports = runProgramExamples((id) => (id in NOT_CONVERTED ? null : { text: read(`${id}.ppl`), file: `${id}.ppl` }));
  it('each gets its kinds of check, and as many as its JSON program got before card P5.9', () => {
    expect(reports.map((r) => r.id)).toEqual(converted.map((ex) => ex['id']));
    expect(reports.filter((r) => r.rawChecked > 0).map((r) => r.id)).toEqual(['PPL-01', 'PPL-02', 'PPL-03']);
    expect(reports.filter((r) => r.rawPreviewChecked > 0 && r.partialStageChecked > 0).map((r) => r.id)).toEqual(['PPL-04']);
    expect(reports.filter((r) => r.completePreviewChecked > 0).map((r) => r.id)).toEqual(['PPL-06a', 'PPL-06b', 'PPL-06c']);
    expect(reports.filter((r) => r.multiRawChecked > 0).map((r) => r.id)).toEqual(['PPL-07a', 'PPL-07b', 'PPL-07c', 'PPL-07d']);
    expect(reports.filter((r) => r.multiPreviewChecked > 0).map((r) => r.id)).toEqual(['PPL-08a', 'PPL-08b', 'PPL-08c']);
    // In the order of the report: compiler, isolated, preview output, raw input, and the five kinds of preview and multi-query check.
    const CHECKS = {
      'PPL-01': [5, 6, 0, 10, 0, 0, 0, 0, 0],
      'PPL-02': [5, 6, 0, 10, 0, 0, 0, 0, 0],
      'PPL-03': [5, 6, 0, 10, 0, 0, 0, 0, 0],
      'PPL-04': [9, 0, 9, 0, 9, 4, 0, 0, 0],
      'PPL-05a': [6, 0, 0, 0, 0, 0, 0, 0, 0],
      'PPL-06a': [9, 0, 7, 0, 0, 0, 11, 0, 0],
      'PPL-06b': [9, 0, 7, 0, 0, 0, 11, 0, 0],
      'PPL-06c': [9, 0, 7, 0, 0, 0, 11, 0, 0],
      'PPL-07a': [5, 8, 0, 0, 0, 0, 0, 16, 0],
      'PPL-07b': [5, 8, 0, 0, 0, 0, 0, 16, 0],
      'PPL-07c': [5, 8, 0, 0, 0, 0, 0, 16, 0],
      'PPL-07d': [5, 8, 0, 0, 0, 0, 0, 16, 0],
      'PPL-08a': [9, 0, 10, 0, 0, 0, 0, 0, 21],
      'PPL-08b': [9, 0, 12, 0, 0, 0, 0, 0, 21],
      'PPL-08c': [9, 0, 12, 0, 0, 0, 0, 0, 22],
    };
    expect(Object.fromEntries(reports.map(({ id, failures: _failures, outOfScope: _outOfScope, ...numbers }) => [id, Object.values(numbers)]))).toEqual(CHECKS);
  });
  it.each(reports.map((r) => [r.id, r] as const))('%s: the compile, execution, preview and raw-input expectations hold on the text program', (_id, r) => {
    expect(r.failures).toEqual([]);
  });

  it('PPL-05a fails in both modes with the code of the spec (6.5), at the name, in the rule that reads it', () => {
    const text = read('PPL-05a.ppl');
    const lines = text.split('\n');
    const line = lines.findIndex((l) => l.includes('"q.demo.missing"'));
    for (const r of [compileText(text, 'PPL-05a.ppl'), compileTextPreview(text, 'PPL-05a.ppl')]) {
      expect(r.outcome).toBe('CompileFailure');
      expect(r.diagnostics.map((d) => [d.code, d.rule, d.span.start.line, d.span.start.column])).toEqual([['UNDEFINED_REFERENCE', 'p.demo', line + 1, lines[line]!.indexOf('"q.demo.missing"') + 1]]);
    }
  });

  it('PPL-05b cannot be written: a value that is not a condition cannot follow "and"', () => {
    const text = read('PPL-01.ppl');
    const wrong = text.replace('"applicability" and "p.demo"', `"applicability" and "p.demo" and 'Affirmed'`);
    expect(wrong).not.toBe(text);
    expect(compileText(wrong, 'x.ppl').diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
  });
});
