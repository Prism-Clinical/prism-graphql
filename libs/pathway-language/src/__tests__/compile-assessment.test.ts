/**
 * EXPERIMENTAL, NONCLINICAL. Provider-assessment descriptor compilation (provider-assessment-loop
 * slice B3a). Expected structures come from the accepted B1-P1/P2/P3, B2a-P1 and B2b-P1/P3 artifacts,
 * not from compiler output: the descriptor fragments and prompts are B1's, the descriptor digests
 * B2a's and the contract digests B2b's.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { canonicalJson } from '../s1/payload';
import { compiledKind } from '../compile/compile';
import { contractDigest, contractDigestProjection } from '../identity';
import { experimentalCompile as compile, experimentalCompilePreview as compilePreview, experimentalQueryNeed } from '../index';
import type { CompiledPackage, Diagnostic } from '../compile/types';
import { scenarioInput } from '../try/try-ppl';

const ROOT = join(__dirname, '../..');
const REPO = join(ROOT, '../..');
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const G_FILE = join(ROOT, 'try/gerd/synthetic.ppl.json');
const H_FILE = join(REPO, 'docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json');
const G = () => read(G_FILE);
const H = () => read(H_FILE);

// B1-P1, verbatim.
const G_PROMPT = 'Synthetic GERD exercise: is the demonstration item affirmed in this assessment? This is not a clinical dysphagia assessment.';
const H_PROMPT = 'Synthetic UTI exercise: is the demonstration symptom item affirmed in this assessment? Denied represents an explicit denial, not an empty chart. This is not a clinical UTI assessment.';
const ANSWERS = { affirmed: { enum: 'AssertionValue.Affirmed' }, denied: { enum: 'AssertionValue.Denied' } };
const descriptor = (prompt: string) => ({ prompt, answerType: 'ReportedAssertion', answers: ANSWERS, location: '/nodes/0/assessment' });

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

function compiled(source: unknown): CompiledPackage {
  const r = compile(source);
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
const query = (pkg: { declarations: readonly { id: string }[] }) => pkg.declarations.find((d) => d.id === 'q.demo') as Extract<CompiledPackage['declarations'][number], { kind: 'EvidenceQuery' }>;
const digestOf = (source: unknown) => {
  const pkg = compiled(source);
  return contractDigest(contractDigestProjection(pkg, query(pkg))).sha256;
};
/** B2a-P1's projection, recomputed here from the compiled descriptor. */
const descriptorDigest = (d: { prompt: string; answerType: string; answers: unknown }) =>
  createHash('sha256').update(canonicalJson({ scheme: 'ppl-assessment-descriptor-digest/0', prompt: d.prompt, answerType: d.answerType, answers: d.answers } as never), 'utf8').digest('hex');
const brief = (ds: readonly Diagnostic[]) => ds.map(({ code, location }) => ({ code, location }));
/** Structural failures are identical in both modes (no descriptor holes, B1-P3). */
function failsInBothModes(source: unknown): { code: string; location: string }[] {
  const n = compile(source);
  const p = compilePreview(source);
  expect(n.outcome).toBe('CompileFailure');
  expect(n.wellFormed).toBe(false);
  expect(p).toEqual(n);
  return brief(n.diagnostics);
}
const withAssessment = (edit: (a: any) => void, base = G()) => {
  edit(base.nodes[0].assessment);
  return base;
};

describe('valid descriptors (B1-P1/P2)', () => {
  it.each([
    ['G', G, G_PROMPT],
    ['H', H, H_PROMPT],
  ] as const)('%s compiles normally and in preview with the exact B1 descriptor on its query', (_, load, prompt) => {
    const pkg = compiled(load());
    expect(query(pkg).assessment).toEqual(descriptor(prompt));
    const preview = compilePreview(load());
    if (preview.outcome !== 'PreviewPackage') throw new Error('expected a preview package');
    expect(query(preview.package).assessment).toEqual(descriptor(prompt));
    expect(preview.package.markers).toEqual([]);
  });

  it('keeps the prompt text exactly, without trimming or normalization', () => {
    const odd = '  Synthetic é prompt?\n';
    const pkg = compiled(withAssessment((a) => (a.prompt = odd)));
    expect(query(pkg).assessment!.prompt).toBe(odd);
    expect(query(pkg).assessment!.prompt).not.toBe(odd.normalize('NFC'));
  });

  it('reproduces the B2a-P1 descriptor digests from the compiled descriptors', () => {
    expect(descriptorDigest(query(compiled(G())).assessment!)).toBe(DESCRIPTOR_DIGEST.G);
    expect(descriptorDigest(query(compiled(H())).assessment!)).toBe(DESCRIPTOR_DIGEST.H);
  });

  it('a query without a descriptor stays valid and its compiled declaration has no assessment member', () => {
    const p = G();
    delete p.nodes[0].assessment;
    const decl = query(compiled(p));
    expect(Object.prototype.hasOwnProperty.call(decl, 'assessment')).toBe(false);
    const preview = compilePreview(p);
    expect(preview.outcome).toBe('PreviewPackage');
  });

  it('accepts the README restricted-assertionKind edit, which still admits ClinicianDocumented', () => {
    const p = G();
    p.nodes[0].contract.admissible.assertionKind.in = ['ClinicianDocumented'];
    expect(query(compiled(p)).assessment).toEqual(descriptor(G_PROMPT));
  });

  it('counts distinct codes: a duplicated expansion entry is still one code', () => {
    const p = G();
    const vs = p.valueSets['demo-vs/item-x@1'];
    vs.expansion = [vs.expansion[0], { ...vs.expansion[0] }];
    expect(query(compiled(p)).assessment).toEqual(descriptor(G_PROMPT));
  });
});

describe('identity boundary (B1-P2, B2b-P1)', () => {
  it('adding s-assess gives the B2b contract digests; removing it restores the earlier ones', () => {
    expect(digestOf(G())).toBe(CONTRACT_DIGEST.G);
    expect(digestOf(H())).toBe(CONTRACT_DIGEST.H);
    for (const [load, before] of [[G, CONTRACT_DIGEST.G_WITHOUT_S_ASSESS], [H, CONTRACT_DIGEST.H_WITHOUT_S_ASSESS]] as const) {
      const p = load();
      p.nodes[0].contract.retrieve.sources = ['s1', 's2'];
      expect(digestOf(p)).toBe(before);
    }
  });

  it('descriptor-only edits leave the contract digest unchanged, but change the descriptor digest', () => {
    const edited = withAssessment((a) => (a.prompt = `${a.prompt} `));
    const removed = G();
    delete removed.nodes[0].assessment;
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
    expect(a.answers).not.toBe(source.nodes[0].assessment.answers);

    source.nodes[0].assessment.prompt = 'edited';
    source.nodes[0].assessment.answers.affirmed.enum = 'AssertionValue.Denied';
    source.nodes[0].assessment.answers.extra = { enum: 'AssertionValue.Indeterminate' };
    delete source.nodes[0].assessment.answerType;
    expect(query(r.package).assessment).toEqual(descriptor(G_PROMPT));
    expect(() => {
      (a as { prompt: string }).prompt = 'x';
    }).toThrow(TypeError);
  });

  it('the existing Need entry point accepts the package with a descriptor and computes the B2b key', () => {
    const pkg = compiled(G());
    const sc = read(join(ROOT, 'try/gerd/scenarios/missing.json'));
    const r = experimentalQueryNeed({ package: pkg, query: 'q.demo', ...scenarioInput(sc).input });
    expect(r.need?.kind).toBe('evidence');
    expect(r.need && 'key' in r.need ? r.need.key.contractDigest.sha256 : null).toBe(CONTRACT_DIGEST.G);
  });
});

describe('invalid descriptors give precise diagnostics in both modes', () => {
  const A = '/nodes/0/assessment';
  it.each<[string, (a: any) => void, { code: string; location: string }[]]>([
    ['missing prompt', (a) => delete a.prompt, [{ code: 'SOURCE_INVALID', location: A }]],
    ['non-text prompt', (a) => (a.prompt = 5), [{ code: 'SOURCE_INVALID', location: `${A}/prompt` }]],
    ['blank prompt', (a) => (a.prompt = ' \n\t'), [{ code: 'SOURCE_INVALID', location: `${A}/prompt` }]],
    ['empty prompt', (a) => (a.prompt = ''), [{ code: 'SOURCE_INVALID', location: `${A}/prompt` }]],
    ['lone surrogate in prompt', (a) => (a.prompt = 'Is it \ud800?'), [{ code: 'SOURCE_INVALID', location: `${A}/prompt` }]],
    ['unknown member', (a) => (a.concept = { system: 'demo-cs', code: 'item-x' }), [{ code: 'UNKNOWN_EXECUTABLE_PROPERTY', location: `${A}/concept` }]],
    ['descriptor hole', (a) => (a.hole = { id: 'H-Q', type: 'Decision', explains: 'question' }), [{ code: 'UNKNOWN_EXECUTABLE_PROPERTY', location: `${A}/hole` }]],
    ['missing answerType', (a) => delete a.answerType, [{ code: 'SOURCE_INVALID', location: A }]],
    ['non-text answerType', (a) => (a.answerType = ['ReportedAssertion']), [{ code: 'SOURCE_INVALID', location: `${A}/answerType` }]],
    ['unsupported answerType', (a) => (a.answerType = 'FreeText'), [{ code: 'UNSUPPORTED_CONSTRUCT', location: `${A}/answerType` }]],
    ['missing answers', (a) => delete a.answers, [{ code: 'SOURCE_INVALID', location: A }]],
    ['answers not an object', (a) => (a.answers = ['affirmed', 'denied']), [{ code: 'SOURCE_INVALID', location: `${A}/answers` }]],
    ['extra answer token', (a) => (a.answers.unsure = { enum: 'AssertionValue.Indeterminate' }), [{ code: 'UNKNOWN_EXECUTABLE_PROPERTY', location: `${A}/answers/unsure` }]],
    ['missing answer token', (a) => delete a.answers.denied, [{ code: 'SOURCE_INVALID', location: `${A}/answers` }]],
    ['answer not an object', (a) => (a.answers.affirmed = 'AssertionValue.Affirmed'), [{ code: 'SOURCE_INVALID', location: `${A}/answers/affirmed` }]],
    ['answer with an extra member', (a) => (a.answers.affirmed.label = 'Yes'), [{ code: 'UNKNOWN_EXECUTABLE_PROPERTY', location: `${A}/answers/affirmed/label` }]],
    ['non-text answer target', (a) => (a.answers.denied.enum = 1), [{ code: 'SOURCE_INVALID', location: `${A}/answers/denied/enum` }]],
    ['undefined enum value', (a) => (a.answers.affirmed.enum = 'AssertionValue.Maybe'), [{ code: 'UNDEFINED_REFERENCE', location: `${A}/answers/affirmed/enum` }]],
    ['target of another enum', (a) => (a.answers.affirmed.enum = 'AssertionKind.ClinicianDocumented'), [{ code: 'TYPE_MISMATCH', location: `${A}/answers/affirmed/enum` }]],
    ['Indeterminate target', (a) => (a.answers.denied.enum = 'AssertionValue.Indeterminate'), [{ code: 'UNSUPPORTED_CONSTRUCT', location: `${A}/answers/denied/enum` }]],
    [
      'swapped targets',
      (a) => ([a.answers.affirmed, a.answers.denied] = [a.answers.denied, a.answers.affirmed]),
      [
        { code: 'UNSUPPORTED_CONSTRUCT', location: `${A}/answers/affirmed/enum` },
        { code: 'UNSUPPORTED_CONSTRUCT', location: `${A}/answers/denied/enum` },
      ],
    ],
  ])('%s', (_, edit, expected) => {
    expect(failsInBothModes(withAssessment(edit))).toEqual(expected);
  });

  it('a descriptor that is not an object', () => {
    const p = G();
    p.nodes[0].assessment = 'Is the item affirmed?';
    expect(failsInBothModes(p)).toEqual([{ code: 'SOURCE_INVALID', location: A }]);
  });

  it('assessment on a Predicate or Finding is an unknown member', () => {
    const p = G();
    p.nodes[1].assessment = p.nodes[0].assessment;
    p.nodes[2].assessment = p.nodes[0].assessment;
    expect(failsInBothModes(p)).toEqual([
      { code: 'UNKNOWN_EXECUTABLE_PROPERTY', location: '/nodes/1/assessment' },
      { code: 'UNKNOWN_EXECUTABLE_PROPERTY', location: '/nodes/2/assessment' },
    ]);
  });
});

describe('experimental authoring constraints (B2b-P3, this subset only)', () => {
  const A = '/nodes/0/assessment';
  const NEED_ONE = { code: 'UNSUPPORTED_CONSTRUCT', location: A };
  it('a value set with two codes', () => {
    const p = G();
    const vs = p.valueSets['demo-vs/item-x@1'];
    vs.expansion.push({ system: 'demo-cs', code: 'item-y' });
    expect(failsInBothModes(p)).toEqual([NEED_ONE]);
    expect(compile(p).diagnostics[0]!.message).toMatch(/exactly one code.*has 2/);
  });

  it('a value set with no codes', () => {
    const p = G();
    p.valueSets['demo-vs/item-x@1'].expansion = [];
    expect(failsInBothModes(p)).toEqual([NEED_ONE]);
  });

  it('admissibility without ClinicianDocumented', () => {
    const p = G();
    p.nodes[0].contract.admissible.assertionKind.in = ['PatientReport'];
    expect(failsInBothModes(p)).toEqual([NEED_ONE]);
    expect(compile(p).diagnostics[0]!.message).toMatch(/ClinicianDocumented/);
  });

  it('both constraints failing give two diagnostics', () => {
    const p = G();
    p.valueSets['demo-vs/item-x@1'].expansion.push({ system: 'demo-cs', code: 'item-y' });
    p.nodes[0].contract.admissible.assertionKind.in = [];
    expect(failsInBothModes(p)).toEqual([NEED_ONE, NEED_ONE]);
  });

  it('the same contracts without a descriptor still compile', () => {
    const p = G();
    delete p.nodes[0].assessment;
    p.valueSets['demo-vs/item-x@1'].expansion.push({ system: 'demo-cs', code: 'item-y' });
    p.nodes[0].contract.admissible.assertionKind.in = ['PatientReport'];
    expect(compile(p).outcome).toBe('Compiled');
  });

  it('a whole-contract hole cannot show either constraint, so a descriptor beside it fails in both modes', () => {
    const p = G();
    p.nodes[0].contract = { hole: { id: 'H-EVIDENCE', type: 'EvidenceSelectionContract<Boolean>', explains: 'evidence policy undecided' } };
    expect(failsInBothModes(p)).toEqual([NEED_ONE]);
    delete p.nodes[0].assessment;
    expect(compilePreview(p).outcome).toBe('PreviewPackage');
  });

  it('a criterion hole keeps validated settings: preview carries the descriptor; normal compilation reports only the hole', () => {
    const p = G();
    p.nodes[0].contract.establishes = { hole: { id: 'H-EST', type: 'Decision', explains: 'establishing criterion undecided' } };
    const preview = compilePreview(p);
    if (preview.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(preview.diagnostics));
    expect(query(preview.package).assessment).toEqual(descriptor(G_PROMPT));
    const normal = compile(p);
    expect(normal.wellFormed).toBe(true);
    expect(brief(normal.diagnostics)).toEqual([{ code: 'UNRESOLVED_AUTHORING_HOLE', location: '/nodes/0/contract/establishes/hole' }]);
    p.nodes[0].contract.admissible.assertionKind.in = ['PatientReport'];
    expect(failsInBothModes(p)).toEqual([NEED_ONE]);
  });
});
