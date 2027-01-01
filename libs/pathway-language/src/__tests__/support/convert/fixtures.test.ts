// TEMPORARY: deleted in P5.9
/**
 * P3.8: each of the 169 typed evidence fixtures says exactly what its JSON original says. And, until phase 4 gives
 * each one its identity test (`conformance/README.md`), the 12 canonicalization fixtures still run from their JSON.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { rawInput } from '../../../record/bridge';
import { oldRecord, oldRetraction, oldStatement, payloadIdentity } from '../../../s1/payload';
import { EVIDENCE_FIXTURES } from '../../conformance';
import { JSON_FIXTURES, WITHOUT_KEY, WITHOUT_KEY_ID } from './fixtures-to-ts';

type Json = { [k: string]: any }; // fixture documents are untyped JSON
const FOLDER = join(__dirname, '../../../..', JSON_FIXTURES);
const load = (path: string): Json => JSON.parse(readFileSync(join(FOLDER, path), 'utf8'));
const ALL = readdirSync(join(FOLDER, 'fixtures')).sort().map((name) => load(`fixtures/${name}`));
const EVIDENCE = ALL.filter((fx) => fx.kind !== 'canonicalization');
const CANONICALIZATION = ALL.filter((fx) => fx.kind === 'canonicalization');
const SHARED = { '../query/q.demo.json': load('query/q.demo.json'), '../query/q.demo-eo.json': load('query/q.demo-eo.json') } as Json;
const plain = (value: unknown): Json => JSON.parse(JSON.stringify(value));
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
    expect(plain(typed.expected)).toEqual(json.expected);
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
    const given = rawInput(typed.input!);
    const old = { ...given, revisions: given.revisions.map((r) => oldRecord(r as never).old), retractions: given.retractions.map((r) => oldRetraction(r as never)), snapshot: { id: given.snapshot!.id, coverage: given.snapshot!.coverage.map((s) => oldStatement(s as never)), failures: given.snapshot!.failures.map((s) => oldStatement(s as never)), rejectedItems: given.snapshot!.rejectedItems.map((s) => oldStatement(s as never)) } };
    expect(plain(old)).toEqual({
      ...rest,
      subject: context.subject,
      contextEpisode: context.episode,
      contextEncounter: context.encounter,
      revisions: lost ? records.filter((r: Json) => r.key !== undefined) : records,
      snapshot: { id: snapshot, coverage, failures, rejectedItems: lost ? [...rejectedItems, { id: WITHOUT_KEY_ID, appliesTo: { snapshot }, reason: 'UnreadableKey' }] : rejectedItems },
    });
  });
});

/** S1 step 1 payload equality (CANONICALIZATION.md) against the resolver's payload module. */
describe('the 12 canonicalization fixtures', () => {
  let checked = 0;
  const check = (got: unknown, want: unknown): void => {
    checked += 1;
    expect(got).toEqual(want);
  };

  it.each(CANONICALIZATION.map((fx) => [fx.id as string, fx] as const))('%s', (_id, fx) => {
    const ids = (fx.input.rawOccurrences as string[]).map((s) => payloadIdentity(JSON.parse(s), 'revision'));
    for (const v of fx.expected.variants as Json[]) {
      for (const o of v.occurrences as number[]) {
        check(ids[o]?.canonical, v.canonicalBytes);
        check(ids[o]?.digest, v.digest);
      }
    }
    check(new Set(ids.map((i) => i.digest)).size, fx.expected.variants.length);
    for (const u of fx.expected.undeclaredFields as Json[]) check(ids[u.occurrence]?.undeclaredPaths, [...u.paths].sort());
  });

  it('they still check 75 facts', () => {
    expect(CANONICALIZATION).toHaveLength(12);
    expect(checked).toBe(75);
  });
});
