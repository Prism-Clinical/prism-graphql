## I7 identity sub-slice: `experimentalNeedIdentity`

**Scope.** The first I7 sub-slice only, implemented experimentally (2026-11-13) from the [identity proposal](../../../../docs/superpowers/records/pathway-language/need-identity-proposal.md) (section 7 records the implementation). It constructs a contract digest and a structured Need key. It does not decide whether a Need exists, evaluate patient evidence, or create Needs, deferral records, obligations, placeholders or partial keys. I7 remains incomplete.

**Input.** Exactly `{ package, query, subject, contextEpisode, contextEncounter }`: an authentic `CompiledPackage` or `PreviewPackage` (this exact compiler-produced object), the ID of one of its `EvidenceQuery` declarations, and the runtime bindings in the existing `{known}` / `{unknown: causes}` notation. Every authored setting and the package namespace come from the package. A digest, projection, namespace, value set or any other field is rejected.

**Output** (`src/identity.ts`), detached and deep-frozen, exactly one of:
- `{ key: { query: { package, id }, contractDigest: { scheme: 'ppl-query-contract-digest/0', sha256 }, subject, episode, encounter } }`. `package` is the compiled `packageId` (versionless). Two keys are equal exactly when their RFC 8785 bytes are equal; no component is joined with a delimiter.
- `{ noContractIdentity: { holes } }`: the query has a whole-contract hole or criterion holes (`contractHoles` order).
- `{ unresolvedBindings: [...] }`: the contract is complete and `'episode'` and/or `'encounter'` is `{unknown}`, listed in that order, each once.

**Digest.** The proposal's projection (2.1), with only its set normalization (2.3): `sources` sorted; `assertionKind`, `coveredSystems` and `expansion` deduplicated and sorted (expansion by `system`, then `code`), all by UTF-16 code units. Value-set content is included, not only its ID (Rule V). Serialized with the existing `canonicalJson` (RFC 8785, `canonicalize` 2.1.0) and hashed with SHA-256 over the UTF-8 bytes. No new canonicalizer or dependency.

**Validation order.** All configuration checks precede every outcome, so invalid input never surfaces as an authoring or binding outcome:
1. the input is a plain object whose own properties are exactly the five fields, each a data property (read once, as a descriptor; no accessor runs);
2. the package is authentic;
3. `query` is a string naming an `EvidenceQuery` of that package;
4. `subject` is a string without lone surrogates;
5. `contextEpisode`, then `contextEncounter`: copied once with the raw-execution capture (accessors, functions and non-plain objects rejected), exactly one own member, then the S3 rule's own syntax check (§2.4, §2.5), and a `known` value without lone surrogates;
6. the compiled `query.package` and `query.id`, then, for a complete contract, the whole digest projection: RFC 8785-representable (no lone surrogate; the compiler accepts them and the canonicalizer would serialize them). The error names the path, e.g. `projection.retrieve.valueSet.expansion[0].code`. S3 and the compiler still accept such strings; that consistency gap is open and identity is not weakened to match.

Then: any hole → `noContractIdentity`; otherwise any `unknown` → `unresolvedBindings`; otherwise the key. Failures throw `NeedIdentityConfigurationError`. Caller objects are never frozen, mutated or reread.

**Tests** (`src/__tests__/identity.test.ts`, 36). The base bytes are the proposal's hand-derived text, hashed in the test with `node:crypto`, not derived through production code. They cover examples X1–X8, X10–X14, X16–X18, X22 and X23 through the public API; X9/X21 and the other single-valued settings (record type, policy, rules, criterion fields, declaration signature, language and profile versions) through the projection helper with labelled internal fixtures, since the compiler admits one value for each; X15, X19 and X20 hold structurally, because the API takes no snapshot, build or implementation-version input. Also: every set's order and duplicates, separator-containing package/query and subject/episode/encounter components, normal versus preview packages, each hole combination, malformed bindings and input, lone surrogates in compiled identity components and projection strings (namespace, query ID, code, covered system, source; checked before binding outcomes; the namespace and query ID also with a hole), authenticity, query ownership, and ownership of inputs and outputs. A fault check (not committed) injected 13 faults: dropped package qualification, value-set ID without content, locations included, unrelated declarations included, `refutes` or `recordType` omitted, each of the four normalizations skipped, a delimiter-joined key, a key for unresolved bindings and a key for an incomplete contract. Each made at least one test fail.

**Not shown by any test:** that a built-in identifier keeps one specified meaning across releases. That is a versioning obligation (proposal Rule B). A specification change needs a new identifier; a code correction to match unchanged semantics keeps the key; clarifying wording or adding a test needs neither. Recording the implementation version and reevaluating affected Needs belong to the lifecycle sub-slice.

