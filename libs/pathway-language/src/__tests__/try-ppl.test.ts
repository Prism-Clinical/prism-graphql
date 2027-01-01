/**
 * EXPERIMENTAL, NONCLINICAL. Integration tests of the `try:ppl` developer runner (src/try/try-ppl.ts)
 * over the shipped editable files in try/. Expected Finding values are independent of the runner:
 * they are the acceptance expectations of PPL-01–03 (EA-001, EA-002, EA-005) and EA-007, and of
 * PPL-08a for the preview program. The readable output is checked against the engine's own result,
 * computed here with a separately written scenario mapping.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import * as fromRecords from '../execute/from-records';
import { RawExecutionConfigurationError } from '../index';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  experimentalCompile,
  experimentalCompilePreview,
  type NodeRef,
} from '../index';
import { parseCases } from '../case/parse';
import { runPatient } from '../case/run';
import { compileText, compileTextPreview } from '../text/compile';
import { EXIT, run } from '../try/try-ppl';
import { executeTyped, previewTyped } from './support/typed-records';

const ROOT = join(__dirname, '..', '..');
const PROGRAM = 'try/programs/schematic.ppl.json';
const PREVIEW = 'try/programs/schematic-preview.ppl.json';
const scenario = (n: string) => `try/scenarios/${n}.json`;
type Json = { [k: string]: any }; // test documents are untyped JSON
const load = (p: string): Json => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const tryPpl = (...args: string[]) => run(args, ROOT);

/** Written independently of the runner's adapter: the documented scenario → engine mapping. */
const engineInput = (s: Json) => ({
  subject: s.context.subject,
  revisions: s.records,
  retractions: s.retractions,
  contextEncounter: s.context.encounter,
  contextEpisode: s.context.episode,
  snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems },
});
const engineNormal = (program: Json, s: Json) => {
  const c = experimentalCompile(program);
  if (c.outcome !== 'Compiled') throw new Error('expected a compiled package');
  return executeTyped(c.package, engineInput(s));
};
const enginePreview = (program: Json, s: Json) => {
  const c = experimentalCompilePreview(program);
  if (c.outcome !== 'PreviewPackage') throw new Error('expected a preview package');
  return previewTyped(c.package, engineInput(s));
};
const label = (n: NodeRef) => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}`;
const roundTrip = (v: unknown) => JSON.parse(JSON.stringify(v));

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'try-ppl-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));
const write = (name: string, v: unknown) => {
  const p = join(dir, name);
  writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v));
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
    const e = engineNormal(load(PROGRAM), load(scenario(name))) as Json;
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
    const e = engineNormal(load(PROGRAM), load(scenario('conflicting'))) as Json;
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
    expect(j.compile).toEqual({ outcome: 'Compiled', wellFormed: true, diagnostics: [] });
    expect(j.execution).toEqual(roundTrip(engineNormal(load(PROGRAM), load(scenario('conflicting')))));
  });
  it('preview mode', () => {
    const r = tryPpl('--program', PREVIEW, '--scenario', scenario('refuted'), '--preview', '--json');
    expect(r.code).toBe(EXIT.evaluated);
    expect(JSON.parse(r.stdout).execution).toEqual(roundTrip(enginePreview(load(PREVIEW), load(scenario('refuted')))));
  });
});

describe('try:ppl authoring holes', () => {
  it('normal compilation refuses a holed program and executes nothing', () => {
    const r = tryPpl('--program', PREVIEW, '--scenario', scenario('refuted'));
    expect(r.code).toBe(EXIT.compileRefused);
    expect(r.stdout).toContain('UNRESOLVED_AUTHORING_HOLE  at /nodes/1/contract/establishes/hole  hole H-ALT-EST');
    expect(r.stdout).toContain('Add --preview');
    expect(r.stdout).not.toContain('Findings');
    const j = JSON.parse(tryPpl('--program', PREVIEW, '--scenario', scenario('refuted'), '--json').stdout);
    expect(j.compile.outcome).toBe('CompileFailure');
    expect(j.execution).toBeNull();
  });

  it('preview keeps the hole as a marker while the independent Finding stays determinate', () => {
    const r = tryPpl('--program', PREVIEW, '--scenario', scenario('refuted'), '--preview');
    expect(r.code).toBe(EXIT.evaluated);
    const e = enginePreview(load(PREVIEW), load(scenario('refuted'))) as Json;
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
    const p = load(PROGRAM);
    p.nodes[0].contract.refutes = { hole: { id: 'H-REFUTES', type: 'Decision', explains: 'test hole' } };
    const file = write('holed.ppl.json', p);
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
    const p = load(PROGRAM);
    p.nodes[2].status.all[1].ref = 'p.nope';
    const file = write('bad.ppl.json', p);
    for (const extra of [[], ['--preview']]) {
      const r = tryPpl('--program', file, '--scenario', scenario('established'), ...extra);
      expect(r.code).toBe(EXIT.compileRefused);
      expect(r.stdout).toContain('UNDEFINED_REFERENCE  at /nodes/2/status/all/1/ref');
      expect(r.stdout).not.toContain('Findings');
      expect(r.stdout).not.toContain('Add --preview');
    }
  });

  it('malformed scenario files are input errors; nothing is evaluated', () => {
    const s = load(scenario('established'));
    const bad: [string, unknown, RegExp][] = [
      ['not JSON', '{"snapshot": ', /not valid JSON/],
      ['not an object', [], /must be a JSON object/],
      ['unsupported field', { ...s, clock: '2026-01-01T00:00:00Z' }, /unsupported field\(s\) clock/],
      ['missing field', (({ failures: _f, ...rest }) => rest)(s), /missing field\(s\) failures/],
      ['unsupported context field', { ...s, context: { ...s.context, mode: 'nonclinical' } }, /context has unsupported field\(s\) mode/],
    ];
    for (const [, content, msg] of bad) {
      const r = tryPpl('--program', PROGRAM, '--scenario', write('s.json', content));
      expect(r.code).toBe(EXIT.input);
      expect(r.stdout).toBe('');
      expect(r.stderr).toMatch(msg);
    }
    expect(tryPpl('--program', PROGRAM, '--scenario', join(dir, 'absent.json')).code).toBe(EXIT.input);
    expect(tryPpl('--program', PROGRAM).code).toBe(EXIT.input);
    expect(tryPpl('--program', PROGRAM, '--scenario', scenario('missing'), '--verbose').code).toBe(EXIT.input);
  });

  it('input the engine rejects is a configuration error, not Unknown evidence', () => {
    const s = load(scenario('established'));
    for (const ctx of [{ ...s.context, episode: { known: 5 } }, { ...s.context, encounter: { unknown: [] } }]) {
      const r = tryPpl('--program', PROGRAM, '--scenario', write('s.json', { ...s, context: ctx }));
      expect(r.code).toBe(EXIT.configuration);
      expect(r.stdout).toBe('');
      expect(r.stderr).toMatch(/^configuration error \(RawExecutionConfigurationError: .*malformed evaluation (episode|encounter)/);
    }
    const r = tryPpl('--program', PROGRAM, '--scenario', write('s.json', { ...s, coverage: 'all' }));
    expect(r.code).toBe(EXIT.configuration);
  });
});

describe('try:ppl reads the files on every run (the guide exercises)', () => {
  it('editing the scenario changes the result', () => {
    const s = load(scenario('established'));
    const file = write('s.json', s);
    expect(tryPpl('--program', PROGRAM, '--scenario', file).stdout).toContain('  f.demo  True:');
    s.records[0].assertion = 'Denied';
    writeFileSync(file, JSON.stringify(s));
    expect(tryPpl('--program', PROGRAM, '--scenario', file).stdout).toContain('  f.demo  False:');
    s.records = [];
    writeFileSync(file, JSON.stringify(s));
    expect(tryPpl('--program', PROGRAM, '--scenario', file).stdout).toContain('  f.demo  Unknown(Missing):');
  });

  it('editing the authored criterion changes the result, and an overlapping edit is refused', () => {
    const p = load(PROGRAM);
    const file = write('p.ppl.json', p);
    const c = p.nodes[0].contract;
    [c.establishes, c.refutes] = [c.refutes, c.establishes];
    writeFileSync(file, JSON.stringify(p));
    expect(tryPpl('--program', file, '--scenario', scenario('established')).stdout).toContain('  f.demo  False:');
    c.establishes = c.refutes;
    writeFileSync(file, JSON.stringify(p));
    const r = tryPpl('--program', file, '--scenario', scenario('established'));
    expect(r.code).toBe(EXIT.compileRefused);
    expect(r.stdout).toContain('EXCLUSIVE_BRANCH_OVERLAP');
  });

  it('narrowing admissibility makes the record inadmissible', () => {
    const p = load(PROGRAM);
    p.nodes[0].contract.admissible.assertionKind = { in: ['PatientReport'] };
    const r = tryPpl('--program', write('p.ppl.json', p), '--scenario', scenario('established'));
    expect(r.stdout).toContain('  f.demo  Unknown(Inadmissible):');
  });
});

describe('R4: the runner shows a normal Recommendation explicitly, never as a Finding', () => {
  const ROOT_DIR = join(__dirname, '../..');
  const dir = mkdtempSync(join(tmpdir(), 'r4-try-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  // Labelled test copy of the GERD program with R1 §6.3 r.demo; the accepted file is unchanged.
  const src = JSON.parse(readFileSync(join(ROOT_DIR, 'try/gerd/synthetic.ppl.json'), 'utf8'));
  src.nodes.push({
    id: 'r.demo', kind: 'Recommendation', action: { kind: 'Education', text: 'Synthetic education action: NOT clinical advice' },
    indication: { ref: 'p.demo' }, prerequisites: [], exclusions: [], safety: { policy: 'nonclinical-no-safety-checks@0' }, review: 'clinician_required',
  });
  const program = join(dir, 'r4-test-copy.ppl.json');
  writeFileSync(program, JSON.stringify(src));
  const scenarioPath = join(ROOT_DIR, 'try/gerd/scenarios/affirmed.json');

  it('normal: exit 0, a Recommendations section with the disposition and NoChecksDeclared; Findings list only f.demo', () => {
    const r = run(['--program', program, '--scenario', scenarioPath], ROOT_DIR);
    expect(r.code).toBe(EXIT.evaluated);
    const findings = r.stdout.slice(r.stdout.indexOf('\nFindings\n'), r.stdout.indexOf('\nRecommendations'));
    expect(findings).toContain('f.demo');
    expect(findings).not.toContain('r.demo');
    expect(r.stdout).toContain('  r.demo  Proposed / ELIGIBLE');
    expect(r.stdout).toContain('safety: NoChecksDeclared under nonclinical-no-safety-checks@0; review: Clinician; finalization: NotSupported');
    expect(r.stdout).toContain('r.demo.disposition  /nodes/3  Proposed / ELIGIBLE');
  });

  it('preview: evaluated since R5 (exit 0); the complete r.demo has its normal disposition, still outside Findings', () => {
    const r = run(['--program', program, '--scenario', scenarioPath, '--preview'], ROOT_DIR);
    expect(r.code).toBe(EXIT.evaluated);
    expect(r.stdout).toContain('  r.demo  Proposed / ELIGIBLE');
    const findings = r.stdout.slice(r.stdout.indexOf('\nFindings\n'), r.stdout.indexOf('\nRecommendations'));
    expect(findings).not.toContain('r.demo');
  });
});

// ---------- Card P3.17: a .ppl program and a .pplcase scenario

describe('try:ppl reads text (card P3.17)', () => {
  const TEXT = 'try/programs/schematic.ppl';
  const TEXT_PREVIEW = 'try/programs/schematic-preview.ppl';
  const textCase = (n: string) => `try/scenarios/${n}.pplcase`;
  const text = (p: string) => readFileSync(join(ROOT, p), 'utf8');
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
    // The same patient as the JSON scenario gives the same Finding.
    const old = tryPpl('--program', PROGRAM, '--scenario', scenario(name));
    const r = tryPpl('--program', TEXT, '--scenario', textCase(name));
    const finding = (out: string) => out.split('\n').filter((l) => l.startsWith('  f.demo  '));
    expect(finding(r.stdout)).toEqual(finding(old.stdout));
    expect(finding(r.stdout)).toHaveLength(1);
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
    // Without --preview the holed program is refused, as a JSON one is.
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
    expect(tryPpl('--program', PROGRAM, '--scenario', scenario('refuted'), '--case', 'x')).toMatchObject({ code: EXIT.input, stderr: 'input error: --case and --full are for a .pplcase scenario\n' });
    expect(tryPpl('--program', TEXT, '--scenario', textCase('refuted'), '--case')).toMatchObject({ code: EXIT.input });
  });

  it('a text program still runs a .json scenario, for now', () => {
    const r = tryPpl('--program', TEXT, '--scenario', scenario('refuted'));
    expect([r.code, r.stderr]).toEqual([EXIT.evaluated, '']);
    expect(r.stdout).toContain('  f.demo  False: the Finding is refuted by this scenario\n');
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
  it('input errors: a folder that is not there, no folder named, and a JSON program', () => {
    const missing = tryPpl('--program', program('m.ppl'), '--scenario', CASE, '--documents', join(dir, 'nowhere'));
    expect(missing.code).toBe(EXIT.input);
    expect(missing.stderr).toMatch(/cannot read the documents folder/);
    expect(tryPpl('--program', TEXT, '--scenario', CASE, '--documents').code).toBe(EXIT.input);
    const json = tryPpl('--program', PROGRAM, '--scenario', scenario('refuted'), '--documents', documents('docs-json', {}));
    expect(json.code).toBe(EXIT.input);
    expect(json.stderr).toMatch(/--documents is for a \.ppl program/);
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
  it('--json and a JSON program are unchanged: the list is not printed', () => {
    expect(tryPpl('--program', 'try/programs/schematic.ppl', '--scenario', CASE, '--json').stdout).not.toContain('Publication:');
    expect(tryPpl('--program', 'try/programs/schematic.ppl.json', '--scenario', 'try/scenarios/refuted.json').stdout).not.toContain('Publication:');
  });
});
