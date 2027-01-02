/**
 * EXPERIMENTAL, NONCLINICAL. Integration tests of the `try:ppl` developer runner (src/try/try-ppl.ts)
 * over the shipped editable files in try/. Expected Finding values are independent of the runner:
 * they are the acceptance expectations of PPL-01–03 (EA-001, EA-002, EA-005) and EA-007, and of
 * PPL-08a for the preview program. The readable output is checked against the engine's own result,
 * computed here without the runner. Programs are text and scenarios are cases (cards P3.17 and P5.8).
 */
import * as fromRecords from '../execute/from-records';
import { RawExecutionConfigurationError, type NodeRef } from '../index';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseCases } from '../case/parse';
import { runPatient } from '../case/run';
import { compileText, compileTextPreview } from '../text/compile';
import { EXIT, run } from '../try/try-ppl';

const ROOT = join(__dirname, '..', '..');
const PROGRAM = 'try/programs/schematic.ppl';
const PREVIEW = 'try/programs/schematic-preview.ppl';
const scenario = (n: string) => `try/scenarios/${n}.pplcase`;
type Json = { [k: string]: any }; // engine results are read as untyped JSON here
const text = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const tryPpl = (...args: string[]) => run(args, ROOT);
/** A text with one thing in it changed. A change that changes nothing fails the test. */
const changed = (before: string, from: string | RegExp, to: string) => {
  const after = before.replace(from, to);
  expect(after).not.toBe(before);
  return after;
};

/** The engine's own answer for the one case of a case text, without the runner. */
const engineOf = (programText: string, caseText: string, preview = false): Json => {
  // The file name is part of the trace's source pointers, so it is the name the command is given.
  const c = preview ? compileTextPreview(programText, PREVIEW) : compileText(programText, PROGRAM);
  if (c.outcome === 'CompileFailure') throw new Error(JSON.stringify(c.diagnostics));
  const { expects: _expects, ...patient } = parseCases(caseText, 'case').tree!.cases[0]!;
  return runPatient(patient, c.package);
};
const engineNormal = (name: string) => engineOf(text(PROGRAM), text(scenario(name)));
/** The refuted patient as a case of the preview program, with no expected result: a case need not have one to be tried. */
const PREVIEW_CASE = 'try/scenarios/preview-refuted.pplcase';
const label = (n: NodeRef) => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}`;
const roundTrip = (v: unknown) => JSON.parse(JSON.stringify(v));

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'try-ppl-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));
const write = (name: string, v: string) => {
  const p = join(dir, name);
  writeFileSync(p, v);
  return p;
};

describe('try:ppl: the supplied scenarios (normal mode)', () => {
  const cases: [string, Json, string, string[]][] = [
    ['established', { value: 'True' }, 'True: the Finding is established by this scenario', ['supporting', 's1/r1@1']],
    ['refuted', { value: 'False' }, 'False: the Finding is refuted by this scenario', ['supporting', 's1/r2@1']],
    ['missing', { value: 'Unknown', causes: ['Missing'] }, 'Unknown(Missing): the available evidence does not resolve it', ['candidates', 'none']],
    ['conflicting', { value: 'Unknown', causes: ['Conflicting'] }, 'Unknown(Conflicting): the available evidence does not resolve it', ['candidates', 's1/r1@1, s2/r2@1']],
  ];
  it.each(cases)('%s', (name, status, line, [kind, ids]) => {
    const r = tryPpl('--program', PROGRAM, '--scenario', scenario(name));
    expect(r.code).toBe(EXIT.evaluated);
    expect(r.stderr).toBe('');
    // The engine's own answer, computed independently, agrees with the expectation and the display.
    const e = engineNormal(name);
    expect(e.outputs['f.demo'].status).toEqual(status);
    const refs: NodeRef[] = e.outputs['f.demo'].supportingEvidenceIds ?? e.outputs['f.demo'].candidateEvidenceIds;
    expect(refs.length === 0 ? 'none' : refs.map(label).join(', ')).toBe(ids);
    expect(r.stdout).toContain(`  f.demo  ${line}\n`);
    expect(r.stdout).toContain(`    ${kind}: ${ids}\n`);
    expect(r.stdout).toMatch(/^Mode: +normal$/m);
    expect(r.stdout).toContain('Compile:  Compiled, 0 diagnostics');
    expect(r.stdout).not.toMatch(/safe|recommend/i);
  });

  it('shows unresolved causes with their S6 attribution, as the engine returns them', () => {
    const r = tryPpl('--program', PROGRAM, '--scenario', scenario('conflicting'));
    const e = engineNormal('conflicting');
    expect(e.queryEvidence.trace.attribution.length).toBeGreaterThan(0);
    for (const a of e.queryEvidence.trace.attribution) expect(r.stdout).toContain(`${a.cause} from ${a.stage}: ${a.reason}  [${a.label}]`);
  });
});

describe('try:ppl --json preserves the engine result', () => {
  it('normal mode', () => {
    const r = tryPpl('--program', PROGRAM, '--scenario', scenario('conflicting'), '--json');
    expect(r.code).toBe(EXIT.evaluated);
    const j = JSON.parse(r.stdout);
    expect(j.mode).toBe('normal');
    expect(j.compile).toEqual({ outcome: 'Compiled', diagnostics: [] });
    expect(j.execution).toEqual(roundTrip(engineNormal('conflicting')));
  });
  it('preview mode', () => {
    const r = tryPpl('--program', PREVIEW, '--scenario', PREVIEW_CASE, '--preview', '--json');
    expect(r.code).toBe(EXIT.evaluated);
    expect(JSON.parse(r.stdout).execution).toEqual(roundTrip(engineOf(text(PREVIEW), text(PREVIEW_CASE), true)));
  });
});

describe('try:ppl authoring holes', () => {
  it('normal compilation refuses a holed program and executes nothing', () => {
    const file = PREVIEW_CASE;
    const r = tryPpl('--program', PREVIEW, '--scenario', file);
    expect(r.code).toBe(EXIT.compileRefused);
    expect(r.stdout).toMatch(/\ntry\/programs\/schematic-preview\.ppl:\d+:\d+ UNDECIDED_ITEM "H-ALT-EST" is undecided\./);
    expect(r.stdout).toContain('Add --preview');
    expect(r.stdout).not.toContain('Findings');
    const j = JSON.parse(tryPpl('--program', PREVIEW, '--scenario', file, '--json').stdout);
    expect(j.compile.outcome).toBe('CompileFailure');
    expect(j.execution).toBeNull();
  });

  it('preview keeps the hole as a marker while the independent Finding stays determinate', () => {
    const r = tryPpl('--program', PREVIEW, '--scenario', PREVIEW_CASE, '--preview');
    expect(r.code).toBe(EXIT.evaluated);
    const e = engineOf(text(PREVIEW), text(PREVIEW_CASE), true);
    expect(e.outputs['f.both'].status).toEqual({ marker: { holes: ['H-ALT-EST'] } });
    expect(e.outputs['f.demo'].status).toEqual({ value: 'False' });
    expect(r.stdout).toContain('Authoring: INCOMPLETE, publication blocked. 1 hole(s):');
    expect(r.stdout).toContain('  f.both  Marker[H-ALT-EST]: authoring marker: a rule it depends on is unfinished\n');
    expect(r.stdout).toContain('  f.demo  False: the Finding is refuted by this scenario\n');
    // The holed query's own stages and per-record criteria, from its preview-query result.
    expect(r.stdout).toContain('stages run: S1, S2, S3, S4, S5; no S6, so no Evidence<Boolean>');
    expect(r.stdout).toContain('s1/r2@1: establishes Marker[H-ALT-EST], refutes True (S4 Selected)');
  });

  it('preview never fills a hole: a refutes hole leaves the Finding a marker for every scenario', () => {
    const holed = changed(changed(text(PROGRAM), /\napplicability /, `\nundecided "H-REFUTES": Boolean\n  explains 'test hole'\n\napplicability `), "refuted when assertion = 'Denied'", 'refuted when undecided "H-REFUTES"');
    const file = write('holed.ppl', holed);
    expect(tryPpl('--program', file, '--scenario', scenario('established')).code).toBe(EXIT.compileRefused);
    for (const s of ['established', 'refuted', 'missing']) {
      const r = tryPpl('--program', file, '--scenario', scenario(s), '--preview');
      expect(r.code).toBe(EXIT.evaluated);
      expect(r.stdout).toContain('  f.demo  Marker[H-REFUTES]');
    }
  });
});

describe('try:ppl failures', () => {
  it('a structural compiler error prevents execution in both modes', () => {
    const file = write('bad.ppl', changed(text(PROGRAM), 'finding "f.demo": "applicability" and "p.demo"', 'finding "f.demo": "applicability" and "p.nope"'));
    for (const extra of [[], ['--preview']]) {
      const r = tryPpl('--program', file, '--scenario', scenario('established'), ...extra);
      expect(r.code).toBe(EXIT.compileRefused);
      expect(r.stdout).toMatch(/bad\.ppl:\d+:\d+ UNDEFINED_REFERENCE /);
      expect(r.stdout).not.toContain('Findings');
      expect(r.stdout).not.toContain('Add --preview');
    }
  });

  it('a scenario that is no case file, a missing file and a wrong command line are input errors; nothing is evaluated', () => {
    // A JSON scenario is no longer read (card P5.8): the message says what a scenario is.
    const json = tryPpl('--program', PROGRAM, '--scenario', 'try/scenarios/established.json');
    expect(json).toEqual({ code: EXIT.input, stdout: '', stderr: 'input error: scenario file try/scenarios/established.json is not a .pplcase file: a scenario is a case\n' });
    expect(tryPpl('--program', PROGRAM, '--scenario', join(dir, 'absent.pplcase')).code).toBe(EXIT.input);
    expect(tryPpl('--program', PROGRAM).code).toBe(EXIT.input);
    expect(tryPpl('--program', PROGRAM, '--scenario', scenario('missing'), '--verbose').code).toBe(EXIT.input);
    // Nor is a JSON program (card P5.9), with or without the options that only text has.
    for (const more of [[], ['--preview'], ['--json'], ['--documents', dir]]) {
      expect(tryPpl('--program', 'try/programs/schematic.ppl.json', '--scenario', scenario('established'), ...more)).toEqual({ code: EXIT.input, stdout: '', stderr: 'input error: program file try/programs/schematic.ppl.json is not a .ppl file: a program is written in PPL text\n' });
    }
  });
});

describe('try:ppl reads the files on every run (the guide exercises)', () => {
  it('editing the scenario changes the result', () => {
    // Without the expect lines: the edits below are of the patient, and a case need not expect anything to be tried.
    const s = text(scenario('established')).replace(/  expect .*\n/g, '');
    const file = write('s.pplcase', s);
    expect(tryPpl('--program', PROGRAM, '--scenario', file).stdout).toContain('  f.demo  True:');
    writeFileSync(file, changed(s, "assertion: 'Affirmed'", "assertion: 'Denied'"));
    expect(tryPpl('--program', PROGRAM, '--scenario', file).stdout).toContain('  f.demo  False:');
    writeFileSync(file, changed(s, /  record Tuple .*\n/, ''));
    expect(tryPpl('--program', PROGRAM, '--scenario', file).stdout).toContain('  f.demo  Unknown(Missing):');
  });

  it('editing the authored criterion changes the result, and an overlapping edit is refused', () => {
    const p = text(PROGRAM);
    const swapped = changed(changed(changed(p, "established when assertion = 'Affirmed'", "established when assertion = 'X'"), "refuted when assertion = 'Denied'", "refuted when assertion = 'Affirmed'"), "established when assertion = 'X'", "established when assertion = 'Denied'");
    expect(tryPpl('--program', write('swapped.ppl', swapped), '--scenario', scenario('established')).stdout).toContain('  f.demo  False:');
    const r = tryPpl('--program', write('overlap.ppl', changed(p, "refuted when assertion = 'Denied'", "refuted when assertion = 'Affirmed'")), '--scenario', scenario('established'));
    expect(r.code).toBe(EXIT.compileRefused);
    expect(r.stdout).toContain('EXCLUSIVE_BRANCH_OVERLAP');
  });

  it('narrowing admissibility makes the record inadmissible', () => {
    const narrowed = changed(text(PROGRAM), "kind 'ClinicianDocumented', 'PatientReport'", "kind 'PatientReport'");
    const r = tryPpl('--program', write('p.ppl', narrowed), '--scenario', scenario('established'));
    expect(r.stdout).toContain('  f.demo  Unknown(Inadmissible):');
  });
});

describe('R4: the runner shows a normal Recommendation explicitly, never as a Finding', () => {
  // Labelled test copy of the GERD program with R1 §6.3 r.demo; the accepted file is unchanged.
  const source = `${text('try/gerd/synthetic.ppl')}
recommendation "r.demo"
  action education 'Synthetic education action: NOT clinical advice'
  direction for
  strength none
  indicated when "p.demo"
  requires none
  excluded when none
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
  rationale 'Synthetic test copy. Not clinical advice.'
`;
  const scenarioPath = 'try/gerd/scenarios/affirmed.pplcase';

  it('normal: exit 0, a Recommendations section with the disposition and NoChecksDeclared; Findings list only f.demo', () => {
    const r = tryPpl('--program', write('r4-test-copy.ppl', source), '--scenario', scenarioPath, '--full');
    expect(r.code).toBe(EXIT.evaluated);
    const findings = r.stdout.slice(r.stdout.indexOf('\nFindings\n'), r.stdout.indexOf('\nRecommendations'));
    expect(findings).toContain('f.demo');
    expect(findings).not.toContain('r.demo');
    expect(r.stdout).toContain('  r.demo  Proposed / ELIGIBLE');
    expect(r.stdout).toContain('safety: NoChecksDeclared under nonclinical-no-safety-checks@0; review: Clinician; finalization: NotSupported');
    expect(r.stdout).toMatch(/r\.demo\.disposition {2}.*r4-test-copy\.ppl:\d+:\d+ {2}Proposed \/ ELIGIBLE/);
  });

  it('preview: evaluated since R5 (exit 0); the complete r.demo has its normal disposition, still outside Findings', () => {
    const r = tryPpl('--program', write('r4-test-copy.ppl', source), '--scenario', scenarioPath, '--preview');
    expect(r.code).toBe(EXIT.evaluated);
    expect(r.stdout).toContain('  r.demo  Proposed / ELIGIBLE');
    const findings = r.stdout.slice(r.stdout.indexOf('\nFindings\n'), r.stdout.indexOf('\nRecommendations'));
    expect(findings).not.toContain('r.demo');
  });
});

// ---------- Card P3.17: a .ppl program and a .pplcase scenario

describe('try:ppl reads text (card P3.17)', () => {
  const TEXT = PROGRAM;
  const TEXT_PREVIEW = PREVIEW;
  const textCase = scenario;
  /** The engine's own answer for a case, without the runner. */
  const engine = (program: string, scenarioPath: string, preview = false) => {
    const c = preview ? compileTextPreview(text(program), program) : compileText(text(program), program);
    if (c.outcome === 'CompileFailure') throw new Error(JSON.stringify(c.diagnostics));
    const { expects: _expects, ...patient } = parseCases(text(scenarioPath), scenarioPath).tree!.cases[0]!;
    return runPatient(patient, c.package);
  };

  it.each(['established', 'refuted', 'missing', 'conflicting'])('%s: exit 0, the engine result unchanged, and the case compared', (name) => {
    const j = tryPpl('--program', TEXT, '--scenario', textCase(name), '--json');
    expect([j.code, j.stderr]).toEqual([EXIT.evaluated, '']);
    expect(JSON.parse(j.stdout).execution).toEqual(roundTrip(engine(TEXT, textCase(name))));
    const r = tryPpl('--program', TEXT, '--scenario', textCase(name));
    expect(r.stdout.split('\n').filter((l) => l.startsWith('  f.demo  '))).toHaveLength(1);
    expect(r.stdout).toContain(`Scenario: ${textCase(name)}  (case "${name}")`);
    expect(r.stdout).toMatch(/\nExpected results: (\d+) of \1 as the case expects\n$/);
  });

  it('--full adds the program trace; without it the trace is left out', () => {
    expect(tryPpl('--program', TEXT, '--scenario', textCase('refuted')).stdout).not.toContain('Program trace');
    expect(tryPpl('--program', TEXT, '--scenario', textCase('refuted'), '--full').stdout).toContain('Program trace (source pointers into the program file)');
  });

  it('preview: exit 0 with the preview result', () => {
    // The refuted patient as a case of the preview program, with no expected result: a case need not have one to be tried.
    const patient = text(textCase('refuted')).replace('"schematic.demo-finding"', '"schematic.demo-finding-preview"').split('\n').filter((l) => !l.trim().startsWith('expect ')).join('\n');
    const file = write('preview.pplcase', patient);
    const r = tryPpl('--program', TEXT_PREVIEW, '--scenario', file, '--preview', '--json');
    expect([r.code, r.stderr]).toEqual([EXIT.evaluated, '']);
    const c = compileTextPreview(text(TEXT_PREVIEW), TEXT_PREVIEW);
    if (c.outcome === 'CompileFailure') throw new Error('expected a preview package');
    expect(JSON.parse(r.stdout).execution).toEqual(roundTrip(runPatient(parseCases(patient, file).tree!.cases[0]!, c.package)));
    const shown = tryPpl('--program', TEXT_PREVIEW, '--scenario', file, '--preview');
    expect(shown.stdout).toMatch(/^Mode: +preview$/m);
    expect(shown.stdout).not.toContain('Expected results');
    // Without --preview the holed program is refused.
    expect(tryPpl('--program', TEXT_PREVIEW, '--scenario', file).code).toBe(EXIT.compileRefused);
  });

  it('a number that 64 bits do not hold is no longer refused (card P4.6): the case is evaluated, and the statement is malformed', () => {
    // Until P4.6 the engine refused this case (exit 3), because a snapshot statement's digest needed 64-bit numbers.
    // No case that the reader accepts is known to be refused by the engine now.
    const kept = text(textCase('refuted')).replace(/attestedBy: 'demo-adapter@1'/, "attestedBy: malformed number '123456789012345678901234567891'");
    const r = tryPpl('--program', TEXT, '--scenario', write('kept.pplcase', kept));
    expect([r.code, r.stderr]).toEqual([EXIT.evaluated, '']);
    expect(r.stdout).toContain('  f.demo  Unknown(Invalid, InsufficientEvidence)');
    expect(r.stdout).toContain('Invalid from coverage: CellMalformedStatement');
  });
  it('exit 3 is kept as a safety exit: an engine refusal of a case is a configuration error, not Unknown evidence', () => {
    // No case that the reader accepts is known to be refused by the engine, so the refusal is put in its place here.
    const engine = jest.spyOn(fromRecords, 'executeFromRecords').mockImplementation(() => {
      throw new RawExecutionConfigurationError('a stubbed refusal');
    });
    try {
      const r = tryPpl('--program', TEXT, '--scenario', textCase('refuted'));
      expect([r.code, r.stdout]).toEqual([EXIT.configuration, '']);
      expect(r.stderr).toBe('configuration error (the engine rejected this input; no evaluation happened): a stubbed refusal\n');
    } finally {
      engine.mockRestore();
    }
  });
  it('exit 3 from a real case: one that states when the episode started', () => {
    // No stage reads when an episode started yet: the reader keeps it, and the engine refuses the run.
    const rejected = text(textCase('refuted')).replace("episode 'E1' encounter", "episode 'E1' started @2026-05-01 encounter");
    const r = tryPpl('--program', TEXT, '--scenario', write('rejected.pplcase', rejected));
    expect([r.code, r.stdout]).toEqual([EXIT.configuration, '']);
    expect(r.stderr).toMatch(/^configuration error \(the engine rejected this input; no evaluation happened\): The context states when the episode started\./);
  });

  it('a result that differs from an expect line is shown with its place; the exit code stays 0', () => {
    const changed = write('changed.pplcase', text(textCase('refuted')).replace(/expect finding "f.demo" False[^\n]*/, 'expect finding "f.demo" True'));
    const r = tryPpl('--program', TEXT, '--scenario', changed);
    expect(r.code).toBe(EXIT.evaluated);
    expect(r.stdout).toMatch(/Expected results: 3 of 4 as the case expects\n {2}.*changed\.pplcase:\d+:3 "f\.demo": expected True, the program gave False\n/);
  });

  it('exit 1: a program that does not compile, each diagnostic as file:line:column code message with its source line', () => {
    const lines = text(TEXT).split('\n');
    const at = lines.findIndex((l) => l.trim() !== '' && !l.trim().startsWith('//'));
    const broken = write('broken.ppl', [...lines.slice(0, at), '???', ...lines.slice(at)].join('\n'));
    const r = tryPpl('--program', broken, '--scenario', textCase('refuted'));
    expect([r.code, r.stderr]).toEqual([EXIT.compileRefused, '']);
    expect(r.stdout).toContain('Compile:  REFUSED');
    expect(r.stdout).toMatch(new RegExp(`\\n${broken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:${at + 1}:1 SYNTAX_ERROR [^\\n]+\\n    \\?\\?\\?\\n`));
    expect(JSON.parse(tryPpl('--program', broken, '--scenario', textCase('refuted'), '--json').stdout)).toMatchObject({ compile: { outcome: 'CompileFailure' }, execution: null });
  });

  it('exit 2: a case file with an error, with its place and source line; nothing runs', () => {
    const bad = write('bad.pplcase', text(textCase('refuted')).replace("snapshot 'snap-1'", "snapshot 'snap-1'\n  subject 'again'"));
    const r = tryPpl('--program', TEXT, '--scenario', bad);
    expect([r.code, r.stdout]).toEqual([EXIT.input, '']);
    expect(r.stderr).toMatch(/^input error: the case file .*bad\.pplcase has 1 error\(s\); nothing was executed\n.*bad\.pplcase:\d+:3 REPEATED_CLAUSE 'subject' is written twice[^\n]*\n {4} {2}subject 'again'\n$/);
  });

  it('exit 2: a file that is not UTF-8 is an input error, never read with replaced characters', () => {
    const bytes = Buffer.concat([Buffer.from(text(TEXT)), Buffer.from([0x2f, 0x2f, 0x20, 0xff, 0xfe, 0x0a])]);
    const program = join(dir, 'latin.ppl');
    writeFileSync(program, bytes);
    const r = tryPpl('--program', program, '--scenario', textCase('refuted'));
    expect([r.code, r.stdout, r.stderr]).toEqual([EXIT.input, '', `input error: program file ${program} is not valid UTF-8\n`]);
    const scenarioFile = join(dir, 'latin.pplcase');
    writeFileSync(scenarioFile, Buffer.concat([Buffer.from(text(textCase('refuted'))), Buffer.from([0xc3, 0x28])]));
    expect(tryPpl('--program', TEXT, '--scenario', scenarioFile)).toEqual({ code: EXIT.input, stdout: '', stderr: `input error: scenario file ${scenarioFile} is not valid UTF-8\n` });
  });

  it('exit 2: which case to run must be clear, and the case must be a case of this program', () => {
    const two = write('two.pplcase', `${text(textCase('refuted'))}\n${text(textCase('missing'))}`);
    expect(tryPpl('--program', TEXT, '--scenario', two)).toMatchObject({ code: EXIT.input, stderr: expect.stringContaining('holds more than one case; name one with --case: "refuted", "missing"') });
    expect(tryPpl('--program', TEXT, '--scenario', two, '--case', 'other')).toMatchObject({ code: EXIT.input, stderr: expect.stringContaining('has no case named "other"; it has "refuted", "missing"') });
    const picked = tryPpl('--program', TEXT, '--scenario', two, '--case', 'missing');
    expect(picked.code).toBe(EXIT.evaluated);
    expect(picked.stdout).toContain('(case "missing")');
    // R-CASE-8: a case written for another program is not run.
    const other = tryPpl('--program', 'try/gerd/synthetic.ppl', '--scenario', textCase('refuted'));
    expect(other.code).toBe(EXIT.input);
    expect(other.stderr).toMatch(/refuted\.pplcase:\d+:3 TYPE_MISMATCH This case is written for the library schematic\.demo-finding, and the program given is trial\.gerd\.synthetic-assessment\. It was not run\./);
    expect(tryPpl('--program', TEXT, '--scenario', textCase('refuted'), '--case')).toMatchObject({ code: EXIT.input });
  });
});

// ---------- Card P6.15, the part that needed P3.17: --documents <folder>
describe('try:ppl --documents checks the citations of a text program (card P6.15)', () => {
  const TEXT = 'try/programs/schematic.ppl';
  const CASE = 'try/scenarios/refuted.pplcase';
  const DOC = 'Title\nThe schematic finding\nLast line\n';
  const sha = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');
  /** The schematic program with one citation added to its definitions. */
  const program = (name: string, hash = sha(DOC), quote = 'The schematic finding') =>
    write(name, readFileSync(join(ROOT, TEXT), 'utf8').replace('definitions {\n', `definitions {\n  citation "C"\n    file 'source.md'\n    sha256 '${hash}'\n    lines 2 to 2\n    quote line 2 '${quote}'\n\n`));
  const documents = (name: string, files: Record<string, string>) => {
    const folder = join(dir, name);
    mkdirSync(folder);
    for (const [file, text] of Object.entries(files)) writeFileSync(join(folder, file), text);
    return folder;
  };
  const plain = tryPpl('--program', TEXT, '--scenario', CASE);

  it('a citation that matches its document: the run is the run without --documents', () => {
    const r = tryPpl('--program', program('cited.ppl'), '--scenario', CASE, '--documents', documents('docs-ok', { 'source.md': DOC }));
    expect([r.code, r.stderr]).toEqual([EXIT.evaluated, '']);
    expect(r.stdout).not.toContain('Citations:');
    // All but the banner and the line that names the program file.
    const rest = (out: string) => out.split('\n').filter((l) => !l.startsWith('Program:'));
    expect(rest(r.stdout)).toEqual(rest(plain.stdout));
  });
  it('a wrong hash and a wrong quote refuse the program, each named at its line', () => {
    const folder = documents('docs-bad', { 'source.md': DOC });
    const hash = tryPpl('--program', program('hash.ppl', sha('other')), '--scenario', CASE, '--documents', folder);
    expect(hash.code).toBe(EXIT.compileRefused);
    expect(hash.stdout).toMatch(/hash\.ppl:\d+:\d+ CITATION_HASH /);
    const quote = tryPpl('--program', program('quote.ppl', sha(DOC), 'The  schematic finding'), '--scenario', CASE, '--documents', folder);
    expect(quote.code).toBe(EXIT.compileRefused);
    expect(quote.stdout).toMatch(/quote\.ppl:\d+:\d+ CITATION_QUOTE /);
  });
  it('a document that is not in the folder: the program still runs, and the warning is shown above the result', () => {
    const r = tryPpl('--program', program('unchecked.ppl'), '--scenario', CASE, '--documents', documents('docs-empty', { 'other.md': DOC }));
    expect([r.code, r.stderr]).toEqual([EXIT.evaluated, '']);
    expect(r.stdout).toMatch(/^Citations: 1 warning\(s\)\n.*unchecked\.ppl:\d+:\d+ CITATION_NOT_CHECKED [^\n]+\n/);
    expect(r.stdout).toContain('  f.demo  False');
  });
  it('the name of a citation\'s file is matched as a name: a folder inside the folder is not looked into', () => {
    const folder = documents('docs-nested', {});
    mkdirSync(join(folder, 'inner'));
    writeFileSync(join(folder, 'inner', 'source.md'), DOC);
    const r = tryPpl('--program', program('nested.ppl'), '--scenario', CASE, '--documents', folder);
    expect(r.stdout).toMatch(/CITATION_NOT_CHECKED/);
  });
  it('without --documents no citation is checked, whatever it holds: the program runs, and the citation is on the publication list (card P6.16)', () => {
    const r = tryPpl('--program', program('silent.ppl', sha('other')), '--scenario', CASE);
    expect([r.code, r.stderr]).toEqual([EXIT.evaluated, '']);
    expect(r.stdout).not.toMatch(/Citations:|CITATION_HASH/);
    expect(r.stdout).toMatch(/^Publication: blocked by 1 item\(s\)\n.*silent\.ppl:\d+:\d+ CITATION_NOT_CHECKED /);
  });
  it('input errors: a folder that is not there, and no folder named', () => {
    const missing = tryPpl('--program', program('m.ppl'), '--scenario', CASE, '--documents', join(dir, 'nowhere'));
    expect(missing.code).toBe(EXIT.input);
    expect(missing.stderr).toMatch(/cannot read the documents folder/);
    expect(tryPpl('--program', TEXT, '--scenario', CASE, '--documents').code).toBe(EXIT.input);
  });
});

// ---------- Card P6.16: the list of what blocks publication, printed for a text program
describe('try:ppl prints what blocks publication (card P6.16)', () => {
  const CASE = 'try/scenarios/refuted.pplcase';
  it('a program with nothing on the list says so, above the result, and claims nothing more', () => {
    const r = tryPpl('--program', 'try/programs/schematic.ppl', '--scenario', CASE);
    expect(r.stdout).toMatch(/^Publication: nothing on the list of what blocks it\. [^\n]+\nPPL trial runner/);
    expect(r.stdout).not.toMatch(/\b(approved|safe)\b/i);
  });
  it('a preview with undecided items names each of them', () => {
    const patient = readFileSync(join(ROOT, CASE), 'utf8').replace('"schematic.demo-finding"', '"schematic.demo-finding-preview"').split('\n').filter((l) => !l.trim().startsWith('expect ')).join('\n');
    const r = tryPpl('--program', 'try/programs/schematic-preview.ppl', '--scenario', write('preview.pplcase', patient), '--preview');
    expect(r.code).toBe(EXIT.evaluated);
    expect(r.stdout).toMatch(/^Publication: blocked by \d+ item\(s\)\ntry\/programs\/schematic-preview\.ppl:\d+:\d+ UNDECIDED_ITEM /);
  });
  it('--json is unchanged: the list is not printed', () => {
    expect(tryPpl('--program', 'try/programs/schematic.ppl', '--scenario', CASE, '--json').stdout).not.toContain('Publication:');
  });
});

describe('try:ppl prints every record of each evidence item, and --full the chain behind a result (card P6.2)', () => {
  const record = (source: string, id: string, assertion: string, code = 'item-x') =>
    `  record Tuple { source: '${source}', localId: '${id}', revision: '1', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', episode: 'E1', encounter: 'N1', ` +
    `concept: Tuple { system: '${code === 'item-x' ? 'demo-cs' : 'trial-r6-cs'}', code: '${code}' }, assertion: '${assertion}', assertionKind: 'ClinicianDocumented', ` +
    `author: Tuple { actor: 'u1', permissions: { } }, provenance: Tuple { acquisition: 'a0', sourceRecordRef: '${source}:${id}:1' } }\n`;
  const head = (library: string, sources: string) =>
    `case "C"\n  program ${library} version '0'\n  subject 'P1' episode 'E1' encounter 'N1'\n  snapshot 'snap-1'\n  failures none retractions none rejected none\n` +
    `  coverage Tuple { id: 'cov-all', appliesTo: 'snap-1', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: { ${sources} }, status: 'Complete', attestedBy: 'demo-adapter@1' }\n`;
  const section = (stdout: string, title: string) => stdout.slice(stdout.indexOf(title)).split('\n\n')[0]!.split('\n').slice(1);

  it('Denied with Indeterminate prints the Indeterminate record, and a record sent twice says so', () => {
    const file = write('c.pplcase', head('"schematic.demo-finding"', "'s1', 's2'") + record('s1', 'r1', 'Denied') + record('s2', 'r2', 'Indeterminate') + record('s2', 'r2', 'Indeterminate') + record('s9', 'r3', 'Affirmed'));
    const r = tryPpl('--program', PROGRAM, '--scenario', file);
    expect(r.code).toBe(EXIT.evaluated);
    expect(r.stdout).toContain('f.demo  False');
    expect(section(r.stdout, 'Records, for each evidence item')).toEqual([
      '  q.demo',
      '    used: s1/r1@1',
      '    set aside, source not declared: s9/r3@1',
      '    set aside, indeterminate: s2/r2@1 (sent 2 times)',
    ]);
  });

  it('every rejected item is printed with its reason, also one that no evidence item needs (card P5.8b)', () => {
    const rejected =
      "  rejected Tuple { id: 'rej-mine', appliesTo: 'snap-1', reason: 'UnparseableItem', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: { 's1' } }\n" +
      "  rejected Tuple { id: 'rej-other', appliesTo: 'snap-1', reason: 'NotReadable', sources: { 's-elsewhere' } }\n";
    const file = write('j.pplcase', head('"schematic.demo-finding"', "'s1', 's2'").replace(' rejected none', '') + rejected + record('s1', 'r1', 'Denied'));
    const r = tryPpl('--program', PROGRAM, '--scenario', file);
    expect(r.code).toBe(EXIT.evaluated);
    expect(section(r.stdout, 'Rejected items')).toEqual(['  rej-mine: UnparseableItem', '  rej-other: NotReadable']);
    // The one in a source the plan reads keeps the answer unknown; the other changes nothing and is still listed.
    expect(r.stdout).not.toContain('f.demo  False');
    // A run with none prints no such section.
    expect(tryPpl('--program', PROGRAM, '--scenario', scenario('missing')).stdout).not.toContain('Rejected items');
  });

  it('a record with no readable revision is listed by its place, and no record at all is said', () => {
    const none = tryPpl('--program', PROGRAM, '--scenario', scenario('missing'));
    expect(section(none.stdout, 'Records, for each evidence item')).toEqual(['  q.demo', '    no record was sent']);
  });

  it('--full for a proposed recommendation names its citation, with the rules, evidence and records it rests on', () => {
    const program = 'src/__tests__/programs/r6-gerd-education-companion.ppl';
    const file = write('r.pplcase', head('"trial.r6.gerd.education-companion"', "'s1', 's2', 's-assess'") + record('s1', 'r1', 'Affirmed', 'gerd-clinician-reported'));
    const plain = tryPpl('--program', program, '--scenario', file);
    expect(plain.stdout).toContain('r.gerd.small-frequent-meals  Proposed / ELIGIBLE');
    expect(plain.stdout).not.toContain('Chains (');
    const full = tryPpl('--program', program, '--scenario', file, '--full');
    const chain = section(full.stdout, 'Chains (');
    const own = chain.slice(chain.indexOf('  r.gerd.small-frequent-meals') + 1).filter((line, i, all) => all.slice(0, i + 1).every((l) => l.startsWith('    ')));
    expect(own.find((l) => l.startsWith('    citations: '))).toMatch(/src\.gerd\.l\d+-\d+ \(.+, lines \d+-\d+\)/);
    expect(own.some((l) => l.startsWith('    rules: ') && l !== '    rules: none')).toBe(true);
    expect(own.some((l) => /^    records of .+: used: s1\/r1@1$/.test(l))).toBe(true);
  });
  const ROUTED = [
    'ppl 2',
    "library X version '1'",
    'nonclinical',
    'definitions {',
    `  codesystem "demo-cs": 'demo-cs'`,
    `  valueset "VS": 'vs/x' version '1'`,
    `  expansion "VS" covers "demo-cs" codes { 'item-x' from "demo-cs" }`,
    '  citation "c.step"',
    "    file 'guide.txt'",
    "    sha256 '937859b9b22f672e4d212cdd99b188f1e1d12b6cd4217459155d2c34a8f67032'",
    '    lines 3 to 4',
    "    quote line 3 'Offer the leaflet.'",
    '}',
    'applicability "In scope": true',
    'evidence "Fact A"',
    "  policy 'explicit-assertion' version '0'",
    "  records 'demo-model/DemoAssessment' version '0.1'",
    "  sources 's1'",
    '  concept in "VS"',
    "  corrections 'demo-policy/same-source-amend' version '1'",
    "  admit episode same, encounter same, kind 'ClinicianDocumented'",
    "  established when assertion = 'Affirmed'",
    "  refuted when assertion = 'Denied'",
    'define "A holds": "Fact A".value',
    `recommendation "X" action education 'X text' direction for strength none indicated by routes requires none excluded when none safety 'nonclinical-no-safety-checks' version '0' review clinician`,
    'root "Route R" when "A holds" {',
    '  step "Step S" when "A holds"',
    "    rationale 'why this step is here'",
    '    cites "c.step"',
    '  { recommend "X" }',
    '}',
    '',
  ].join('\n');

  it("--full prints a step's rationale and citation with the step, in the chain route, node, rules; a citation only on a step is named", () => {
    const program = write('routed.ppl', ROUTED);
    const file = write('routed.pplcase', head("X", "'s1'").replace("version '0'", "version '1'") + record('s1', 'r1', 'Affirmed'));
    const full = tryPpl('--program', program, '--scenario', file, '--full');
    expect(full.code).toBe(EXIT.evaluated);
    expect(section(full.stdout, 'Chains (')).toEqual([
      '  X',
      '    route: root "Route R" > step "Step S"',
      '    step "Step S": rationale "why this step is here"; cites c.step (guide.txt, lines 3-4)',
      '    rules: In scope, A holds',
      '    evidence: Fact A',
      '    records of Fact A: used: s1/r1@1',
      '    citations: c.step (guide.txt, lines 3-4)',
    ]);
    // No compiler-made name is shown (R-SHAPE-29): the rules of the two nodes are the nodes.
    expect(section(full.stdout, 'Chains (').join('\n')).not.toMatch(/rules: .*(Route R|Step S)/);
  });

  it('--full shows the three dates of a record apart: its own date, or "no date" whatever else it has', () => {
    const dated = (id: string, dates: string) => record('s1', id, 'Affirmed').replace(' }\n', `, ${dates} }\n`);
    const file = write(
      'dates.pplcase',
      head('"schematic.demo-finding"', "'s1', 's2'").replace("  snapshot 'snap-1'\n", "  snapshot 'snap-1'\n  zone 'America/New_York'\n") +
        record('s1', 'r0', 'Affirmed') +
        dated('r1', 'observed: @2026-12-27, recorded: @2026-12') +
        dated('r2', 'recorded: @2026-07-04T09:30:00.000-04:00, storedAt: @2026-12-27T20:00:05.250-05:00'),
    );
    const full = tryPpl('--program', PROGRAM, '--scenario', file, '--full');
    expect(full.code).toBe(EXIT.evaluated);
    expect(section(full.stdout, 'Record dates (')).toEqual([
      '  s1/r0@1  no date',
      '  s1/r1@1  2026-12-27; entered in the source 2026-12',
      '  s1/r2@1  no date; entered in the source 2026-07-04 (2026-07-04T13:30:00.000Z UTC, zone America/New_York); stored by Prism 2026-12-28T01:00:05.250Z',
    ]);
    expect(tryPpl('--program', PROGRAM, '--scenario', file).stdout).not.toContain('Record dates');
  });
  it('P6.2a: a refused withdrawal and a rejected item for another snapshot are printed from the result', () => {
    const clerk = "  retraction Tuple { id: 'x1', source: 's1', localId: 'r1', target: Tuple { source: 's1', localId: 'r1', revision: '1' }, author: Tuple { actor: 'clerk', permissions: { } }, provenance: Tuple { acquisition: 'a0', sourceRecordRef: 's1:x1' } }\n";
    const then = "  rejected Tuple { id: 'rej-then', appliesTo: 'snap-0', reason: 'UnparseableItem', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: { 's-elsewhere' } }\n";
    const file = write('w.pplcase', head('"schematic.demo-finding"', "'s1', 's2'").replace('failures none retractions none rejected none', 'failures none') + record('s1', 'r1', 'Denied') + clerk + then);
    const r = tryPpl('--program', PROGRAM, '--scenario', file);
    expect(r.stderr).toBe('');
    expect(r.stdout).toContain('f.demo  False');
    expect(section(r.stdout, 'Records, for each evidence item')).toEqual(['  q.demo', '    used: s1/r1@1', '    withdrawal s1/x1: refused, and the record is kept (its author may not withdraw this record)']);
    expect(section(r.stdout, 'Rejected items (')).toEqual(['  rej-then: UnparseableItem (not stated for this snapshot)']);
  });

  describe("policy version '1': records that disagree (card P6.3, SPEC R-FIX-4, T13)", () => {
    const one = () => write('one.ppl', readFileSync(PROGRAM, 'utf8').replace("policy 'explicit-assertion' version '0'", "policy 'explicit-assertion' version '1'"));
    const shown = (program: string, name: string, ...records: string[]) => {
      const r = tryPpl('--program', program, '--scenario', write(name, head('"schematic.demo-finding"', "'s1', 's2'") + records.join('')));
      if (r.code !== EXIT.evaluated) throw new Error(r.stdout + r.stderr);
      expect(r.code).toBe(EXIT.evaluated);
      return r.stdout;
    };
    const finding = (stdout: string) => /f\.demo {2}(\S+)/.exec(stdout)![1];
    const disagreement = (stdout: string) => stdout.split('\nQuestions for the provider')[0]!.split('\n').filter((line) => line.startsWith('        ') && !line.startsWith('          ')).map((line) => line.trim());
    const dated = (text: string, date: string) => text.replace(' }\n', `, observed: @${date} }\n`);

    it.each([
      ['Affirmed', 'Denied', 'established-refuted'],
      ['Affirmed', 'Indeterminate', 'established-indeterminate'],
      ['Denied', 'Indeterminate', 'refuted-indeterminate'],
    ])('%s with %s is unknown and names the kind %s', (a, b, kind) => {
      const out = shown(one(), 'k.pplcase', record('s1', 'r1', a), record('s2', 'r2', b));
      expect(finding(out)).toBe('Unknown(Conflicting):');
      expect(disagreement(out)).toEqual([`the records disagree (${kind}), earliest first:`]);
      expect(section(out, 'Records, for each evidence item')).toEqual(['  q.demo', '    contributed to unknown: s1/r1@1, s2/r2@1']);
    });

    it("under version '0' the same records give today's results, and no kind", () => {
      const results = [['Affirmed', 'Denied'], ['Affirmed', 'Indeterminate'], ['Denied', 'Indeterminate']].map(([a, b]) => {
        const out = shown(PROGRAM, 'z.pplcase', record('s1', 'r1', a!), record('s2', 'r2', b!));
        expect(disagreement(out)).toEqual([]);
        return finding(out);
      });
      expect(results).toEqual(['Unknown(Conflicting):', 'True:', 'False:']);
    });

    it('lists every record with its class and date, earliest first, and a record with no usable date last; none is given precedence', () => {
      const out = shown(one(), 'd.pplcase', dated(record('s1', 'r1', 'Affirmed'), '2026-12-27'), record('s1', 'r0', 'Affirmed'), dated(record('s2', 'r2', 'Indeterminate'), '2026-12-01'), dated(record('s2', 'r3', 'Affirmed'), '2026-12'));
      expect(finding(out)).toBe('Unknown(Conflicting):');
      expect(out.split('\nQuestions for the provider')[0]!.split('\n').filter((line) => line.startsWith('          '))).toEqual([
        '          s2/r2@1  indeterminate  2026-12-01',
        '          s1/r1@1  established  2026-12-27',
        '          s1/r0@1  established  no usable date, so listed last',
        // A month alone is shown as it was stated, and still cannot be ordered.
        '          s2/r3@1  established  2026-12, not a full date, so listed last',
      ]);
    });

    it('two rules that swap established and refuted over the same Denied and Indeterminate records are both unknown', () => {
      const swapped = write('swapped.ppl', readFileSync(one(), 'utf8').replace("established when assertion = 'Affirmed'", "established when assertion = 'Denied'").replace("refuted when assertion = 'Denied'", "refuted when assertion = 'Affirmed'"));
      const records = [record('s1', 'r1', 'Denied'), record('s2', 'r2', 'Indeterminate')];
      expect(disagreement(shown(one(), 's1.pplcase', ...records))).toEqual(['the records disagree (refuted-indeterminate), earliest first:']);
      expect(disagreement(shown(swapped, 's2.pplcase', ...records))).toEqual(['the records disagree (established-indeterminate), earliest first:']);
    });

    it("a rule with refuted when assertion = 'Indeterminate' can still give no", () => {
      const program = write('no.ppl', readFileSync(one(), 'utf8').replace("refuted when assertion = 'Denied'", "refuted when assertion = 'Indeterminate'"));
      expect(finding(shown(program, 'n.pplcase', record('s1', 'r1', 'Indeterminate'), record('s2', 'r2', 'Indeterminate')))).toBe('False:');
    });

    it('records that all do neither do not disagree: the evidence is not enough, as before', () => {
      const out = shown(one(), 'i.pplcase', record('s1', 'r1', 'Indeterminate'), record('s2', 'r2', 'Indeterminate'));
      expect(finding(out)).toBe('Unknown(InsufficientEvidence):');
      expect(disagreement(out)).toEqual([]);
    });

    it('a record outside the episode never disagrees with one inside it', () => {
      const out = shown(one(), 'e.pplcase', record('s1', 'r1', 'Affirmed'), record('s2', 'r2', 'Indeterminate').replace("episode: 'E1'", "episode: 'E2'"));
      expect(finding(out)).toBe('True:');
    });

    it("a record that might be admitted and might do neither is a possible disagreement: unknown with that record's own causes, and True under version '0'", () => {
      const possible = record('s2', 'r2', 'Indeterminate').replace("encounter: 'N1', ", '');
      expect(finding(shown(PROGRAM, 'p0.pplcase', record('s1', 'r1', 'Affirmed'), possible))).toBe('True:');
      const out = shown(one(), 'p1.pplcase', record('s1', 'r1', 'Affirmed'), possible);
      // Card P6.5, point f: the possible disagreement is a cause too, beside the record's own, and the record is marked.
      expect(finding(out)).toBe('Unknown(Missing,');
      expect(out).toMatch(/from S3: .*\[s2\/r2@1/);
      expect(disagreement(out)).toEqual(['the records may disagree (established-indeterminate), earliest first:']);
      expect(section(out, 'Questions for the provider')).toEqual([
        '  q.demo',
        '    question (the default): "The records may disagree about: q.demo"',
        '      answers: Yes, No, Cannot tell',
        '      the records may disagree (established-indeterminate), earliest first; none is said to be right:',
        '        s1/r1@1  established  no usable date, so listed last',
        '        s2/r2@1  might be indeterminate  no usable date, so listed last  (might not count: its visit or episode is not known)',
        '    the answer does not cover the other problems of this item, so these must be corrected:',
        "      not settled by an answer ('settles' does not list them): missing",
      ]);
    });

    describe('the question a disagreement puts to the provider (card P6.5)', () => {
      const LISTS = "  ask clinician 'Is it so?' answers 'Affirmed', 'Denied' settles conflicting\n";
      const OTHER = "  ask clinician 'Is it so?' answers 'Affirmed', 'Denied' settles missing\n";
      const withAsk = (name: string, ask: string) => write(name, readFileSync(one(), 'utf8').replace("  refuted when assertion = 'Denied'\n", `  refuted when assertion = 'Denied'\n${ask}`));
      const programs = { 'an ask that lists conflicting': () => withAsk('lists.ppl', LISTS), 'an ask that does not list it': () => withAsk('other.ppl', OTHER), 'no ask': one };

      it.each(
        Object.entries(programs).flatMap(([name, program]) =>
          [['Affirmed', 'Denied', 'established-refuted'], ['Affirmed', 'Indeterminate', 'established-indeterminate'], ['Denied', 'Indeterminate', 'refuted-indeterminate']].map(([a, b, kind]) => [name, kind!, program, a!, b!] as const),
        ),
      )('%s, %s: the default output prints exactly one question', (name, kind, program, a, b) => {
        const words = { Affirmed: 'established', Denied: 'refuted', Indeterminate: 'indeterminate' } as Record<string, string>;
        const out = shown(program(), 'q.pplcase', dated(record('s1', 'r1', a), '2026-12-27'), record('s2', 'r2', b), dated(record('s2', 'r0', b), '2026-12-01'));
        expect(finding(out)).toBe('Unknown(Conflicting):');
        expect(section(out, 'Questions for the provider')).toEqual([
          '  q.demo',
          name === 'an ask that lists conflicting' ? '    question (the care plan\'s own): "Is it so?"' : '    question (the default): "The records disagree about: q.demo"',
          `      answers: ${name === 'an ask that lists conflicting' ? 'Affirmed, Denied' : 'Yes, No, Cannot tell'}`,
          `      the records disagree (${kind}), earliest first; none is said to be right:`,
          `        s2/r0@1  ${words[b]}  2026-12-01`,
          `        s1/r1@1  ${words[a]}  2026-12-27`,
          `        s2/r2@1  ${words[b]}  no usable date, so listed last`,
        ]);
      });

      it("a program under policy version '0', and records that agree, print no question", () => {
        expect(shown(PROGRAM, 'v0.pplcase', record('s1', 'r1', 'Affirmed'), record('s2', 'r2', 'Denied'))).not.toContain('Questions for the provider');
        expect(shown(one(), 'agree.pplcase', record('s1', 'r1', 'Affirmed'), record('s2', 'r2', 'Affirmed'))).not.toContain('Questions for the provider');
      });

      it('a problem no answer settles is printed as what must be corrected, and a day with no time says its order in the day is not known', () => {
        expect(section(shown(one(), 'empty.pplcase'), 'Questions for the provider')).toEqual([
          '  q.demo',
          '    no question can be asked, so these must be corrected:',
          "      not settled by an answer ('settles' does not list them): missing",
        ]);
        const out = shown(one(), 'day.pplcase', dated(record('s1', 'r1', 'Affirmed'), '2026-12-27'), dated(record('s2', 'r2', 'Denied'), '2026-12-27T09:00:00.000-05:00'), "  zone 'America/New_York'\n");
        expect(out).toContain('        s1/r1@1  established  2026-12-27 (no time, so its order within that day is not known)');
      });
    });
  });
});
