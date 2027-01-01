// TEMPORARY: deleted in P5.9
/**
 * P3.8: each of the 169 typed evidence fixtures says exactly what its JSON original says, but for the digests of
 * records (P4.4). `renewed` puts the new digest in the place of each old one, and nothing else.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { engineInput } from '../../../execute/from-records';
import { canonicalJson, oldRecord, oldRetraction, oldStatement, payloadIdentity, shown } from '../../../s1/payload';
import { EVIDENCE_FIXTURES } from '../../conformance';
import { JSON_FIXTURES, WITHOUT_KEY, WITHOUT_KEY_ID } from './fixtures-to-ts';

type Json = { [k: string]: any }; // fixture documents are untyped JSON
const FOLDER = join(__dirname, '../../../..', JSON_FIXTURES);
const load = (path: string): Json => JSON.parse(readFileSync(join(FOLDER, path), 'utf8'));
const ALL = readdirSync(join(FOLDER, 'fixtures')).sort().map((name) => load(`fixtures/${name}`));
const EVIDENCE = ALL.filter((fx) => fx.kind !== 'canonicalization');
const SHARED = { '../query/q.demo.json': load('query/q.demo.json'), '../query/q.demo-eo.json': load('query/q.demo-eo.json') } as Json;
const plain = (value: unknown): Json => JSON.parse(JSON.stringify(value));
const renewedDigests = new Set<string>();
/** What a fixture expects, with the digests of today, found from its own records. The variants of a revision are listed by digest, so their order follows. */
const renewed = (json: Json): Json => {
  const digests = new Map<string, string>();
  for (const occurrence of json.input?.records ?? []) {
    const { canonical, digest } = payloadIdentity(occurrence, 'revision');
    // As it was made before: SHA-256 of the RFC 8785 form, with 64-bit numbers.
    digests.set(createHash('sha256').update(canonicalJson(JSON.parse(canonical)), 'utf8').digest('hex'), digest);
  }
  return JSON.parse(
    JSON.stringify(json.expected)
      .replace(/[0-9a-f]{64}/g, (old) => {
        const now = digests.get(old);
        if (now === undefined) throw new Error(`${json.id} states a digest that is not of one of its records`);
        renewedDigests.add(old);
        return now;
      })
      .replace(/"([^"#]*)#[0-9a-f]{64}"(?:,"\1#[0-9a-f]{64}")+/g, (variants) => variants.split(',').sort().join(',')),
  );
};
/** What one fixture expects: each top-level member, and each trace fact. `stages` only names its scope. */
const facts = (expected: Json): number => Object.keys(expected).filter((k) => k !== 'traceAssertions' && k !== 'stages').length + (expected.traceAssertions ?? []).length;

describe('the typed evidence fixtures and their JSON originals', () => {
  it('there are 169 of each, with the same IDs', () => {
    expect(EVIDENCE).toHaveLength(169);
    expect(EVIDENCE_FIXTURES.map((fx) => fx.id)).toEqual(EVIDENCE.map((fx) => fx.id));
  });

  it('the two with a record that has no readable key are listed, and there is no other', () => {
    expect(EVIDENCE.filter((fx) => (fx.input?.records ?? []).some((r: Json) => r.key === undefined)).map((fx) => fx.id)).toEqual(WITHOUT_KEY);
  });

  it.each(EVIDENCE.map((json, i) => [json.id as string, json, EVIDENCE_FIXTURES[i]!] as const))('%s', (id, json, typed) => {
    expect(plain(typed.expected)).toEqual(renewed(json));
    expect(facts(typed.expected)).toBe(facts(json.expected));
    expect([typed.id, typed.contractCases, typed.title, typed.kind]).toEqual([json.id, json.contractCases, json.title, json.kind]);
    expect(plain(typed.query)).toEqual(json.query.inline ?? { ...SHARED[json.query.file], contractDigest: json.query.contractDigest });
    // What the typed form leaves out is the same in every fixture, or read by no test.
    expect([json.policy, json.evidenceModel]).toEqual(['explicit-assertion-v0', 'demo-model@0.1']);
    if (json.input === null) {
      expect(typed.input).toBeNull();
      return;
    }
    expect(json.requestedOutputs).toEqual(['p.demo']);
    const { supersedesSnapshot: _unread, context, records, rejectedItems, snapshot, coverage, failures, ...rest } = json.input;
    expect([context.clock, context.mode]).toEqual(['2026-01-01T00:00:00Z', 'nonclinical']);
    const lost = WITHOUT_KEY.includes(id);
    // The engine gets word for word the JSON that the original gave it, but for a record without a key.
    // From card P3.10 on, S1 reads the typed record itself: what it builds from it is the JSON of the original.
    const given = engineInput(typed.input!);
    const old = { ...given, revisions: given.revisions.map((r) => shown(oldRecord(r as never).old)), retractions: given.retractions.map((r) => shown(oldRetraction(r as never))), snapshot: { id: given.snapshot!.id, coverage: given.snapshot!.coverage.map((s) => oldStatement(s as never)), failures: given.snapshot!.failures.map((s) => oldStatement(s as never)), rejectedItems: given.snapshot!.rejectedItems.map((s) => oldStatement(s as never)) } };
    expect(plain(old)).toEqual({
      ...rest,
      subject: context.subject,
      contextEpisode: context.episode,
      contextEncounter: context.encounter,
      revisions: lost ? records.filter((r: Json) => r.key !== undefined) : records,
      snapshot: { id: snapshot, coverage, failures, rejectedItems: lost ? [...rejectedItems, { id: WITHOUT_KEY_ID, appliesTo: { snapshot }, reason: 'UnreadableKey' }] : rejectedItems },
    });
  });

  it('the originals state the digests of 9 different payloads', () => {
    expect(renewedDigests.size).toBe(9);
  });
});
