/**
 * EXPERIMENTAL, NONCLINICAL. Provider-assessment descriptor compilation (provider-assessment-loop
 * slice B3a), on text programs (P5.3). Expected structures come from the accepted B1-P1/P2/P3, B2a-P1 and
 * B2b-P1/P3 artifacts, not from compiler output: the descriptor fragments and prompts are B1's, the descriptor
 * digests B2a's and the contract digests B2b's.
 *
 * Each test was a test of the JSON compiler and keeps its purpose. The descriptor is now the `ask clinician`
 * clause of the synthetic GERD and UTI text programs, and a place is `line:column` in the text. What was dropped
 * or changed, and why, is listed at the end of this file.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { canonicalJson } from '../s1/payload';
import { compiledKind } from '../compile/compile';
import { contractDigest, contractDigestProjection } from '../identity';
import { compileText, compileTextPreview, experimentalQueryNeed } from '../index';
import type { CompiledPackage } from '../compile/types';
import { scenarioInput } from '../try/try-ppl';
import { after, gerd as G, place, problems, uti as H, undecided } from './support/programs';

const ROOT = join(__dirname, '../..');
const FILE = 'x.ppl';
const compile = (source: string) => compileText(source, FILE);
const compilePreview = (source: string) => compileTextPreview(source, FILE);

// B1-P1, verbatim.
const G_PROMPT = 'Synthetic GERD exercise: is the demonstration item affirmed in this assessment? This is not a clinical dysphagia assessment.';
const H_PROMPT = 'Synthetic UTI exercise: is the demonstration symptom item affirmed in this assessment? Denied represents an explicit denial, not an empty chart. This is not a clinical UTI assessment.';
const ANSWERS = { affirmed: { enum: 'AssertionValue.Affirmed' }, denied: { enum: 'AssertionValue.Denied' } };
/** The descriptor, at the `ask` clause of `source`. */
const descriptor = (prompt: string, source: string) => ({ prompt, answerType: 'ReportedAssertion', answers: ANSWERS, location: `${FILE}:${place(source, 'ask clinician')}` });

// B2a-P1 and B2b-P1 values. The contract digests are in scheme /1 since P4.3; the artifacts have them in /0.
const DESCRIPTOR_DIGEST = {
  G: '7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07',
  H: '407d1a0ce6fbddc8e2ad07275af36d4b7bc72d1d724c8d2972e1be753b1f3ee1',
};
const CONTRACT_DIGEST = {
  G: 'ee72a384c6fa23226bcab47d910d0ec7d2e9f6c6c24d7dd77547d3ec1609079b',
  H: '2707fd933b80c5327137b330d867b64b90c9d1359f9898e8ac6df12684e0c289',
  G_WITHOUT_S_ASSESS: 'aad9a0525cf7cf1b0e7588d3fb16943d636f59533afc8ced534c9b551c7dc102',
  H_WITHOUT_S_ASSESS: '9aa4c7501ff36762e0f561932837ed048e6e3202193238850a2bb844c2768b77',
};

/** `source` with `from` replaced by `to`. `from` must be written. */
const swap = (source: string, from: string, to: string): string => {
  if (!source.includes(from)) throw new Error(`${JSON.stringify(from)} is not written in the program`);
  return source.replace(from, to);
};
/** The whole `ask` clause of G, and G with another clause (or none) in its place. */
const ASK = `  ask clinician '${G_PROMPT}'\n    answers 'Affirmed', 'Denied'\n`;
const withAsk = (clause: string, base = G()) => swap(base, ASK, clause === '' ? '' : `  ${clause}\n`);
const ONE_CODE = `codes { 'item-x' from "demo-cs" }`;
const TWO_CODES = `codes { 'item-x' from "demo-cs", 'item-y' from "demo-cs" }`;
const KINDS = "kind 'ClinicianDocumented', 'PatientReport'";

function compiled(source: string): CompiledPackage {
  const r = compile(source);
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
const query = (pkg: { declarations: readonly { id: string }[] }) => pkg.declarations.find((d) => d.id === 'q.demo') as Extract<CompiledPackage['declarations'][number], { kind: 'EvidenceQuery' }>;
const digestOf = (source: string) => {
  const pkg = compiled(source);
  return contractDigest(contractDigestProjection(pkg, query(pkg))).sha256;
};
/** B2a-P1's projection, recomputed here from the compiled descriptor. */
const descriptorDigest = (d: { prompt: string; answerType: string; answers: unknown }) =>
  createHash('sha256').update(canonicalJson({ scheme: 'ppl-assessment-descriptor-digest/0', prompt: d.prompt, answerType: d.answerType, answers: d.answers } as never), 'utf8').digest('hex');
/** Structural failures are identical in both modes (no descriptor holes, B1-P3). Each is `[code, line:column]`. */
function failsInBothModes(source: string): string[][] {
  const n = compile(source);
  const p = compilePreview(source);
  expect(n.outcome).toBe('CompileFailure');
  expect('package' in n).toBe(false);
  expect(p).toEqual(n);
  return problems(n.diagnostics);
}

describe('valid descriptors (B1-P1/P2)', () => {
  it.each([
    ['G', G, G_PROMPT],
    ['H', H, H_PROMPT],
  ] as const)('%s compiles normally and in preview with the exact B1 descriptor on its query', (_, load, prompt) => {
    const pkg = compiled(load());
    expect(query(pkg).assessment).toEqual(descriptor(prompt, load()));
    const preview = compilePreview(load());
    if (preview.outcome !== 'PreviewPackage') throw new Error('expected a preview package');
    expect(query(preview.package).assessment).toEqual(descriptor(prompt, load()));
    expect(preview.package.markers).toEqual([]);
  });

  it('keeps the prompt text exactly, without trimming or normalization', () => {
    const odd = '  Synthetic e\u0301 prompt?\n';
    const pkg = compiled(withAsk(`ask clinician '  Synthetic e\u0301 prompt?\\n' answers 'Affirmed', 'Denied'`));
    expect(query(pkg).assessment!.prompt).toBe(odd);
    expect(query(pkg).assessment!.prompt).not.toBe(odd.normalize('NFC'));
  });

  it('reproduces the B2a-P1 descriptor digests from the compiled descriptors', () => {
    expect(descriptorDigest(query(compiled(G())).assessment!)).toBe(DESCRIPTOR_DIGEST.G);
    expect(descriptorDigest(query(compiled(H())).assessment!)).toBe(DESCRIPTOR_DIGEST.H);
  });

  it('a query without a descriptor stays valid and its compiled declaration has no assessment member', () => {
    const p = withAsk('');
    const decl = query(compiled(p));
    expect(Object.prototype.hasOwnProperty.call(decl, 'assessment')).toBe(false);
    const preview = compilePreview(p);
    expect(preview.outcome).toBe('PreviewPackage');
  });

  it('accepts the README restricted-assertionKind edit, which still admits ClinicianDocumented', () => {
    const p = swap(G(), KINDS, "kind 'ClinicianDocumented'");
    expect(query(compiled(p)).assessment).toEqual(descriptor(G_PROMPT, p));
  });
});

describe('identity boundary (B1-P2, B2b-P1)', () => {
  it('adding s-assess gives the B2b contract digests; removing it restores the earlier ones', () => {
    expect(digestOf(G())).toBe(CONTRACT_DIGEST.G);
    expect(digestOf(H())).toBe(CONTRACT_DIGEST.H);
    for (const [load, before] of [[G, CONTRACT_DIGEST.G_WITHOUT_S_ASSESS], [H, CONTRACT_DIGEST.H_WITHOUT_S_ASSESS]] as const) {
      expect(digestOf(swap(load(), "sources 's1', 's2', 's-assess'", "sources 's1', 's2'"))).toBe(before);
    }
  });

  it('descriptor-only edits leave the contract digest unchanged, but change the descriptor digest', () => {
    const edited = swap(G(), `${G_PROMPT}'`, `${G_PROMPT} '`);
    const removed = withAsk('');
    expect(digestOf(edited)).toBe(CONTRACT_DIGEST.G);
    expect(digestOf(removed)).toBe(CONTRACT_DIGEST.G);
    expect(descriptorDigest(query(compiled(edited)).assessment!)).not.toBe(DESCRIPTOR_DIGEST.G);
  });
});

describe('authenticity and immutability', () => {
  it('compiled packages stay authentic, detached and deeply frozen', () => {
    const source = G();
    const r = compile(source);
    if (r.outcome !== 'Compiled') throw new Error('expected a package');
    expect(compiledKind(r.package)).toBe('CompiledPackage');
    expect(compiledKind(JSON.parse(JSON.stringify(r.package)))).toBeNull();
    const a = query(r.package).assessment!;
    for (const o of [a, a.answers, a.answers.affirmed, a.answers.denied]) expect(Object.isFrozen(o)).toBe(true);
    expect(query(r.package).assessment).toEqual(descriptor(G_PROMPT, source));
    expect(() => {
      (a as { prompt: string }).prompt = 'x';
    }).toThrow(TypeError);
  });

  it('the existing Need entry point accepts the package with a descriptor and computes the B2b key', () => {
    const pkg = compiled(G());
    const sc = JSON.parse(readFileSync(join(ROOT, 'try/gerd/scenarios/missing.json'), 'utf8'));
    const r = experimentalQueryNeed({ package: pkg, query: 'q.demo', ...scenarioInput(sc).input });
    expect(r.need?.kind).toBe('evidence');
    expect(r.need && 'key' in r.need ? r.need.key.contractDigest.sha256 : null).toBe(CONTRACT_DIGEST.G);
  });
});

describe('invalid descriptors give precise diagnostics in both modes', () => {
  const OK = "answers 'Affirmed', 'Denied'";
  // Each is the clause, the code, and the text the diagnostic stands at or just after.
  it.each<[string, string, string, 'at' | 'after', string]>([
    ['missing prompt', `ask clinician ${OK}`, 'SYNTAX_ERROR', 'after', 'ask clinician '],
    ['non-text prompt', `ask clinician 5 ${OK}`, 'SYNTAX_ERROR', 'after', 'ask clinician '],
    ['blank prompt', `ask clinician '  ' ${OK}`, 'SYNTAX_ERROR', 'after', 'ask clinician '],
    ['empty prompt', `ask clinician '' ${OK}`, 'SYNTAX_ERROR', 'after', 'ask clinician '],
    ['lone surrogate in prompt', `ask clinician 'Is it \ud800?' ${OK}`, 'SOURCE_ENCODING', 'after', "ask clinician 'Is it "],
    ['unknown member', `ask clinician 'Q?' ${OK} code 'item-x'`, 'SYNTAX_ERROR', 'at', "code 'item-x'"],
    ['descriptor hole', `ask clinician undecided "H-Q" ${OK}`, 'SYNTAX_ERROR', 'after', 'ask clinician '],
    ['missing answers', "ask clinician 'Q?'", 'SYNTAX_ERROR', 'at', "rationale 'The contract"],
    ['extra answer token', "ask clinician 'Q?' answers 'Affirmed', 'Denied', 'Indeterminate'", 'NOT_AVAILABLE_YET', 'after', 'answers '],
    ['missing answer token', "ask clinician 'Q?' answers 'Affirmed'", 'NOT_AVAILABLE_YET', 'after', 'answers '],
    ['non-text answer target', "ask clinician 'Q?' answers 'Affirmed', 1", 'SYNTAX_ERROR', 'after', "answers 'Affirmed', "],
    ['undefined enum value', "ask clinician 'Q?' answers 'Maybe', 'Denied'", 'NOT_AVAILABLE_YET', 'after', 'answers '],
    ['target of another enum', "ask clinician 'Q?' answers 'ClinicianDocumented', 'Denied'", 'NOT_AVAILABLE_YET', 'after', 'answers '],
    ['Indeterminate target', "ask clinician 'Q?' answers 'Affirmed', 'Indeterminate'", 'NOT_AVAILABLE_YET', 'after', 'answers '],
  ])('%s', (_, clause, code, how, text) => {
    const p = withAsk(clause);
    expect(failsInBothModes(p)).toEqual([[code, how === 'at' ? place(p, text) : after(p, text)]]);
  });

  it('swapped targets: the answers are a list without an order, so the descriptor is the same', () => {
    const p = withAsk(`ask clinician '${G_PROMPT}' answers 'Denied', 'Affirmed'`);
    expect(query(compiled(p)).assessment).toEqual(descriptor(G_PROMPT, p));
  });

  it('assessment on a Predicate or Finding is an unknown member', () => {
    const onDefine = swap(G(), '"q.demo".value\n', `"q.demo".value\n${ASK}`);
    expect(failsInBothModes(onDefine)).toEqual([['SYNTAX_ERROR', place(onDefine, 'ask clinician', 1)]]);
    const onFinding = G() + ASK;
    expect(failsInBothModes(onFinding)).toEqual([['SYNTAX_ERROR', place(onFinding, 'ask clinician', 1)]]);
  });
});

describe('experimental authoring constraints (B2b-P3, this subset only)', () => {
  const needOne = (p: string) => ['NOT_AVAILABLE_YET', place(p, 'ask clinician')];
  it('a value set with two codes', () => {
    const p = swap(G(), ONE_CODE, TWO_CODES);
    expect(failsInBothModes(p)).toEqual([needOne(p)]);
    expect(compile(p).diagnostics[0]!.message).toMatch(/exactly one code.*has 2/);
  });

  it('a value set with no codes', () => {
    const p = swap(G(), ONE_CODE, 'codes none');
    expect(failsInBothModes(p)).toEqual([needOne(p)]);
  });

  it('admissibility without ClinicianDocumented', () => {
    const p = swap(G(), KINDS, "kind 'PatientReport'");
    expect(failsInBothModes(p)).toEqual([needOne(p)]);
    expect(compile(p).diagnostics[0]!.message).toMatch(/ClinicianDocumented/);
  });

  it('both constraints failing give two diagnostics', () => {
    const p = swap(swap(G(), ONE_CODE, TWO_CODES), KINDS, 'kind none');
    expect(failsInBothModes(p)).toEqual([needOne(p), needOne(p)]);
  });

  it('the same contracts without a descriptor still compile', () => {
    const p = withAsk('', swap(swap(G(), ONE_CODE, TWO_CODES), KINDS, "kind 'PatientReport'"));
    expect(compile(p).outcome).toBe('Compiled');
  });

  it('a whole-contract hole cannot show either constraint, so a descriptor beside it fails in both modes', () => {
    const start = G().indexOf('evidence "q.demo"');
    const rest = `define "p.demo": "q.demo".value\n\nfinding "f.demo": "applicability" and "p.demo"\n  label 'L'\n`;
    const head = `${G().slice(0, start)}${undecided('H-EVIDENCE', 'Evidence', "explains 'evidence policy undecided'")}\n\nevidence "q.demo": undecided "H-EVIDENCE"\n`;
    const p = `${head}${ASK}\n${rest}`;
    expect(failsInBothModes(p)).toEqual([['SYNTAX_ERROR', place(p, 'ask clinician')]]);
    expect(compilePreview(`${head}\n${rest}`).outcome).toBe('PreviewPackage');
  });

  it('a criterion hole keeps validated settings: preview carries the descriptor; normal compilation reports only the hole', () => {
    const p = swap(swap(G(), "established when assertion = 'Affirmed'", 'established when undecided "H-EST"'), 'applicability "applicability"', `${undecided('H-EST', 'Boolean', "explains 'establishing criterion undecided'")}\n\napplicability "applicability"`);
    const preview = compilePreview(p);
    if (preview.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(preview.diagnostics));
    expect(query(preview.package).assessment).toEqual(descriptor(G_PROMPT, p));
    const normal = compile(p);
    expect(normal.outcome).toBe('CompileFailure');
    expect(problems(normal.diagnostics)).toEqual([['UNDECIDED_ITEM', after(p, 'undecided ')]]);
    const patientOnly = swap(p, KINDS, "kind 'PatientReport'");
    expect(failsInBothModes(patientOnly)).toEqual([needOne(patientOnly)]);
  });
});

/*
 * What changed in the move from JSON to text (P5.3). 41 tests before, 33 after: 32 moved, 1 changed, 8 dropped.
 *
 * Dropped, because text cannot express the mistake or the program:
 * - "counts distinct codes: a duplicated expansion entry is still one code": a code listed twice is a syntax
 *   error in text (R-LANG-17), so no program has one.
 * - "missing answerType", "non-text answerType", "unsupported answerType": text has no answer type. Its one value
 *   is fixed (R-LANG-9).
 * - "answers not an object", "answer not an object", "answer with an extra member": an answer in text is one
 *   text in a list, so it has no other shape and no members.
 * - "a descriptor that is not an object": a question in text is always the `ask` clause. A wrong prompt is
 *   covered by "missing prompt" and "non-text prompt".
 *
 * Changed:
 * - "swapped targets": JSON named each answer and pointed it at a value, so the two could be crossed. Text lists
 *   the values themselves, in no order. The test now says that the other order gives the same descriptor.
 *
 * Parts left out of tests that stay: edits to the source after compilation (a text source is a string), and
 * `wellFormed` (a text failure carries diagnostics only).
 *
 * Codes: SOURCE_INVALID and UNKNOWN_EXECUTABLE_PROPERTY are SYNTAX_ERROR (a lone surrogate is SOURCE_ENCODING);
 * UNSUPPORTED_CONSTRUCT, UNDEFINED_REFERENCE and TYPE_MISMATCH on an answer are NOT_AVAILABLE_YET, as are the two
 * limits on a question; UNRESOLVED_AUTHORING_HOLE is UNDECIDED_ITEM.
 */
