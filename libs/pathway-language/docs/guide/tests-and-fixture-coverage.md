## Tests and fixture coverage

- **`src/__tests__/compile.test.ts`** has 60 independent I1 tests (counting each parameterized case). Since P5.2 they compile text: each test changes one part of a short complete program from `support/programs.ts`, and a place is `line:column`, found by the text written there. The codes are the text compiler's, so a structural mistake is `SYNTAX_ERROR`, `MISSING_CLAUSE` or `NOT_AVAILABLE_YET`, and an undecided item is `UNDECIDED_ITEM`. Five JSON tests had no text form and are listed at the end of the file (a changed source object, the reserved `ctx.` prefix, obligations). They cover:
  - every diagnostic code;
  - changed identifiers and declaration order, and forward references;
  - edge deduplication with every location kept, and no edges from citations or context bindings;
  - duplicate (declaration, reference and hole) and reserved identifiers, with no cascades;
  - undefined references, citations and value-set pins;
  - wrong operand and hole types;
  - missing applicability; missing or blank `explains`;
  - unknown properties, forms and kinds;
  - unknown and misplaced `ctx.` references, with no shape cascade;
  - non-hole urgency; overlapping and unsupported disjointness;
  - two-node and self cycles;
  - transitive marker propagation; attribute-only holes;
  - structural errors in a holed program;
  - a deep-frozen source;
  - (whole-criterion holes) each placement, both criteria included:
    - preview keeps the hole metadata and the complete sibling, and marks the query and its dependents;
    - normal compilation is blocked per hole;
    - complete queries are unchanged;
    - wrong, malformed and nested holes are rejected;
    - an invalid sibling or unrelated setting is still reported beside a hole;
    - disjointness is pending, and an overlap of two complete criteria is still rejected;
    - results are detached and frozen;
    - I2 preview execution marks the query.
  - EA-052a’s query as a regression input:
    - its hole uses the program hole syntax (`explains`, no `over`), after the fixture correction of 2026-10-29; EA-052b’s query is identical;
    - as written, it preview-compiles to the fixture’s markers, keeping `refutes`;
    - its two `criterion` facts are evaluated by preview evaluation (below), not by the compiler;
    - every S4–S5 entry point and normal execution reject its preview package.
  - EA-050’s query exactly as written (after its `explains` correction): preview gives a whole-contract hole with the fixture’s markers, and normal compilation reports only `UNRESOLVED_AUTHORING_HOLE`. Restoring the fixture’s old hole without `explains` fails 5 tests.

  Deliberate faults, each breaking tests:

  | Fault | Tests failing |
  |---|---|
  | A criterion hole accepted as a complete criterion | 9 |
  | The sibling validated without keeping its diagnostics | 3 |
  | Pending disjointness dropped | 5 |
  - (review of 3ecd664) editing the source after normal and preview compilation, deep-frozen results that throw on mutation, the identifiers `__proto__`, `constructor`, `toString` and `hasOwnProperty` through compilation and serialization, and the `c.assertion`-only restriction. These tests fail against the 3ecd664 compiler.

  Targeted mutation checks found no surviving mutation. Each of these breaks at least one test: urgency marking the status, no transitive marking, the wrong cycle pointer, holes compiling normally, no cross-enum check, no overlap check, and a misplaced `ctx.` being accepted.
- **`src/__tests__/execute.test.ts`** has 44 independent I2 tests over programs compiled in the test, all with **supplied** query results. These are isolated tests, not end-to-end runs. They cover:
  - projection of Known true, Known false and Unresolved;
  - ID and cause deduplication and ordering;
  - the full two-operand Kleene table, `all` with zero, one and three operands, and False with Unknown;
  - support, cause and candidate unions;
  - nondecisive operand traces;
  - repeated and transitive references;
  - multiple supplied results, and map- and ID-order invariance;
  - missing, unexpected, malformed and non-`Map` results;
  - package-kind rejection;
  - holes versus `Unknown`, and results supplied for holed queries;
  - markers beside a decisive `False`;
  - attribute-only holes;
  - the IDs `__proto__`, `constructor` and `toString`;
  - frozen inputs, post-execution edits and deep-frozen results.

  Review of 51609c5 added malformed arrays (an `undefined` cause, sparse causes, an `undefined` supporting ID, sparse supporting IDs, a `null` candidate ID), plus frozen fabricated packages, deep-frozen copies and relabelled packages in both directions. Five of these fail against the 51609c5 code.

  Targeted mutations each fail tests: False support taken from every operand, a decisive `False` dropping a marker, a missing result not reported, a holed-query result accepted, no ID deduplication, and operand traces hidden after a decisive `False`.
- **`src/__tests__/program-examples.test.ts`** runs the sixteen [first-program examples](../../../../docs/superpowers/records/pathway-language/programs/README.md). It reports I1 compiler checks, I2 isolated program-expression checks, I2 preview-output checks, raw-input checks, raw-input preview checks, partial query-stage checks, complete-query preview checks, multi-query raw-input checks and multi-query preview checks separately:

  | Example | Compiler | Isolated program-expression | Preview-output | Raw-input (I6 slice) | Raw-input preview (I6 slice) | Partial query-stage | Complete-query preview (I6 slice) | Multi-query raw-input (I6 slice) |
  |---|---|---|---|---|---|---|---|---|
  | PPL-01 to -03 | 5 each | 6 each (applicability, predicate and finding outputs and traces), with the query evidence supplied from the example itself | — | 10 each: the 4 outputs (query evidence included), 4 trace `source`/`result` pairs, `causeAttribution` and `state`, from the example's own records and snapshot | — | — | — | — |
  | PPL-04 | 9 | — | 9 (every output and trace entry) | — (preview) | 9: every output and trace `source`/`result`, from the example's own raw inputs | 4: the preview query's `stagesRun` and marker, an empty `causeAttribution` (no S6) and `IncompleteAuthoring` with publication blocked | — | — |
  | PPL-05a/b | 6 each | — | — | — (no package) | — | — | — | — |
  | PPL-06a/b/c | 9 each | — | 7 each (supplied query evidence) | — (preview) | — | — | 11 each: the 5 outputs (query evidence included), 4 trace `source`/`result` pairs, `causeAttribution`, and `IncompleteAuthoring` with publication blocked, from the example's own records and snapshot | — |
  | PPL-07a/b/c/d | 5 each | 8 each (two queries' evidence supplied) | — | — | — | — | — | 16 each: the 6 outputs (both queries' evidence included), 6 trace `source`/`result` pairs, the query list, each query's `causeAttribution` and `state`, from the example's own records and one shared snapshot |

  Raw-input outputs are compared in fixture notation, a display projection of the structured references (`provenance` and `origin` are not in the example format); the structured identities are checked by `raw-execution.test.ts`. `state` is read from the single Finding's status. `context.clock`, `context.mode` and `supersedesSnapshot` are not inputs of query-bound selection and are reported as not read. For PPL-04, `causeAttribution` is checked only as empty, and the snapshot statements are validated but not read. It applies each patch in the harness, which is input preparation and not a language feature, and checks **only** the `compile` and `preview` blocks. It also checks `state` where compilation alone decides it (`InvalidProgram`, `IncompleteAuthoring`); for compiled programs it only confirms the state is an evaluation state.
  - **PPL-01, -02, -03:** 5/5 compiler, 6/6 isolated and 10/10 raw-input checks each.
  - **PPL-04:** 9/9 compiler, 9/9 preview-output, 9/9 raw-input preview and 4/4 partial query-stage checks.
  - **PPL-05a, -05b:** 6/6 each.
  - **PPL-06a, -06b, -06c:** 9/9 compiler, 7/7 preview-output and 11/11 complete-query preview checks each.
  - **PPL-07a, -07b, -07c, -07d:** 5/5 compiler, 8/8 isolated and 16/16 multi-query raw-input checks each.
  - **PPL-08a, -08b, -08c:** 9/9 compiler, 10/10, 12/12 and 12/12 preview-output, and 21/21, 21/21 and 22/22 multi-query preview checks.
  - PPL-01 to PPL-04, PPL-06a–c, PPL-07a–d and PPL-08a–c are run from raw records; PPL-05a/b have no package to run.

  Multi-query preview checks (PPL-08a–c, a ninth column omitted from the table above): every expected output (7) and trace `source`/`result` (7), the query list, and per query its authoring state with stages run and snapshot-statement handling. An incomplete query also gets its preview-query marker and its per-record `establishes`/`refutes` values. A complete query gets its S6 `causeAttribution` and no per-record criterion value, because its evidence trace holds only S6 summaries. Then `IncompleteAuthoring` with publication blocked. In the preview-output column, a criterion-holed query's output and trace are left to the raw run: its expected `stagesRun` is the S1–S5 that raw preview runs, and isolated preview runs none.
- **`src/__tests__/canonical-json.test.ts`** has 28 tests of the RFC 8785 library (above).
- **`src/__tests__/s1.test.ts`** has 99 independent tests (counting each parameterized case) whose expectations are derived by hand from the contract. They cover:
  - identical versus conflicting payloads, RFC 8785 number equality, absent versus `null`, and set-valued permissions;
  - authorized, unauthorized and undeterminable corrections;
  - subject changes, out-of-envelope targets, cross-local-ID corrections and undeterminable membership;
  - incomplete, malformed and absent references, self-supersession, cycles and valid chains;
  - forks with authorized, unauthorized and unknown-authority retractions;
  - conflict resolution, including one defect resolved while another stays active;
  - cases 85–87, plus extra combinations no fixture covers: an unknown-authority correction superseded by a valid later one, an undeterminable-membership correction that is then retracted, a retraction of a superseded revision, an absent retraction target, and conflicting or unattributable retractions;
  - input-permutation and duplicate-occurrence invariance, and input immutability;
  - the step 7 fork fallback (cases 88–92), and that a step 5 fork is not duplicated;
  - undeclared fields named `constructor`, `__proto__`, `toString` and `hasOwnProperty`, with scalar and object values, at the top level and nested, on revisions and retractions. Inputs are built with `JSON.parse`, so `__proto__` is an own property;
  - the retraction trace: a valid removal, every step 6 row, identical duplicates, conflicting variants (including variants that name different keys, in both input orders), absent and malformed targets, and permutation invariance;
  - a malformed value with a `toJSON` member received in two member orders (one variant, `Current`).
- **`src/__tests__/s2.test.ts`** has 46 independent S2 tests (counting each parameterized case), with expectations derived by hand from the contract. They cover:
  - a current revision inside the expansion, outside it in a covered system, and in an uncovered system;
  - malformed concepts and codes, absent concept components (alone and combined with malformed ones), and empty, whitespace-only (ASCII and Unicode) and surrounding-whitespace identifiers;
  - exact comparison, including that undeclared `display` members are ignored;
  - an authorized correction from an included to an excluded concept (only the current revision is classified), and the reverse;
  - unresolved histories with in- and out-of-domain possibilities, with only out-of-domain possibilities (case 33: not a candidate, `Invalid` kept), and with `unknown` or `excluded`;
  - digest-qualified variants under one `RevisionRef`, and `Retracted` and `NoRecord` keys;
  - inherited S1 causes kept with their attribution alongside new S2 causes, including `Invalid` from both stages;
  - permutation, duplicate-occurrence and S1 key-order invariance, and deep-frozen inputs;
  - configuration validation, including the identifier syntax for the expansion.
- **`src/__tests__/s3-encounter.test.ts`** has 47 independent tests of the encounter check (counting each parameterized case), with expectations derived by hand from contract §§1.2, 1.6, 2.2 and 2.4. They cover:
  - matching, different (case-sensitive, untrimmed) and absent encounters;
  - malformed encounters (number, `null`, object, empty, ASCII and Unicode whitespace-only, line terminators);
  - one snapshot: an old S2 cannot be supplied with an S1 changed by a correction, a retraction, a replaced payload or a new payload variant. Each time the check reads the current S1 (the reviewer’s reproduction is the correction case);
  - an unresolved evaluation encounter with its causes kept, including against a known record encounter;
  - record and context problems together;
  - unresolved history with one matching and one nonmatching possibility;
  - variants with different encounters;
  - unresolved S2 candidacy alongside a decidable check;
  - out-of-domain `NotEvaluated`, with no `Missing` even when the encounter is absent;
  - `excluded` and `unknown`;
  - an authorized correction to another encounter;
  - `Retracted` and `NoRecord`;
  - permutation, duplicate and S1 key-order invariance, and deep-frozen inputs;
  - that the rule equals the pinned query’s `admissible.encounter`;
  - 15 rule and configuration errors (including an empty or whitespace-only known evaluation encounter and a precomputed `s2`), plus 2 S2 parameter errors, distinguished from a malformed record encounter.
- **`src/__tests__/s3-episode.test.ts`** has 58 independent tests of the episode check (counting each parameterized case), with expectations derived by hand from contract §§1.2, 1.6, 2, 2.2 and 2.5. They cover:
  - matching and different episodes, exact comparison, and no inference from the encounter field;
  - absent and malformed record episodes (`null`, number, boolean, object, array, empty, ASCII and Unicode whitespace-only, line terminators);
  - an unknown evaluation episode, alone and with several causes in either order, including against a known different record episode;
  - record and context problems together;
  - blank record episodes against known and unknown contexts (cases 113a/b), and a blank episode on an out-of-domain possibility (not evaluated);
  - unresolved correction history with one matching and one nonmatching alternative, and with two undecidable alternatives;
  - authorized corrections out of and into the episode;
  - variants with different episodes, `excluded` and `unknown`, unresolved S2 candidacy, out-of-domain `NotEvaluated`, and `Retracted` and `NoRecord` keys;
  - one snapshot: a precomputed S2 and an extra stage result are rejected;
  - permutation, duplicate and S1 key-order invariance, deep-frozen inputs, detachment from later edits to the S1 result and context binding, and a deep-frozen result;
  - 20 configuration errors (including empty and whitespace-only known episodes), 2 S2 parameter errors, and a malformed record episode distinguished from a configuration error.

  Targeted mutations each fail tests: a blank record episode compared as a string, a blank `known` accepted, `null` treated as absent, an absent episode as a mismatch, an unknown context deciding a mismatch, trimming, an undetached result, sparse cause lists accepted, and input-order context causes.
- **`src/__tests__/s3-assertion-kind.test.ts`** has 54 independent tests of the `assertionKind` check (counting each parameterized case), with expectations derived by hand from contract §§1.2, 1.7, 2, 2.2 and 2.6. Allowed sets are built in each test. They cover:
  - each recognized kind when included, a recognized kind excluded, and the same record under different authored sets;
  - absent, and 13 malformed or unrecognized values (`null`, number, boolean, object, array, empty, whitespace, two case variants, two whitespace variants, an unrecognized string, a code from another enum), each against three authored sets, so none can become `AssertionKindNotAllowed`;
  - an empty authored set, a repeated code, and agreement with the compiler on both;
  - authorized corrections that change the kind, unresolved history with matching and nonmatching alternatives and with absent and malformed alternatives, variants, unresolved S2 candidacy, out of domain, `excluded`, `unknown`, `Retracted` and `NoRecord`;
  - one snapshot, permutation, duplicate, S1 key-order and authored-set-order invariance, deep-frozen inputs, detachment and a deep-frozen result;
  - 19 configuration errors, including `undefined` elements and sparse arrays, 2 S2 parameter errors, and a malformed record kind distinguished from a configuration error.

  Targeted mutations each fail tests: every kind allowed, allowed and disallowed swapped, absent treated as not allowed (missing versus false), an unrecognized string treated as a disallowed kind (recognized-but-disallowed versus malformed), trimming, unchecked rule elements, skipped holes and `undefined` elements, and an undetached result.
- **`src/__tests__/s3-admissibility.test.ts`** has 60 independent tests of the combined result (counting each parameterized case). Every expected outcome, reason list and finding list is written out by hand. They cover:
  - all 27 combinations of `Matches`/`DoesNotMatch`/`Unresolved` across the three rules, each checking the combined result, its reasons and findings, every individual outcome (with mismatch identifiers) and the causes;
  - multiple mismatch reasons, multiple unresolved causes and origins (record and context), and a mismatch beside malformed and missing evidence and beside an unknown context;
  - possibilities with different outcomes, a case where each rule fails on a different revision (no cross-possibility join), variants, an authorized correction changing admissibility, and an unresolved history that stays unresolved beside an admissible possibility;
  - unresolved S2 candidacy, out of domain (never `Inadmissible`, even when every rule would mismatch), `excluded`, `unknown`, `Retracted` and `NoRecord`;
  - 17 configuration errors that throw even when every rule would mismatch, each with the right error class;
  - stale S2 and stale rule results rejected, permutation, duplicate, key-order and rule-order invariance, deep-frozen inputs, detachment and a deep-frozen result.

  Targeted mutations each fail tests: mismatch plus unresolved treated as unresolved, unresolved findings dropped under a mismatch, rules joined across possibilities, an admissible possibility clearing unresolved history, and findings left in evaluation order. Combining an out-of-domain possibility is prevented by the types, as it has no rule outcomes.
- **`src/__tests__/s4-select.test.ts`** has 22 independent S4 tests (counting each parameterized case). Every expected status, `unresolvedBy` and blocker list is taken from contract §2.8. They cover:
  - each current-revision row of the key table, including an inadmissible revision beside an unresolved rule and the confirmed candidacy-plus-inadmissible rule;
  - `Retracted` and `NoRecord`;
  - preservation of every S3 reason, finding and origin, and of S2 findings;
  - unresolved history with an admissible and an inadmissible alternative, with every alternative inadmissible, with every alternative out of domain, with variants, and with `excluded` and `unknown`;
  - an authorized correction resolving history;
  - summary lists, permutation, duplicate and key-order invariance;
  - rejection of anything but a combined S3 result produced in this process (structural and frozen copies, S1 and S2 results, extra fields);
  - immutability, detachment and deep freezing.

  Targeted mutations each fail tests:
  - one admissible possibility selecting the key (premature selection);
  - all-inadmissible history resolved, or the history blocker dropped (lost uncertainty);
  - inadmissibility taking precedence over unresolved candidacy;
  - one possibility’s blockers reused for the others (cross-revision mixing).

  The fixture run also catches the precedence flip (EA-125).
- **`src/__tests__/s4-handoff.test.ts`** has 14 tests of the evidence handoff, using the internal accessors directly, with no criterion evaluation. They cover:
  - two snapshots with the same identity, `Affirmed` and `Denied`: equal selections, each retrieving its own assertion. This holds even when the stages are interleaved (S3 of both snapshots before S4 of the first), and resolving the second snapshot leaves the first unchanged;
  - possibilities read through another result, JSON copies, spreads, fabricated objects and relabelled owners, all rejected;
  - separate S3 and S4 bindings;
  - variants each retrieving the payload of their own digest;
  - an authorized correction supplying the current payload;
  - unresolved-history alternatives with separate payloads and nothing selected;
  - inadmissible possibilities readable but not selected;
  - no payload for `excluded`, `unknown` or out-of-domain possibilities;
  - edits to original records and to the S1 result not reaching retained evidence;
  - deep-frozen payloads, and unchanged serialized output.

  Deliberate faults each fail a test: a global record-ID lookup (wrong snapshot, caught by the interleaved case), the first variant used for every digest (wrong variant), and an invented out-of-domain payload. The existing S4 tests and fixture expectations are unchanged.
- **`src/__tests__/s5-criteria.test.ts`** has 41 independent tests of per-record criterion evaluation (counting each parameterized case). Expected values and traces are written from contract §3.4–§3.5, never by calling the evaluator. They cover:
  - `Affirmed`, `Denied` and `Indeterminate` (one full result and trace); absent; `null`, number, boolean, object, array, undeclared, differently cased, padded and empty values;
  - swapped criteria and an `Indeterminate` literal (each criterion reads its own literal; the two are independent);
  - `all`/`any`/`not` in criterion position rejected by the compiler, so they never reach S5;
  - digest-qualified variants (expected values from S1’s own canonical payloads), a corrected key, and two snapshots with identical IDs, interleaved;
  - unresolved history, admissibility and candidacy evaluated with the S4 result unchanged; inadmissible (also beside unresolved candidacy, and as an alternative of unresolved history), out-of-domain and marker possibilities `NotEvaluated`;
  - preview, copied and spread packages; a non-query ID; extra `payload`/`snapshot` fields; copied S4 results; copied, foreign and fabricated possibilities;
  - the query binding: the same-pin, different-admissibility counterexample rejected; the bound query evaluating its own evidence; the second query’s own selection making the record `Inadmissible`; packages with the same `packageId` (and an identical recompilation) and two queries of one package unable to exchange results; caller-supplied value set, expansion, rules, envelope, sources, record type, authority rule, S1 or S3 rejected; records outside the query’s sources or subject acquiring no binding; an S4 result of the standalone stages over a foreign S1 rejected; interleaved evaluations under two packages keeping both their ownership and their payloads; copies, fabrications and standalone results rejected;
  - deep-frozen, detached output and repeatable trace order.

  Deliberate faults each fail at least one test: absent evidence evaluated as `False`; the first variant of a key used for every possibility (wrong variant); a payload cache keyed by record identity (wrong snapshot, caught by the interleaved case); `refutes` set to `True` whenever `establishes` is `False`; and inadmissible possibilities evaluated. The first four also fail fixture checks. Restoring the old value-set-pin-only check fails six binding tests, the counterexample included; checking the package but not the query ID fails the two-queries test.
- **`src/__tests__/s5-classify.test.ts`** has 29 independent tests of per-record classification (counting each parameterized case). Expected classes are written from the §3.3 table. They cover `Affirmed`/`Denied`/`Indeterminate` → `Supporting`/`Refuting`/`NonInformative`; absent and eight malformed values → `Unclassified` with the `Missing`/`Invalid` findings kept in both criteria; swapped criteria and an `Indeterminate` literal (classes follow the authored expressions); the compiler rejecting overlapping criteria; the five unreachable rows on the internal table function; unresolved-history alternatives and digest-qualified variants classified on their own payloads and staying `NotSelected`; unresolved admissibility and candidacy; inadmissible (also beside unresolved candidacy), out-of-domain and marker possibilities with no class; foreign packages, queries, possibilities and unbound selections rejected; caller-supplied criterion results rejected; interleaved snapshots with identical IDs; immutability and determinism.

  Deliberate faults each fail at least one test: `Unknown` treated as `False` (17 tests, and three fixture checks); `establishes = False` treated as `Refuting` (5, and two fixture checks); a `Supporting` alternative made `Selected` (2); `NotEvaluated` given `NonInformative` (1).
- **`src/__tests__/s5-possible-classes.test.ts`** has 26 independent tests of key-level possible classes (counting each parameterized case), with expected sets and bases written from the §3.7 table. They cover selected `Supporting`/`Refuting`/`NonInformative` records; absent and malformed assertions (`Unclassified` → every assertion class, no `excluded`); `Affirmed`/`Denied` alternatives under unresolved history; two alternatives with the same class (deduplicated, both explained, key still `Unresolved`, nothing selected); digest-qualified variants with different classes; an admissible alternative beside an inadmissible variant; all alternatives inadmissible or out of domain; unresolved candidacy, unresolved admissibility, both, and `Unclassified` with unresolved admissibility; unresolved candidacy beside a definite mismatch; inadmissible and out-of-domain current revisions; `excluded` and `unknown` markers; `Retracted` and `NoRecord` keys; input permutation; identical key IDs in two snapshots; foreign packages and queries, copied and unbound selections and foreign or copied keys, each for a key with a possibility, an empty key and an all-excluded key; caller-supplied classes and evidence; complete attribution (each entry equals S4’s possibility and the classifier’s result; S1, S3 and S5 causes kept apart) and immutability.

  Deliberate faults each fail tests: `Unclassified` contributing only `NonInformative` (4 tests, 1 fixture check); only the last alternative counting, which loses a `Refuting` alternative (14, 9); no deduplication (8, 3); `excluded` added for unresolved history (12, 6); `excluded` omitted for unresolved candidacy or admissibility (7, 3); a singleton set marking an unresolved key `Selected` (2).
- **`src/__tests__/preview-evaluate.test.ts`** has 26 independent tests of query-bound preview evaluation, with expected values written from the contract tables and the fixtures. They cover:
  - EA-052a, EA-052b and EA-050 exactly as written: `establishes` `Marker` and `refutes` True with its trace for s1/r2@1; an empty snapshot keeping the hole and inventing no record; a whole-contract hole running no stage although a record is present;
  - each placement: `establishes` holed, `refutes` holed, both holed;
  - the complete sibling giving `True`, `False` and `Unknown`, with `Missing` (absent) and `Invalid` (malformed, including `null`) findings kept apart, while the hole stays a `Marker` with no finding or trace;
  - inadmissible (also beside unresolved candidacy), out-of-domain, `excluded` and `unknown` possibilities getting no slot value while the query marker stays;
  - history, candidacy and admissibility uncertainty with dispositions unchanged; digest-qualified variants and interleaved snapshots with identical record IDs, each read from its own payload; an authorized correction;
  - S4 facts equal to `experimentalSelectForQuery` over a complete twin query;
  - no classification, possible classes, evidence, materiality or Need field anywhere; `Pending` disjointness and the package contract unchanged;
  - the normal entry points still rejecting preview packages; compiled, copied, spread and null packages; missing, non-query and foreign query IDs; a complete query inside a preview package; twelve override fields; copied output possibilities rejected by S5;
  - detached, deep-frozen output unaffected by later input or source edits; determinism.

  Deliberate faults, each applied alone (failures across this file and the fixture runner):

  | Fault | Tests failing |
  |---|---|
  | A hole reported as patient `Unknown{Missing}` | 11 |
  | A hole reported as `False` | 11 |
  | The complete sibling skipped because the other criterion is a hole | 10 |
  | The query marker and hole slot dropped for an empty snapshot | 3 |
  | Payloads looked up by record ID within one evaluation (wrong variant) | 1 |
  | Payloads looked up by record ID across evaluations (wrong snapshot) | 5 |
  | A whole-contract hole running evidence stages | 3 |
- **`src/__tests__/s6-gaps.test.ts`** has 46 independent tests of gap relevance, with expected values written from the §1.5 and §4.1 tables. They cover:
  - Complete coverage with no failure (no gap); same-scope `Incomplete`, `Unknown` and `Absent` cells; absent detection with no statement and with statements for other cells; insufficiently scoped and contradictory statements; malformed statements (never dropped or read as `Complete`); not-current statements; the missing-target attestation (case 26);
  - a failure despite `Complete` coverage; record type, subject and disjoint sources each proving irrelevance; partial source overlap; unstated and `null` dimensions; several dimensions; value set, episode and encounter never proving; malformed dimensions and members;
  - stated rejected items with definite and undetermined boundaries; S1 unattributable retractions (`Missing`, `Invalid`) and unidentified occurrences; S1 boundary rejections and history defects not being gaps;
  - simultaneous gaps and failures, input permutation, identical duplicates and same-ID conflicts;
  - foreign packages, queries and selections, standalone and copied selections, selections without a snapshot, twelve forbidden fields, structural snapshot errors, preview packages and preview evaluation rejecting `snapshot`; the snapshot not changing selection; interleaved evaluations; the subject taken from the evaluation;
  - no evidence, base result, materiality, Need or cause attribution field; immutability after input edits; deep freezing;
  - (review of 8e6c46f) sparse source arrays and lists, extra array members, accessors, non-plain objects, `undefined`, NaN, symbol keys and lone surrogates rejected at selection; `[]` beside another statement with the same `id` decided the same in either order; a failure named `cell:s1` distinct from the s1 cell; unique keys across gaps and statements, with relevant and irrelevant disjoint; same-`id` conflicts with digest identities; unrecognized members (in a statement or in `appliesTo`) making it malformed;
  - (review of 3e0f967) self, indirect and list-level cycles rejected with their path, and objects shared across branches accepted;
  - (review of f8801bf) object and array nesting exactly at the 32-level limit accepted, one level beyond rejected with its path, and 200,000 levels rejected as a configuration error;
  - (review of 055552f) S1 revisions and retractions through standalone S1 and query-bound selection. Nesting at the limit is accepted and retained. One level beyond, 200,000 levels and cycles are rejected occurrences with their path, in payload, provenance and undeclared fields; each becomes a relevant `Invalid` gap, and a rejected retraction does not apply. Objects shared across occurrences and fields are accepted;
  - (review of c75b2e9) lone surrogates and non-finite numbers in provenance, undeclared fields and member names of revisions and retractions rejected with their path, through both routes; well-formed surrogate pairs accepted.

  Deliberate faults, each applied alone (failures across this file and the fixture runner):

  | Fault | Tests failing |
  |---|---|
  | Absent coverage treated as `Complete` | 8 |
  | An unstated dimension proving irrelevance | 19 |
  | A value set, episode or encounter mismatch proving irrelevance | 3 |
  | Every failure placed in the relevant set | 11 |
  | Only the first current failure kept | 5 |
  | Only the first non-`Complete` cell kept | 6 |
  | No JSON validation at selection (the 8e6c46f behaviour for sparse arrays) | 2 |
  | Gap key equal to its display label | 2 |
  | Unrecognized members ignored | 1 |
  | No cycle detection (stack overflow instead of a configuration error) | 1 |
  | A global visited set instead of the ancestor chain (rejects shared objects) | 1 |
  | No depth limit (stack overflow on very deep input) | 1 |
  | Depth limit off by one (rejects level 32) | 1 |
  | No S1 occurrence nesting check (stack overflow) | 3 |
  | S1 check on the digest payload only (misses provenance and undeclared fields) | 3 |
  | S1 depth limit off by one (accepts level 33) | 2 |
  | S1 global visited set instead of the ancestor chain | 4 |
  | Representability checked on the digest payload only (the c75b2e9 behaviour) | 1 |
  | Member names unchecked | 1 |
- **`src/__tests__/s6-base.test.ts`** has 24 independent tests of step A, with expected values written from the five rules and the rule 5 decision table. They cover:
  - each rule: supporting only, refuting only, both (with and without a relevant gap), one side with a relevant failure or an absent cell, and irrelevant gaps without effect;
  - rule 5: an empty complete snapshot (`Missing`, never `Known(false)`), everything retracted or corrected out of domain, inadmissible-only, non-informative-only, combinations, and an `Unclassified`-only record (no base cause);
  - unresolved history and selected `Unclassified` records outside *S*/*R*, and an unresolved record that could oppose a provisional `Known` (no materiality);
  - boundaries: unresolved candidacy alone, unresolved candidacy beside inadmissibility (`InsufficientEvidence` only; alone, beside an inadmissible record, and unable to oppose a supporting or refuting one), excluded-only candidates and non-candidates, an `unknown` marker, and keys without possible classes;
  - repeated consistent assertions, input permutation and duplication, an S1-rejected occurrence beside a `Current` supporting revision (rule 4), ownership rejections, interleaved evaluations and deep immutability.

  Deliberate faults, each applied alone (failures across the whole suite, fixture runner included):

  | Fault | Tests failing |
  |---|---|
  | Unresolved possibilities counted in *S*/*R* | 5 |
  | A relevant gap ignored (Known despite *G*) | 9 |
  | Empty complete coverage read as `Known(false)` | 12 |
  | One side of an established conflict chosen | 4 |
  | Gap causes added as base causes under rule 4 | 15 |
  | The §2.8 case read as an inadmissible candidate | 2 |
  | The §2.8 case read as not seen (no candidate) | 2 |
- **`src/__tests__/s6-materiality.test.ts`** has 17 independent tests of step B, with expected values written from the step B table applied to the original step A base (shared record builders in `src/__tests__/support/s6-records.ts`). They cover each row (supporting-only and refuting-only records immaterial under the agreeing `Known` base), an established conflict with its base cause intact, `NonInformative`/`excluded`/mixed and the §2.8 case immaterial under every row, selected `Unclassified` records, an `unknown` marker, unresolved history per key, no unresolved record, a rule 4 base using the `Unresolved` row, the original-base rule for `Known(true)` and `Known(false)` in both key orders and input orders, permutation and duplication, interleaved evaluations, ownership and override rejection, and deep immutability with no final evidence, candidate IDs, Needs or attribution.

  Deliberate faults, each applied alone (failures across the whole suite, fixture runner included):

  | Fault | Tests failing |
  |---|---|
  | Later records judged against a progressively demoted base (fails EA-142, EA-143 too) | 6 |
  | Selected `Unclassified` records ignored | 3 |
  | `excluded` treated as material | 16 |
  | `Supporting` and `Refuting` tests reversed | 14 |
  | An `Unresolved` base promoted to `Known` | 3 |
- **`src/__tests__/s6-causes.test.ts`** has 24 independent tests of step C, with every expected entry written from the contract’s sources, attribution format and order. They cover base-only `Missing`, `Inadmissible` and `InsufficientEvidence`; an established conflict with both references; relevant cell, failure and rejected-item gaps; two gaps with one cause and two origins; material records with S1, S2, S3 and S5 causes, including a selected `Unclassified` record; four simultaneous causes on one key; distinct revisions and payload variants of one key; every possible current of a material key, including an S3 finding retained beside a mismatch; immaterial records and irrelevant gaps adding nothing; `Conflicting` beside gap and record causes; a rule 4 base using step B’s `Unresolved` row; the original-base rule for `Known(true)` and `Known(false)` in both orders; an S1-rejected malformed correction beside a current supporting revision; the §2.8 case adding only the base `InsufficientEvidence`; a `Known` status with no aggregation; the EA-083 and EA-092 shapes (the S1 limitation below, reproduced); permutation and duplication; colliding labels; a context finding on two revisions; interleaved evaluations; ownership and override rejection; and deep immutability with no final evidence, candidate IDs or Needs.

  Deliberate faults, each applied alone (failures in the step C tests and the fixture runner):

  | Fault | Tests failing |
  |---|---|
  | One origin dropped when causes coincide (entries keyed by cause, stage and reason) | 10 |
  | Causes added from immaterial records | 4 |
  | Irrelevant gaps added | 3 |
  | `Conflicting` removed when other causes exist | 4 |
  | Causes attributed to the key’s first revision or variant | 4 |
  | Materiality recomputed against the demoted status | 2 |
  | Only the possibilities that satisfied the step B row attributed | 1 |
  | S3 findings retained beside a definite mismatch dropped | 1 |

  The last two boundaries are not exercised by any fixture; only the unit test above catches each.
- **`src/__tests__/s6-evidence.test.ts`** has 21 independent tests of the final `Evidence<Boolean>`, with expected values written from §4.2 (status, *S*, *R*) and §5.1 (membership). They cover `Known(true)` with one and several references and their provenance, `Known(false)`, repeated occurrences (no duplicate reference; differing provenance kept), missing provenance kept as an explicit `null`, no possible support in a `Known` result, empty complete coverage staying `Unresolved{Missing}`, a conflict with both candidates, relevant gaps blocking either `Known`, a demoted base keeping step C's causes, immaterial, `Unclassified`, `NonInformative`, inadmissible and §2.8 records as candidates, out-of-domain possibilities (also within an unresolved key), retracted keys and superseded revisions excluded, possible currents and payload variants with exact digests, markers never becoming IDs, an unidentified occurrence giving a cause but no candidate, permutation and duplication, colliding display labels, interleaved evaluations, ownership and override rejection, and deep immutability with no decision, Needs, projection or execution.

  Deliberate faults, each applied alone (failures in these tests and the fixture runner):

  | Fault | Tests failing |
  |---|---|
  | `Known(false)` for empty complete coverage | 11 |
  | Possible support included in a `Known` result | 4 |
  | Candidates filtered to material keys | 36 |
  | Candidates filtered to admissible records | 37 |
  | Out-of-domain possibilities included | 4 |
  | Superseded historical revisions included | 11 |
  | Markers turned into IDs | 13 |
  | Variant digest dropped | 13 |
  | Step C causes recomputed from base causes, `Missing` by default | 69 |
- **`src/__tests__/s7-decision.test.ts`** has 15 independent tests of the query `Decision`, with expected values written from §5.2 and the §4.2 outcome of the records. They cover `True`, `False`, `Unknown` with exact causes, several causes kept in order, empty complete coverage as `Unknown(Missing)` (never `False`), conflicts as `Unknown(Conflicting)` with an added `Unavailable`, a relevant gap beside support, a demoted `Known` base, immaterial uncertainty keeping `True` and `False`, the evidence, provenance, structured references and attribution retained unchanged, interleaved evaluations, ownership and override rejection, deep immutability with no Needs, program or preview output, and parity with the executor's `evidenceValue` for the three cases.

  Deliberate faults, each applied alone (failures in these tests, the fixture runner and the executor tests):

  | Fault | Tests failing |
  |---|---|
  | `Unknown` turned into `False` | 100 (the executor suite also fails to load) |
  | `True` and `False` reversed | 56 |
  | Causes dropped (first kept) | 15 |
  | Causes replaced by `Missing` | 78 |
  | Causes reordered | 14 |
  | Decision cached per query, so taken from another evaluation | 102 |
- **`src/__tests__/raw-execution.test.ts`** has 16 independent tests of raw-input execution over a schematic program (`pv = evidenceValue(ref q)`, `p2 = all(ref pv, ref pv)`, Finding `f = all(ref scope, ref p2)`), with expected outputs written from the contracts. They cover the True, False and Unknown(Missing) paths, conflicts, relevant failure and coverage gaps, a demoting material record, immaterial uncertainty, an applicability that reads the query predicate, parity with I2 over the same packages and evidence, equality with standalone query evidence (provenance included), colliding display labels, variant digests through every declaration kind, deduplication, interleaved evaluations, permutation, ownership and override rejection, zero-query packages, two-query packages now executing, preview packages, and deep immutability with no Needs, acquisition or preview output.

  Deliberate faults, each applied alone (failures in these tests and the program-example runner):

  | Fault | Tests failing |
  |---|---|
  | Evidence cached per query ID instead of computed | 15 |
  | Evidence reused per package object (another evaluation's) | 12 |
  | Display labels used as identity | 2 |
  | Variant digests dropped at handoff | 1 |
  | `Unknown` causes dropped at handoff | 8 |
- **`src/__tests__/raw-multi-query.test.ts`** has 27 independent tests (acceptance items 1–21, plus the stable input) of raw-input execution of a two-query program (`qa`, `qb`; `pa`/`pb = evidenceValue`, `both = all(ref pa, ref pb)`, Finding `f = all(ref scope, ref both)`), with expected values written from the contracts and fixtures (EA-006 for a lone non-informative record). After review of e366fce, 5 more tests cover the stable input: the review counterexample (a record whose `assertion` getter changes between reads) and accessors in nested fields, list slots, retractions and contexts are rejected with no getter invoked; inherited accessors via non-plain prototypes are rejected; a proxy that answers differently on each read is read once, so both queries agree; and S1 gives the captured copies the same verdicts as the originals (cycles, over-deep nesting, lone surrogates, non-finite numbers, malformed keys, non-enumerable members, `null` prototypes, shared objects, holes), with caller objects left unfrozen. After review of 32121be, 2 more: function values (the review's function-valued `toJSON`, and functions as fields, nested members, list elements, retraction members and context members) are rejected with zero calls; and a data member named `toJSON` is accepted, each query equal to its standalone evaluation. The original tests cover True/True, True/False, True/Unknown, False/Unknown and Unknown/Unknown with overlapping and distinct causes; one revision cited by both queries; colliding display labels; variant digests; the same value-set pin with different admissibility; different source scopes over an amended history; inverted criteria; one coverage or failure statement judged per query scope; equality with standalone query evidence per query; `__proto__`, `constructor` and `toString` as query IDs; declaration order and record permutation; interleaving; a failure in one query (configuration and engine errors); ownership and per-query override rejection; the unchanged one-query shape; a two-query `PreviewPackage` routed to the preview entry point while normal execution still rejects it; and deep immutability with no Needs, acquisition or preview output.

  Deliberate faults, each applied alone and type-correct (failing tests across the whole suite; files restored after each run):

  | Fault | Tests failing |
  |---|---|
  | First query's evidence reused for every query | 10 |
  | Evidence shared between queries with the same value-set pin | 17 |
  | Evidence cached by query ID across evaluations | 33 |
  | Display labels used to deduplicate references | 5 |
  | `all` taking causes and candidates from every operand, not only the `Unknown` ones | 2 |
  | One query's result (and its S6 trace) dropped from the output | 16 |
  | A failing query replaced by `Unresolved{Unavailable}` (partial success) | 1 |
  | Shallow shared input (the e366fce code: live records and contexts) | 4 |
  | Capture reading values through getters | 2 |
  | Over-deep container replaced by `null` | 1 |
  | Cycle broken in the copy | 1 |
  | Non-enumerable members dropped | 2 |
  | Array holes filled with `undefined` | 1 |
  | Caller objects frozen | 4 |
  | Functions not rejected (the 32121be code) | 2 |
  | Any member named `toJSON` rejected | 2 |
  | Functions rejected only as list elements | 2 |
- **`src/__tests__/raw-preview.test.ts`** has 18 independent tests of raw-input preview over a schematic one-query program (`pv = evidenceValue(ref q)`, `p2 = all(ref pv, ref pv)`, Finding `f = all(ref scope, ref p2)`, and Finding `g = all(ref scope)` with a holed urgency), with expected values written from the contracts. They cover PPL-04 from its raw inputs; a whole-contract hole; `establishes`, `refutes` and both holed, with the complete sibling's per-record values; empty, malformed and conflicting records; markers through Boolean composition (a `False` beside a marker needs a second query, so it is checked through the same evaluator in isolated preview); the independent Finding; equality with standalone preview evaluation; trace text of the stages that ran; structured revision and variant identities; interleaving; permutation; authenticity, scope and override rejection; deep immutability; parity with isolated preview and an unchanged normal raw path; and no evidence, Needs, acquisition or multi-query output.

  Deliberate faults, each applied alone (failing tests across this file, `execute.test.ts` and the program-example runner). The evaluator faults also trip its compiler-marker invariant, so they were rerun with that invariant disabled to show the tests catch them on their own:

  | Fault | Tests failing (invariant on / off) |
  |---|---|
  | Marker converted to `Unknown` in `evidenceValue` | 19 / 11 |
  | Marker converted to `False` in `evidenceValue` | 19 / 11 |
  | Marker erased by Boolean simplification in `all` | 17 / 8 |
  | Complete sibling criterion discarded | 4 |
  | Whole-contract hole reported as running S1–S5 | 6 |
  | Partial results reused from another evaluation | 11 |
  | Trace text claiming no stage ran when S1–S5 did | 1 |
- **`src/__tests__/raw-preview-complete.test.ts`** has 18 tests (15 covering acceptance items 1–20, and 3 for the shared input capture) of raw-input preview of a **complete** query beside unrelated holes: applicability `⟨H-S⟩`, `pv = evidenceValue(ref q)`, `p2 = all(ref pv, ref pv)`, Finding `f = all(ref p2)` with urgency `⟨H-U⟩`, `ph = all(ref pv, ref scope)` and Finding `g = all(ref ph)`. Expected values are written from the contracts. They cover `Known(true)`, `Known(false)` and `Unresolved{Missing}`; conflict, a coverage gap, an acquisition failure, a rejected item and a non-current statement; `f`'s status visible while its urgency is a marker; `all(False, marker)` staying the marker; publication blocked; the discriminated branch, stages and snapshot handling; equality of the query evidence, outputs and traces with normal raw execution of the equivalently authored complete program; revision and variant identities, provenance and S1 attribution origins; interleaved normal and preview runs; permutation and duplicates; deep immutability; copied, spread, relabelled and compiled packages; the bound selection not leaking from results and not substitutable across package objects, queries or with a normal selection; holed queries refused by the complete path; overrides; and unchanged holed preview, isolated preview, normal raw execution and PPL-04.

  Deliberate faults, each applied alone and type-correct (failing tests across both raw-preview files, `raw-execution.test.ts` and the program-example runner; files restored after each run):

  | Fault | Tests failing |
  |---|---|
  | `compiledKind` trusting a `kind` tag (relabelled package accepted) | 3 |
  | `queryContract` accepting any `PreviewPackage` (bound selection not required) | 2 |
  | Branch read from the package's markers (unrelated hole treated as a query hole) | 14, and the example runner throws |
  | Criterion-holed query run as complete (branch and guard test only for a whole-contract hole) | 18 |
  | Snapshot failures and rejected items dropped in the complete branch | 3 |
  | Marker converted to `Unknown` in `all` (compiler-marker invariant on / off) | 30, runner throws / 13 |
  | Marker output as patient `Unknown` | 13 |
  | Query evidence reused across evaluations | 11 |
  | Complete branch reporting S1–S5 as its stages | 1 |
  | Complete branch reporting snapshot statements as not read | 1 |
  | Complete branch reading the caller's input instead of the copy | 1 |
  | Holed branch reading the caller's input instead of the copy | 1 |

  After review of 32121be, 3 more tests cover the shared input capture: in every branch (complete, criterion hole, whole-contract hole) accessors and functions in records, retractions and contexts are rejected with zero calls; a proxy answering differently on each read is read once in the complete and criterion-holed branches; and over malformed records (cycle, over-deep nesting, lone surrogate, NaN, non-JSON members, a hole, a `null` prototype, a data `toJSON`) a whole-contract hole gives exactly its no-record result with no stage run, a criterion hole equals isolated preview evaluation over the originals, and a complete query equals the bound stages over the originals, with caller objects left unfrozen.
- **`src/__tests__/raw-multi-query-preview.test.ts`** has 16 independent tests of raw-input preview of two- and three-query `PreviewPackage`s. The program is `qa`, `qb`; `pa`/`pb = evidenceValue`, `both = all(ref pa, ref pb)`, Finding `f = all(ref scope, ref both)`, and independent Findings `ga`/`gb` reading one query each. Expected values are written from the contracts; parity checks supplement them: each complete query equals the standalone complete-query preview path (`selectForPreviewCompleteQuery` + query evidence), and each incomplete query equals `experimentalEvaluatePreviewQuery`, both over the caller's original input. They cover:
  - two complete queries, with and without an unrelated hole;
  - a complete query beside a criterion hole (`all(False, marker)` keeps the marker) and beside a whole-contract hole (no stage, whatever the records hold);
  - two incomplete queries of different hole kinds;
  - an independent Finding `True`, `False` and `Unknown(Conflicting)` beside a hole, with the dependent Finding a marker carrying no patient cause;
  - per-query sources, criteria and admissibility over the same input;
  - declaration order and record permutation; code-point query order with `Qa`, `qz`, `__proto__` and `constructor`;
  - variant digests and colliding display labels;
  - interleaved evaluations with different snapshots;
  - ownership and override rejection;
  - a configuration error in one query failing the whole call, while an engine error is not reclassified;
  - the shared capture: no getter or function invoked, a flipping proxy read once, and every branch receiving the same captured arrays;
  - deep freezing; the unchanged one-query shape; zero-query rejection.

  Deliberate faults, each applied alone and type-correct (full suite, files restored after each run; evaluator faults also with the compiler-marker invariant disabled):

  | Fault | Tests failing |
  |---|---|
  | Every complete query given the first one's evidence | 4 |
  | Every complete query selected and evaluated with the first complete query's contract | 4 |
  | Every holed query evaluated with the first holed query's contract | 3 |
  | Complete queries reading the caller's input instead of the captured copy | 2 |
  | Holed queries reading the caller's input instead of the captured copy | 2 |
  | `all` dropping a marker beside a `False` operand (invariant on / off) | 7 / 5 |
  | A holed query projected by `evidenceValue` as patient `Unknown(Missing)` (invariant on / off) | 38 / 19 |
  | Every Finding status replaced by a marker when any query is holed | 16 |

  Updated for this slice: tests that expected a multi-query preview to be rejected now check the new routing; one raw-preview test now computes `all(False, marker)` from raw records instead of only through isolated preview; and the zero-query and `remainingScope` messages changed.
- **`src/__tests__/fixtures.test.ts`** runs the 169 evidence fixtures, which are typed data in [src/__tests__/conformance](../../src/__tests__/conformance/README.md), and checks **only** their S1–S4 assertions, S5 `criterion`, `classification` and `possibleClasses` assertions, the preview expectations of preview fixtures, S6 coverage-cell and gap-relevance facts, S6 step A facts, step B `material` facts, step C cause attribution and the final `evidence`, plus one-way implications from downstream expectations. It also checks the S7 `decision`. It never reports a fixture as passing as a whole, because Needs are not computed and no program runs. The counts below are from when each check was written, and some have grown since. The `COUNTS` table in the test has the current ones:
  - **180 S1 assertions checked, 180 passing.** That is 92 trace facts (`keyResult`, `variants`, `occurrences`, `rejected`, `outOfEnvelope`, `outsideEnvelope`, and the `HistoricalDefect`, `CrossKeyCorrection` and `UndeclaredField` diagnostics) plus 75 canonicalization checks (bytes, digests, variant partition, undeclared fields). EA-104 adds two; EA-123 and EA-124 add three; EA-126 to EA-129 add five; EA-132, EA-133, EA-134, EA-135 and EA-136 add one each.
  - **16 S2 assertions checked, 16 passing:** every `candidacy` trace fact (EA-013, EA-014, EA-024, three in EA-033, and EA-093 to EA-100).
  - **15 encounter-check assertions checked, 15 passing:** every `encounterScope` trace fact (EA-101 to EA-103, both variants of EA-104, EA-105, EA-106a/b, EA-107, EA-112, EA-115a and EA-119 to EA-122).
  - **13 episode-check assertions checked, 13 passing:** every `episodeScope` trace fact (EA-108 to EA-110, EA-111a/b, EA-112, EA-113a/b, EA-115a and EA-119 to EA-122).
  - **13 `assertionKind`-check assertions checked, 13 passing:** every `assertionKindScope` trace fact (EA-114, EA-115a/b, EA-116, EA-117, EA-118a–d and EA-119 to EA-122). EA-115a/b use an inline query with another authored set (digest `d-ak1`).
  - **37 combined S3 assertions checked, 37 passing:** every `admissibility` trace fact (contract §2.7): 28 in evaluation and preview fixtures written before §2.7, which agree with it, 8 in the partial-stage fixtures EA-119 to EA-124, and 1 in EA-125. Value, the complete set of mismatch reasons, and retained causes are compared.
  - **82 S4 assertions checked, 82 passing:** every `selection` and `disposition` trace fact, all in the partial-stage fixtures EA-125 to EA-141 (contract §2.8); EA-130 to EA-132 add 21, EA-133 and EA-134 13 each, EA-137 to EA-141 eight.
  - **22 S5 criterion assertions checked, 22 passing:** every `criterion` trace fact of a complete query, all in the partial-stage fixtures EA-130 to EA-132 (contract §3.5), with value and, for `Unknown`, causes. The fixture query is wrapped in a minimal program and compiled by `experimentalCompile`, and criteria are evaluated over `experimentalSelectForQuery`’s bound result, which the runner also requires to equal the standalone S1–S4 result for the same fixture. Preview `criterion` facts are counted separately below.
  - **2 preview criterion assertions evaluated, 2 passing:** EA-052a’s two `criterion` facts (`establishes` `Marker`, `refutes` True for s1/r2@1), checked directly against `experimentalEvaluatePreviewQuery` over the fixture query exactly as written, preview-compiled in a minimal program. A `Marker` must also name one of the query’s holes.
  - **18 preview compiler, marker and publication checks, 18 passing,** for EA-050, EA-052a and EA-052b (six each): `outcome: PreviewOnly` (preview compiles and normal compilation reports only holes), `markers` (equal to the compiler’s, with the query’s own marker in the evaluation result), `publication: Blocked` (package and result), `evidence: null` and empty `needs` (the result has no evidence or Needs field at all), and the `stagesRun` fact (`[]` for EA-050, S1–S5 for EA-052a/b). These check compilation and the absence of clinical outputs, not evidence semantics.
  - **10 S5 classification assertions checked, 10 passing:** every `classification` trace fact, checked directly with `experimentalClassifyRecord` over the bound result (contract §3.3, §3.6): `Unclassified` in EA-004 and EA-074 and `NonInformative` in EA-006 (evaluation fixtures, written before §3.6), seven in the partial-stage fixture EA-133 (`Supporting`, `Refuting`, `NonInformative`, `Unclassified{Missing}`, `Unclassified{Invalid}`, and the two variants of an unresolved key), and three in EA-139 and EA-140.
  - **27 S5 `possibleClasses` assertions checked, 27 passing:** every `possibleClasses` trace fact, checked directly with `experimentalPossibleClasses` over the bound result (contract §4.2 step B, §3.7). Twelve are in evaluation fixtures written before §3.7, unchanged: EA-004 (`Unclassified`), EA-010 and EA-011 (unresolved admissibility), EA-018, EA-030, EA-078, EA-084 and EA-088 (alternatives), EA-028 and EA-104 (an inadmissible alternative) and EA-062 and EA-085 (an `excluded` marker). Six are in the partial-stage fixture EA-134: unresolved candidacy, unresolved candidacy beside a mismatch, an `unknown` marker, deduplication, all alternatives excluded, and a retracted key; one each is in EA-137 and EA-141, seven in EA-142 to EA-144, and three in EA-145 to EA-147.

  Trace `causes` are compared as sets in Stage A order, for every check. EA-119 to EA-124 (S1–S3), EA-125 to EA-129 (S1–S4) and EA-130 to EA-134 (S1–S5: `criterion`, `classification`, `possibleClasses`) EA-135 to EA-136 (S1–S6, gap relevance: `cell`, `gap`, `notCurrent`) EA-137 to EA-141 (S1–S6, step A: `rule`, `baseCauses`) and EA-142 to EA-144 (S1–S6, step B: `material`, with step A facts) and EA-145 to EA-148 (S1–S6: the final `evidence`, with step A, step B or gap facts) are `stage-v1` fixtures: they state no downstream result, and their assertions are partial-stage checks, not end-to-end conformance.
  - **One-way checks**, which can fail but cannot prove completeness:
    - 33 S1-stage cause attributions, each of which must be an active S1 defect;
    - 12 S2-stage cause attributions (EA-013, EA-014, EA-093 to EA-099), each of which must be an S2 finding on that revision;
    - 33 `supportingEvidenceIds` entries of `Known` results, each of which must be a revision S4 selected (contract §4.2 rules 2–3). None of the existing fixtures conflicts with §2.8;
    - 122 `candidateEvidenceIds` entries, each of which must have S2 candidacy `InDomain` or `Unresolved` (contract §5.1). The field itself is now also checked exactly (below);
    - 16 encounter outcomes implied by combined S3 expectations (also EA-123, EA-124). `admissibility: Admissible` implies `Matches` (EA-052a, EA-114, EA-115b). `Inadmissible` with reason `OtherEncounter` implies `DoesNotMatch` (EA-009, EA-025, EA-107). An S3 attribution with an encounter reason must be a finding of the check (EA-010, EA-015, EA-101 to EA-103, EA-105, EA-106a/b).
    - 17 episode outcomes implied by combined S3 expectations (also EA-123, EA-124). `admissibility: Admissible` implies `Matches` (EA-052a, EA-114, EA-115b). `Inadmissible(OtherEpisode)` implies `DoesNotMatch` (EA-112). An S3 attribution with an episode reason must be a finding of the check (EA-012, EA-108 to EA-110, EA-111a/b, EA-113a/b).
    - 12 `assertionKind` outcomes implied by combined S3 expectations (also EA-123, EA-124). `admissibility: Admissible` implies `Matches` (EA-052a, EA-114, EA-115b). `Inadmissible(AssertionKindNotAllowed)` implies `DoesNotMatch` (EA-115a). An S3 attribution with an `assertionKind` reason must be a finding of the check (EA-116, EA-117, EA-118a–d).

    The absence of an attribution proves nothing, because attribution also depends on S5/S6 materiality.
  - **31 S6 coverage-state assertions checked, 31 passing:** every `cell` (21) and `notCurrent` (3) fact and every `ContradictoryAttestation` (6) and `InsufficientlyScopedStatement` (1) diagnostic, from `experimentalGapRelevance` over the bound selection with the fixture’s own snapshot statements. Evaluation fixtures EA-005, EA-015, EA-026, EA-035 to EA-041, EA-043 and EA-044, unchanged, and partial-stage EA-135 and EA-136.
  - **22 S6 gap-relevance assertions checked, 22 passing:** every `gap` fact, with `relevant` and, when stated, `provenBy`: EA-008, EA-041, EA-042, EA-045 to EA-049, EA-053, EA-055a/b (unchanged), nine in EA-135 and EA-136 (stated rejected items, an unattributable retraction, simultaneous failures), one in EA-139 and one in EA-148 (S1-unidentified occurrences).
  - **48 one-way gap checks:** each of the 16 `coverage`/`gap` cause attributions must be a relevant gap with that cause and reason, and each of the 32 `Known` results must have no relevant gap. These do not check base results or attribution itself.
  - **40 S6 step A assertions checked, 40 passing:** the 16 `rule` facts of evaluation fixtures written before step A was implemented (unchanged) and the 24 `rule` and `baseCauses` facts of EA-137 to EA-148, from `experimentalBaseResult` over the bound selection. The 16 evaluation `rule` facts include EA-010 and EA-055a, whose rule 2 base becomes `Unresolved` only in step B.
  - **123 base-cause comparisons:** in every evaluation fixture, the `query`-origin cause attributions (by the README's definition, the rule 1 conflict and rule 5 base causes) must equal the base causes exactly, with refs for `AssertionConflict`. Other attributions stay outside scope.
  - **32 one-way base checks:** each final `Known` result needs a provisional `Known` base with the same value and references (step B only demotes).
  - **14 S6 step B assertions checked, 14 passing:** every `material` fact, from `experimentalMateriality` over the bound selection: EA-004, EA-010, EA-011 and EA-055a (evaluation fixtures written before step B was implemented, unchanged), seven in EA-142 to EA-144 and three in EA-145 to EA-147. A `material` fact must name one of the evaluation's unresolved records.
  - **34 one-way step B checks, from final results only:** each of the 32 final `Known` results needs a `Known` status after step B, and each of the 2 final `Unresolved` results over a `Known` base (EA-010, EA-055a) needs a material record. These never decide which record is material.
  - **91 exact S6 step C checks, 91 passing:** for every evaluation fixture with an `Unresolved` result, `experimentalCauseAttribution` over the bound selection, projected to fixture notation, must equal the fixture’s `causeAttribution` as a set, and its cause set must equal `evidence.causes`. The comparison covers the fixture-format projection only (cause, origin label, stage, reason, `refs` as labels); the structured origin, `keys` and `id` of each entry are not in the fixture format and are checked by the unit tests. These include EA-083 and EA-092 (below).
  - **32 step C checks on `Known` results:** aggregation `NotApplicable`, with no causes.
  - **0 fixtures blocked** by a documented upstream limitation. None is weakened or skipped.
  - **127 exact final-evidence checks, 127 passing:** the `evidence` of all 123 evaluation fixtures and of the partial-stage EA-145 to EA-148, from `experimentalQueryEvidence` over the bound selection: status, value, `supportingEvidenceIds`, `causes` and `candidateEvidenceIds`, the structured references projected to fixture notation. `provenance` is not in the fixture format; only the unit tests check it, and the structured identities behind the strings.
  - **123 exact S7 decision checks, 123 passing:** the `decision` of every evaluation fixture, from `experimentalQueryDecision` over the same bound selection, whose retained evidence must also equal the `experimentalQueryEvidence` result. No expected decision was changed.
  - **128 expected fields and trace facts outside the implemented scope,** not checked: the `needs` (123) of evaluation fixtures and 5 `needDeferred` facts.
  - **2 fixtures not run:** EA-051a/b (compilation).
  - Every other fixture has at least one applicable assertion.

  None of this is end-to-end PPL conformance: the `Evidence<Boolean>` and its `Decision` are computed and compared, but no Need is, and no program runs over a computed result.

  The 75 canonicalization checks above no longer run. Card P4.4 replaced them with the table of records in `src/__tests__/identity/partition-records.test.ts`. A further test changes each expected value, one at a time, and requires its fixture to fail.

