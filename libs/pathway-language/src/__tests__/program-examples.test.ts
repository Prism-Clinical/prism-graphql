/**
 * EXPERIMENTAL, NONCLINICAL. First-program acceptance examples: I1 compile/preview checks, I2
 * isolated program-expression and preview-output checks (query results SUPPLIED from each example's
 * own expectations), and raw-input checks of one-query programs (query evidence COMPUTED from the
 * example's records; a bounded I6 slice, not I6 completion), raw-input preview checks of PPL-04 (holed
 * query), complete-query preview checks of PPL-06a–c (complete query beside an unrelated hole), and
 * multi-query raw-input checks of PPL-07a–d (two complete queries over one shared snapshot), and
 * multi-query raw-input preview checks of PPL-08a–c (complete and holed queries over one captured input).
 *
 * Card P3.7 adds the same examples as text: `programs/examples/<id>.ppl`, and a `.pplcase` where the example has
 * a patient. The second half of this file checks them. The JSON half stays until the JSON compiler is deleted (P5.9).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCases } from '../case/parse';
import { expectLines, runCase } from '../case/run';
import { executeFromRawRecords, executePreviewFromRawRecords } from '../execute/raw';
import { compileText, compileTextPreview } from '../text/compile';
import { compareProgram } from './support/convert/compare';
import { jsonToPpl } from './support/convert/json-to-ppl';
import { scenarioToCase } from './support/convert/scenario-to-case';
import { applyPatch, PROGRAM_DIR, runProgramExamples } from './support/program-runner';

describe('first-program examples: I1 compile/preview and I2 isolated execution', () => {
  const reports = runProgramExamples();

  it('reports what was and was not checked', () => {
    // eslint-disable-next-line no-console
    console.log(
      [
        `examples: ${reports.length}`,
        ...reports.map(
          (r) =>
            `${r.id}: compiler ${r.checked}, isolated program-expression ${r.executionChecked}, preview-output ${r.previewChecked}, raw-input ${r.rawChecked}, raw-input preview ${r.rawPreviewChecked}, partial query-stage ${r.partialStageChecked}, complete-query preview ${r.completePreviewChecked}, multi-query raw-input ${r.multiRawChecked}, multi-query preview ${r.multiPreviewChecked} checks (failures ${r.failures.length}); outside scope: ${r.outOfScope.join('; ') || 'none'}`,
        ),
      ].join('\n'),
    );
    expect(reports.length).toBeGreaterThan(0);
    expect(reports.filter((r) => r.rawChecked > 0).map((r) => r.id)).toEqual(['PPL-01', 'PPL-02', 'PPL-03']);
    expect(reports.filter((r) => r.rawPreviewChecked > 0 && r.partialStageChecked > 0).map((r) => r.id)).toEqual(['PPL-04']);
    expect(reports.filter((r) => r.completePreviewChecked > 0).map((r) => r.id)).toEqual(['PPL-06a', 'PPL-06b', 'PPL-06c']);
    expect(reports.filter((r) => r.multiRawChecked > 0).map((r) => r.id)).toEqual(['PPL-07a', 'PPL-07b', 'PPL-07c', 'PPL-07d']);
    expect(reports.filter((r) => r.multiPreviewChecked > 0).map((r) => r.id)).toEqual(['PPL-08a', 'PPL-08b', 'PPL-08c']);
  });

  it.each(reports.map((r) => [r.id, r] as const))('%s: compile, isolated-execution, preview-output and raw-input expectations hold', (_id, r) => {
    expect(r.failures).toEqual([]);
  });
});

type Json = { [key: string]: any }; // example documents are untyped JSON

describe('the 16 program examples as text (P3.7)', () => {
  const TEXTS = join(__dirname, 'programs', 'examples');
  /** Examples that text cannot write, each with the reason. Every other example is converted. */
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
  /** The example's JSON program, with its patch applied once. */
  const jsonProgram = (ex: Json) => applyPatch(JSON.parse(readFileSync(join(PROGRAM_DIR, 'examples', ex['program'].file), 'utf8')), ex['program'].patch) as Json;
  /** The example's patient as a scenario, or null when it has none. What is left out holds nothing to convert. */
  const scenarioOf = (ex: Json): Json | null => {
    if (ex['input'] === null) return null;
    const { supersedesSnapshot, note, context, ...scenario } = ex['input'] as Json;
    if (supersedesSnapshot !== null) throw new Error(`${ex['id']} supersedes a snapshot, which a case cannot say yet`);
    // The clock and the mode are read by nothing: the JSON half lists both as out of scope.
    const { clock: _clock, mode: _mode, ...bound } = context as Json;
    return { description: `NONCLINICAL. ${ex['id']}: ${ex['title']}${note === undefined ? '' : ` ${note}`}`, ...scenario, context: bound };
  };
  /** The file holds what the converter writes; with PPL_WRITE_CASES=1 it is written first. */
  const sameAsConverted = (file: string, text: string): void => {
    if (process.env['PPL_WRITE_CASES'] === '1') writeFileSync(join(TEXTS, file), text);
    expect(existsSync(join(TEXTS, file)) ? read(file) : '(no file)').toBe(text);
  };
  /** The text program's package: complete when it compiles, else its preview. */
  const packageOf = (file: string) => {
    const complete = compileText(read(file), file);
    if (complete.outcome === 'Compiled') return complete.package;
    const preview = compileTextPreview(read(file), file);
    if (preview.outcome !== 'PreviewPackage') throw new Error(`${file} does not compile: ${JSON.stringify(preview.diagnostics)}`);
    return preview.package;
  };

  // The runner below reads the program files while the tests are being collected, so a rewrite starts here.
  if (process.env['PPL_WRITE_CASES'] === '1') for (const ex of converted) writeFileSync(join(TEXTS, `${ex['id']}.ppl`), jsonToPpl(jsonProgram(ex)));

  it('are 16, each converted or listed with its reason, and the folder holds their files and no other', () => {
    expect(examples).toHaveLength(16);
    expect(converted).toHaveLength(15);
    expect(Object.keys(NOT_CONVERTED)).toEqual(['PPL-05b']);
    const files = converted.flatMap((ex) => [`${ex['id']}.ppl`, ...(scenarioOf(ex) === null ? [] : [`${ex['id']}.pplcase`])]);
    expect(readdirSync(TEXTS).sort()).toEqual(files.sort());
    expect(files.filter((file) => file.endsWith('.pplcase'))).toHaveLength(14);
  });

  it.each(converted.map((ex) => [ex['id'] as string, ex] as const))('%s: the text is what the converter writes, and it gives what the JSON program gives', (id, ex) => {
    const json = jsonProgram(ex);
    sameAsConverted(`${id}.ppl`, jsonToPpl(json));
    const scenario = scenarioOf(ex);
    const { description: _description, ...patient } = scenario ?? {};
    // Both compilers, and both engines on the patient: no difference but the ones `compare.ts` names.
    expect(compareProgram(json, read(`${id}.ppl`), scenario === null ? [] : [patient])).toEqual([]);
  });

  it.each(converted.filter((ex) => scenarioOf(ex) !== null).map((ex) => [ex['id'] as string, ex] as const))('%s: the case is what the converter writes, passes, and leaves nothing unchecked', (id, ex) => {
    const pkg = packageOf(`${id}.ppl`);
    const s = scenarioOf(ex)!;
    const input = { subject: s['context'].subject, revisions: s['records'], retractions: s['retractions'], contextEncounter: s['context'].encounter, contextEpisode: s['context'].episode, snapshot: { id: s['snapshot'], coverage: s['coverage'], failures: s['failures'], rejectedItems: s['rejectedItems'] } };
    const result = pkg.kind === 'CompiledPackage' ? executeFromRawRecords(pkg, input) : executePreviewFromRawRecords(pkg, input);
    sameAsConverted(`${id}.pplcase`, scenarioToCase(s, { name: id, library: pkg.packageId, version: pkg.libraryVersion!, expects: expectLines(pkg, result) }));
    const parsed = parseCases(read(`${id}.pplcase`), `${id}.pplcase`);
    expect(parsed.diagnostics).toEqual([]);
    const [node, ...others] = parsed.tree!.cases;
    expect(others).toEqual([]);
    expect(runCase(node!, pkg)).toEqual({ passed: true, differences: [], notChecked: [], errors: [] });
    expect(node!.expects).toHaveLength(pkg.declarations.length);
  });

  // The hand-derived expectations of each example, checked on the text program: the same checks as the JSON half.
  const reports = runProgramExamples(PROGRAM_DIR, (id) => (id in NOT_CONVERTED ? null : { text: read(`${id}.ppl`), file: `${id}.ppl` }));
  it('the text programs get the same kinds of check as the JSON programs', () => {
    expect(reports.map((r) => r.id)).toEqual(converted.map((ex) => ex['id']));
    expect(reports.filter((r) => r.rawChecked > 0).map((r) => r.id)).toEqual(['PPL-01', 'PPL-02', 'PPL-03']);
    expect(reports.filter((r) => r.rawPreviewChecked > 0 && r.partialStageChecked > 0).map((r) => r.id)).toEqual(['PPL-04']);
    expect(reports.filter((r) => r.completePreviewChecked > 0).map((r) => r.id)).toEqual(['PPL-06a', 'PPL-06b', 'PPL-06c']);
    expect(reports.filter((r) => r.multiRawChecked > 0).map((r) => r.id)).toEqual(['PPL-07a', 'PPL-07b', 'PPL-07c', 'PPL-07d']);
    expect(reports.filter((r) => r.multiPreviewChecked > 0).map((r) => r.id)).toEqual(['PPL-08a', 'PPL-08b', 'PPL-08c']);
    const json = runProgramExamples().filter((r) => !(r.id in NOT_CONVERTED));
    const counts = ({ id, failures: _failures, outOfScope: _outOfScope, ...numbers }: (typeof reports)[number]) => ({ id, ...numbers });
    expect(reports.map(counts)).toEqual(json.map(counts));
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
