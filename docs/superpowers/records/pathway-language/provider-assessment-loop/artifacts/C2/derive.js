#!/usr/bin/env node
/**
 * C2 — independent derivation of the predicted identity values. EXPERIMENTAL, NONCLINICAL.
 *
 * Uses no engine code and reads no program file. Each contract projection below is written by hand
 * from need-identity-proposal.md §2.1–2.3 (members, exclusions, set normalization), and each payload
 * digest from B2a-P5. Hashing is RFC 8785 for these values (strings, arrays, objects), then SHA-256.
 *
 * Method check first: the same hand projection of the two *accepted* programs must reproduce the
 * published contract digests (B2b §1 / B2b §8 W0: G 5177d1e2…3929, H 0168a0b2…c639e). Only then are
 * the two edited projections hashed. Prints JSON; exits 1 if a method check fails.
 */
'use strict';
const { createHash } = require('node:crypto');

const canonical = (v) => (Array.isArray(v) ? `[${v.map(canonical).join(',')}]` : v !== null && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}` : JSON.stringify(v));
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');

/** need-identity §2.1 projection of q.demo; sources sorted by UTF-16 code units (§2.3): "s-assess" < "s1" < "s2". */
const projection = ({ sources, establishes, refutes, assertionKind }) => ({
  scheme: 'ppl-query-contract-digest/0',
  languageVersion: 'ppl-1',
  capabilityProfileVersion: 'ppl-core-v0',
  declaration: { kind: 'EvidenceQuery', subject: 'patient', output: 'Evidence<Boolean>' },
  policy: 'explicit-assertion-v0',
  retrieve: {
    recordType: 'demo-model/DemoAssessment@0.1',
    sources,
    valueSet: { id: 'demo-vs/item-x@1', expansion: [{ system: 'demo-cs', code: 'item-x' }], coveredSystems: ['demo-cs'] },
  },
  corrections: { authority: 'demo-policy/same-source-amend@1' },
  admissible: {
    episode: { eq: [{ field: ['c', 'episode'] }, { ref: 'ctx.episode' }] },
    encounter: { eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] },
    assertionKind,
  },
  establishes: { field: 'assertion', enumType: 'AssertionValue', value: establishes },
  refutes: { field: 'assertion', enumType: 'AssertionValue', value: refutes },
});
const KINDS = ['ClinicianDocumented', 'PatientReport'];
const ALL = ['s-assess', 's1', 's2'];
const contract = {
  G: projection({ sources: ALL, establishes: 'Affirmed', refutes: 'Denied', assertionKind: KINDS }),
  H: projection({ sources: ALL, establishes: 'Denied', refutes: 'Affirmed', assertionKind: KINDS }),
  /** C2 GERD edit: retrieve.sources ["s1","s2","s-assess"] → ["s1","s-assess"]. Nothing else in the projection changes. */
  "G'": projection({ sources: ['s-assess', 's1'], establishes: 'Affirmed', refutes: 'Denied', assertionKind: KINDS }),
  /** C2 UTI edit: establishes ↔ refutes. The projection excludes the package (§2.1), so it equals G's (row X22). */
  "H'": projection({ sources: ALL, establishes: 'Affirmed', refutes: 'Denied', assertionKind: KINDS }),
};
const digest = Object.fromEntries(Object.entries(contract).map(([k, v]) => [k, sha(canonical(v))]));

const PUBLISHED = { G: '5177d1e2e0d6e7802651ac29d7fb313e60732a497d9dac034d7ed4581e363929', H: '0168a0b2e038e460becfe1ad0ee81e74a94b7ee6ecbb08b66457750cbb9c639e' }; // B2b §1
const methodCheck = { G: digest.G === PUBLISHED.G, H: digest.H === PUBLISHED.H };

/** B2a-P1 descriptor digests (published, B2a §1); the descriptor is not edited in either copy. */
const DESCRIPTOR = { G: '7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07', H: '407d1a0ce6fbddc8e2ad07275af36d4b7bc72d1d724c8d2972e1be753b1f3ee1' };
const PACKAGE = { G: 'trial.gerd.synthetic-assessment', H: 'trial.uti.synthetic-symptom-absence' };
const IDS = { G: ['req-g-1', 'resp-g-1'], H: ['req-h-1', 'resp-h-1'] };

/** B2a-P5: payloadDigest = SHA-256 of RFC 8785 {requestId, responseId, binding, answer, actorId}. */
const payloadDigest = (prog, contractSha, answer) => {
  const p = prog[0];
  const [requestId, responseId] = IDS[p];
  const binding = {
    needKey: { query: { package: PACKAGE[p], id: 'q.demo' }, contractDigest: { scheme: 'ppl-query-contract-digest/0', sha256: contractSha }, subject: 'P1', episode: 'E1', encounter: 'N1' },
    descriptorDigest: { scheme: 'ppl-assessment-descriptor-digest/0', sha256: DESCRIPTOR[p] },
    originSnapshot: 'snap-1',
  };
  return sha(canonical({ requestId, responseId, binding, answer, actorId: 'synthetic-provider-1' }));
};
const payload = {};
for (const prog of ['G', "G'", 'H', "H'"]) for (const answer of ['affirmed', 'denied']) payload[`${prog} ${answer}`] = payloadDigest(prog, digest[prog], answer);

/** B2b-P3 record localId: SHA-256 of RFC 8785 {scheme, requestId, responseId}; program-independent. */
const localId = Object.fromEntries(Object.entries(IDS).map(([p, [requestId, responseId]]) => [p, sha(canonical({ scheme: 'ppl-assessment-response-record/0', requestId, responseId }))]));

const out = { methodCheck, contractDigest: digest, descriptorDigest: DESCRIPTOR, payloadDigest: payload, recordLocalId: localId };
console.log(JSON.stringify(out, null, 2));
process.exit(methodCheck.G && methodCheck.H ? 0 : 1);
