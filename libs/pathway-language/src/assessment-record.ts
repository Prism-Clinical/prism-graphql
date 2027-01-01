/**
 * EXPERIMENTAL, NONCLINICAL. Accepted provider-assessment response → one evidence record
 * (provider-assessment-loop B5).
 *
 * Normative source: docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/
 * B2b.md §3 (B2b-P3 record mapping, provenance and ownership requirement), §2 (an accepted response is
 * an Attestation whose only evidence effect is one Observation record) and §5.
 *
 * Pure conversion. The record is derived only from a genuine B4 `accepted` result and the compiled
 * query that validated it; the caller names the package object and query but supplies no field of the
 * record. Nothing is inserted, registered, covered or evaluated here (B6/B7). The answer is carried as
 * a reported assertion; any Finding is derived later by the query's authored criteria, never here.
 */
import { createHash } from 'node:crypto';
import { AssessmentValidationConfigurationError, boundAcceptance } from './assessment';
import { compiledKind } from './compile/compile';
import type { CompiledDeclaration, CompiledPackage, ExplicitAssertionContract } from './compile/types';
import { readFields } from './identity';
import { absent, buildRecord, present } from './record/build';
import type { EvidenceRecord } from './record/types';
import { canonicalJson } from './s1/payload';

/** A harness defect: never evidence, never patient uncertainty. */
export class AssessmentConversionConfigurationError extends Error {}

export const RESPONSE_RECORD_SCHEME = 'ppl-assessment-response-record/0';
export const RESPONSE_SOURCE = 's-assess';

export interface AssessmentConversionInput {
  /** The exact CompiledPackage object the response was validated against (not an equal recompilation). */
  readonly package: CompiledPackage;
  /** The EvidenceQuery ID it was validated for. */
  readonly query: string;
  /** A genuine `accepted` result of experimentalValidateAssessmentResponse, as returned (not a copy). */
  readonly accepted: unknown;
}

/**
 * B2b §3. A DemoAssessment revision as it is in snapshot content and in every digest: the old form of the typed
 * record that the conversion returns (`snapshotContent` of it). Field order as published.
 */
export interface AssessmentEvidenceRecord {
  readonly key: { readonly source: typeof RESPONSE_SOURCE; readonly localId: string };
  readonly revision: '1';
  readonly recordType: string;
  readonly subject: string;
  readonly episode: string;
  /**
   * Where the answer was given (R7 §3.5): the five-member key's encounter, or the episode-only request's
   * known origin. Absent (never null or a placeholder) when that origin is unknown.
   */
  readonly encounter?: string;
  readonly concept: { readonly system: string; readonly code: string };
  readonly assertion: 'Affirmed' | 'Denied';
  readonly assertionKind: 'ClinicianDocumented';
  readonly author: { readonly actor: string; readonly permissions: readonly [] };
  readonly provenance: { readonly acquisition: string; readonly sourceRecordRef: string };
}

type EvidenceQueryDeclaration = Extract<CompiledDeclaration<ExplicitAssertionContract>, { kind: 'EvidenceQuery' }>;
const byCodeUnits = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** B2b §3 `key.localId`: hex SHA-256 of RFC 8785 `{scheme, requestId, responseId}`; no delimiter joins the IDs. */
export const responseRecordLocalId = (requestId: string, responseId: string) =>
  createHash('sha256').update(canonicalJson({ scheme: RESPONSE_RECORD_SCHEME, requestId, responseId }), 'utf8').digest('hex');

/**
 * Order: input fields (read once); package authenticity; acceptance ownership (B4 `boundAcceptance`:
 * this exact package object and query, the very object B4 returned); then the record, from the
 * verified acceptance and the owning compiled query only.
 */
export function convertAcceptedAssessment(input: AssessmentConversionInput): EvidenceRecord {
  const fail = (m: string, cause?: unknown): never => {
    throw new AssessmentConversionConfigurationError(m, cause === undefined ? undefined : { cause });
  };
  const f = readFields(input, ['package', 'query', 'accepted'], 'every record field comes from the accepted response and its compiled query', fail);
  const pkg = f.get('package') as CompiledPackage;
  if (compiledKind(pkg) !== 'CompiledPackage') fail('package must be a CompiledPackage produced by experimentalCompile in this process');
  const queryId = f.get('query');
  if (typeof queryId !== 'string') return fail('query must be a string');

  let accepted: ReturnType<typeof boundAcceptance>;
  try {
    accepted = boundAcceptance(f.get('accepted'), pkg, queryId);
  } catch (e) {
    if (e instanceof AssessmentValidationConfigurationError) return fail(e.message, e);
    throw e;
  }

  // The bound package object is immutable and was validated for this query, so these hold; checked
  // anyway so a defect can never become a silently wrong record.
  const query = pkg.declarations.find((d) => d.id === queryId) as EvidenceQueryDeclaration | undefined;
  if (!query || query.kind !== 'EvidenceQuery' || !query.assessment) return fail(`${queryId} is not an assessable EvidenceQuery of the package`);
  const vs = pkg.valueSets[query.contract.valueSet];
  const codes = new Map((vs?.expansion ?? []).map((c) => [canonicalJson([c.system, c.code]), c]));
  // B2b-P3 authoring constraint (compiled in B3a): exactly one code, never inferred.
  if (codes.size !== 1) return fail(`${queryId}: the value-set expansion must have exactly one code, found ${codes.size}`);
  const [concept] = [...codes.values()].sort((a, b) => byCodeUnits(a.system, b.system) || byCodeUnits(a.code, b.code));

  const { requestId, responseId, needKey } = accepted;
  // Never the validation or any later context: the key's encounter, else the bound acceptance's origin.
  const origin = 'encounter' in needKey ? { known: needKey.encounter } : accepted.originEncounter;
  if (!origin) return fail(`${queryId}: an episode-only acceptance without its origin encounter`);
  // A typed record (card P3.14). It has no date: when the answer was given is not a field of the record (B2b §3).
  return buildRecord({
    key: { source: RESPONSE_SOURCE, localId: responseRecordLocalId(requestId, responseId) },
    revision: '1',
    recordType: present(query.contract.recordType),
    subject: present(needKey.subject),
    supersedes: absent,
    episode: present(needKey.episode),
    encounter: 'known' in origin ? present(origin.known) : absent,
    concept: present([{ system: present(concept!.system), code: present(concept!.code) }]),
    assertion: present(accepted.reportedAssertion),
    assertionKind: present('ClinicianDocumented'),
    author: present({ actor: present(accepted.actorId), permissions: present([]) }),
    provenance: present({ acquisition: present(requestId), sourceRecordRef: present(responseId) }),
    observed: absent,
    recorded: absent,
    storedAt: absent,
    unrecognized: [],
  });
}
