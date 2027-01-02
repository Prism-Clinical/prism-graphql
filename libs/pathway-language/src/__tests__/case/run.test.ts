/**
 * EXPERIMENTAL, NONCLINICAL. Card P3.5: `expect` lines, and running a case against a program and comparing.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCases } from '../../case/parse';
import { CaseRunError, runCase, runPatient } from '../../case/run';
import { compileText, compileTextPreview } from '../../text/compile';

const program = (name: string) => readFileSync(join(__dirname, '..', 'programs', name), 'utf8');
const compiled = (text: string) => {
  const result = compileText(text, 'a.ppl');
  if (result.outcome !== 'Compiled') throw new Error(JSON.stringify(result.diagnostics));
  return result.package;
};
const GERD = compiled(program('gerd-synthetic.ppl'));
const ADVICE = compiled(program('r6-gerd-education.ppl'));

const record = (source: string, id: string, assertion: string, code = 'item-x') =>
  `  record Tuple { source: '${source}', localId: '${id}', revision: '1', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', episode: 'E1', encounter: 'N1', ` +
  `concept: Tuple { system: '${code === 'item-x' ? 'demo-cs' : 'trial-r6-cs'}', code: '${code}' }, assertion: '${assertion}', assertionKind: 'ClinicianDocumented', ` +
  `author: Tuple { actor: 'u1', permissions: { } }, provenance: Tuple { acquisition: 'a0', sourceRecordRef: '${source}:${id}:1' } }\n`;
const COVERAGE = `  coverage Tuple { id: 'cov-all', appliesTo: 'snap-1', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: { 's1', 's2', 's-assess' }, status: 'Complete', attestedBy: 'demo-adapter@1' }\n`;
const head = (library: string, version = '0') =>
  `case "C"\n  program ${library} version '${version}'\n  subject 'P1' episode 'E1' encounter 'N1'\n  snapshot 'snap-1'\n  failures none retractions none rejected none\n${COVERAGE}`;
const GERD_HEAD = head('"trial.gerd.synthetic-assessment"');
const one = (text: string) => {
  const read = parseCases(text, 'a.pplcase');
  expect(read.diagnostics).toEqual([]);
  return read.tree!.cases[0]!;
};
const problem = (text: string) => {
  const { diagnostics } = parseCases(text, 'a.pplcase');
  expect(diagnostics).toHaveLength(1);
  return [diagnostics[0]!.code, `${diagnostics[0]!.span.start.line}:${diagnostics[0]!.span.start.column}`, diagnostics[0]!.message];
};
const AFFIRMED = GERD_HEAD + record('s1', 'r1', 'Affirmed');
const CONFLICT = AFFIRMED + record('s2', 'r2', 'Denied');

describe('running a case', () => {
  it('a correct case passes, and lists what it does not mention (R-CASE-4)', () => {
    const result = runCase(one(`${AFFIRMED}  expect evidence "q.demo" True supported by 's1/r1@1'\n  expect define "p.demo" true\n  expect finding "f.demo" True\n`), GERD);
    expect(result).toEqual({ passed: true, differences: [], notChecked: ['applicability'], errors: [] });
  });
  it('a case with a reading error never passes and is never run, though the line with the error is not in the tree', () => {
    // Found by review: the reader reported 'Maybe' and left the line out, and the case then passed on its other line.
    const maybe = parseCases(`${AFFIRMED}  expect evidence "q.demo" True\n  expect finding "f.demo" Maybe\n`, 'a.pplcase');
    expect(maybe.diagnostics.map((d) => d.message)).toEqual(['The expected result of a finding is True, False or Unknown.']);
    const node = maybe.tree!.cases[0]!;
    expect([node.expects.length, node.errors]).toEqual([1, 1]);
    const result = runCase(node, GERD);
    expect(result.passed).toBe(false);
    expect(result.errors.map((e) => e.message)).toEqual(['The case has an error of its own, so it was not run. The diagnostics of reading it say what is wrong.']);
    const { expects: _expects, ...patient } = node;
    expect(() => runPatient(patient, GERD)).toThrow(CaseRunError);
    // The same for a result that is expected twice: the second line is not in the tree either.
    const twice = parseCases(`${AFFIRMED}  expect finding "f.demo" True\n  expect finding "f.demo" False\n`, 'a.pplcase').tree!.cases[0]!;
    expect(runCase(twice, GERD).passed).toBe(false);
    // A sound case in the same file still runs.
    const two = parseCases(`${AFFIRMED}  expect finding "f.demo" Maybe\n${AFFIRMED.replace('case "C"', 'case "D"')}  expect finding "f.demo" True\n`, 'a.pplcase').tree!.cases;
    expect(two.map((c) => runCase(c, GERD).passed)).toEqual([false, true]);
  });
  it('a wrong cause fails and shows both', () => {
    const result = runCase(one(`${CONFLICT}  expect evidence "q.demo" Unknown because Missing\n  expect define "p.demo" Unknown because Conflicting\n`), GERD);
    expect(result.passed).toBe(false);
    expect(result.differences.map(({ output, expected, actual, span }) => [output, expected, actual, span.start.line])).toEqual([['q.demo', 'Unknown because Missing', 'Unknown because Conflicting', 9]]);
    expect(result.notChecked).toEqual(['applicability', 'f.demo']);
  });
  it('a wrong value and wrong supporting records fail', () => {
    const result = runCase(one(`${AFFIRMED}  expect evidence "q.demo" False\n  expect define "p.demo" True supported by 's1/r9@1'\n  expect finding "f.demo" True supported by 's1/r1@1'\n`), GERD);
    expect(result.differences.map(({ output, expected, actual }) => [output, expected, actual])).toEqual([
      ['q.demo', 'False', 'True'],
      ['p.demo', "True supported by 's1/r9@1'", "True supported by 's1/r1@1'"],
    ]);
  });
  it('a recommendation is compared by its disposition', () => {
    const text = (disposition: string) => `${head('"trial.r6.gerd.education-companion"')}${record('s1', 'r1', 'Affirmed', 'gerd-clinician-reported')}  expect recommendation "r.gerd.small-frequent-meals" ${disposition}\n`;
    expect(runCase(one(text('Proposed')), ADVICE).passed).toBe(true);
    expect(runCase(one(text('Withheld')), ADVICE).differences).toMatchObject([{ expected: 'Withheld', actual: 'Proposed' }]);
  });
  it('a marker is expected by name in a preview', () => {
    const preview = compileTextPreview(program('gerd-preview.ppl'), 'a.ppl');
    if (preview.outcome !== 'PreviewPackage') throw new Error('no preview');
    const pkg = preview.package;
    const text = (line: string) => `${head(/^[A-Za-z]+$/.test(pkg.packageId) ? pkg.packageId : `"${pkg.packageId}"`, pkg.libraryVersion)}  ${line}\n`;
    expect(runCase(one(text(`expect marker "q.pd"\n  expect marker "f.alarm"`)), pkg)).toMatchObject({ passed: true, errors: [], notChecked: ['applicability', 'p.alarm'] });
    expect(runCase(one(text(`expect define "p.alarm" True`)), pkg).differences).toMatchObject([{ expected: 'True', actual: 'marker' }]);
    expect(runCase(one(`${AFFIRMED}  expect marker "p.demo"\n`), GERD).differences).toMatchObject([{ expected: 'marker', actual: 'True' }]);
  });
  it('expecting a rule the program lacks is an error, not a pass (R-CASE-3)', () => {
    const result = runCase(one(`${AFFIRMED}  expect define "p.other" True\n  expect finding "q.demo" True\n`), GERD);
    expect(result.passed).toBe(false);
    expect(result.errors.map((e) => [e.code, e.span.start.line, e.message])).toEqual([
      ['UNDEFINED_REFERENCE', 8, 'The program trial.gerd.synthetic-assessment has no rule named "p.other".'],
      ['TYPE_MISMATCH', 9, '"q.demo" is evidence in this program, and this line expects a finding.'],
    ]);
  });
  it('a case with no expect does not pass', () => {
    const result = runCase(one(AFFIRMED), GERD);
    expect(result.passed).toBe(false);
    expect(result.errors.map((e) => e.code)).toEqual(['MISSING_CLAUSE']);
  });
  it('another library, or another version, is an error and runs nothing (R-CASE-8)', () => {
    const expectLine = `  expect finding "f.demo" True\n`;
    for (const [start, message] of [
      [head('Other'), 'This case is written for the library Other, and the program given is trial.gerd.synthetic-assessment. It was not run.'],
      [head('"trial.gerd.synthetic-assessment"', '1'), "This case is written for version '1' of trial.gerd.synthetic-assessment, and the program given is version '0'. It was not run."],
    ]) {
      // No record and a wrong coverage would change nothing: the run is never reached.
      const result = runCase(one(start + record('s1', 'r1', 'Affirmed') + expectLine), GERD);
      expect(result).toMatchObject({ passed: false, differences: [], notChecked: [] });
      expect(result.errors.map((e) => e.message)).toEqual([message]);
    }
    const { libraryVersion, ...unversioned } = GERD;
    expect(runCase(one(AFFIRMED + expectLine), unversioned as typeof GERD).errors[0]!.message).toContain('states no version');
  });
  it('what the engine cannot hold yet is an error, not a pass', () => {
    const changed = (from: string, to: string) => runCase(one(`${AFFIRMED.replace(from, to)}  expect finding "f.demo" True\n`), GERD);
    const dated = (line: string) => changed("snapshot 'snap-1'", `snapshot 'snap-1'\n  ${line}`);
    const result = changed("episode 'E1'", "episode 'E1' started @2026-05-01");
    expect(result.passed).toBe(false);
    expect(result.errors.map((e) => e.code)).toEqual(['NOT_AVAILABLE_YET']);
    // A run date is held from card P3.10 on.
    expect(dated('today @2026-12-27')).toMatchObject({ passed: true, errors: [] });
  });
});

describe('the expected results never reach the engine', () => {
  it('changing an expect line changes no result', () => {
    const right = one(`${CONFLICT}  expect evidence "q.demo" Unknown because Conflicting\n`);
    const wrong = one(`${CONFLICT}  expect finding "f.demo" True supported by 's9/r9@9'\n  expect define "p.demo" False\n`);
    const none = one(CONFLICT);
    const results = [right, wrong, none].map(({ expects, ...patient }) => runPatient(patient, GERD));
    expect(results[1]).toEqual(results[0]);
    expect(results[2]).toEqual(results[0]);
    // The patient part of the three cases is the same value, so the engine could not tell them apart.
    const patientOf = ({ expects, span, ...patient }: typeof right) => patient;
    expect(patientOf(wrong)).toEqual(patientOf(right));
    expect(JSON.stringify(patientOf(right))).not.toContain('expect');
  });
});

describe('reading an expect line', () => {
  const line = (text: string) => problem(`${AFFIRMED}  expect ${text}\n`);
  it('reads each form', () => {
    const node = one(`${AFFIRMED}  expect evidence "a" Unknown because Missing, Conflicting\n  expect define "b" false supported by 's1/r1@1', 's2/r2@1'\n  expect recommendation "c" NotApplicable\n  expect marker "d"\n`);
    expect(node.expects.map(({ kind, name, value, causes, supportedBy }) => [kind, name.value, value, causes, supportedBy])).toEqual([
      ['evidence', 'a', 'Unknown', ['Missing', 'Conflicting'], null],
      ['define', 'b', 'False', null, ['s1/r1@1', 's2/r2@1']],
      ['recommendation', 'c', 'NotApplicable', null, null],
      ['marker', 'd', null, null, null],
    ]);
  });
  it('refuses what is wrong, each with one error', () => {
    expect(line('step "a" Open')[0]).toBe('SYNTAX_ERROR');
    expect(line('evidence a True')[2]).toBe("'expect evidence' is followed by the name of the rule in double quotes.");
    expect(line('evidence "a" Maybe')[2]).toBe('The expected result of evidence is True, False or Unknown.');
    expect(line('recommendation "a" True')[2]).toBe('The expected result of a recommendation is Proposed, Withheld, Unresolved or NotApplicable.');
    expect(line('recommendation "a" proposed')[0]).toBe('SYNTAX_ERROR');
    expect(line('define "a" Unknown')[2]).toBe('An Unknown result states its causes: expect define "a" Unknown because Missing.');
    expect(line('define "a" True because Missing')[2]).toBe("'because' gives the causes of an Unknown result, and this line expects True.");
    expect(line('define "a" Unknown because Sleepy')[2]).toContain("'Sleepy' is not a cause.");
    expect(line('define "a" Unknown because Missing,')[2]).toContain('A cause is missing here.');
    expect(line('define "a" Unknown because Missing supported by \'s1/r1@1\'')[2]).toContain("'supported by' names the records behind a True or False result");
    expect(line('define "a" True supported by s1')[2]).toContain('A supporting record is written in single quotes');
    expect(line('marker "a" True')[2]).toContain("'True' does not belong here.");
    expect(line('define "a" True extra')).toEqual(['SYNTAX_ERROR', '8:26', expect.stringContaining("'extra' does not belong here.")]);
  });
  it("'supported by none' says that no record stands behind the result", () => {
    expect(one(`${AFFIRMED}  expect define "applicability" True supported by none\n`).expects[0]!.supportedBy).toEqual([]);
    expect(runCase(one(`${AFFIRMED}  expect define "applicability" True supported by none\n`), GERD).passed).toBe(true);
    expect(runCase(one(`${AFFIRMED}  expect define "p.demo" True supported by none\n`), GERD).differences).toMatchObject([{ expected: 'True supported by none', actual: "True supported by 's1/r1@1'" }]);
  });
  it('a rule expected twice is an error (R-CASE-2)', () => {
    expect(problem(`${AFFIRMED}  expect define "a" True\n  expect marker "a"\n`)).toEqual(['REPEATED_CLAUSE', '9:3', '"a" already has an expected result, on line 8. Each rule is expected once in a case.']);
  });
});
