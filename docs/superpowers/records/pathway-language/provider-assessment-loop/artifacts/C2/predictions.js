/**
 * C2 — predicted change matrices. EXPERIMENTAL, NONCLINICAL. Written and committed BEFORE either
 * modified program copy was compiled or run. verify.js reads its expectations only from this file.
 *
 * Programs (same package IDs as the accepted programs, deliberately: see C2.md "Edits"):
 *   G   accepted GERD companion      libs/pathway-language/try/gerd/synthetic.ppl.json
 *   G'  GERD sources edit            artifacts/C2/gerd-sources-edit.ppl.json  (retrieve.sources drops s2)
 *   H   accepted UTI companion       artifacts/A1/uti-synthetic.ppl.json
 *   H'  UTI criteria swap            artifacts/C2/uti-criteria-swap.ppl.json  (establishes <-> refutes)
 *
 * Sources of every expectation (short keys used in `basis`):
 *   ID   need-identity-proposal.md §2.1–2.3 (projection), rows X5/X8/X12/X22; values from derive.js
 *   EQ   evidence-query contract: §1.4 undeclared sources never enter evaluation; §1.5 cells per
 *        declared source; §2.6–2.8 admissibility/selection; §3.5 criteria; §4.1 gaps; §4.2 rules 1–5
 *   B1   B1-P1/P2 (descriptor excluded from contract digest; answer mapping is the descriptor's)
 *   B2a  B2a-P1 descriptor digest, §3 validation order (steps 6/9 and BindingMismatch components), P5 payload
 *   B2b  B2b-P3 record mapping (program-independent fields), P4 coverage, P7 content digest, §8 W0–W7
 *   A3   PA matrix (polarity: G A→True D→False; H D→True A→False)
 *   GT   gerd-trial.test.ts independently specified 9-scenario expectations for G and for swapped G
 *        (cited as an existing expectation, not re-derived from any run)
 *   C1   accepted C1 harness inputs (n-snap-1 = N, w5-snap-1 = W5 start)
 *
 * Finding/evidence notation: 'True' | 'False' | 'Unknown(c1,c2)'; evidence 'Known(true)' |
 * 'Unresolved(c…)'. Need: 'none' | 'evidence(c…)'.
 */
'use strict';

const CONTRACT = {
  G: '5177d1e2e0d6e7802651ac29d7fb313e60732a497d9dac034d7ed4581e363929', // published (B2b §1); derive.js method check
  "G'": '386fdaffc39ebc64119569d5b6a68a1c633440ebf11cba0b4c35ee9e669527f6', // derive.js, hand projection, sources [s-assess, s1]
  H: '0168a0b2e038e460becfe1ad0ee81e74a94b7ee6ecbb08b66457750cbb9c639e', // published (B2b §1); derive.js method check
  "H'": '5177d1e2e0d6e7802651ac29d7fb313e60732a497d9dac034d7ed4581e363929', // derive.js: identical projection to G (ID X22)
};
/** B2a-P1, published; neither copy edits the assessment member, and the descriptor projection excludes the contract (B1-P2). */
const DESCRIPTOR = { G: '7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07', H: '407d1a0ce6fbddc8e2ad07275af36d4b7bc72d1d724c8d2972e1be753b1f3ee1' };
DESCRIPTOR["G'"] = DESCRIPTOR.G;
DESCRIPTOR["H'"] = DESCRIPTOR.H;
/** B2a-P5 payload digests, derive.js (binding includes the contract digest, so they follow it). */
const PAYLOAD = {
  'G A': '86fb971004a798173224cdbf148d52f01b15adf5f367d135b33cee695728ae45', 'G D': 'd01e88271987d62259e99f332dcfb38a5181a46d0f36c55cd1a37771045a2283',
  "G' A": 'c2c0c00ece0c511851e68cd27c4837efd39d32d2ca97fdf76fa14db74fc9e9dc', "G' D": '6aad5203440edd8f5882b66d3f2d71e8eb69ea6bbcebbd4f5285856bd934fa16',
  'H A': '65cb29a1ab7b799c5091b19ad817106fcadc97dd8be87618f112115e10403b19', 'H D': '302e9d3266b15fa045e832b092e555a69dcbbb2feb738b14067bde3cee225d17',
  "H' A": 'fa8db48cbc3a90ae635be84c0dcefb7bdb7428af7ba108d0460aa769d2b19ff6', "H' D": '3859f1c134ca499c0f447c8e4c3ac923604a7298e2deddb22305d7546b165982',
};
const PACKAGE = { G: 'trial.gerd.synthetic-assessment', H: 'trial.uti.synthetic-symptom-absence' };
PACKAGE["G'"] = PACKAGE.G;
PACKAGE["H'"] = PACKAGE.H;
const LOCAL_ID = { G: '983e0a0dc628214a8d2e8505ec88a4ef515e7947dd49d925e92c34a951066328', H: '253d4ccde0f92f2b9be8185bfe2dac7174e01e9128865e68ab876ea5242d3ba7' }; // B2b §3
const IDS = { G: ['req-g-1', 'resp-g-1'], H: ['req-h-1', 'resp-h-1'] };
/** B2b-P3: the record depends on request/response IDs, scope, actor and the answer only. No program edit here changes it. */
const record = (prog, pol) => {
  const p = prog[0];
  return {
    key: { source: 's-assess', localId: LOCAL_ID[p] }, revision: '1', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', episode: 'E1', encounter: 'N1',
    concept: { system: 'demo-cs', code: 'item-x' }, assertion: pol === 'A' ? 'Affirmed' : 'Denied', assertionKind: 'ClinicianDocumented',
    author: { actor: 'synthetic-provider-1', permissions: [] }, provenance: { acquisition: IDS[p][0], sourceRecordRef: IDS[p][1] },
  };
};
/** Need key (ID §3): package and query, contract digest, scope. */
const needKey = (prog) => ({ query: { package: PACKAGE[prog], id: 'q.demo' }, contractDigest: { scheme: 'ppl-query-contract-digest/0', sha256: CONTRACT[prog] }, subject: 'P1', episode: 'E1', encounter: 'N1' });

/** Query value under full coverage with one s-assess record (EQ §4.2 rules 2/3). G' keeps G's criteria; H' takes G's. */
const KNOWN = { G: { A: true, D: false }, "G'": { A: true, D: false }, H: { A: false, D: true }, "H'": { A: true, D: false } };
const FIND = (v) => (v ? 'True' : 'False');

/**
 * Full-output difference classes, baseline → modified, over the --json output (member `files`,
 * which holds temporary absolute paths, excluded) and every trial-state file:
 *   identical       no differing leaf
 *   identity        every differing leaf path ends in contractDigest/sha256 or payloadDigest, and
 *                   each modified value equals the derived one
 *   identity+noS2   identity, after removing from the BASELINE only the coverage-cell gaps and
 *                   attribution entries for source s2 (G' declares no s2 cell: EQ §1.5, §4.1)
 *   identity+roles  identity, after exchanging in the BASELINE only the Supporting/Refuting roles
 *                   (`role` values and the stepA `supporting`/`refuting` lists): H' exchanges the criteria
 *   semantic        result changes; the explicit projections decide; every differing path is listed in
 *                   results for review
 * Predicted state-file classes are given per case where a state exists.
 */

const P = ['G', "G'", 'H', "H'"];
const byProg = (f) => Object.fromEntries(P.map((x) => [x, f(x)]));

const cases = [
  {
    id: 'C2-01', pa: 'PA-001', level: 'CLI workflow (request)', title: 'W0: request at N (n-snap-1), no response',
    basis: 'A3 PA-001; B2b §8 W0; ID §2.1 (Need key follows contract digest); B1-P2/B2a-P1 (descriptor unchanged)',
    expect: byProg((x) => ({ exit: 0, outcome: 'requested', finding: 'Unknown(Missing)', need: 'evidence(Missing)', needKey: needKey(x), descriptorDigest: DESCRIPTOR[x] })),
    diff: { "G→G'": 'identity', "H→H'": 'identity' },
    state: { "G→G'": { 'registry.json': 'identical', 'snapshots/snap-1.json': 'identical', 'requests.json': 'identity', 'response.json': 'identity' }, "H→H'": { 'registry.json': 'identical', 'snapshots/snap-1.json': 'identical', 'requests.json': 'identity', 'response.json': 'identity' } },
    why: 'N has no records and complete coverage of every declared cell in all four programs (G\' declares fewer cells; s1 and s-assess stay Complete). Rule 5 gives Missing regardless of criteria or sources. Only the contract digest inside the Need key and request binding changes.',
  },
  ...['A', 'D'].map((pol) => ({
    id: pol === 'A' ? 'C2-02' : 'C2-03', pa: pol === 'A' ? 'PA-002' : 'PA-003', level: 'CLI workflow (request + respond)',
    title: `${pol === 'A' ? 'W1 affirmed' : 'W2 denied'}, full snap-2 coverage (chart-snap-2.json)`,
    basis: `A3 ${pol === 'A' ? 'PA-002' : 'PA-003'}; B2b §8 ${pol === 'A' ? 'W1' : 'W2'}, P3 record; EQ §4.2 rules 2/3; B2a-P5 payload`,
    expect: byProg((x) => ({
      exit: 0, outcome: 'accepted', recordedAssertion: pol === 'A' ? 'Affirmed' : 'Denied', record: record(x, pol), payloadDigest: PAYLOAD[`${x} ${pol}`],
      before: 'Unknown(Missing)', evidence: `Known(${KNOWN[x][pol]})`, finding: FIND(KNOWN[x][pol]), needAfter: 'none',
    })),
    diff: { "G→G'": 'identity', "H→H'": 'semantic' },
    state: {
      "G→G'": { 'registry.json': 'identity', 'snapshots/snap-1.json': 'identical', 'snapshots/snap-2.json': 'identical', 'requests.json': 'identity', 'response.json': 'identity' },
      "H→H'": { 'registry.json': 'identity', 'snapshots/snap-1.json': 'identical', 'snapshots/snap-2.json': 'identical', 'requests.json': 'identity', 'response.json': 'identity' },
    },
    why: `The recorded assertion and the record come from the answer token and the request (B2b-P3), not from criteria, so they are identical across the edit; snapshot content is program-independent, so snapshot files are byte-identical and only payloadDigest (registry) and contractDigest (requests, response) change. G': the only record is on s-assess, still declared, so the result is unchanged. H': the ${pol === 'A' ? 'Affirmed' : 'Denied'} record ${pol === 'A' ? 'now satisfies establishes' : 'now satisfies refutes'}, so the query and Finding flip (${FIND(KNOWN.H[pol])} → ${FIND(KNOWN["H'"][pol])}).`,
  })),
  ...['A', 'D'].map((pol) => ({
    id: `C2-04${pol}`, pa: 'PA-005', level: 'CLI workflow (request + respond)', title: `W3 ${pol === 'A' ? 'affirmed' : 'denied'}, no chart coverage at snap-2 (no-chart-snap-2.json)`,
    basis: 'A3 PA-005; B2b §8 W3, P4; EQ §1.5 (Absent cell = gap), §4.2 rule 4',
    expect: byProg((x) => ({
      exit: 0, outcome: 'accepted', recordedAssertion: pol === 'A' ? 'Affirmed' : 'Denied', record: record(x, pol), payloadDigest: PAYLOAD[`${x} ${pol}`],
      before: 'Unknown(Missing)', evidence: 'Unresolved(InsufficientEvidence)', finding: 'Unknown(InsufficientEvidence)', needAfter: 'evidence(InsufficientEvidence)',
      gapsAfter: x === "G'" ? ['cell:s1'] : ['cell:s1', 'cell:s2'],
    })),
    diff: { "G→G'": 'identity+noS2', "H→H'": 'identity+roles' },
    state: {
      "G→G'": { 'registry.json': 'identity', 'snapshots/snap-1.json': 'identical', 'snapshots/snap-2.json': 'identical', 'requests.json': 'identity', 'response.json': 'identity' },
      "H→H'": { 'registry.json': 'identity', 'snapshots/snap-1.json': 'identical', 'snapshots/snap-2.json': 'identical', 'requests.json': 'identity', 'response.json': 'identity' },
    },
    why: "Accepted but unresolved in all four: an answer is not coverage. G' has one fewer declared chart cell, so one fewer Absent-cell gap (cell:s2), with the same cause set. H' exchanges whether the one record is Supporting or Refuting; rule 4 gives Unresolved either way.",
  })),
  {
    id: 'C2-05', pa: 'PA-008', level: 'CLI workflow (request + respond)', title: 'W5 conflict: start w5-snap-1 (s1 chart Affirmed, chart Incomplete), answer denied, full snap-2 coverage',
    basis: 'A3 PA-008; B2b §8 W5; EQ §4.2 rules 1/4; C1 W5 fixture',
    expect: byProg((x) => ({
      exit: 0, outcome: 'accepted', recordedAssertion: 'Denied', record: record(x, 'D'), payloadDigest: PAYLOAD[`${x} D`],
      requestFinding: 'Unknown(InsufficientEvidence)', requestGaps: x === "G'" ? ['cell:s1'] : ['cell:s1', 'cell:s2'],
      before: 'Unknown(InsufficientEvidence)', evidence: 'Unresolved(Conflicting)', finding: 'Unknown(Conflicting)', needAfter: 'evidence(Conflicting)',
    })),
    diff: { "G→G'": 'identity+noS2', "H→H'": 'identity+roles' },
    state: {
      "G→G'": { 'registry.json': 'identity', 'snapshots/snap-1.json': 'identical', 'snapshots/snap-2.json': 'identical', 'requests.json': 'identity', 'response.json': 'identity' },
      "H→H'": { 'registry.json': 'identity', 'snapshots/snap-1.json': 'identical', 'snapshots/snap-2.json': 'identical', 'requests.json': 'identity', 'response.json': 'identity' },
    },
    why: "The chart record is on s1, declared in all four, so the conflict survives both edits. Exchanging criteria exchanges which record supports and which refutes; rule 1 is symmetric. At snap-1 the Incomplete chart statement affects every declared chart cell: two in G/H/H', one in G'.",
  },
  {
    id: 'C2-06', pa: 'PA-018', level: 'CLI workflow (respond replay)', title: 'W7: identical respond after W1 (affirmed)',
    basis: 'A3 PA-018; B2a step 4; B2b-P5 (duplicate adds nothing)',
    expect: byProg(() => ({ exit: 4, outcome: 'duplicate', stateUnchanged: true })),
    diff: { "G→G'": 'identity', "H→H'": 'identity' },
    why: 'Replay is decided by (requestId, responseId, payloadDigest) before any currency or criteria check; neither edit can reach it.',
  },
  {
    id: 'C2-07', pa: 'PA-009', level: 'CLI workflow (respond rejection)', title: 'binding subject P2',
    basis: 'A3 PA-009; B2a step 6',
    expect: byProg(() => ({ exit: 4, outcome: 'rejected', reason: 'BindingMismatch', components: ['subject'], stateUnchanged: true })),
    diff: { "G→G'": 'identity', "H→H'": 'identity' },
    why: 'The response is compared with its own request record; both carry the same (edited or not) contract digest, so only subject differs.',
  },
  {
    id: 'C2-08', pa: 'PA-012', level: 'CLI workflow (respond rejection)', title: "own request ID with the other accepted program's binding",
    basis: 'A3 PA-012; B2a step 6 component order; ID X22 (H\' digest = G digest)',
    expect: {
      G: { from: 'H', exit: 4, outcome: 'rejected', reason: 'BindingMismatch', components: ['query', 'contractDigest', 'descriptorDigest'], stateUnchanged: true },
      "G'": { from: 'H', exit: 4, outcome: 'rejected', reason: 'BindingMismatch', components: ['query', 'contractDigest', 'descriptorDigest'], stateUnchanged: true },
      H: { from: 'G', exit: 4, outcome: 'rejected', reason: 'BindingMismatch', components: ['query', 'contractDigest', 'descriptorDigest'], stateUnchanged: true },
      "H'": { from: 'G', exit: 4, outcome: 'rejected', reason: 'BindingMismatch', components: ['query', 'descriptorDigest'], stateUnchanged: true },
    },
    diff: { "G→G'": 'identity', "H→H'": 'semantic' },
    why: "Still rejected in all four: query (package) and descriptor differ. Under H' the request's contract digest equals G's, so `contractDigest` drops out of the component list. A changed rejection detail, not a changed outcome.",
  },
  {
    id: 'C2-09', pa: 'PA-014', level: 'CLI workflow (respond, stale contract)', title: 'request under one version, respond under the other (both directions)',
    basis: "A3 PA-014; B2a step 9 / P4 (PA-014c); steps 6–8 pass (same package and query ID)",
    expect: { "G→G'": { exit: 4, outcome: 'rejected', reason: 'StaleContract', stateUnchanged: true }, "G'→G": { exit: 4, outcome: 'rejected', reason: 'StaleContract', stateUnchanged: true }, "H→H'": { exit: 4, outcome: 'rejected', reason: 'StaleContract', stateUnchanged: true }, "H'→H": { exit: 4, outcome: 'rejected', reason: 'StaleContract', stateUnchanged: true } },
    why: 'An identity rejection, not a changed Finding: no evaluation result is produced for the stale answer. Both edits change the contract digest (derive.js), which step 9 detects; the descriptor is unchanged, so step 10 would pass.',
  },
  ...['A', 'D'].map((pol) => ({
    id: `C2-10${pol}`, pa: 'PA-013', level: 'evaluator (plain runner on a workflow-written snapshot)', title: `shared snap-2 from accepted G ${pol === 'A' ? 'W1' : 'W2'}, read by all four programs`,
    basis: 'A3 PA-013; EQ §4.2; B2b §8 note',
    expect: byProg((x) => ({ exit: 0, finding: FIND(KNOWN[x][pol]) })),
    diff: { "G→G'": 'identical', "H→H'": 'semantic' },
    why: "The snapshot holds only the s-assess record and complete s1/s2/s-assess coverage. G' ignores nothing it held; H' reads it with G's criteria.",
  })),
  {
    id: 'C2-11', pa: 'additional (X-A)', level: 'evaluator (plain runner)', title: 'the nine GERD synthetic chart scenarios, all four programs',
    basis: "GT (G and swapped-G expectations); EQ §1.4 (s2 record outside G' envelope); A3 polarity",
    expect: {
      G: { affirmed: 'True', denied: 'False', missing: 'Unknown(Missing)', conflicting: 'Unknown(Conflicting)', 'other-encounter': 'Unknown(Inadmissible)', 'other-episode': 'Unknown(Inadmissible)', 'patient-report': 'True', corrected: 'True', retracted: 'Unknown(Missing)' },
      "G'": { affirmed: 'True', denied: 'False', missing: 'Unknown(Missing)', conflicting: 'True', 'other-encounter': 'Unknown(Inadmissible)', 'other-episode': 'Unknown(Inadmissible)', 'patient-report': 'True', corrected: 'True', retracted: 'Unknown(Missing)' },
      H: { affirmed: 'False', denied: 'True', missing: 'Unknown(Missing)', conflicting: 'Unknown(Conflicting)', 'other-encounter': 'Unknown(Inadmissible)', 'other-episode': 'Unknown(Inadmissible)', 'patient-report': 'False', corrected: 'False', retracted: 'Unknown(Missing)' },
      "H'": { affirmed: 'True', denied: 'False', missing: 'Unknown(Missing)', conflicting: 'Unknown(Conflicting)', 'other-encounter': 'Unknown(Inadmissible)', 'other-episode': 'Unknown(Inadmissible)', 'patient-report': 'True', corrected: 'True', retracted: 'Unknown(Missing)' },
    },
    diffByScenario: {
      "G→G'": { conflicting: 'semantic', '*': 'identical' },
      "H→H'": { affirmed: 'semantic', denied: 'semantic', 'patient-report': 'semantic', corrected: 'semantic', conflicting: 'identity+roles', '*': 'identical' },
    },
    why: "G': only `conflicting` has a record outside s1 (s2/r2 Denied); with s2 undeclared it never enters evaluation, leaving one Supporting s1 record under complete s1 and s-assess cells → Known(true). H': every scenario whose outcome depends on which assertion supports flips (H's values are GT's swapped-G column; H' equals GT's G column); Missing, Inadmissible and retracted rows involve no Supporting/Refuting record and are byte-identical; conflicting keeps its result with roles exchanged.",
  },
  {
    id: 'C2-12', pa: 'additional (X-B)', level: 'CLI workflow (request)', title: 'request from the GERD `conflicting` chart scenario (complete coverage)',
    basis: "B1-P3 (Known → no request); EQ §1.4, §4.2 rules 1/2; try/assess README exit 4 NoCurrentNeed",
    expect: {
      G: { exit: 0, outcome: 'requested', finding: 'Unknown(Conflicting)', need: 'evidence(Conflicting)', needKey: needKey('G'), descriptorDigest: DESCRIPTOR.G },
      "G'": { exit: 4, outcome: 'no-request', reason: 'NoCurrentNeed', finding: 'True', need: 'none', stateCreated: false },
      H: { exit: 0, outcome: 'requested', finding: 'Unknown(Conflicting)', need: 'evidence(Conflicting)', needKey: needKey('H'), descriptorDigest: DESCRIPTOR.H },
      "H'": { exit: 0, outcome: 'requested', finding: 'Unknown(Conflicting)', need: 'evidence(Conflicting)', needKey: needKey("H'"), descriptorDigest: DESCRIPTOR["H'"] },
    },
    diff: { "G→G'": 'semantic', "H→H'": 'identity+roles' },
    why: "A source edit can remove a Need: under G' the query is already Known(true), so no question is issued and no trial state is created. The swap keeps the conflict, so H' still asks.",
  },
  {
    id: 'C2-13', pa: 'additional (X-C)', level: 'CLI workflow (cross-program)', title: "H' versus accepted G on W1, W2, W3 (affirmed) and W5",
    basis: 'ID §2.1/X22 (same projection, different package); B1-P2; B2b-P3',
    expect: { same: ['finding', 'evidence', 'needAfter', 'contractDigest'], differ: ['package', 'descriptorDigest', 'requestId', 'responseId', 'record.key.localId', 'record.provenance', 'payloadDigest'] },
    why: "With G's criteria and sources, H' should behave as G on every result while every identity field tied to its own package, question and IDs stays its own.",
  },
];

module.exports = { base: 'cbe9cb4', CONTRACT, DESCRIPTOR, PAYLOAD, PACKAGE, LOCAL_ID, record, needKey, KNOWN, cases };
