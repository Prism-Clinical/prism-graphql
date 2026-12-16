# @prism/pathway-language (experimental, nonclinical)

> **Experimental and nonclinical.** This package is an engineering baseline for the Prism Pathway Language (PPL). It is not clinically validated, not approved for patient care, and not used by any Prism service. Every program and record in this package and its examples is fictional or a labelled synthetic exercise. A result is never a clinical recommendation.

This page has two parts. **Part 1 (this guide)** explains what PPL is and how to run, read, change and verify it. **Part 2 ([Reference](#reference-detailed-implementation-notes))** keeps the detailed per-stage implementation notes and their history. You do not need Part 2 to get started.

**Contents:** [Overview](#overview) · [Current status](#current-status) · [Quick start](#quick-start) · [How PPL works](#how-ppl-works) · [Reading a program](#reading-a-program) · [The evaluation pipeline](#the-evaluation-pipeline-s1s7) · [Evidence and uncertainty](#evidence-and-uncertainty) · [Provider assessment](#provider-assessment-experimental-harness) · [Recommendations](#recommendations) · [Capability matrix](#capability-matrix) · [Changing PPL safely](#changing-ppl-safely) · [Testing and CI](#testing-and-ci) · [Source map](#source-map) · [Known limitations](#known-limitations) · [Documentation map](#documentation-map)

## Overview

**What PPL is.** PPL is a small language for writing clinical pathway logic as explicit, inspectable rules, plus an engine that evaluates those rules against patient evidence. A pathway author writes a **program**: today, a JSON document (`*.ppl.json`). The compiler checks it, and the evaluator runs the compiled program against **runtime evidence**: fictional patient records, the encounter and episode context, and statements about which sources were completely read. The same evaluator runs every program. Nothing in the engine is specific to a diagnosis.

**The engineering problem.** Pathway logic is usually spread across application code, so it is hard to answer questions like "why did this fire?", "what if the record is missing?" or "what else does this edit change?". PPL keeps the logic in one authored artifact, and the engine reports every result together with its reason:

- **Evidence rules are declared, not implied.** Each `EvidenceQuery` names the record type, sources and value set it reads, which records are admissible, and which record content **establishes** or **refutes** its question.
- **Missing is not negative.** Absence of evidence is never treated as explicit negative evidence. With no relevant record at all and complete coverage, the answer is `Unknown(Missing)`, never False. A relevant record that fails an admissibility rule gives `Unknown(Inadmissible)` instead. False needs an explicit, admissible refuting record, such as a documented denial ([details](#evidence-and-uncertainty)).
- **Unfinished authoring is not patient uncertainty.** A rule the author has not decided yet is an **authoring hole**. It stays a visible *marker* through evaluation and can never be filled by patient data or a provider answer.
- **Results are traceable.** Each output names the records that support it (or the candidate records and causes when it is unresolved), and the program trace points to the JSON location that produced each value.
- **Changes can be checked against predictions.** Because results come only from the authored program and the evidence, an engineer can predict the effect of an edit before running it, then compare. The accepted trials did this ([Changing PPL safely](#changing-ppl-safely)).

**What it does not claim.** PPL does not guarantee clinical correctness. The current subset cannot express every pathway, and not every edit is local. Passing the automated tests shows that the engine meets its engineering contracts, not that any rule is clinically valid. The GERD and UTI examples are synthetic exercises built from pinned source documents. They are not approved care plans.

## Current status

As of the M3 documentation baseline (2026-12-14, base `6d46757`):

- **Implemented experimentally:**
  - the first compiler subset, with preview compilation of authoring holes;
  - the S1–S7 evidence pipeline for the one strict demonstration policy `explicit-assertion-v0`;
  - program execution and preview from raw records, with one or more EvidenceQueries;
  - query-level Need identity, plus single-query Need existence and deferral;
  - a provider-assessment harness: response validation, conversion of an accepted answer to an evidence record, an immutable next snapshot, and reevaluation;
  - one fixed **Education** Recommendation with a disposition reducer, in normal and preview execution.
- **Implemented experimentally (R8a and R8b merged):** episode-only admissibility ([R7](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R7.md)) in the compiler, S3, Need identity and Need (R8a), and through the provider-assessment loop (R8b): an episode-only request records its encounter of origin, is answerable only in that encounter context (D-R7-5(a)), and the saved answer counts at later encounters of the episode when the reader's contract admits it. D-R7-1..4 are finalized as experimental decisions (OD-K-1, 2026-12-15), with their limitations retained.
- **Not implemented:**
  - the Need lifecycle and obligations;
  - program-level Need materiality;
  - acquisition and conflict resolution;
  - Recommendation-level Needs;
  - temporal rules or recency;
  - clinical overrides;
  - authentication and persistence;
  - clinical review or finalization;
  - any production integration.
- **Human review:** the C3 human usability session is prepared but **awaiting a human participant**. No human feedback has been recorded.

The [capability matrix](#capability-matrix) is the single detailed status table.

## Quick start

**Needs:** Node and npm, plus network access to the npm registry for `npm ci`. Nothing else: no database, Docker stack, Epic connection, Prism service or credentials. The package depends only on `canonicalize@2.1.0` at runtime, and `src/` imports nothing outside Node built-ins and that library.

**Versions.** The package declares no `engines` field.
- **Verified on 2026-12-14:** Node 20.20.0 (npm 10.8.2), Node 22.24.0 (npm 10.9.9) and Node 24.24.0 (npm 11.21.3). Every command below gave the same results on all three, from a clean clone.
- **CI:** [PPL CI](../../.github/workflows/ppl-ci.yml) tests Node 22 and 24.
- **Recommended for local work:** Node 24. It matches CI's validator and audit jobs, and the canonicalization cross-check needs Node ≥ 22 ([Testing and CI](#testing-and-ci)).
- Node 18 has not been verified.

**Run everything below from `libs/pathway-language`** (from the repository root: `cd libs/pathway-language`).

| Step | Command | What to expect |
|---|---|---|
| Install | `npm ci` | Installs the locked dependencies (about 281 packages, all but one development-only) |
| Typecheck | `npm run typecheck` | `tsc --noEmit`, no output, exit 0 |
| Build | `npm run build` | Compiles `src/` to `dist/` (gitignored), exit 0. Needed only for code that `require`s `dist/` directly; `try:ppl` builds by itself |
| Test | `npm test` | The complete Jest suite, exit 0. At base `6d46757`: 43 suites, 1,795 tests, about 10 s. Counts grow as tests are added |

**Evaluate a complete program from raw records.** `try:ppl` rebuilds the package (about 2 s) and then runs it, so the output is never stale. `-s` hides npm's banner.

```bash
npm run -s try:ppl -- --program try/programs/schematic.ppl.json --scenario try/scenarios/established.json
```

Expected (exit 0), excerpt:

```text
Compile:  Compiled, 0 diagnostics
Authoring: complete (no holes)

Findings
  f.demo  True: the Finding is established by this scenario
    supporting: s1/r1@1

Queries
  q.demo  Known(true)  supporting: s1/r1@1
```

Swap the scenario to see the other outcomes. Each one exits 0, because an Unknown result is a valid evaluation, not an error.

| Scenario | `f.demo` | Why |
|---|---|---|
| `try/scenarios/refuted.json` | `False` | One current Denied record: an explicit refutation |
| `try/scenarios/missing.json` | `Unknown(Missing)` | No record. Complete coverage still does not turn absence into False |
| `try/scenarios/conflicting.json` | `Unknown(Conflicting)` | Affirmed in `s1`, Denied in `s2`, both admissible. Both are listed as candidates |

**Preview an incomplete program.** `schematic-preview.ppl.json` adds a second query, `q.alt`, whose `establishes` rule is the authoring hole `H-ALT-EST`.

```bash
npm run -s try:ppl -- --program try/programs/schematic-preview.ppl.json --scenario try/scenarios/refuted.json --preview
```

The result is exit 0: `f.demo False` (it does not read `q.alt`) and `f.both Marker[H-ALT-EST]`. For `q.alt`, stages S1–S5 ran but no S6 result was produced. **The same command without `--preview` exits 1, and this is intentional.** Compilation is refused with `UNRESOLVED_AUTHORING_HOLE at /nodes/1/contract/establishes/hole` and nothing runs.

**Get structured output.** Add `--json` to any `try:ppl` command. The result is one JSON object with `runner`, `program`, `scenario`, `mode`, `compile` and `execution`. For example, `execution.outputs["f.demo"]` is `{"status":{"value":"True"},"supportingEvidenceIds":[{"revision":{"source":"s1","localId":"r1","revision":"1"}}]}`.

**Runner exit codes:**
- **0:** evaluated, including Unknown results and previews with markers.
- **1:** the compiler refused the program.
- **2:** usage, file or JSON error.
- **3:** the engine rejected the runtime input (a configuration error, never patient uncertainty).
- **70:** internal defect.

[try/README.md](try/README.md) has the scenario format, every option and guided exercises.

**Use it from code** (after `npm run build`, from `libs/pathway-language`). This calls the same public functions the runner uses:

```js
const fs = require('node:fs');
const ppl = require('./dist');

const compiled = ppl.experimentalCompile(JSON.parse(fs.readFileSync('try/programs/schematic.ppl.json', 'utf8')));
if (compiled.outcome !== 'Compiled') throw new Error(JSON.stringify(compiled.diagnostics));

const s = JSON.parse(fs.readFileSync('try/scenarios/established.json', 'utf8'));
const result = ppl.experimentalExecuteFromRawRecords(compiled.package, {
  subject: s.context.subject,
  contextEpisode: s.context.episode,
  contextEncounter: s.context.encounter,
  revisions: s.records,
  retractions: s.retractions,
  snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems },
});
console.log(JSON.stringify(result.outputs['f.demo'])); // same value as the --json example above
```

## How PPL works

```mermaid
flowchart LR
  P["Authored program<br/>*.ppl.json"] -->|"experimentalCompile<br/>or experimentalCompilePreview"| C["CompiledPackage<br/>or PreviewPackage<br/>(holes kept as markers)"]
  I["Runtime input<br/>subject, episode and encounter context,<br/>raw record revisions and retractions,<br/>snapshot: coverage, failures, rejected items"] --> Q
  C --> Q["Each EvidenceQuery:<br/>S1–S6 over the runtime input"]
  Q -->|"query evidence"| D["S7: Decision<br/>True / False / Unknown(causes)"]
  D --> E["Program expressions<br/>applicability, Predicates"]
  E --> F["Findings"]
  E --> R["Education Recommendations<br/>(disposition reducer)"]
  Q -.->|"separate entry point:<br/>experimentalQueryNeed"| N["Query Need<br/>(none / evidence / deferred)"]
```

1. **Compile.** `experimentalCompile` checks the program against the first compiler subset and returns a `CompiledPackage`, or diagnostics with JSON Pointers. Any authoring hole refuses normal compilation. `experimentalCompilePreview` accepts the holes and keeps each as a marker in a `PreviewPackage`, which can never be published.
2. **Evaluate the evidence.** For each EvidenceQuery, the evaluator runs stages S1–S6 over the runtime input and produces `Evidence<Boolean>`: either `Known(value, supporting records)` or `Unresolved(causes, candidate records)`.
3. **Project.** S7 turns that evidence into a three-valued `Decision`: True, False or Unknown with the same causes.
4. **Execute the program.** Predicates, the applicability predicate and `all(...)` combine Decisions with Kleene logic. Findings report a status, and Recommendations pass through the disposition reducer.
5. **Needs** are computed by a separate, query-bound entry point (`experimentalQueryNeed`). Program execution does not emit them. The provider-assessment harness uses that entry point.

The compiled program and the runtime evidence stay separate. The same compiled package can be evaluated against any number of inputs, and the evaluator never changes the program.

## Reading a program

The complete executable source for this walkthrough is [try/programs/schematic.ppl.json](try/programs/schematic.ppl.json), a copy of the accepted [schematic-demo-finding.ppl.json](../../docs/superpowers/records/pathway-language/programs/schematic-demo-finding.ppl.json). Programs are JSON. There is no textual syntax parser, visual editor or authoring interface. The format is the proposed source format of the [first-program contract](../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md), not a finalized schema.

| Part | In the schematic program | Meaning |
|---|---|---|
| Package identity | `"package": {"id": "schematic.demo-finding", "state": "Draft", "nonclinical": true}` | The package ID is part of every output's identity and every Need key |
| Value set | `"valueSets": {"demo-vs/item-x@1": {"expansion": [{"system": "demo-cs", "code": "item-x"}], ...}}` | A pinned, flat expansion. S2 checks membership against it. There is no terminology service |
| Applicability | `"applicability": {"kind": "Predicate", "expr": {"all": []}}` | Required. Here it is unconditional (an empty `all` is True), written explicitly |
| EvidenceQuery | `{"id": "q.demo", "kind": "EvidenceQuery", "output": "Evidence<Boolean>", "contract": {...}}` | One question answered from records |
| Record type and sources | `"retrieve": {"type": "demo-model/DemoAssessment@0.1", "sources": ["s1", "s2"], "valueSet": "demo-vs/item-x@1"}` | Which fictional records are read, from which sources. Records from other sources are outside the envelope |
| Correction authority | `"corrections": {"authority": "demo-policy/same-source-amend@1"}` | The one supported schematic rule for who may amend a record |
| Admissibility | `"admissible": {"episode": {"eq": [...]}, "encounter": {"eq": [...]}, "assertionKind": {"in": ["ClinicianDocumented", "PatientReport"]}}` | Which candidate records may be used at all: same episode, same encounter, an allowed kind |
| Policy | `"policy": "explicit-assertion-v0"` | The one implemented resolution policy |
| Establishing / refuting criteria | `"establishes": {"eq": [{"field": ["c", "assertion"]}, {"enum": "AssertionValue.Affirmed"}]}`, `"refutes"`: the same with `Denied` | What a record must say to count for or against the question. `obligations: [{"disjoint": ["establishes", "refutes"]}]` makes the compiler reject overlapping criteria |
| Predicate | `{"id": "p.demo", "kind": "Predicate", "expr": {"evidenceValue": {"ref": "q.demo"}}}` | Projects the query's evidence to a Decision |
| Finding | `{"id": "f.demo", "kind": "Finding", "status": {"all": [{"ref": "applicability"}, {"ref": "p.demo"}]}, "label": "..."}` | A named, labelled result. It performs no action |
| Recommendation | Not in this program. See [Recommendations](#recommendations) | One fixed Education action kind |

The terms used throughout:

| Term | What it is |
|---|---|
| **Evidence** | `Evidence<Boolean>` for one query: `Known(value, supportingEvidenceIds, provenance)` or `Unresolved(causes, candidateEvidenceIds)` |
| **Decision** | The three-valued projection of evidence or of an expression: True, False or Unknown(causes) |
| **Finding** | A named program output whose status is a Decision. False means only "not established" |
| **Recommendation** | A named Education action whose disposition (`Proposed`, `NotApplicable`, `Withheld`, `Unresolved`) is computed from its indication, prerequisites and exclusions. Never approval |
| **Need** | A query-level statement that evidence for one query is currently unresolved, with a stable key. It is not a question, a task or a request |
| **Authoring hole** | `{"hole": {"id", "type", "explains"}}` written in place of an undecided rule. It previews as `Marker[id]`, blocks normal compilation and is never patient uncertainty |

**Pseudocode, not PPL**, for what this program computes:

```text
f.demo = applicability AND evidenceValue(q.demo)
q.demo = for DemoAssessment records about item-x from s1/s2, admissible in this episode and encounter:
         Known(true) if the current record is Affirmed, Known(false) if Denied, otherwise Unresolved(causes)
```

To author a variation, copy a program and scenario and edit them. [try/README.md §Exercises](try/README.md#exercises) walks through changing an assertion, swapping criteria, removing evidence and adding a hole, with the expected result of each.

## The evaluation pipeline (S1–S7)

Each stage is specified in the proposed [evidence-query-to-predicate contract](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md) (*EQ* below) and checked by the conformance fixtures and the named tests. The stage names are the contract's.

| Stage | Purpose | Input → output | Example of what can go wrong | Code | Contract · tests |
|---|---|---|---|---|---|
| **S1** Revision history | Resolve each record key's revisions, amendments and retractions | Raw revisions and retractions → per key `Current`, `Retracted`, `NoRecord` or `UnresolvedRevision` | Two heads that the authority rule cannot order give `UnresolvedRevision` with an active `Fork`, never a guess | `src/s1/` | [EQ §2.1](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#21-s1-revision-history-deterministically) · `s1.test.ts` |
| **S2** Candidate identification | Decide whether each current revision is about the query's concept | Revision → candidacy `InDomain`, `OutOfDomain` or `Unresolved` | A code absent from the pinned expansion is out of domain. A malformed code is unresolved, not out of domain | `src/s2/` | [EQ §2.3](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#23-s2-concept-presence-identifier-syntax-and-membership) · `s2.test.ts` |
| **S3** Admissibility | Apply the authored encounter, episode and `assertionKind` rules to each possible revision | Possibility → `Admissible`, `Inadmissible` or unresolved, with each rule's outcome | A record from another encounter `DoesNotMatch`, so it is inadmissible, not a negative. A record with no encounter is `Unresolved{Missing}` | `src/s3/` | [EQ §2.4–§2.7](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#24-s3-the-encounter-rule-on-its-own) · `s3-*.test.ts` |
| **S4** Selection | Choose the usable revision per key | S1–S3 per key → `Selected`, `Unresolved`, `Inadmissible`, `OutOfDomain`, `Retracted` or `NoRecord` | Unresolved history whose alternatives are all inadmissible stays `Unresolved` (EA-126, EA-127) | `src/s4/`, `src/bound.ts` | [EQ §2.8](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#28-s4-selection) · `s4-*.test.ts` |
| **S5** Criteria and classification | Evaluate `establishes` and `refutes` per record, classify it, and list a key's possible classes | Selected possibility → criterion values, then class `Supporting`, `Refuting`, `NonInformative` or `Unclassified` | A record that satisfies neither criterion is `NonInformative`. An absent field is Unknown, not False | `src/s5/` | [EQ §3.5–§3.7](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#35-s5-per-record-criterion-evaluation-one-possibility) · `s5-*.test.ts` |
| **S6** Evidence resolution | Coverage gaps and their relevance; the base result; materiality of unresolved records; cause union and attribution; the final `Evidence<Boolean>` | S4/S5 results + snapshot → `Evidence<Boolean>` with an S6 trace | A relevant uncovered source gives `InsufficientEvidence`. Affirmed and Denied together give `Conflicting`, never "latest wins" | `src/s6/` | [EQ §4.1–§4.2, §5.1](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#4-one-strict-demonstration-policy-explicit-assertion-v0) · `s6-*.test.ts` |
| **S7** Decision | Project the query's evidence to a Decision | `Evidence<Boolean>` → True / False / Unknown(causes) | `Unresolved` becomes `Unknown` with the same causes and candidates. No default value is introduced | `src/s7/` | [EQ §5.2](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#52-projection-to-decision-s7) · `s7-decision.test.ts` |

**One record through the pipeline.** This uses scenario `try/scenarios/established.json` (the input of fixture EA-001). The S1–S5 values were observed with the stage entry points `experimentalSelectForQuery` and `experimentalClassifyRecord`; the runner prints only the final result and the S6 summary for a complete query.

| Stage | `s1/r1@1`: Affirmed, ClinicianDocumented, episode E1, encounter N1, code `item-x` |
|---|---|
| S1 | One revision, no amendment or retraction → current revision `s1/r1@1` |
| S2 | `demo-cs#item-x` is in `demo-vs/item-x@1` → `InDomain` |
| S3 | episode `Matches` (E1 = E1), encounter `Matches` (N1 = N1), assertionKind `Matches` → `Admissible` |
| S4 | → `Selected` |
| S5 | establishes `True`, refutes `False` → `Supporting` |
| S6 | Coverage `Complete` for `s1` and `s2`, no relevant gap → `Known(true, [s1/r1@1])` |
| S7 and program | `p.demo` True → `f.demo = all(True, True)` = **True**, supported by `s1/r1@1` |

## Evidence and uncertainty

**The principle:** absence of evidence is never treated as explicit negative evidence. The rows below are **illustrative, isolated scenarios**, each with one condition and everything else resolved (complete coverage, one admissible key, no other defect). Real inputs can combine conditions, and the causes are not mutually exclusive. An unresolved result carries every applicable cause under the accumulation and attribution rules of [EQ §4.2](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#42-resolution) (`src/s6/base.ts`, `src/s6/causes.ts`). No single row describes every combination.

| Isolated scenario | Result | Why |
|---|---|---|
| No relevant record at all, complete coverage, nothing else unresolved (`try/gerd/scenarios/missing.json`) | `Unknown(Missing)`, no candidates | Absence of documentation is not documentation of absence. The `explicit-assertion-v0` policy never turns "no record" into False, even with complete coverage |
| A relevant record exists but fails an admissibility rule, for example it belongs to another encounter (`other-encounter.json`) | `Unknown(Inadmissible)`, that record listed as a candidate | The record was seen but may not be used. This is not the same as no record, and not a negative |
| An explicit, admissible refuting record (for example, Denied) with all other resolution requirements met (`denied.json`) | `False`, supported by that record | Refutation is something a record says, so it can establish False |
| Supporting and refuting admissible records disagree (`conflicting.json`) | `Unknown(Conflicting)`, both listed as candidates | No authority, precedence, recency or ordering rule exists to pick one, and the engine does not invent one |
| A relevant coverage gap: a declared source is not covered for this snapshot | `Unknown(InsufficientEvidence)` | An unread source could hold the deciding record. A relevant gap can prevent a Known result **even when an otherwise supporting or refuting record exists**. Example: the provider walkthrough's no-chart-coverage run, where an accepted answer record still gives `Unknown(InsufficientEvidence)` |
| The only record was retracted (`retracted.json`) | `Unknown(Missing)` | A retracted key contributes no record, which is not a negative conclusion |
| Revision history that S1 cannot resolve, for example two heads with no correction authority | `Unknown` with the causes S1 found, such as `Missing` or `Conflicting` (EA-083 gives both) | S1 never picks a head arbitrarily. **`UnresolvedRevision` is an S1 key status, not a cause.** Stage A causes are `Missing`, `Conflicting`, `Unavailable`, `Invalid`, `Inadmissible` and `InsufficientEvidence` (`Cause` in `src/execute/types.ts`). An `UnresolvedRevision` key carries S1 causes (`S1Cause`: `Missing`, `Conflicting` or `Invalid`, in `src/s1/types.ts`), which S4 and S6 carry into the evaluation result |
| An accepted provider answer | Becomes one more record and is evaluated like any other. It can still give `Conflicting` or `InsufficientEvidence` | See [Provider assessment](#provider-assessment-experimental-harness) |
| An authoring hole | `Marker[hole]` (preview only) | Incomplete authoring, not patient uncertainty. Normal compilation refuses it |
| Malformed runtime input (for example, a bad episode binding) | A configuration error: `RawExecutionConfigurationError` or `RawPreviewConfigurationError`. The runner exits 3 | The input is wrong. It is never reported as Unknown |

Unknown results carry their causes and candidate record IDs. The cause vocabulary is Stage A's six causes listed above, and no new causes are introduced. Statuses such as S1's `UnresolvedRevision` or S4's `Unresolved` are stage results, not causes. **Limitation:** the S1 fork-fallback asymmetry (EA-083/EA-092) means S1 causes are faithful to the current contract but are not proven to capture every underlying conflict. Cause-driven behavior such as acquisition or conflict resolution must not be built on them until that is settled ([Limitations](#limitations)).

## Provider assessment (experimental harness)

The harness lets a synthetic "provider" answer one authored question and shows how the answer changes the evaluation. **It is an engineering harness, not a provider workflow:** there is no authentication (authority comes from a local actor file), no real provider, patient or EHR, no persistence beyond a directory you choose, and no acquisition orchestration. Full instructions: [try/assess/README.md](try/assess/README.md).

**The loop** (from `libs/pathway-language`; each command rebuilds first):

```bash
STATE=$(mktemp -d)/gerd     # disposable trial state
npm run -s try:ppl -- request --program try/gerd/synthetic.ppl.json --scenario try/assess/start.json --query q.demo --request-id req-g-1 --state "$STATE"
# edit "$STATE/response.json": set "answer" to "affirmed"
npm run -s try:ppl -- respond --program try/gerd/synthetic.ppl.json --state "$STATE" --response "$STATE/response.json" --actor try/assess/actor.json --next-snapshot snap-2 --chart-statements try/assess/chart-snap-2.json
# run the identical respond command again
```

Observed on 2026-12-14 (the `s-assess` record ID is shortened here):

1. **`request`, exit 0.** It evaluates the starting snapshot: `f.demo Unknown(Missing)` and `Need (current, q.demo): evidence Need [Missing]`. Because the query has an authored `assessment` question, the runner prints it with `Answers: affirmed | denied`, writes a request bound to that Need and question, and creates the state directory. It contains `registry.json`, `requests.json`, `response.json` and `snapshots/snap-1.json`.
2. **First `respond`, exit 0.** The response is validated, then accepted: `recorded assertion Affirmed: a provider answer, not a Finding`. The answer becomes a ClinicianDocumented record on the answer channel `s-assess`, a new immutable snapshot is written (`snap-1 → snap-2`), and the program is reevaluated: `f.demo Unknown(Missing) → True`, supported by `s-assess/…@1`. The Need line reads `evidence Need [Missing] → none (current)`. That is the current evaluation, not a recorded "satisfied" event.
3. **Identical `respond` again, exit 4.** The result is `duplicate`: already recorded in `snap-2`, and no record or snapshot is added.

**Why it is built this way:**
- **A Need is not a question.** A request is possible only when the query has a current evidence Need **and** an authored question. A program with authoring holes never issues or answers requests: `try/gerd/source-preview.ppl.json` is refused with exit 1.
- **Binding.** The request records the Need key (package-qualified query, contract digest, subject, episode and, for a same-encounter contract, encounter), the question's descriptor digest and the request ID. For an episode-only contract (`admissible.encounter: {"anyInEpisode": true}`) the key has no encounter; the request instead records `originEncounter`, the encounter it was asked in (known or unknown), which the responder never echoes. The answer is accepted only in that encounter context (otherwise `rejected: OriginEncounterChanged`; issue a fresh request in the new encounter), its record carries that encounter (none when unknown), and later encounters of the episode can reuse it. A response whose binding names another subject or query is `rejected: BindingMismatch`. Responding with an edited contract gives `StaleContract`, and an edited question gives `StaleDescriptor`.
- **Validation before evidence.** Only the exact tokens are accepted (`"maybe"` is `rejected: AnswerNotInDescriptor`), and an envelope with an unknown member is `malformed: UnexpectedMember`. Rejected and malformed responses exit 4 and write nothing.
- **An answer is evidence, not a result.** The answer is stored as a record with provenance, and the Finding comes only from the program's own `establishes`/`refutes` criteria. So existing evidence can still disagree with it. Starting from a chart Affirmed record with an uncovered source ([C1 `w5-snap-1.json`](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C1/w5-snap-1.json)), the answer `denied` is accepted and the result is `Unknown(InsufficientEvidence) → Unknown(Conflicting)`.
- **Coverage still matters.** With `--chart-statements try/assess/no-chart-snap-2.json` (no new chart coverage), the answer is accepted but `f.demo` becomes `Unknown(InsufficientEvidence)` and the Need stays open. Old chart coverage is never copied forward.
- **Outcomes:**
  - `accepted` (exit 0);
  - `duplicate`, the identical response again (exit 4);
  - `rejected`: authority, binding, token, stale question or contract, or a reused response ID with different content (exit 4);
  - `malformed`, an invalid envelope (exit 4);
  - tampered trusted state (exit 3).

  There is no refusal or "unable to assess" answer. Such an answer is rejected, never turned into a result.

**Same answer, different programs.** The GERD and UTI companions map the answer tokens identically (`affirmed` → Affirmed, `denied` → Denied), but their authored criteria have opposite polarity:

| Answer | GERD companion `try/gerd/synthetic.ppl.json` | UTI companion [`A1/uti-synthetic.ppl.json`](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json) |
|---|---|---|
| `affirmed` | `f.demo Unknown(Missing) → True` | `f.demo Unknown(Missing) → False` |
| `denied` | `f.demo Unknown(Missing) → False` | `f.demo Unknown(Missing) → True` |

All four runs were observed on 2026-12-14, each with the recorded assertion shown verbatim and each repeated respond reported as `duplicate`. The answer never sets the Finding directly.

## Recommendations

One Recommendation kind exists: a fixed **Education** action, as specified in the accepted [R1 contract](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1.md) and implemented in R2 (compiler), R3 (reducer), R4 (normal execution) and R5 (preview).

| Component | Meaning |
|---|---|
| `action` | `{kind: "Education", text, cites?}`, carried verbatim and never inspected by the engine |
| Applicability `A` | The program's required applicability, bound by the compiler: effective indication `I = all(A, indication)` |
| `indication` | The local indication: a complete Decision expression, or one whole hole |
| `prerequisites` `P` | `all(...)` of a group (an authored `[]` is True), or one whole hole |
| `exclusions` `X` | `any(...)` of a group (an authored `[]` is False), or one whole hole |
| `baseEligibility` | `all(I, P, not X)`: a value and causes only |
| `safety` | `{policy: "nonclinical-no-safety-checks@0"}` gives `NoChecksDeclared`. **No safety assessment ran; no declared checks does not mean safe.** It can also be a `SafetyRequirement` hole |
| `review` | `"clinician_required"`. The output says `reviewRequirement: "Clinician"` and `finalization: "NotSupported"` |
| `disposition` | `{value, reason, qualifications}` from the reducer below |
| `unresolvedComponents` | Which of indication, prerequisites and exclusions are Unknown |
| Evidence and trace | `indication`, `prerequisites` and `exclusions` carry supporting or candidate IDs. The trace adds `<id>.indication`, `.prerequisites`, `.exclusions`, `.baseEligibility` and `.disposition` with JSON Pointers, and `.disposition` names the Stage A row |

**Disposition rules** (R1 §3, applied in order):

| Condition | `disposition` / `reason` |
|---|---|
| `I` False | `NotApplicable` / `NOT_INDICATED` |
| `I` not False and `X` True | `Withheld` / `EXCLUSION_ESTABLISHED`, with qualification `INDICATION_UNRESOLVED` when `I` is Unknown |
| `P` False | `NotApplicable` / `PREREQUISITE_UNSATISFIED` |
| base eligibility Unknown | `Unresolved` / `ELIGIBILITY_UNRESOLVED` |
| base eligibility True | `Proposed` / `ELIGIBLE` |

**Observed with the R6 GERD companion** (from `libs/pathway-language`; replace `<scenario>` with one of the files named below):

```bash
npm run -s try:ppl -- --program ../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/gerd-education.companion.ppl.json \
  --scenario ../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/scenarios/gerd/<scenario>
```

| Scenario | Output (exit 0) |
|---|---|
| `affirmed.json` | `Proposed / ELIGIBLE`; I True, P True, X False, base True |
| `denied.json` | `NotApplicable / NOT_INDICATED`; I False |
| `conflicting.json` | `Unresolved / ELIGIBILITY_UNRESOLVED`; I `Unknown(Conflicting)` |
| `other-encounter.json` | `Unresolved / ELIGIBILITY_UNRESOLVED`; I `Unknown(Inadmissible)` |

Each output also prints the verbatim action text and `safety: NoChecksDeclared …; review: Clinician; finalization: NotSupported`.

**What these states mean:**
- An **eligible candidate** (`Proposed`) means an ActionProposal exists. It does not mean authorized, ordered, delivered or performed, and none of those states exists.
- **Unresolved** (`ELIGIBILITY_UNRESOLVED`) means base eligibility is Unknown and no earlier rule applied.
- **`NotApplicable` has two reasons; read the reason, not just the disposition:**
  - `NotApplicable / NOT_INDICATED`: the effective indication `I` is False.
  - `NotApplicable / PREREQUISITE_UNSATISFIED`: a prerequisite is False, so `P` is False. The rules apply in order, so this needs `I` not False and `X` not True. The indication may then be True or **Unknown**.
- **Accepted R1 cases:**
  - R1-C07: `I` True, `P` False → `NotApplicable / PREREQUISITE_UNSATISFIED`, `unresolvedComponents: []`.
  - R1-C09: `I` Unknown(Missing), `P` False → the same disposition and reason, while `unresolvedComponents: ["indication"]` still reports the unresolved indication.
  - R1-C02, for contrast: `I` False → `NOT_INDICATED`.
- **Disposition, reason, component results, base eligibility and `unresolvedComponents` are separate outputs.** An unresolved component does not by itself make the disposition `Unresolved`: R1-C09 is `NotApplicable`, and R1-C12 (Unknown indication with an established exclusion) is `Withheld / EXCLUSION_ESTABLISHED` with qualification `INDICATION_UNRESOLVED`.
- **Incomplete authoring** is a marker, not a disposition.
- The Recommendation's identity `{package, recommendation}` names the declaration. It is not a patient-specific instance or an approval.
- **Clinical review and finalization are not implemented.**

**Normal and preview boundaries:**
- Normal compilation refuses any hole.
- In preview, each component is evaluated where its own inputs are complete and is a `{marker: {holes}}` where they are not. A decisive value never removes a marker, and a safety hole gives a marked disposition, never `NoChecksDeclared`.
- The R1 GERD **sketch** keeps the source's open questions as holes, so in supplied preview every component is a marker. Observed: indication `H-EDU-INDICATION, H-SCOPE`, prerequisites `H-EDU-PREREQUISITES`, exclusions `H-EDU-EXCLUSIONS`, safety `H-EDU-SAFETY`, and a disposition marked by all five.
- The sketches have no EvidenceQuery, so they preview only through supplied results (`experimentalExecutePreviewWithSuppliedQueryResults`). `try:ppl --preview` rejects them with exit 3, "the package has 0" queries.
- Partially holed Recommendations are covered by `recommendation-preview.test.ts`.

**Sketches versus companions.**
- The [R1 sketches](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1/) quote one action line from each source and leave its meaning open.
- The [R6 companions](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/) keep the same text and citation but replace the holes with **labelled trial assumptions** (A-* in [R6 mapping.md](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/mapping.md)) so they can run.
- Those assumptions are not clinical interpretation.
- The [R6 walkthrough](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/walkthrough.md) follows both examples from source sentence to disposition.

## Capability matrix

This is the authoritative implementation-status table. **Implemented** means implemented and verified *within the experimental subset*, by the named code, tests and accepted reviews. It never means clinically approved or production-ready.

| Capability | Status | Evidence |
|---|---|---|
| Program compilation (first subset) | Implemented | `experimentalCompile`, `src/compile/`; `compile.test.ts`, `program-examples.test.ts`; [first-program contract](../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md) I1 |
| Preview compilation | Implemented | `experimentalCompilePreview`; same tests; I1 |
| Authoring holes | Implemented for whole positions only | For example: a whole applicability expression, a whole criterion or query contract, a Finding attribute, a whole Recommendation component. A hole inside an expression is a compile error (I1; R1 §2) |
| Execution over supplied query results | Implemented | `experimentalExecuteWithSuppliedQueryResults` and the preview variant; `execute.test.ts`; I2 |
| Raw-record execution | Implemented | `experimentalExecuteFromRawRecords`; `raw-execution.test.ts`; I6 |
| Raw-record preview | Implemented | `experimentalExecutePreviewFromRawRecords`; `raw-preview*.test.ts`; I6 |
| Multiple EvidenceQueries | Implemented | `raw-multi-query*.test.ts`; PPL-07a–d, PPL-08a–c. Zero-query raw execution is rejected |
| Revision and retraction handling (S1) | Implemented, with a known limitation | One schematic authority rule; the EA-083/EA-092 fork-fallback asymmetry is accepted and retained |
| Evidence coverage and gaps (S6) | Implemented | `src/s6/gaps.ts`; `s6-gaps.test.ts`; EQ §4.1 |
| Same-encounter admissibility | Implemented (one rule shape) | `src/s3/encounter.ts`; `s3-encounter.test.ts`; EQ §2.4 |
| Same-episode admissibility | Implemented (one rule shape) | `src/s3/episode.ts`; `s3-episode.test.ts`; EQ §2.5 |
| `assertionKind` admissibility | Implemented (`in` over pinned kinds) | `src/s3/assertion-kind.ts`; EQ §2.6 |
| Episode-only admissibility | **R8a merged**: language, S3, identity and Need. **R8b merged**: origin capture, B4 steps 1/6/12/12a, B5–B7 and the runner ([R8b](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R8b.md); `assessment-origin.test.ts`) | `admissible.encounter: {"anyInEpisode": true}`; [R7](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R7.md) (D-R7-1..4 finalized, experimental); [R8a](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R8a.md); `episode-scope.test.ts`; fixtures EA-150..155b, EA-160 |
| Evidence-to-Decision projection (S7) | Implemented | `experimentalQueryDecision`; `s7-decision.test.ts` |
| Need identity (contract digest and Need key) | Implemented | `experimentalNeedIdentity`; `identity.test.ts`; [need-identity proposal](../../docs/superpowers/records/pathway-language/need-identity-proposal.md) §1–§4 |
| Query-level Needs (single-query existence and deferral) | Partially implemented | `experimentalQueryNeed`; `query-need.test.ts`. Gives none, evidence or deferred. No obligations |
| Need lifecycle, obligations, fulfillment, program-level materiality | Proposed; not implemented | I7 sub-slices in the first-program contract §8 |
| Provider assessment: response validation | Implemented (harness) | `experimentalValidateAssessmentResponse`; `assessment-validate.test.ts`; B4 |
| Provider assessment: evidence conversion | Implemented (harness) | `experimentalConvertAcceptedAssessment`; `assessment-record.test.ts`; B5 |
| Provider assessment: next snapshot | Implemented (harness) | `experimentalNextAssessmentInput`; `assessment-snapshot.test.ts`; B6 |
| Provider assessment: reevaluation | Implemented (harness) | `experimentalReevaluateAssessmentTransition`; `assessment-reevaluation.test.ts`; B7. Runner: B8 |
| Findings | Implemented | Status, label, heading, cites; program trace |
| Education Recommendations | Implemented (one fixed action kind) | `src/recommendation.ts`; `compile-recommendation.test.ts`, `recommendation-reducer.test.ts`, `recommendation-execution.test.ts`; R2–R4 |
| Recommendation preview | Implemented | `recommendation-preview.test.ts`; R5 |
| Recommendation-level Needs | Not supported | R1 §3: the contract adds no Needs |
| Acquisition and conflict resolution | Not supported | Blocked on cause completeness (EA-083/EA-092) |
| Temporal rules and recency | Not supported | No clock and no recency rule in this subset |
| Clinical overrides or precedence | Not supported | No authority or precedence policy beyond S1's correction rule |
| Authentication and persistence | Not supported | The harness uses an unauthenticated actor file and plain JSON files |
| Production service integration | Not supported | No consumer outside this package ([M1](../../docs/superpowers/records/pathway-language/merge-readiness/artifacts/M1.md)) |
| Clinical review and approval | Not supported | `finalization: "NotSupported"`. No clinical question in the GERD or UTI material has been adjudicated |
| Human usability validation | Prepared; awaiting a human participant | [C3](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C3.md) is `awaiting-human-review` |
| Textual syntax, visual editor, serialized IR | Not supported | JSON source only. No stable IR, manifest, signing or persistence |

## Changing PPL safely

**Find the governing source of a behavior.**
1. Run the case with `--json` and read the trace: each entry names the JSON Pointer that produced it, and the `because` text names the rule.
2. Find the stage in [the pipeline table](#the-evaluation-pipeline-s1s7), then its contract section and its tests.
3. Conformance fixtures `EA-*` in [explicit-assertion-v0](../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/README.md) pin expected stage facts and evidence. `fixtures.test.ts` runs them against the engine.

**Know which kind of change you are making:**

| Change | Example | What has to happen |
|---|---|---|
| Specification | Changing what S6 does with a relevant gap | A contract revision and review first. Fixtures and tests follow the contract, never the reverse |
| Implementation correction | The engine violates an unchanged contract | Fix the code. Add a regression test that fails before the fix. Keep the fixtures unchanged |
| Authored pathway logic | Editing a program's sources, criteria or admissibility | Predict the effect, run it, compare. Program identities and digests change as below |
| Example or trial assumption | Editing a companion's labelled `A-*` assumption | Keep the source sketch unchanged. Label the assumption, and do not present it as clinical meaning |

**Identity and digests.** A Need key includes a **contract digest** computed from the query's executable contract ([need-identity proposal](../../docs/superpowers/records/pathway-language/need-identity-proposal.md)).
- Editing a contract member, such as sources or criteria, changes the digest.
- Editing non-executable text (labels, `sourceStatus`, rationale) does not.
- A response bound to an old digest is rejected as `StaleContract`. This documentation adds no versioning policy.

**A demonstrated example** ([C2](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C2.md)). The C2 edit removed `s2` from the GERD companion's `q.demo` `retrieve.sources`; the edited copy is [`C2/gerd-sources-edit.ppl.json`](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C2/gerd-sources-edit.ppl.json). The prediction was that only scenarios with an `s2` record would change. Rerun on 2026-12-14 over the nine chart scenarios in `try/gerd/scenarios/`:

| Scenario | Original | Edited |
|---|---|---|
| `conflicting.json` (Affirmed `s1`, Denied `s2`) | `Unknown(Conflicting)` | **`True`**: the `s2` record is now outside the envelope |
| The other eight (affirmed, corrected, denied, missing, other-encounter, other-episode, patient-report, retracted) | unchanged | unchanged |

- **C2 in full:** 186 checks; 171 matched their prediction, and 15 mismatches were all explained by one harness-projection correction (K1), none unexplained. The Need contract digest changed exactly as predicted.
- **R6:** a change to the Recommendation action text alone (X1) left every decision, trace, query result and Need unchanged. Admitting `PatientReport` (X2) changed only the case it targeted.
- **Caveat:** these results show isolation for these edits only. They do not guarantee that every future edit is equally local.

**Workflow for a change:**
1. Write the expected result for each affected case and for controls you expect to stay unchanged.
2. Add or adjust a test or fixture: derive the expectation from the contract, never from running the engine.
3. Run the suite and the checks below.
4. Explain every difference between prediction and observation. An unexplained difference is a finding.

## Testing and CI

**Local checks, from the repository root.**
- **Python:** 3.12 is used in CI; any Python 3 with the standard library suffices.
- **Node:** the cross-check needs Node ≥ 22.

```bash
npm ci --prefix libs/pathway-language && npm run --prefix libs/pathway-language typecheck \
  && npm run --prefix libs/pathway-language build && npm test --prefix libs/pathway-language
python3 docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/validate.py              # fixture structure
python3 docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/validate.py --self-test  # validator self-test
python3 docs/superpowers/records/pathway-language/programs/check.py                                         # programs, examples, pinned corpus hashes
node docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1/check.js                # Recommendation sketch contract
node docs/superpowers/records/pathway-language/merge-readiness/artifacts/M1/canonical-crosscheck.cjs         # canonicalization cross-check (Node >= 22; after npm ci above)
bash .github/scripts/ppl-whitespace.sh                                                                       # whitespace of tracked PPL files at HEAD
node --test .github/scripts/ppl-ci-helpers.test.cjs                                                          # CI helper regression tests
```

**The workflow.** [`.github/workflows/ppl-ci.yml`](../../.github/workflows/ppl-ci.yml) (**PPL CI**) runs on pull requests to `main`, pushes to `main`, merge groups and manual dispatch. There are no path filters.

| Job | What it runs |
|---|---|
| `PPL package (Node 22)`, `PPL package (Node 24)` | `npm ci`, typecheck, build, the complete Jest suite with a JSON report, the test-inventory guard (every `src/**/*.test.ts` file ran; no empty, partial or skipped suite), and the canonicalization cross-check |
| `PPL conformance, programs and whitespace` | `validate.py` and its self-test, `programs/check.py`, `R1/check.js`, whitespace, and the CI helper regression tests |
| `PPL production dependency audit` | `npm audit --omit=dev --audit-level=high`, which fails closed on an incomplete report |
| **`PPL gate`** | Passes only if all three jobs succeeded |

- **CI is not a required check (yet).** `PPL gate` is the *recommended* required check, but this documentation does not establish that branch protection requires it. That setting has not been verified (merge-readiness F-15, M5).
- **Hosted runs:** recorded in [M2](../../docs/superpowers/records/pathway-language/merge-readiness/artifacts/M2.md).
- **Not in CI:** the more expensive reproductions (C1/C2/R6 trial harnesses, regeneration of recorded results, independent rebuild) are reserved for M4 or manual verification.

**Canonicalization.**
- The engine canonicalizes payloads with `canonicalize@2.1.0` (RFC 8785).
- The cross-check runs the fixtures' canonical bytes and digests through a *different version* of the same library, `canonicalize@5.1.0`. It is installed in isolation, needs Node ≥ 22, and is guarded so that it fails if the runtime 2.1.0 is resolved instead (negative control).
- This is a cross-version check, not an independent implementation. Details: [conformance README §Canonicalization checks](../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/README.md#canonicalization-checks).

## Source map

| Path | Contents |
|---|---|
| `src/index.ts` | The public API: every `experimental*` function and its types |
| `src/compile/` | Compiler and preview compiler (I1) |
| `src/s1/` … `src/s7/` | The evidence pipeline stages |
| `src/bound.ts`, `src/handoff.ts`, `src/preview.ts` | Query-bound selection, the internal S3→S4→S5 evidence handoff, and preview-query evaluation |
| `src/execute/` | Program expression evaluation (`execute.ts`), raw-record execution and preview (`raw.ts`), the shared evidence projection (`project.ts`) |
| `src/identity.ts`, `src/need.ts` | Need identity and single-query Need existence and deferral (I7 sub-slices) |
| `src/assessment*.ts` | Provider-assessment validation, conversion, next snapshot, reevaluation (B4–B7) |
| `src/recommendation.ts` | Recommendation disposition reducer (R3) |
| `src/try/` | The `try:ppl` runner (`try-ppl.ts`) and its `request`/`respond` commands (`try-assess.ts`). These read and write files and are not exported |
| `src/__tests__/` | Unit tests, contract-derived tests and fixture runners |
| `try/` | Editable programs and scenarios for the runner |

## Known limitations

These are the current limits of the experimental subset. Part 2's [Limitations](#limitations) section gives stage-level detail.

- **Policy:** one evidence policy (`explicit-assertion-v0`), one fictional record model (`demo-model/DemoAssessment@0.1`) and one correction-authority rule.
- **Language:** only the first compiler subset: `evidenceValue`, `all`, Predicates, Findings and one Education Recommendation kind. There is no `any` or `not` as an authored form, no Choice and no other action kinds.
- **Admissibility:** each rule recognizes exactly one authored shape. Episode-only admissibility is implemented experimentally (R8a, R8b).
- **Terminology:** flat pinned value-set expansions only, with no terminology service.
- **No clock:** no temporal rules or recency.
- **Needs:** query-level identity, existence and deferral only, with no lifecycle, obligations, program-level materiality or acquisition.
- **S1 causes:** the EA-083/EA-092 asymmetry is retained, so no cause-driven acquisition or conflict resolution.
- **Provider harness:** unauthenticated, file-based, one request per trial state, with no refusal or unable-to-assess answer.
- **Clinical status:** no clinical adjudication, review or finalization, no production integration, and no human usability feedback yet.

## Documentation map

**Authoritative for current implemented behavior:** this guide, especially the [capability matrix](#capability-matrix), and the code and tests it cites. Contract documents keep their own statuses: they say what is *specified*, and this page says what is *implemented*.

| Need | Document | Status |
|---|---|---|
| Architecture decision | [PPL RFC](../../docs/superpowers/specs/2026-09-28-pathway-language-rfc.md) | Accepted architecture (not clinical approval) |
| Language semantics (Decision, Evidence, causes, dispositions) | [Stage A specification](../../docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md) | Draft implementation specification |
| Evidence pipeline S1–S7 | [Evidence-query-to-predicate contract](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md) | Proposed. Its sections are implemented experimentally as listed above |
| Compiler subset, execution increments I1–I7 | [First-program implementation contract](../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md) | Proposed; P1–P8 approved for the subset |
| Need identity | [Need identity proposal](../../docs/superpowers/records/pathway-language/need-identity-proposal.md) | §1–§4 implemented experimentally |
| Provider assessment and Recommendation contracts | [provider-assessment-loop](../../docs/superpowers/records/pathway-language/provider-assessment-loop/README.md): [TRACKER](../../docs/superpowers/records/pathway-language/provider-assessment-loop/TRACKER.md); B1, B2a, B2b, R1, R7 artifacts | Accepted slice records (see the tracker) |
| Conformance fixtures | [explicit-assertion-v0](../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/README.md), [CANONICALIZATION.md](../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/CANONICALIZATION.md) | Proposed fixtures, run by `fixtures.test.ts` |
| Executable programs and examples | [programs/](../../docs/superpowers/records/pathway-language/programs/README.md) (PPL-01…PPL-08c), [try/](try/README.md), [GERD trial](try/gerd/README.md), [assessment loop](try/assess/README.md) | Proposed source syntax; checked by tests and `check.py` |
| Trials with predictions and results | provider-assessment-loop C1, C2 and R6 artifacts | Historical execution evidence |
| Clinical source material | [corpus/](../../docs/superpowers/records/pathway-language/corpus/README.md) | Pinned source documents, not approved rules. Merge authorization is open (D-M1-1) |
| Delivery planning | Level 1–3 slice specs in `docs/superpowers/specs/`, provider-assessment-loop SPEC | Proposed plans. Not implementation status |
| History | [Direction record](../../docs/superpowers/records/pathway-language/2026-09-28-direction.md), independent reviews under each work pack's `reviews/` | Historical; not specifications |
| Merge readiness of PR #64 | [merge-readiness/](../../docs/superpowers/records/pathway-language/merge-readiness/README.md), [reviewer guide](../../docs/superpowers/records/pathway-language/merge-readiness/artifacts/M3/reviewer-guide.md) | M1–M5 slice records |

## Reference: detailed implementation notes

Everything below is the detailed, stage-by-stage implementation record. Sections are kept with their original headings, so existing links keep working.

| Section | Covers |
|---|---|
| [Increment history](#increment-history-status-as-of-2026-11-13) | The status paragraph as last written for I1–I7 (2026-11-13) |
| [Public boundary](#public-boundary) | S1 API and result fields |
| [S2](#s2-candidate-identification) · [S3 encounter](#s3-the-same-encounter-check-one-admissibility-rule) · [S3 episode](#s3-the-same-episode-check-one-more-admissibility-rule) · [S3 assertionKind](#s3-the-assertionkind-check-one-more-admissibility-rule) · [S3 combined](#s3-combined-admissibility-per-possible-revision-i3) | Candidate identification and admissibility |
| [S4](#s4-selection-half-of-i4) · [S5 criteria](#s5-criterion-evaluation-for-one-record-part-of-i4) · [S5 classification](#s5-classification-for-one-record-part-of-i4) · [S5 possible classes](#s5-possible-classes-of-one-key-i4) · [S5 preview](#s5-preview-evaluation-of-whole-criterion-holes-i4) | Selection and criteria |
| [S6 gaps](#s6-gap-relevance-i5-first-slice) · [step A](#s6-base-result-i5-step-a) · [step B](#s6-materiality-of-unresolved-records-i5-step-b) · [step C](#s6-cause-union-and-attribution-i5-step-c) · [Evidence](#s6-the-final-evidenceboolean-i5) · [S7](#s7-the-query-decision) | Evidence resolution and projection |
| [Raw execution](#i6-slice-raw-input-execution-of-a-program-with-one-or-more-queries) · [raw preview](#i6-slice-raw-input-preview) | I6 |
| [Need identity](#i7-identity-sub-slice-experimentalneedidentity) · [query Need](#i7-single-query-need-existence-and-deferral-experimentalqueryneed) | I7 sub-slices |
| [Compiler](#ppl-compiler-i1-experimentalcompile-and-experimentalcompilepreview) · [isolated execution](#isolated-program-expression-execution-i2) | I1, I2, Recommendation compiler and execution notes |
| [Running](#running) · [Tests and fixture coverage](#tests-and-fixture-coverage) | Commands and per-file test coverage |
| [Interpretations](#interpretations-where-the-contract-is-silent) · [decisions](#i2-decisions-review-of-51609c5) · [Limitations](#limitations) | Interpretations, decisions and stage-level limits |

### Increment history (status as of 2026-11-13)

*The paragraph below is the package status as last updated at `1a6d207` (2026-11-13). It predates the provider-assessment work (B4–B8), the Recommendation work (R2–R6) and the R7 contract, and it is kept as history. The current status is in [Current status](#current-status).*

**Status:** an implementation experiment. It covers **S1–S5** of the *proposed* [evidence-query-to-predicate contract](../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md): S1 revision history, S2 candidate identification, the S3 same-encounter, same-episode and `assertionKind` rules, their combination into one admissibility result per possible revision (increment I3), S4 selection, S5 criterion evaluation and classification **for one record at a time**, S5 **key-level possible classes**, and **query-bound preview evaluation** of whole-criterion holes (increment I4). Every acceptance item of I4 is now checked and passes, including EA-052a’s two preview `criterion` facts (case 52), so I4 is complete **as an experimental increment** only. Of S6 (I5), **gap relevance** (coverage cells and the relevance of each gap), the **step A base result** (rules 1–5 and rule 5’s base causes), **step B materiality** of unresolved records, the **step C cause union and attribution** and the **final `Evidence<Boolean>`** with `candidateEvidenceIds` exist. I5 is complete **as an experimental increment** (review, 2026-11-02), with the S1 fork-fallback limitation (EA-083/EA-092) retained. Query evidence, and its `Decision` (S7), can now be computed from a bound raw-record evaluation, and a program with one or more complete queries can be executed over that computed evidence, each query under its own contract over one shared snapshot. A program with one or more queries, each complete or holed, can be previewed from raw records: a holed query stays a marker, and a complete query is computed by S1–S6 while holes elsewhere stay markers. Together these are I6, program execution and preview from raw inputs, **complete as an experimental increment** (first-program contract §8, split 2026-11-11). Needs generation is the separate increment I7 and is **not implemented**; only two sub-slices exist experimentally (below): the contract digest and structured Need key, and single-query Need existence and deferral; acquisition and conflict resolution are later work. It also has the **first PPL compiler subset** and **isolated program-expression execution** over supplied query results (increments I1 and I2 of the [first-program implementation contract](../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md)). It is not an end-to-end PPL evaluator and is not clinically approved; compiling or executing a program confers no clinical approval. It must not be used for patient care. The RFC, Stage A, the contract and the delivery plans keep their existing statuses; nothing here completes a delivery story.

This package is the isolated `libs/pathway-language` boundary named in RFC §10. It has no imports from applications, resolvers, databases or the network; `src/` imports only Node’s `crypto` and one RFC 8785 library, except the developer runner in `src/try/` (`try-ppl.ts`, and `try-assess.ts` for the assessment loop), which reads and writes files and is not exported.

**Try it:** [try/README.md](try/README.md) runs an editable schematic program against editable scenarios with one command (`npm run try:ppl`). It is a thin, nonclinical developer runner over the compiler and raw-record executors.

## Public boundary

```ts
import { experimentalResolveRevisionHistory, DEMO_AUTHORITY_RULE } from '@prism/pathway-language';

const result = experimentalResolveRevisionHistory({
  envelope: { recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s1', 's2'] },
  authorityRule: DEMO_AUTHORITY_RULE, // the only supported rule: demo-policy/same-source-amend@1
  revisions,   // raw revision occurrences (JSON), exactly as in the fixtures' `input.records`
  retractions, // raw retraction occurrences (JSON)
});
```

The function is pure: no I/O, no clock and no input mutation. For each record key in the envelope it returns a `KeyResolution` (`src/s1/types.ts`):

| Field | Meaning |
|---|---|
| `status` | `Current`, `Retracted`, `NoRecord` or `UnresolvedRevision` |
| `current` | The current `NodeRef`, for `Current` only |
| `causes` | Active S1 causes in Stage A order, for `UnresolvedRevision` only |
| `possibleCurrent` | *H* ∪ *X*: nodes (with a variant digest for a conflicted revision), `excluded`, `unknown` |
| `activeDefects` / `historicalDefects` | Defects with cause, reason, subject, involved revisions and active additions. Historical defects are trace diagnostics (`HistoricalDefect`), never causes. A step 7 fallback fork (contract §2.1) is an active `Fork` whose subject is the key and whose `involves` are the remaining heads |
| `revisions` | Every revision with its state (`head`, `superseded`, `retracted`, `rejected`, `outOfEnvelope`) and its variants: digest, RFC 8785 canonical payload, membership, and occurrences. Each occurrence has its provenance, `undeclaredPaths` and `undeclaredFields` (path and verbatim value) |
| `diagnostics` | Target-side traces (`CrossKeyCorrection`, `CrossKeyRetraction`, retractions of out-of-envelope, rejected or superseded revisions) |

The `S1Result` also lists:

- `retractions`: one `RetractionInfo` per retraction identity from a declared source (below);
- `rejections` (unauthorized and cross-boundary items);
- `outsideEnvelope`;
- `unidentified` occurrences, which lack identity, are not RFC 8785 representable (a lone surrogate or non-finite number anywhere in the occurrence, member names included), or are cyclic or nested more than `MAX_JSON_DEPTH` (32) levels deep. Depth counts the occurrence as level 1 and covers everything S1 canonicalizes or retains (identity, payload, provenance, undeclared fields). The reason names the path, and nothing past the limit is visited. Such an occurrence is never a configuration error. It is not attached to its key, so a rejected correction or retraction does not apply, and S6 reports it as a relevant `Invalid` gap;
- `unattributableRetractions`.

**Retraction trace.** Each `RetractionInfo` (`src/s1/types.ts`) has:

| Field | Meaning |
|---|---|
| `ref` | Retraction identity (`key.source`, `id`) |
| `key` | The retraction’s own `key` when every variant names the same one, else `Disagreed`. `key` is payload, so no single occurrence speaks for the group |
| `variants` | Each distinct payload: the `key` it names, `digest`, `canonicalPayload` (`key`, `target`, `author`), `target` as received (`RevisionRef`, or `Absent` / `Malformed`; never inferred) and every `occurrence` with provenance and undeclared fields |
| `authority` | `Authorized`, `Unauthorized`, `Missing` or `Malformed` (contract §1.3), or `NotEvaluated` when an earlier step 6 row (conflict, unattributable target, cross-key, target outside the envelope, out-of-envelope, rejected or absent target) decided the effect |
| `effect` | `Removed`; `NoEffect` (`TargetSuperseded`, `TargetRejected`, `TargetOutOfEnvelope`, `TargetKeyOutsideEnvelope`); `Rejected` (`Unauthorized`, `CrossKeyRetraction`); `Defect` (cause and reason: `RetractionTargetAbsent`, `RetractionAuthorityMissing`, `RetractionAuthorityMalformed`, `RetractionConflict`); or `Unattributable` (`Missing` / `Invalid`) |

A `Defect` effect says only that the defect was recorded. Whether it is still active is in the target key’s `activeDefects` / `historicalDefects`, under subject `{kind: 'retraction', ref}`. Retractions from undeclared sources are not traced here; like revisions, they appear only in `outsideEnvelope` and are never evaluated. Their content is auditable only from the original frozen snapshot, which callers must retain.

Identity tuples (`RecordKey`, `RevisionRef`, `RetractionRef`, `NodeRef`) are objects. Display strings exist only in the tests, for comparing with the fixtures’ notation.

**Determinism.** Every decision is taken over sets keyed by identity. Input order, revision-ID order and timestamps never choose a revision. Output lists are sorted canonically (contract §5.3) for representation only. Occurrences with identical provenance are ordered by their remaining content. The only field that follows input positions is `Occurrence.inputIndex`, which is kept for traceability.

**Undeclared fields.** Declared fields are looked up in a `Map`, never with `in` or indexing on an object literal, so a JSON property named `constructor`, `__proto__`, `toString` and so on is an ordinary undeclared field. It is excluded from the payload and digest, reported in `undeclaredPaths`, and kept verbatim in `undeclaredFields`.

**Canonicalization.** Payload equality follows CANONICALIZATION.md. Serialization uses [`canonicalize`](https://www.npmjs.com/package/canonicalize) 2.1.0 (Apache-2.0, by S. Erdtman, an RFC 8785 author). It is the last CommonJS release, with no engine constraint, so it runs on the repository’s Node ≥ 18. Later releases are ES modules requiring Node ≥ 18 (3.x/4.x) or ≥ 22 (5.x).
- **Conformance test:** `src/__tests__/canonical-json.test.ts` checks it against all 24 RFC 8785 Appendix B number vectors and the §3.2.3 sample, with expected strings copied from the RFC. It also checks that members named `toJSON`, `__proto__` and `constructor` are ordinary: the library calls `toJSON` only when it is a function, which a JSON value never has.
- **Cross-check:** the fixture checker verifies the same digests with `canonicalize@5.1.0`. That is a different major version by the same author, so the cross-check is weaker than a fully independent implementation. `validate.py` checks the number-free subset in Python.
- **Lone surrogates:** 2.1.0 escapes them instead of rejecting them, so `payload.ts` rejects them explicitly.
- No RFC 8785 serialization is hand-written here.
- **History:** `json-canonicalize` 3.0.1, used until this change, serialized any object with a `toJSON` member through `JSON.stringify`, leaving its members unsorted. Two orderings of `{"toJSON":…,"b":…,"a":…}` inside a malformed value got different digests and a false `PayloadConflict`. CAN-12 now covers this.

## S2: candidate identification

S2 takes S1’s result and a pinned value-set expansion. For each possible current revision it decides whether the evidence *could concern* the queried concept (contract §2, row S2). It does not decide what the evidence establishes.

```ts
import { experimentalIdentifyCandidates, S2ConfigurationError } from '@prism/pathway-language';

const s2 = experimentalIdentifyCandidates({
  s1: result,                     // experimentalResolveRevisionHistory(...) output, used as is
  valueSet: 'demo-vs/item-x@1',   // the contract's retrieve.valueSet pin
  expansion: { id: 'demo-vs/item-x@1', expansion: [{ system: 'demo-cs', code: 'item-x' }], coveredSystems: ['demo-cs'] },
});
```

The expansion uses the format of the fixtures’ `query/q.demo.json` `valueSets` entry, plus its `id`. The `id` includes the version and must equal the pin exactly. The function is pure: no I/O, no clock, no input mutation, and no terminology lookup. It throws `S2ConfigurationError` for invalid *program or configuration* input, never for patient evidence:

- a missing or malformed pin;
- a missing expansion, or one whose `id` differs from the pin (for example `@2` for `@1`);
- a malformed code list or covered-system list, including any identifier that violates the syntax below;
- an expansion code in a system it does not cover;
- an input that is not an S1 result, or an S1 node with no unique retained variant.

An explicitly supplied empty expansion is honoured.

**Output** (`src/s2/types.ts`). `S2Result = { experimental, valueSet, keys: KeyCandidacy[] }`, one entry per S1 key in `RecordKey` order:

| `KeyCandidacy` field | Meaning |
|---|---|
| `s1Status` | S1 status, unchanged |
| `inheritedCauses`, `inheritedDefects` | S1’s active causes and defects, unchanged and still attributed to S1 |
| `possibilities` | `Current`: the current node. `UnresolvedRevision`: every entry of `possibleCurrent`, in S1 order, including each digest-qualified variant. `Retracted` / `NoRecord`: empty, which is no negative conclusion |
| `candidate` | True if **any** possibility could be in domain: `InDomain`, `Unresolved` or `unknown`. It includes unresolved possibilities and does **not** mean membership is established |
| `causes` | Inherited causes ∪ every possibility’s S2 causes, in Stage A order. No S5/S6 materiality filter is applied, so an out-of-domain possibility never discards an inherited defect |

Each possibility is one of:

| Possibility | When |
|---|---|
| `{kind:'node', node, candidacy:'InDomain', reason:'CodeInExpansion', code}` | `concept.system` is covered and (`system`, `code`) is in the expansion |
| `{kind:'node', node, candidacy:'OutOfDomain', reason:'CodeNotInExpansion', code}` | Well-formed code in a **covered** system, not in the expansion |
| `{kind:'node', node, candidacy:'Unresolved', findings}` | `Unavailable`/`TerminologyUnavailable`: well-formed code in an uncovered system. `Invalid`/`CodeMalformed`: `concept` not an object, or `system`/`code` present but not a well-formed identifier. `Missing`/`FieldAbsent:concept[.system\|.code]`: absent. Findings from different components accumulate |
| `{kind:'excluded'}` | Carried from S1: possibly not a current record. Never in domain |
| `{kind:'unknown'}` | Carried from S1: possibly a current revision with any content. Possibly in domain |

The expansion pin is on the result (`valueSet`). `node` is S1’s `NodeRef`, with `digest` for a variant.

**Identifier syntax** (contract §2.3). A system or code is well-formed if it is a string containing at least one character without the Unicode `White_Space` property. `""`, `"   "` and `"\u00a0\u2003"` are malformed. Nothing is trimmed or normalized, so `" item-x"` is well-formed and differs from `item-x`. The same rule applies to the expansion’s pin, codes and covered systems; a violation there is a configuration error.

**How payloads are read.** S2 reads each node’s concept from the variant S1 retained, by parsing the RFC 8785 bytes in `Variant.canonicalPayload`. A node without a digest must have exactly one variant, and a digest selects one. S2 never re-reads input rows, uses input positions, re-derives history or reconsiders superseded or rejected revisions. Undeclared concept members, such as `display`, are not payload, so they cannot affect membership. Comparison is exact on `system` and `code`: no normalization, case folding, synonyms or cross-system matching (Stage A §3.1).

**Worked example (S1 → S2).** `s1/r1@1` has concept `demo-cs#item-x`. `s1/r1@2` supersedes it with concept `demo-cs#item-y`, but its author’s permissions are absent (contract case 18, shape).

| Stage | Result |
|---|---|
| S1 | `UnresolvedRevision`, causes `[Missing]` (`CorrectionAuthorityMissing`), possible `[s1/r1@1, s1/r1@2]` |
| S2 | `@1 InDomain (CodeInExpansion)`, `@2 OutOfDomain (CodeNotInExpansion)`; `candidate: true`; `inheritedCauses: [Missing]`; `causes: [Missing]` |

S2 picks no winner. Whether the correction was authorized is still open, so the key stays a candidate and keeps its `Missing` defect. S5/S6 later decide whether it is material.

## S3: the same-encounter check (one admissibility rule)

This is **one rule** of S3 (contract §2.2), specified on its own in contract §2.4. It is not the S3 result. A match says only that this rule holds: episode, `assertionKind` and any other admissibility rules are not evaluated. No per-key admissibility decision, evidence result, clinical conclusion or Need is produced.

```ts
import { experimentalCheckEncounterScope, SAME_ENCOUNTER_RULE, EncounterCheckConfigurationError } from '@prism/pathway-language';

const enc = experimentalCheckEncounterScope({
  s1,                                   // experimentalResolveRevisionHistory(...) output
  valueSet: 'demo-vs/item-x@1',         // S2 parameters: S2 runs inside, on this s1
  expansion,
  rule: query.contract.admissible.encounter, // the authored rule, as written
  contextEncounter: { known: 'N1' },    // or { unknown: ['Conflicting'] } (contract §1.6)
});
```

**One snapshot, structurally.** There is no `s2` parameter. The check runs S2 on the supplied `s1`, so an S2 classification from another snapshot can never be combined with it. Review of b8eb6fe found that the earlier `{s1, s2}` signature compared only key sets. With an updated S1 (an authorized correction made revision 2 current, at N0) and an old S2, it checked the superseded revision 1 and returned `Matches` against N1. That call is now rejected: any unexpected input field, `s2` included, throws `EncounterCheckConfigurationError`. A bad pin or expansion throws S2’s `S2ConfigurationError`. Contract §2 now requires that all stages of one evaluation read one snapshot.

**The rule stays visible.** `rule` is the query’s authored `admissible.encounter` node, which must equal `SAME_ENCOUNTER_RULE`, `{eq: [{field: [c, encounter]}, {ref: ctx.encounter}]}`. The node is recognized, not interpreted, so there is no expression evaluator. The function throws `EncounterCheckConfigurationError` for any other node, including a missing one, so there is never an implicit default. It also throws for:

- a malformed evaluation encounter (a `known` that is not a well-formed `EncounterRef`; an empty, repeated or unrecognized `unknown` cause list);
- an input that is not an S1 result, or any unexpected input field.

A malformed **record** encounter is patient uncertainty, never an error.

**Output** (`src/s3/types.ts`). `EncounterCheckResult = { experimental, check: 'same-encounter', valueSet, contextEncounter, keys }`. Each `KeyEncounterScope` holds:

- `key` and `s1Status`;
- S2’s `candidate`;
- `inheritedS1Causes` and `inheritedS1Defects`, unchanged;
- `possibilities`, in S2/S1 order, one per possibility below.

| Possibility | `encounter` |
|---|---|
| node, candidacy `InDomain` or `Unresolved` (S2 findings kept in `s2Findings`) | `Matches` (`recordEncounter`) · `DoesNotMatch` (`OtherEncounter`, both identifiers) · `Unresolved` (`findings`) |
| node, candidacy `OutOfDomain` | `NotEvaluated` (`OutOfDomain`). Never a mismatch |
| `excluded` / `unknown` | carried unchanged |

Each finding is `{cause, origin, reason}`:

- `Missing`, origin `record`, reason `FieldAbsent:encounter`;
- `Invalid`, origin `record`, reason `FieldMalformed:encounter` (not a well-formed `EncounterRef`: non-string, `null`, empty or whitespace-only);
- each of the context’s own causes, origin `context.encounter`, reason `ContextUnknown:encounter`.

**EncounterRef syntax** (contract §2.4). A string with at least one character outside Unicode `White_Space`, never trimmed. It is defined for encounters on its own, with a separate predicate in `src/s3/encounter.ts`, and not imported from S2’s code syntax. `" N1"` is well-formed and does not match `N1`.

Record and context findings accumulate (confirmed in review). A known record encounter is never compared with an unknown evaluation encounter. Comparison is exact. Payloads come from S1’s retained variant bytes, through `retainedPayload`, which S2 also uses now.

**Worked example (S1 → S2 → encounter check).** The evaluation encounter is `Known(N1)`. `s1/r1@1` is `Affirmed`, in domain, with encounter N1. `s1/r1@2` supersedes it with encounter N0, and its author’s permissions are absent.

| Stage | Result for `s1/r1` |
|---|---|
| S1 | `UnresolvedRevision`, `[Missing]` (`CorrectionAuthorityMissing`), possible `[@1, @2]` |
| S2 | `@1 InDomain`, `@2 InDomain`, candidate |
| Encounter check | `@1 Matches`, `@2 DoesNotMatch (OtherEncounter: N0 vs N1)`; `inheritedS1Causes: [Missing]` |

The match on `@1` does not clear the unresolved history, and the mismatch on `@2` deletes nothing. Whether `@2` is current is still open, and S4–S6 decide what that means. With `contextEncounter: { unknown: ['Conflicting'] }`, both revisions would instead be `Unresolved[Conflicting @ context.encounter]`. `@2`’s known N0 would not be called a mismatch.

### Conditional language demonstration: GERD progressive-dysphagia alarm

> **Not an approved clinical requirement.** This shows only how the check *would* behave **if** a pathway author required the dysphagia assessment to come from the evaluation encounter. Nobody has decided that. Every encounter identifier and record below is a synthetic test value. None comes from the user-supplied GERD source document or from patient data.

The [interpretation draft](../../docs/superpowers/records/pathway-language/gerd-progressive-dysphagia-interpretation-draft.md), not clinically adjudicated, cites source lines 340, 343 and 582: alarm-symptom screening at the initial visit, at 2–4 weeks, and “at EACH encounter”. It leaves open which encounters count (A2) and whether an earlier assessment counts later (Q5).

Suppose an author did write `admissible.encounter` as above for the alarm-assessment query, with evaluation encounter `Known(N-visit-2)`. The synthetic records would then behave like this:

| Synthetic record | Encounter check |
|---|---|
| Assessment documented at `N-visit-2` | `Matches`, which says nothing about whether the assessment is admissible on other rules or what it establishes |
| Assessment documented at `N-visit-1` | `DoesNotMatch`. Under this hypothetical rule it is out of scope; the rule would make it inadmissible, not a negative |
| Assessment with no encounter recorded | `Unresolved{Missing}`, which is not treated as current-visit evidence |
| Evaluation encounter itself unresolved | `Unresolved` with the context’s causes for every assessment |

This demonstration decides none of the following:

- whether the GERD pathway requires same-encounter evidence (A2);
- whether earlier assessments remain usable (Q5);
- what establishes *progressive* dysphagia (Q1–Q3);
- any other open question or approval in the draft.

A pathway that accepted earlier assessments would author a different rule, which this slice does not implement.

## S3: the same-episode check (one more admissibility rule)

Like the encounter check, this is **one rule** of S3 (contract §2.2), specified on its own in contract §2.5 (cases 108–113). It is not the S3 result. A match says only that this rule holds. The encounter and `assertionKind` rules are not applied, rule outcomes are not combined, and there is no per-key admissibility decision, selection, evidence result, clinical conclusion or Need. Neither check consumes the other's result.

```ts
import { experimentalCheckEpisodeScope, SAME_EPISODE_RULE, EpisodeCheckConfigurationError } from '@prism/pathway-language';

const epi = experimentalCheckEpisodeScope({
  s1,                                   // experimentalResolveRevisionHistory(...) output
  valueSet: 'demo-vs/item-x@1',         // S2 parameters: S2 runs inside, on this s1
  expansion,
  rule: query.contract.admissible.episode, // the authored rule, as written
  contextEpisode: { known: 'E1' },      // or { unknown: ['Conflicting'] } (contract §1.6)
});
```

**Boundary.** The same as the encounter check, through the shared `src/s3/scope.ts`:

- There is no `s2` parameter. S2 runs on the supplied `s1`, so the two always read one snapshot. Any unexpected input field (`s2`, an encounter-check result, `contextEncounter`, …) throws `EpisodeCheckConfigurationError`.
- `rule` must equal `SAME_EPISODE_RULE`, `{eq: [{field: [c, episode]}, {ref: ctx.episode}]}`. It is recognized, not interpreted, and a missing rule is never defaulted.
- A bad pin or expansion throws S2's `S2ConfigurationError`.
- Configuration errors (contract §2.5): an evaluation episode that is not exactly one of `{known: …}` or `{unknown: …}`; a `known` that is not a well-formed `EpisodeRef` (non-string, empty or whitespace-only); an `unknown` list that is empty, repeated, sparse or has an unrecognized cause; a non-S1 input.
- **Unlike the encounter result**, the episode result is **detached and deep-frozen** (`detach`, as for compiler and I2 results). Later edits to the S1 result or to the context binding cannot reach it.

**Output** (`src/s3/types.ts`). `EpisodeCheckResult = { experimental, check: 'same-episode', valueSet, contextEpisode, keys }`. Each `KeyEpisodeScope` has the same fields as `KeyEncounterScope`, and each possibility carries `episode` in place of `encounter`:

| Possibility | `episode` |
|---|---|
| node, candidacy `InDomain` or `Unresolved` (S2 findings kept in `s2Findings`) | `Matches` (`recordEpisode`) · `DoesNotMatch` (`OtherEpisode`, both identifiers) · `Unresolved` (`findings`) |
| node, candidacy `OutOfDomain` | `NotEvaluated` (`OutOfDomain`). Never a mismatch |
| `excluded` / `unknown` | carried unchanged |

**EpisodeRef syntax** (contract §2.5). A string with at least one character outside Unicode `White_Space`, never trimmed. It is stated for episodes on their own, with its own predicate in `src/s3/episode.ts`; its content happens to equal the encounter rule. `" E1"` is well-formed and does not match `E1`.

| Record `episode` | Evaluation episode | Outcome | Findings (cause, origin, reason) | Case |
|---|---|---|---|---|
| Well-formed *e* | `Known(e)` | `Matches` | — | — |
| Well-formed *e* | `Known(f)`, *f* ≠ *e* | `DoesNotMatch` | reason `OtherEpisode` | 112 |
| Well-formed | `Unknown(C)` | `Unresolved` | each *c* ∈ *C*, `context.episode`, `ContextUnknown:episode` | 12 |
| Absent | any | `Unresolved` | `Missing`, `record`, `FieldAbsent:episode`; plus context findings if `Unknown` | 108, 113a |
| Present, not well-formed (non-string, `null`, empty, whitespace-only) | any | `Unresolved` | `Invalid`, `record`, `FieldMalformed:episode`; plus context findings if `Unknown` | 109–111, 113b |

- Identity is exact string equality, with no trimming, case folding or other normalization. No other field is consulted: episode membership is never inferred from dates, encounters or proximity.
- Record and context findings accumulate, as for encounters (§2.4). Context causes are kept in Stage A order and never relabelled. A known record episode never decides against an unknown evaluation episode.
- S1 causes and defects stay with the key, and S2 findings stay with the possibility. A match on one revision of an unresolved history neither resolves correction authority nor makes that revision current. A mismatch on another revision deletes nothing.

**History.** 507a8da shipped this check while `EpisodeRef` syntax was undefined, and stopped with a temporary `EpisodeRefSyntaxUnspecifiedError` on blank strings. Contract §2.5 now defines the syntax, the outcomes and the reason labels, and the exception is gone: blank record episodes are `Invalid`, and a blank known evaluation episode is a configuration error. EA-110, EA-111a/b and EA-113b make the 507a8da check throw, so the fixture run fails.

**Worked example.** The evaluation episode is `Known(E1)`. `s1/r1@1` has episode E1. `s1/r1@2` supersedes it with episode E0, and its author's permissions are absent (case 18 shape).

| Stage | Result for `s1/r1` |
|---|---|
| S1 | `UnresolvedRevision`, `[Missing]` (`CorrectionAuthorityMissing`), possible `[@1, @2]` |
| S2 | `@1 InDomain`, `@2 InDomain`, candidate |
| Episode check | `@1 Matches`, `@2 DoesNotMatch (OtherEpisode: E0 vs E1)`; `inheritedS1Causes: [Missing]` |

With `contextEpisode: { unknown: ['Conflicting'] }` (case 12), both revisions are `Unresolved[Conflicting @ context.episode]`.

## S3: the `assertionKind` check (one more admissibility rule)

This is **one rule** of S3 (contract §2.2), specified on its own in contract §2.6 (cases 114–118). It is not the S3 result, and it is not S5: it checks **what kind of assertion** a record makes, never whether that assertion supports or refutes anything. Rule outcomes are not combined with the encounter or episode checks, and there is no per-key admissibility decision, selection, evidence result or Need.

```ts
import { experimentalCheckAssertionKind, AssertionKindCheckConfigurationError } from '@prism/pathway-language';

const ak = experimentalCheckAssertionKind({
  s1,                                          // experimentalResolveRevisionHistory(...) output
  valueSet: 'demo-vs/item-x@1',                // S2 parameters: S2 runs inside, on this s1
  expansion,
  rule: query.contract.admissible.assertionKind, // the authored {in: [...]}, as written
});
```

**Boundary.** As for the other two checks, through `src/s3/scope.ts`: no `s2` parameter (S2 runs on the supplied `s1`), any extra input field is rejected, a bad pin or expansion throws `S2ConfigurationError`, and the result is detached and deep-frozen.

**The authored rule is validated against the pinned model.** `rule` must be an object whose only member is `in`, an array whose every element is exactly a pinned `AssertionKind` code (`ClinicianDocumented`, `PatientReport`; the list is the compiler’s own `ENUMS`, so the two cannot drift). Anything else throws `AssertionKindCheckConfigurationError`: a missing rule (never a default set), another shape, an unrecognized, differently cased or padded code, a non-string, `null` or `undefined` element, or a sparse array (checked with an index loop, so holes are not skipped). The set is not hard-coded: it comes from the authored rule. A repeated code has no effect, and an explicitly authored empty set allows no kind; the compiler accepts both, and a test checks that the two agree.

**Output** (`src/s3/types.ts`). `AssertionKindCheckResult = { experimental, check: 'assertion-kind', valueSet, allowedKinds, keys }`. `allowedKinds` is the authored list as written. Each `KeyAssertionKindScope` has the same fields as the other checks’ keys; each node possibility carries `assertionKind`:

| Record `assertionKind` | `assertionKind` outcome | Case |
|---|---|---|
| Recognized kind in the authored set | `Matches` (`recordKind`) | 114, 115b |
| Recognized kind not in the authored set | `DoesNotMatch` (`AssertionKindNotAllowed`, `recordKind`) | 115a |
| Absent | `Unresolved [Missing, record, FieldAbsent:assertionKind]` | 116 |
| Anything else: non-string, `null`, `""`, whitespace, different case or spacing, any other string | `Unresolved [Invalid, record, FieldMalformed:assertionKind]` | 117, 118a–d |
| Out-of-domain possibility | `NotEvaluated` (`OutOfDomain`) | — |

An unrecognized string is **never** `AssertionKindNotAllowed`: its true kind is unknown. There is no context binding, so findings come from the record only. S1 causes and defects stay with the key and S2 findings with the possibility; a match neither resolves history nor makes a revision current.

**Settled in contract §2.6** (none of these were inferred silently):

- `assertionKind` is now typed `Field<AssertionKind>` (§1.2). Before, its absence was unstated; absent is `Missing`, by the general rule in §1.7.
- Duplicate and empty authored sets were unspecified; §2.6 now follows the compiler, which already accepted both.
- The reason labels `FieldAbsent:assertionKind` and `FieldMalformed:assertionKind`.

## S3: combined admissibility per possible revision (I3)

This combines the three rules above into one S3 result **per possible revision or variant** (contract §2.7). It is all of I3 in the [first-program implementation contract](../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md). It produces no key-level outcome, picks no current revision, decides no materiality and computes no evidence result (S4–S6).

```ts
import { experimentalCheckAdmissibility, AdmissibilityCheckConfigurationError } from '@prism/pathway-language';

const s3 = experimentalCheckAdmissibility({
  s1,                                   // experimentalResolveRevisionHistory(...) output
  valueSet: 'demo-vs/item-x@1',         // S2 parameters: S2 runs inside, on this s1
  expansion,
  admissible: query.contract.admissible, // the authored object, as written: encounter, episode, assertionKind
  contextEncounter: { known: 'N1' },
  contextEpisode: { known: 'E1' },
});
```

**Combination** (contract §2.7), within one possibility only:

| Rule outcomes | `admissibility` |
|---|---|
| All three `Matches` | `Admissible` |
| At least one `DoesNotMatch` | `Inadmissible`: `reasons` (every mismatch), plus the unresolved `findings` and `causes` of the other rules, kept and not relabelled |
| No `DoesNotMatch`, at least one `Unresolved` | `UnresolvedAdmissibility`: `findings` and `causes` |
| Out-of-domain possibility | `NotEvaluated` (`OutOfDomain`), never `Inadmissible` |

A mismatch decides only the combined admissibility of *that* revision. If one required condition definitely fails, resolving another cannot make that revision admissible.

**Boundary.**

- The three individual checks run on the same `s1`, S2 parameters and context. There is no way to supply S2 or an individual rule’s result, so results from different snapshots, contracts or contexts cannot be combined. Any extra input field throws `AdmissibilityCheckConfigurationError`.
- `admissible` must author exactly `encounter`, `episode` and `assertionKind`. A missing, extra or non-object rule set throws `AdmissibilityCheckConfigurationError`; no rule is supplied by default.
- Each rule’s own validation is unchanged and keeps its error class: `EncounterCheckConfigurationError`, `EpisodeCheckConfigurationError`, `AssertionKindCheckConfigurationError`, `S2ConfigurationError`. A configuration error throws even when every rule would mismatch on the data; it is never unresolved admissibility.
- The rule outcomes are joined on node identity (revision and digest), so one possibility’s outcome is never combined with another’s.
- The result is detached and deep-frozen; inputs are never mutated. The existing individual-check APIs are unchanged.

**Output** (`src/s3/types.ts`). `AdmissibilityCheckResult = { experimental, check: 'admissibility', valueSet, contextEncounter, contextEpisode, allowedKinds, keys }`. Each `KeyAdmissibility` has `key`, `s1Status`, `candidate`, `inheritedS1Causes`, `inheritedS1Defects` and `possibilities`, and **no** key-level admissibility. A checked node possibility holds:

- `node`, `candidacy` and `s2Findings` (S2’s findings, kept separate);
- `rules`: `{encounter, episode, assertionKind}`, each rule’s own outcome, unchanged;
- `admissibility`, as above.

Each finding is `{rule, cause, origin, reason}`. Ordering is fixed and never follows evaluation order:

- `reasons`: by code point;
- `findings`: by cause (Stage A order), then rule, origin and reason by code point;
- `causes`: Stage A order.

`excluded` and `unknown` possibilities are carried unchanged. `Retracted` and `NoRecord` keys have no possibilities. An `Admissible` possibility of an `UnresolvedRevision` key leaves the key’s S1 causes and defects in place: admissibility does not make a revision current.

**Worked example** (case 123). s1/r123@1 is D0. s1/r123@2 supersedes it with the author’s permissions absent, encounter N0 and no episode.

| | Result |
|---|---|
| Key | `UnresolvedRevision`, `inheritedS1Causes: [Missing]` (`CorrectionAuthorityMissing`) |
| @1 | `Admissible` |
| @2 | `Inadmissible`, `reasons: [OtherEncounter]`, finding `Missing` (episode rule, record, `FieldAbsent:episode`) kept |

Whether @1 or @2 is current is still open. What the query concludes is S4–S6’s decision, which is not implemented.

## S4: selection (half of I4)

S4 decides, per key, whether its record is **selected** for criterion evaluation (contract §2.8). It evaluates no criterion, decides no materiality and computes no evidence result. S5, the rest of I4, is below: per-record criterion evaluation and classification, and key-level possible classes. I4 is still not complete (EA-052a’s preview criterion facts; see the status above).

```ts
import { experimentalCheckAdmissibility, experimentalSelect, SelectionConfigurationError } from '@prism/pathway-language';

const s3 = experimentalCheckAdmissibility({ s1, valueSet, expansion, admissible, contextEncounter, contextEpisode });
const s4 = experimentalSelect({ s3 });
s4.selected;     // [{ key, node }]: keys whose single current revision is in domain and Admissible
s4.unresolved;   // RecordKey[]
s4.inadmissible; // RecordKey[]
```

**Input.** Only `{ s3 }`, where `s3` is a combined S3 result that `experimentalCheckAdmissibility` produced in this process (a private registry, as for compiled packages in I2). A structural copy, a relabelled or frozen copy, an S1 or S2 result, or any extra field (`s1`, `s2`, …) throws `SelectionConfigurationError`. So S4 always reads one snapshot’s S1–S3 decisions and never reconstructs them.

**Key status** (contract §2.8):

| S1 | Possibilities | `status` | `unresolvedBy` |
|---|---|---|---|
| `Current` | in domain, `Admissible` | `Selected` | — |
| `Current` | in domain, `UnresolvedAdmissibility` | `Unresolved` | `AdmissibilityUnresolved` |
| `Current` | in domain, `Inadmissible` (other rules’ findings stay attached) | `Inadmissible` | — |
| `Current` | candidacy unresolved, `Admissible` / `UnresolvedAdmissibility` | `Unresolved` | `CandidacyUnresolved` (+ `AdmissibilityUnresolved`) |
| `Current` | candidacy unresolved, `Inadmissible` | `Unresolved` (both facts kept; below) | `CandidacyUnresolved` |
| `Current` | out of domain | `OutOfDomain` | — |
| `UnresolvedRevision` | anything, including one admissible or all inadmissible | `Unresolved` | `HistoryUnresolved` |
| `Retracted` / no record | none | `Retracted` / `NoRecord` | — |

**Possibility disposition.** Each revision or variant gets `selection: {disposition: 'Selected'}` (only the current revision of a `Selected` key) or `{disposition: 'NotSelected', blockers}`. The blockers are every applicable one of `AdmissibilityUnresolved`, `CandidacyUnresolved`, `HistoryUnresolved`, `Inadmissible` and `OutOfDomain`, in code point order. `excluded` and `unknown` are carried unchanged.

**Output** (`src/s4/types.ts`). `SelectionResult = { experimental, stage: 'S4', valueSet, keys, selected, unresolved, inadmissible }`. Each `KeySelection` keeps the S3 key’s identity, S1 status, candidacy, inherited S1 causes and defects, and adds `status` and `unresolvedBy`. Each node possibility is the S3 possibility unchanged (`node`, `candidacy`, `s2Findings`, `rules`, `admissibility`) plus `selection`. The three lists summarize the statuses in `RecordKey` order. The result is detached and deep-frozen, and its input is never mutated.

**What it never does.** It never selects by position, order, digest or recency. It never combines possibilities. It never treats an admissible possibility as resolving history, and never resolves history because every possibility is inadmissible; S6 decides whether that uncertainty is material. It never turns an inadmissible revision’s retained unresolved findings into a blocker of their own.

**Unresolved candidacy beside inadmissibility** (confirmed on review). A current revision with unresolved candidacy that is also `Inadmissible` is `Unresolved` by `CandidacyUnresolved`. Its possibility keeps both blockers (`CandidacyUnresolved`, `Inadmissible`) and every S3 reason. Its definite mismatch prevents it from supplying `Supporting` or `Refuting` evidence. Unresolved selection alone does not establish materiality or block the query. Its exact effect on S6’s base causes is deferred to S6. Case 125 (r6) pins the outcome.

**What S5 needs.** S5 classifies `selected` revisions, and `unresolved` keys only to judge materiality (contract §2 pipeline row S5; §4.2 step B). It needs:

- every possibility of each unresolved key, with its S2 candidacy and S3 admissibility;
- `excluded` and `unknown`;
- the inherited S1 causes.

These are all in the S4 result. It also needs **each revision’s fields** (`c.assertion`), which the result does not carry. An earlier version of this README claimed S4 carried everything S5 needs. That was wrong: two snapshots differing only in `assertion` gave identical S4 results. The evidence handoff below closes the gap.

### Evidence handoff (S3 → S4 → S5; internal)

Mechanism: an **internal immutable association**, not payloads in the output (`src/handoff.ts`).

- **Binding in S3.** For each checked possibility, S3 binds a deep-frozen copy of the payload S1 retained for that exact revision, and for that exact digest when a revision is conflicted. It is parsed from the variant’s canonical bytes with the existing `retainedPayload`, while S3 reads the same `s1` as its rule checks. A private `WeakMap` keys it by the possibility object of the result that owns it.
- **Rebinding in S4.** `experimentalSelect` binds the same payloads to its own result’s possibility objects, position for position.
- **Reading it back.** S5 criterion evaluation (below) uses the internal accessor `selectionEvidence(s4, possibility)` (`src/s4/select.ts`); `admissibilityEvidence(s3, possibility)` is its S3 counterpart. Neither is exported from the package index.

Guarantees:

- **One snapshot.** There is no lookup by record identity and no snapshot parameter, so the binding is never reconstructed from IDs. An accessor accepts only a result its stage produced in this process, and only that result’s own possibility objects.
- **Exact revision and variant.** Distinct variants keep distinct payloads. A corrected key supplies its current revision’s payload.
- **Explicit failure.** A copy (`JSON.parse(JSON.stringify(r))`), a spread or a fabricated object, or a possibility of another result, even one with identical identity and content, throws `EvidenceHandoffError`. So does any missing binding. It is never patient uncertainty, and another payload is never substituted.
- **Scope.** Every checked possibility has a payload, including inadmissible ones and the alternatives of unresolved keys. `excluded`, `unknown` and out-of-domain possibilities have none. Reading a payload never changes a disposition.
- **Immutability.** Payloads are deep-frozen copies. Editing the original records, the S1 result or a returned payload changes nothing.
- **Unchanged output.** No result field or ordering changed, and serialized S3 and S4 results are exactly as before.

**Lifetime and serialization limit.** A binding lives as long as its in-process result object. Serializing a result drops it by design, so evidence cannot be read from a stored or transmitted result. S5 must run on the in-process result of the same evaluation, or evaluation must start again from the snapshot.

## S5: criterion evaluation for one record (part of I4)

`experimentalEvaluateCriteria` evaluates a compiled query’s `establishes` and `refutes` over **one** possibility of an S4 result (contract §3.5, cases 130–132). It does not classify the record (§3.3), compute possible classes or materiality (§4.2 step B), or resolve the query.

```ts
const r = experimentalEvaluateCriteria({ package: pkg, query: 'q.demo', s4, possibility: s4.keys[0].possibilities[0] });
// r.outcome === 'Evaluated': r.establishes / r.refutes = { criterion, source, result, trace }
```

**Input.** Exactly `{ package, query, s4, possibility }`; anything else throws `CriteriaConfigurationError`, which is never a criterion value.

- `package`: a `CompiledPackage` from `experimentalCompile` in this process, authenticated through the compiler’s private registry. A copy is rejected, and so is a `PreviewPackage`, so holes are never turned into `Missing` or `False`.
- `query`: the ID of an `EvidenceQuery` declaration in that package.
- `s4`: an S4 result `experimentalSelectForQuery` produced in this process for exactly this `package` object and `query` ID (below).
- `possibility`: one of that result’s own possibility objects, by identity. A copy, or an identical possibility of another result, is rejected.

The payload comes only from `selectionEvidence(s4, possibility)`. There is no payload or snapshot parameter.

**Query-to-evidence association: enforced** (contract §3.5). Criteria are evaluated only over a selection made for the same query:

```ts
const s4 = experimentalSelectForQuery({
  package: pkg, query: 'q.demo',                                 // all authored configuration comes from here
  subject: 'P1', revisions, retractions,                         // runtime inputs only
  contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' },
});
```

- Record type, sources, correction authority, value-set pin and expansion, and the three admissibility rules all come from the compiled query. Any other input field (`valueSet`, `expansion`, `admissible`, `envelope`, `authorityRule`, `s1`, `s3`, …) throws `QuerySelectionConfigurationError`, so nothing authored can be overridden.
- **S1 is constructed, not verified.** An S1 result retains no envelope or authority provenance and S1 keeps no registry, so no S1 result could be checked against the query. The bound entry point resolves S1 itself from the query’s envelope and authority rule; it accepts no S1, S2 or S3 result.
- The S4 result is recorded privately (a `WeakMap`, `src/bound.ts`) against the exact package object and query ID. `experimentalEvaluateCriteria` throws `CriteriaConfigurationError` for an S4 result bound to another package (even one with the same `packageId`, or an identical recompilation), to another query of the same package, or not bound at all: a copy, a fabrication, or a result of the standalone `experimentalSelect`.
- The standalone stage functions are unchanged and remain for isolated tests; their results are never evaluated by S5.
- Optional `snapshot: { id, coverage, failures, rejectedItems }` (contract §1.5) attaches the current snapshot’s statements to this evaluation for gap relevance ([S6: gap relevance](#s6-gap-relevance-i5-first-slice)). It does not change the S4 result.

Before this, only the value-set pin was compared. A `ClinicianDocumented` record selected under a query that allows that kind then gave `establishes = True` for a second query with the same pin that allows no kind; it is now rejected, and the second query’s own selection makes the record `Inadmissible` (`NotEvaluated`).

**Supported expressions.** Only what the I1 compiler accepts in criterion position: `eq(c.assertion, AssertionValue.<v>)`. `all`, `any`, `not`, `call` and holes inside a criterion are compile errors. A hole replacing a whole criterion compiles only in preview, and preview packages are rejected here (they are evaluated only by `experimentalEvaluatePreviewQuery`, below). So the evaluator never receives any of them, and Boolean composition inside criteria is untested here. The evaluator reads `EnumCriterion` (field, enum type, literal) from the compiled package, not a raw expression tree.

**Eligibility** (by the S4 disposition, which is copied unchanged into the result):

| Possibility | Result |
|---|---|
| `Selected` | `Evaluated` |
| `NotSelected`, only `HistoryUnresolved` / `CandidacyUnresolved` / `AdmissibilityUnresolved` | `Evaluated`. Still `NotSelected`; nothing is selected, resolved or made material |
| Any `Inadmissible` blocker (also beside `CandidacyUnresolved`) | `NotEvaluated`, reason `Inadmissible` |
| Out of domain | `NotEvaluated`, reason `OutOfDomain` |
| `excluded` / `unknown` | `NotEvaluated`, reason `ExcludedMarker` / `UnknownMarker` |

`NotEvaluated` has no `establishes` or `refutes`: it is not `False` and not `Unknown`, and no payload is read.

**Values** (contract §3.4). Each criterion is evaluated independently, so `refutes` is never inferred from `establishes` (an `Indeterminate` record is `False`, `False`).

| `c.assertion` | Criterion value |
|---|---|
| Exactly `Affirmed`, `Denied` or `Indeterminate` | `True` if equal to the literal, else `False` |
| Absent | `Unknown`, finding `{ cause: 'Missing', origin: 'record', reason: 'FieldAbsent:assertion' }` |
| Anything else present (`null`, a number, boolean, object, array, `"affirmed"`, `"Affirmed "`, `""`) | `Unknown`, finding `{ cause: 'Invalid', origin: 'record', reason: 'FieldMalformed:assertion' }` |

**Trace.** Each criterion has three steps in evaluation order: `field` (pointer `…/eq/0`, `path: 'c.assertion'`, and `read`: `Present` with the code, `Absent`, or `Malformed` with the value verbatim), `enum` (pointer `…/eq/1`, the literal), and `eq` (the criterion’s pointer and its value). Pointers are into the package source, e.g. `/nodes/0/contract/establishes`. The result names the package, query, key, `node` (revision and digest) and the S4 `disposition`. It is detached and deep-frozen, and the inputs are not mutated.

## S5: classification for one record (part of I4)

`experimentalClassifyRecord` classifies **one** possibility of a query-bound S4 result (contract §3.3, §3.6, case 133). It never combines possibilities, computes possible classes (below) or materiality, or resolves the query.

```ts
const r = experimentalClassifyRecord({ package: pkg, query: 'q.demo', s4, possibility });
// r.outcome === 'Evaluated': r.classification = { class: 'Supporting' } | … | { class: 'Unclassified', causes: ['Missing'] }
```

**Input and ownership.** Exactly the input of `experimentalEvaluateCriteria`, which it calls: an authentic `CompiledPackage`, a query ID, an S4 result of `experimentalSelectForQuery` for that exact package object and query, and one of that result’s own possibilities. Every check is the evaluator’s (same `CriteriaConfigurationError`), and the payload still comes only from the handoff. There is no field for criterion values or results, so a caller cannot supply them.

**Table** (contract §3.3, meanings unchanged):

| `establishes` | `refutes` | Class | Through I1 compiled criteria |
|---|---|---|---|
| True | False | `Supporting` | reachable (`Affirmed`) |
| False | True | `Refuting` | reachable (`Denied`) |
| False | False | `NonInformative` | reachable (`Indeterminate`) |
| Unknown | Unknown | `Unclassified`, with causes | reachable (absent → `Missing`; malformed → `Invalid`) |
| Unknown | True/False, or the reverse | `Unclassified`, with the `Unknown` criterion’s causes | unreachable: both I1 criteria read `c.assertion` |
| True | True | throws `invariant: …` (an engine defect, not a class or patient conflict) | unreachable: the compiler rejects overlapping criteria (`EXCLUSIVE_BRANCH_OVERLAP`) |

`causes` are the deduplicated causes of every `Unknown` criterion, in Stage A order; the findings with origin and reason stay in the criterion results. The unreachable rows are tested on the internal table function only, never by fabricating a public criterion result.

**Result.** The criteria result unchanged (key, `node` with revision and digest, S4 `disposition`, `establishes` and `refutes` with their traces and findings), tagged `nonclinical-s5-classification-v0` / `one-possibility-classification`, plus `classification`. A `NotEvaluated` possibility keeps its reason (`Inadmissible`, `OutOfDomain`, `ExcludedMarker`, `UnknownMarker`) and has **no** `classification`: an excluded possibility is not `NonInformative`. A `Supporting` alternative of an unresolved key stays `NotSelected` and its key `Unresolved`. Detached and deep-frozen.

## S5: possible classes of one key (I4)

`experimentalPossibleClasses` says what **one** key of a query-bound S4 result could contribute (contract §4.2 step B, §3.7, case 134): a set of `Supporting`, `Refuting`, `NonInformative` and `excluded`, each explained. It does not decide whether that matters (materiality), compute base causes or an evidence result (S6), choose a current revision, or change a selection status.

```ts
const r = experimentalPossibleClasses({ package: pkg, query: 'q.demo', s4, key: s4.keys[0] });
// r.possibleClasses: e.g. ['Supporting', 'excluded']; r.possibilities[i].contributes: [{ class, basis }]
```

**Input and ownership.** Exactly `{ package, query, s4, key }`, with the same checks as criterion evaluation (authentic package, `EvidenceQuery`, S4 result bound to that exact package object and query), plus: `key` must be one of that result’s own key objects, by identity. The key check runs even when the key has no possibilities or only markers. Each possibility is classified through `experimentalClassifyRecord`; there is no field for classes, classifications, criterion values, possibilities or evidence. Failures throw `CriteriaConfigurationError`, never a class.

**Contribution table** (contract §3.7; canonical class order `Supporting`, `Refuting`, `NonInformative`, `excluded`):

| Possibility | Contributes | Basis |
|---|---|---|
| Classified `Supporting` / `Refuting` / `NonInformative` | that class | `Classified` |
| `Unclassified` (assertion absent or malformed) | `Supporting`, `Refuting`, `NonInformative`, **not** `excluded` (EA-004) | `Unclassified` |
| … with blocker `CandidacyUnresolved` | also `excluded` (confirmed on review) | `CandidacyUnresolved` |
| … with blocker `AdmissibilityUnresolved` | also `excluded` (EA-010, EA-011) | `AdmissibilityUnresolved` |
| Definitely inadmissible (also beside unresolved candidacy) | `excluded` only | `Inadmissible` |
| Out of domain | `excluded` | `OutOfDomain` |
| `excluded` marker | `excluded` | `ExcludedMarker` |
| `unknown` marker (“any content”, contract §2.1) | every class, **including** `excluded` (confirmed on review) | `UnknownMarker` |

`HistoryUnresolved` adds nothing: the key’s alternatives are its represented possibilities. The key’s set is the union, deduplicated; `Retracted` and `NoRecord` keys give `[]`. `Unclassified` and `unknown` differ deliberately: an `Unclassified` record exists and qualifies, only its assertion is unknown; an `unknown` possible current could hold anything, including content that does not qualify.

**Result.** The key, its S1 status, inherited S1 causes and defects, S4 `status` and `unresolvedBy` (all unchanged), `possibleClasses`, and per possibility in S4 order: the S4 possibility unchanged (candidacy, S2 findings, S3 rule outcomes and findings, disposition), its classification result (criteria, traces and findings, or `NotEvaluated` with its reason) and `contributes`, each `{ class, basis }`. So every class is traced to a revision, variant or marker and the uncertainty that added it, and S1, S2–S3 and S5 causes stay apart. A singleton set resolves nothing: an `Unresolved` key whose alternatives agree stays `Unresolved`, and `{Supporting, Refuting}` means either could be current, not that both occurred. Detached and deep-frozen.

## S5: preview evaluation of whole-criterion holes (I4)

`experimentalEvaluatePreviewQuery` evaluates **one** EvidenceQuery of a `PreviewPackage` over a raw snapshot (contract §3.5 Preview evaluation, §6.1; cases 50 and 52). It shows what the complete parts of an incomplete query do with the snapshot, and marks the incomplete parts as authoring holes. It never classifies, resolves, decides materiality, computes `Evidence<Boolean>` or emits a Need, and the query stays incomplete with publication blocked.

```ts
const r = experimentalEvaluatePreviewQuery({ package: preview, query: 'q.demo', subject: 'P1', revisions, retractions, contextEncounter, contextEpisode });
// r.contract: 'IncompleteCriteria' | 'WholeContractHole'; r.marker.holes; r.stagesRun
// r.keys[i].possibilities[j].record.establishes: { result: { value: 'Marker', hole: 'H-CRITERION' }, source: '…/establishes/hole', because: 'AuthoringHole' }
// r.keys[i].possibilities[j].record.refutes:     { result: { value: 'True' }, trace: [field, enum, eq] }
```

**Input and ownership.**

- Exactly the query-bound selection fields: `package`, `query`, `subject`, `revisions`, `retractions`, `contextEncounter`, `contextEpisode`. Any other field (a value set, expansion, rule, envelope, authority rule, criterion, payload, possibility or stage result) is rejected.
- `package` must be a `PreviewPackage` from `experimentalCompilePreview` in this process (compiler registry). A `CompiledPackage` is directed to the normal entry points; copies and fabrications are rejected.
- `query` must be an `EvidenceQuery` of that package.
- All authored settings come from the preview query. S1 is constructed from them, and S2–S4 run through the same internal code as `experimentalSelectForQuery`, so the S4 facts are identical to a complete twin query’s.
- The S4 result stays inside the call. Payloads are read only through the evidence handoff, from each possibility’s own binding, so record IDs shared across snapshots or digest-qualified variants cannot be confused. The output is plain data: its copied possibilities are rejected by the normal S5 entry points.
- Failures throw `PreviewEvaluationConfigurationError`, never a criterion value.

**By contract kind.**

| Query contract | Result |
|---|---|
| Whole-contract hole (EA-050) | `contract: 'WholeContractHole'`, the query marker, `stagesRun: []`. No stage runs, whatever the snapshot holds |
| `establishes` and/or `refutes` holed (EA-052a/b) | `contract: 'IncompleteCriteria'`, `stagesRun: [S1…S5]`, the query marker, `Pending` disjointness, which slot is a hole, S4’s summary lists, and per key and possibility the S4 facts unchanged plus a preview record |
| Complete query inside a `PreviewPackage` | Rejected, as a **scope restriction** of this slice (confirmed on review). Per-record preview of a complete query could be supported without S6; only its final query result needs S6. Until then, its per-record values need a normally compiled, hole-free program. Raw-input program preview (I6 slice, below) does not use this entry point for a complete query: it computes that query's evidence with S1–S6, whose trace holds the step A, B and C summaries and attribution, not per-record `establishes`/`refutes` values |

**Slots, per possibility.** Eligibility is the S5 table above, unchanged. An ineligible possibility is `NotEvaluated` with its reason and has **no** slot value, marker or otherwise. For an eligible one, `outcome: 'Evaluated'` means its slots were processed, not that patient evidence established anything; with both criteria holed it carries two markers and no patient value (confirmed on review). The marker values and `queryStatus: 'Incomplete'` keep that distinction:

| Slot | Result |
|---|---|
| Complete | Its §3.4 value and trace, exactly as `experimentalEvaluateCriteria` gives: `True`, `False`, or `Unknown` with `Missing` (absent) or `Invalid` (malformed) findings |
| Hole | `{ value: 'Marker', hole }`, the pointer of its `hole` member and `because: 'AuthoringHole'`. No trace, finding or cause |

**Query level.** `marker.holes` is the compiler’s marker for the query, shown with an empty snapshot and when nothing is eligible. `disjointness` stays the compiled `Pending` obligation: evaluating a sibling proves nothing.

**Not produced.** No `classification`, `possibleClasses`, contributions, materiality, evidence result or Needs; no field of that name occurs anywhere in the output. Detached and deep-frozen.

## S6: gap relevance (I5, first slice)

`experimentalGapRelevance` decides, for **one** query-bound evaluation, which gaps could affect the query (contract §1.5, §4.1 “Gap relevance boundary”). It produces coverage cells and, per gap, `Relevant` or `Irrelevant` with the checks behind it. It computes no base result, decides no materiality, attributes no final causes, produces no `Evidence<Boolean>` and emits no Need. A relevant gap is not itself `Missing` or `Conflicting`.

```ts
const s4 = experimentalSelectForQuery({ package: pkg, query: 'q.demo', subject: 'P1', revisions, retractions, contextEncounter, contextEpisode,
  snapshot: { id: 'snap-1', coverage, failures, rejectedItems } });
const r = experimentalGapRelevance({ package: pkg, query: 'q.demo', s4 });
// r.cells: [{ ref: 'cell:s1', status: 'Complete', establishedBy: ['cov-all'], affectedBy: [] }, …]
// r.gaps: [{ ref: 'f1', kind: 'AcquisitionFailure', relevant: false, provenBy: ['subject'], dimensions: [...], causes: ['Unavailable'], item }]
// r.relevant / r.irrelevant: gap references
```

**Ownership.**

- Coverage, failure and rejected-item statements enter through `experimentalSelectForQuery`’s optional `snapshot` field (contract §1.5 format; `id` is the current snapshot). Selection validates the structure, detaches the statements and records them privately against its own S4 result, with the subject and that run’s S1 result.
- `experimentalGapRelevance` takes exactly `{ package, query, s4 }`: the same authentic package object, query ID and bound S4 result as S5. It accepts no statement, subject or stage result, so a foreign, copied or standalone selection, another query’s selection, or one made without a snapshot is rejected (`GapRelevanceConfigurationError`). Nothing is reattached by matching identifiers.
- S1’s rejected items (unattributable retractions, unidentified occurrences) come from that same S1 run, never from S4 possibilities. Preview packages are outside this slice, and preview evaluation rejects a `snapshot`.
- Structural errors throw at selection: `snapshot` not an object, an omitted list (an empty list is fine, an omitted one is never read as “no gaps”), an entry that is not an object with a string `id`, or anything that is not a plain JSON value. The JSON check runs before canonicalization and deduplication (serialization is not validation): a sparse slot, an extra array member, an accessor, a symbol key, `undefined`, a non-finite number, a lone surrogate, a non-plain object, a cycle or nesting deeper than `MAX_JSON_DEPTH` (32) is rejected. Cycles are found on the current ancestor chain, with the path of both ends; an object shared by separate branches is accepted. Depth counts the statement as level 1 and each nested array or object as one more; the first container past level 32 is reported with its path, and nothing deeper is visited, so very deep input cannot overflow the stack.

**Cells** (§1.5). One per declared source, for (query record type, evaluation subject, source):

| Current statements for the cell | Status |
|---|---|
| Any affecting `Incomplete` | `Incomplete` |
| Otherwise any affecting `Unknown` or malformed | `Unknown` (malformed adds `Invalid`) |
| Otherwise a fully scoped `Complete` naming it | `Complete` |
| Otherwise (no statement, or only statements for other cells) | `Absent` |

A statement *affects* a cell unless a stated, well-formed dimension excludes it. A `Complete` beside an affecting statement, or beside a missing correction/retraction target in that source, is traced as `ContradictoryAttestation`; a `Complete` with an unstated dimension establishes nothing (`InsufficientlyScopedStatement`). Statements for another snapshot are `notCurrent` and ignored. Every non-`Complete` cell is a **relevant** gap (`InsufficientEvidence`), `Incomplete`, `Unknown` and `Absent` alike, with its original status kept.

**Failures and rejected items** (§4.1). Each dimension gets a verdict; irrelevant only when one proves it:

| Dimension | Verdict | Proves |
|---|---|---|
| `recordType`, `subject` stated, equal / different | `Matches` / `Differs` | no / **yes** |
| `sources` sharing a declared source | `Overlaps` | no |
| `sources` disjoint, same-source correction rule (`demo-policy/same-source-amend@1`) | `Disjoint` | **yes** |
| `sources` disjoint, any other correction rule | `DisjointCorrectionPossible` | no |
| `valueSet`, `episode`, `encounter` stated | `NeverProves` | no |
| omitted or `null` / malformed | `Unstated` / `Malformed` (+`Invalid`) | no |

Causes: a failure `Unavailable`; a stated rejected item `Invalid`; an S1 unattributable retraction its S1 cause (`Missing` or `Invalid`), source stated only; an unidentified occurrence `Invalid`, nothing stated. S1 correction-history defects and proven boundary rejections are not gaps.

**Identity.** Every gap and statement reference is `{ identity, key, label }`. A statement’s identity is its list, original `id` and the SHA-256 of its RFC 8785 bytes; a gap’s identity is a cell’s source, a stated item’s statement identity, an S1 retraction’s `RetractionRef`, or an unidentified occurrence’s kind and input position. `key` is the identity’s own RFC 8785 bytes and never collides; `label` (`cell:s1`, `f1`, `f1#<digest>`, `s2:x60`) is for display and can coincide, e.g. for a failure named `cell:s1`.

**Result.** The envelope used, cells, gaps (cells, then failures, then rejected items; label, then key, within each) with `provenBy`, all dimension checks, malformed members, occurrence counts and the original item; the `relevant` and `irrelevant` reference sets; every received statement with currency and malformed members; `notCurrent`; and diagnostics. Identical duplicate statements merge (counted); the same `id` with different content stays as separate entries, each with its digest in its identity. Members outside the §1.5 format make a statement malformed (a coverage statement then counts as `Unknown`; a failure or rejected item adds `Invalid`); `attestedBy`, `attempt` and `reason` are the only designated metadata. Detached and deep-frozen.

**Clarifications** (contract §4.1), reviewed 2026-10-31: structure versus content, malformed failures and items, unreadable currency, duplicate IDs (with unambiguous identities), unidentified occurrences, the missing-target attestation and source disjointness under the correction rule are accepted; unrecognized members are rejected rather than ignored.

**Not implemented here.** Base results, materiality, cause attribution and the final `Evidence<Boolean>` are the next sections.

## S6: base result (I5, step A)

`experimentalBaseResult` computes the **intermediate base result** of contract §4.2 step A for one query-bound evaluation (“Step A boundary”). It is not an `Evidence<Boolean>`: a provisional `Known` can still become `Unresolved` in step B (materiality), and an `Unresolved` base gets its final causes in step C. Neither step runs, nothing reaches the program executor, and no Need is emitted.

```ts
const s4 = experimentalSelectForQuery({ package: pkg, query: 'q.demo', subject: 'P1', revisions, retractions, contextEncounter, contextEpisode,
  snapshot: { id: 'snap-1', coverage, failures, rejectedItems } });
const b = experimentalBaseResult({ package: pkg, query: 'q.demo', s4 });
// b.stage 'S6', b.step 'A', b.scope 'base-result'
// b.rule 2; b.base { status: 'Known', value: true } (provisional)
// b.supporting [{ revision: { source: 's1', localId: 'r1', revision: '1' } }]; b.refuting []
// b.relevantGaps / b.irrelevantGaps: gap references from the same evaluation
// b.baseCauses []; b.causes 'NoneForKnown'
// b.keys: per S4 key, its role and the three rule 5 columns
// b.notRun ['StepB:Materiality', 'StepC:Causes', 'Evidence', 'Needs']
```

**Ownership.** The input is exactly `{ package, query, s4 }`, as for gap relevance. Classifications (§3.6), possible classes (§3.7) and gaps (§4.1) are all computed internally from that bound S4 result and its recorded snapshot. Classifications, possible classes, gap decisions, payloads or query settings are never accepted. A copied, fabricated, standalone or foreign selection, another query, a selection without a snapshot and a preview package are rejected with `BaseResultConfigurationError`.

**Rules.** *S* and *R* are the `Supporting` and `Refuting` current revisions of **selected** keys (exact revision and variant identity, `RevisionRef` then digest order). *G* is the relevant gaps.

| Rule | When | `base` | `baseCauses` | `causes` |
|---|---|---|---|---|
| 1 | *S* and *R* nonempty | `Unresolved` | `Conflicting` (`AssertionConflict`, refs *S* ∪ *R*) | `Conflict` |
| 2 | *S* only, *G* empty | `Known(true)`, provisional | none | `NoneForKnown` |
| 3 | *R* only, *G* empty | `Known(false)`, provisional | none | `NoneForKnown` |
| 4 | *S* or *R* only, *G* nonempty | `Unresolved` | **none yet** | `DeferredToStepC` |
| 5 | *S* and *R* empty | `Unresolved` | `Missing` (`NoInDomainRecord`), `Inadmissible` (`InadmissibleSeen`), `InsufficientEvidence` (`NonInformativeSeen`), as decided below | `Rule5` |

Gap causes are never base causes. Repeated consistent assertions keep every distinct reference, with no count or weight.

**Rule 5 per key** (the contract's decision table):

| S4 key | Role | In-domain seen | Inadmissible seen | Non-informative seen |
|---|---|---|---|---|
| Selected `NonInformative` | `NonInformative` | yes | no | yes |
| Selected `Unclassified` | `Unclassified` (an unresolved record; never in *S*/*R*) | yes | no | no |
| `Inadmissible` | `InadmissibleCandidate` | yes | yes | no |
| `Unresolved`, S2 key candidate | `UnresolvedCandidate` | yes | no | possible classes ⊆ {`NonInformative`, `excluded`} |
| `Unresolved`, not a candidate | `UnresolvedNotCandidate` | no | no | no |
| `Unresolved` by candidacy only, current revision `Inadmissible` (§2.8) | `CandidacyUnresolvedBesideInadmissible` | yes (potentially in domain) | no (not a confirmed in-domain candidate) | yes: possible classes {`excluded`} |
| `OutOfDomain`, `Retracted`, `NoRecord` | same | no | no | no |

Possible classes are read only for these conditions; materiality is never decided. The §2.8 case is an unresolved candidate with no exception (decided on review, 2026-11-02); its own role keeps the candidacy uncertainty and the mismatch visible, and beside a supporting or refuting record it cannot oppose the base. An `unknown` marker likewise counts as potentially in domain, so it prevents a base `Missing`.

**Result.** Discriminators, rule, provisional `base`, *S*, *R*, relevant and irrelevant gap references (collision-safe identities), `baseCauses`, `causes`, and per key its S4 status, S2 candidacy, role, selected revision or possible classes, and the three columns. Detached and deep-frozen.

**Not implemented here.** Materiality, cause attribution and the final `Evidence<Boolean>` are the next sections; Needs are not implemented.

## S6: materiality of unresolved records (I5, step B)

`experimentalMateriality` computes step A internally and then decides, for every **unresolved record**, whether it could oppose the base (contract §4.2 step B, “Step B boundary”). The result is still intermediate: step C (the cause union and attribution), the final `Evidence<Boolean>` and Needs do not run, and nothing reaches the program executor.

```ts
const m = experimentalMateriality({ package: pkg, query: 'q.demo', s4 });
// m.stage 'S6', m.step 'B', m.scope 'materiality'
// m.stepA: the original step A result, unchanged
// m.row 'KnownTrue'; m.opposingClasses ['Refuting']
// m.records: [{ key: { source: 's1', localId: 'r4' }, kind: 'UnresolvedKey', status: 'Unresolved', role: 'UnresolvedCandidate',
//               possibleClasses: ['Refuting', 'excluded'], material: true, satisfiedBy: ['Refuting'] },
//             { key: { source: 's1', localId: 'r12' }, ..., possibleClasses: ['Supporting', 'excluded'], material: false, satisfiedBy: [], reason: 'NoRefutingPossibility' }]
// m.material / m.immaterial: RecordKey lists; m.after { status: 'Unresolved' }; m.change 'DemotedToUnresolved'
// m.notRun ['StepC:Causes', 'Evidence', 'Needs']
```

**Ownership.** Exactly `{ package, query, s4 }`, as for step A. The base and the possible classes come from that bound evaluation; a base result, materiality decision, possible class, classification, gap, payload or query setting is never accepted. Foreign, copied, standalone, other-query, snapshot-less and preview inputs are rejected with `MaterialityConfigurationError`.

**Unresolved records.** Each S4 `Unresolved` key (`kind: 'UnresolvedKey'`) and each selected key classified `Unclassified` (`kind: 'SelectedUnclassified'`), with the §3.7 possible classes step A read. Nothing is reclassified, and no history is resolved.

| Original step A base | `row` | Material when possible classes include | `after` |
|---|---|---|---|
| `Known(true)` | `KnownTrue` | `Refuting` | `Unresolved` if any record is material, else unchanged |
| `Known(false)` | `KnownFalse` | `Supporting` | `Unresolved` if any record is material, else unchanged |
| `Unresolved` (rules 1, 4, 5) | `Unresolved` | `Supporting` or `Refuting` | `Unresolved` |

**Original-base rule.** `row` is fixed once from the step A base, and every record is judged against it. A record that demotes `Known(true)` never makes a later record judged against `Unresolved`, so key and input order cannot change any decision. `NonInformative` and `excluded` never make a record material; an `excluded`-only record (the §2.8 case included) is immaterial. Nothing promotes an `Unresolved` base, flips a `Known` value or removes a conflict. A base made `Unresolved` by a gap (rule 4) uses the `Unresolved` row; gap causes are not copied.

**Not implemented here.** The cause union and attribution are the next section; the final `Evidence<Boolean>` and Needs are not implemented.

## S6: cause union and attribution (I5, step C)

`experimentalCauseAttribution` computes steps A and B internally and then, when the status after step B is `Unresolved`, says why: the deduplicated cause set and one attribution entry per distinct origin (contract §4.2 step C, “Step C boundary”). It is still intermediate: no `Evidence<Boolean>`, `candidateEvidenceIds` or Need, and nothing reaches the program executor.

```ts
const c = experimentalCauseAttribution({ package: pkg, query: 'q.demo', s4 });
// c.stage 'S6', c.step 'C', c.scope 'cause-attribution'
// c.stepB: the step B result, unchanged (step A inside it); c.status: step B's status, unchanged
// c.aggregation 'Applies' (status Unresolved) or 'NotApplicable' (status Known: no causes, no entries)
// c.causes ['Missing', 'Conflicting', 'Unavailable']                         distinct, Stage A order
// c.attribution: [
//   { cause: 'Missing', stage: 'S3', reason: 'FieldAbsent:encounter', origin: { kind: 'revision', node }, label: 's1/r4@1', id },
//   { cause: 'Conflicting', stage: 'S6', reason: 'AssertionConflict', origin: { kind: 'query' }, refs: [s1/r1@1, s1/r2@1], label: 'query', id },
//   { cause: 'Unavailable', stage: 'gap', reason: 'AcquisitionFailed', origin: { kind: 'gap', gap: <GapId> }, label: 'f1', id } ]
// c.notRun ['Evidence', 'CandidateEvidenceIds', 'Needs']
```

**Ownership.** Exactly `{ package, query, s4 }`, as for steps A and B. Materiality, causes, base or stage results, snapshots and query settings are never accepted. Foreign, copied, standalone, other-query, snapshot-less and preview inputs are rejected with `CauseAttributionConfigurationError`. Gap findings are read from `experimentalGapRelevance` over the same S4 result, and origin causes from the bound S4 keys and `experimentalPossibleClasses`; no evidence is looked up by record ID.

**Sources.** The union of:

| Source | Origin (`origin.kind`, label) | Stage | Reasons |
|---|---|---|---|
| Step A base causes | `query`, `query` (`refs` for rule 1, `keys` for `InadmissibleSeen` / `NonInformativeSeen`) | `S6` | `AssertionConflict`, `NoInDomainRecord`, `InadmissibleSeen`, `NonInformativeSeen` |
| Relevant gap findings | `gap` (structured `GapId`), the gap’s label | `coverage` (cells), `gap` (failures, rejected items, S1 unidentified occurrences and unattributable retractions) | `Cell*`, `AcquisitionFailed`, `ItemRejected` |
| Material record: active S1 defects | `record` (key, defect subject and involved revisions), `s1/r1` | `S1` | the defect reason |
| Material record: each possible current revision or variant | `revision` (exact `NodeRef`), `s1/r1@1` or `s1/r1@1#<digest>` | `S2`, `S3`, `S5` | S2 findings; S3 record findings, including those retained beside a definite mismatch (confirmed on review: they explain the key’s uncertainty, not a separate correction need); each `Unknown` criterion’s findings |
| Material record: context findings | `context` (binding), `context.episode`, the affected revisions of material keys in sorted, deduplicated `refs` (confirmed on review) | `S3` | `ContextUnknown:<binding>` |

**Rules.** Immaterial records, irrelevant gaps and historical S1 defects add nothing. A material record contributes **all** its possible currents, not only the one that made it material. `Conflicting` is never removed and no cause is replaced by a generic one. Step C never changes the step B status or recomputes materiality.

**Identity, deduplication and order.** An entry’s `id` is the RFC 8785 bytes of its cause, stage, reason, structured origin, `refs` and `keys`; only identical entries merge, except that a context finding is one entry per binding, cause and reason. The `label` is derived from the origin (a gap’s is its own label) and is for display only; two entries can share one (a stated rejected item named `unidentified:revision#1` and S1’s own unidentified occurrence #1). Entries are ordered by cause (Stage A order), label, reason, then `id`. The cause set is the distinct causes, so two failures give one `Unavailable` and two entries.

**Not implemented here.** The final `Evidence<Boolean>` is the next section.

## S6: the final `Evidence<Boolean>` (I5)

`experimentalQueryEvidence` computes step C (with steps A and B) and assembles the query's `Evidence<Boolean>` (contract §5.1, “Query evidence boundary”). It emits no Need and does not execute a program. `experimentalQueryDecision` (next section) projects it to a `Decision`.

```ts
const q = experimentalQueryEvidence({ package: pkg, query: 'q.demo', s4 });
// q.stage 'S6', q.scope 'query-evidence'
// q.evidence: { status: 'Known', value: true, supportingEvidenceIds: [NodeRef s1/r1@1],
//               provenance: [{ ref: NodeRef s1/r1@1, occurrences: [{ acquisition: 'a0', sourceRecordRef: 's1:r1' }] }] }
//          or { status: 'Unresolved', causes: ['Missing', 'Conflicting'], candidateEvidenceIds: [NodeRef, …] }
// q.trace: the step C result, unchanged (step B, step A and the cause attribution inside)
// q.notRun ['Needs', 'PredicateProjection', 'ProgramExecution']
```

**Ownership.** Exactly `{ package, query, s4 }`, as for steps A–C. A status, value, cause, attribution, supporting or candidate reference, stage result, snapshot or query setting is never accepted. Foreign, copied, standalone, other-query, snapshot-less and preview inputs are rejected with `QueryEvidenceConfigurationError`.

| Field | Owner |
|---|---|
| `status`, `value` | Step C’s status (step B’s, unchanged) |
| `supportingEvidenceIds` (`Known`) | Step A’s *S* (`true`) or *R* (`false`): definitely selected revisions, never a possible one |
| `provenance` (`Known`) | This evaluation’s own S1 result: the distinct acquisition provenance values of each supporting revision’s occurrences, §5.3 order; an occurrence without provenance gives an explicit `null`, never a manufactured value (decided on review). It says where the evidence came from; the reasoning is in `trace` |
| `causes` (`Unresolved`) | Step C’s cause set, unchanged; the attribution is in `trace` |
| `candidateEvidenceIds` (`Unresolved`) | The membership rule below, over the bound S4 keys |

**Candidate membership** (§5.1), independent of materiality, classification, admissibility and causes:

| Included | Excluded |
|---|---|
| The current revision of a `Selected` key, including `NonInformative` and `Unclassified` ones | `excluded` and `unknown` markers: not identities |
| The current revision of an `Inadmissible` key (definitely inadmissible, in domain) | Out-of-domain possibilities, also within an unresolved key; `OutOfDomain` keys |
| Every possible current revision or variant of an `Unresolved` key whose candidacy is `InDomain` or `Unresolved`, material or not, admissible or not (unresolved candidacy beside a definite mismatch included) | `Retracted` and no-record keys; superseded revisions no longer possible current |
| | S1-unidentified occurrences: no identity (their `Invalid` gap is a cause, not a candidate) |

**Identity.** References are `NodeRef`s (the `RevisionRef`, plus the digest of a variant of a conflicted revision), deduplicated by that structured identity and ordered by (`source`, `localId`, `revision`, digest) as a tuple (§5.3), so `s1/r1@1` precedes `s1/r12@1`. The fixture notation `source/localId@revision[#digest]` is a display projection only: S1 accepts components containing `/`, `@` or `#`, or empty ones, and `s1`/`a@1`@`1` and `s1`/`a`@`1@1` both display as `s1/a@1@1`.

**Relation to the isolated executor.** `experimentalExecuteWithSuppliedQueryResults` takes `SuppliedEvidence`: the same two cases with string IDs in fixture notation, validated against it, and no `provenance`. That API is unchanged. For a one-query program, `experimentalExecuteFromRawRecords` (below) passes this result, with its structured references, to the same evaluator.

**Invariants.** A `Known` status without exactly one nonempty side, or an `Unresolved` status without a cause, throws an engine error; nothing is patched with a default cause or reference.

**Known S1 limitation.** The result reports the current S1 contract, including the EA-083/EA-092 asymmetry (see Limitations). It does not show that S1 captures every underlying conflict, so it must not drive acquisition or conflict resolution yet.

**Not implemented.** Needs (§6.2), acquisition, preview evidence results and program-executor integration.

## S7: the query `Decision`

`experimentalQueryDecision` computes one query's final evidence with `experimentalQueryEvidence` and projects it to a `Decision` (contract §5.2, “Query decision boundary”). It emits no Need, evaluates no program expression or graph and runs no preview.

```ts
const d = experimentalQueryDecision({ package: pkg, query: 'q.demo', s4 });
// d.stage 'S7', d.scope 'query-decision', d.packageId, d.query, d.snapshot
// d.decision: { value: 'True' } | { value: 'False' } | { value: 'Unknown', causes: ['Missing', 'Conflicting'] }
// d.queryEvidence: the experimentalQueryEvidence result, unchanged (evidence, provenance, trace)
// d.notRun ['Needs', 'ProgramExecution']
```

| `Evidence<Boolean>` | `Decision` |
|---|---|
| `Known(true, …)` | `{ value: 'True' }` |
| `Known(false, …)` | `{ value: 'False' }` |
| `Unresolved(causes, …)` | `{ value: 'Unknown', causes }`, the same causes in the same order |

**Representation.** The isolated executor's `DecisionValue`, from the same internal pure projection its `evidenceValue` uses (`src/execute/project.ts`, not exported). Only the status, value and causes are read: candidate counts, supporting references, provenance and attribution never decide it. `Unknown` never becomes `False`, and no `Missing` is added as a fallback. The supporting or candidate references stay in `d.queryEvidence.evidence`; they are not copied.

**Ownership.** Exactly `{ package, query, s4 }`, as for the query evidence. Evidence, a decision, causes, stage results, snapshots and query settings are never accepted. Foreign, copied, standalone, other-query, snapshot-less and preview inputs are rejected with `QueryDecisionConfigurationError`.

**Known S1 limitation.** As for the query evidence: the decision reports the current S1 contract (EA-083/EA-092) and must not drive acquisition or conflict resolution.

**Not implemented.** Needs, preview evidence and acquisition. Program execution over computed evidence is the raw-input execution below (one query only).

## I6 slice: raw-input execution of a program with one or more queries

`experimentalExecuteFromRawRecords` executes a compiled program over the evidence of its EvidenceQueries, each computed from the same raw records (first-program contract §8, “Raw-input execution boundary”). It is part of I6 (program execution and preview, complete as an experimental increment). A one-query program returns the shape below, unchanged; a program with several queries returns the multi-query shape further down.

```ts
const r = experimentalExecuteFromRawRecords(pkg, {
  subject: 'P1', revisions, retractions,
  contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' },
  snapshot: { id: 'snap-1', coverage, failures, rejectedItems },
});
// r.outcome 'Executed', r.scope 'one-query-program-from-raw-records', r.query (from the package), r.snapshot
// r.outputs['q.demo']: { evidence: <the computed Evidence<Boolean>, provenance included>, origin: 'computed' }
// r.outputs['p.demo']: { decision: { value: 'True' }, supportingEvidenceIds: [NodeRef s1/r1@1] }
// r.outputs['f.demo']: { status: …, supportingEvidenceIds | candidateEvidenceIds: [NodeRef, …] }
// r.trace: the I2 program trace; r.queryEvidence: the experimentalQueryEvidence result, unchanged
// r.notRun ['Needs', 'Acquisition', 'Preview', 'MultiQuery']
```

**Scope.** An authentic `CompiledPackage` with one or more EvidenceQueries; none, preview packages and copies throw `RawExecutionConfigurationError`. The input is exactly the runtime part of `experimentalSelectForQuery` (snapshot required), shared by every query. A query ID, supplied results, evidence, decisions, stage results, evidence IDs, identity or token maps, per-query snapshots or contexts, and overrides of authored settings are rejected.

**Errors.** Every expected input or configuration failure throws `RawExecutionConfigurationError`, whichever stage detects it. A stage's own configuration error (query selection, query evidence, or the S3 encounter and episode checks, which validate the caller's context bindings) is wrapped with the same message and the original error as `cause`. Errors of the boundary type pass through unchanged. Any other error, including a stage configuration error that only engine-built input could cause, is an engine defect and propagates as the same object. `experimentalExecutePreviewFromRawRecords` gives the same guarantees with `RawPreviewConfigurationError`, and also wraps `PreviewEvaluationConfigurationError`. A whole-contract hole still runs no stage, so it does not read the context bindings.

**Stable input.** Before any query runs, the runtime input is read once: the snapshot is validated and detached, and every record, retraction and context is copied from its own data properties. Accessors, non-plain prototypes and function values (a function-valued `toJSON` would be called by canonicalization) are rejected with `RawExecutionConfigurationError` without being invoked (one-query programs included); a data member named `toJSON` is ordinary data. Raw-input preview captures its input the same way, in every branch, and throws `RawPreviewConfigurationError`. The copy keeps holes, non-enumerable members, `null` prototypes and cycles, and empties containers deeper than S1’s limit, so S1 rejects the same malformed occurrences with the same reasons. Caller objects are never frozen.

**Several queries.** Each query then runs its own `experimentalSelectForQuery` and `experimentalQueryEvidence` from its own compiled contract (sources, value set, admissibility, criteria), with nothing reused between queries, not even for the same value-set pin. Every query is computed; a configuration error in any query fails the whole call, and an engine error propagates (no partial program, never patient `Unknown`). The evaluator then runs once over a `Map` of all the evidence. The result is discriminated by `scope`:

```ts
// r.scope 'multi-query-program-from-raw-records' (one query: 'one-query-program-from-raw-records', shape above, unchanged)
// r.queries ['qa', 'qb']                       every query ID, code-point order
// r.queryEvidenceResults [<qa result>, <qb result>]  each experimentalQueryEvidence result unchanged: its own query, evidence, provenance, S6 trace
// r.outputs, r.findingAttributes, r.trace, r.snapshot   as for one query; no singular r.query or r.queryEvidence
// r.notRun ['Needs', 'Acquisition', 'Preview']
```

`queryEvidenceResults` is a list, so query IDs such as `__proto__` are ordinary values. When two queries cite the same revision, an expression over both lists it once (structured identity); each query result keeps its own copy and trace. The S6 trace holds the step A, B and C summaries and the attribution, not per-record `establishes`/`refutes` values. The compiler lets queries differ in source scope, value-set pin, `assertionKind` admissibility and criteria; the record type, correction authority rule and episode/encounter rules have one supported value each.

**One evaluator.** S1–S4 run in `experimentalSelectForQuery`, S6 in `experimentalQueryEvidence`, and the program in the I2 evaluator itself (`evaluateProgram`, internal), given that evidence object unchanged. `evidenceValue`, `all`, applicability and Findings behave exactly as in I2; a parity test runs the same packages through both paths. The program subset has no proposal construct, so none is executed.

**Identity.** The evaluator is generic over its reference type (`RefOps`: an identity comparator and a display label). I2 passes fixture-notation strings, compared by their §5.3 tuple as before, so its API and results are unchanged. This entry point passes `NodeRef`s compared by `compareNodes`, so references are deduplicated and ordered by structured identity, digest included. Two references that both display as `s1/a@1@1` stay two references through `evidenceValue`, `all` and the Finding. Labels appear only in trace text. No string conversion or token map exists, and `NodeRef` components are not narrowed to the I2 notation.

**Ownership.** Evidence is computed within the call from the given package object and inputs, per query. Nothing is cached, so interleaved evaluations never share evidence, references or traces.

**Known S1 limitation.** As for the query evidence (EA-083/EA-092): the result must not drive acquisition or conflict resolution.

**Not implemented.** Needs (I7, first-program contract §8 “Needs generation (I7)”), acquisition and conflict resolution. Preview from raw inputs is the next section.

## I6 slice: raw-input preview

`experimentalExecutePreviewFromRawRecords` previews a program with one or more EvidenceQueries, each holed or complete, from raw records (first-program contract §8, “Raw-input preview boundary”). It is part of I6 (program execution and preview, complete as an experimental increment).

```ts
const r = experimentalExecutePreviewFromRawRecords(previewPkg, {
  subject: 'P1', revisions, retractions,
  contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' },
  snapshot: { id: 'snap-1', coverage, failures, rejectedItems },
});
if (r.queryAuthoring === 'Incomplete') {
  // the query has an authoring hole
  // r.outputs['q']:  { marker: { holes: ['H-E'] }, stagesRun: ['S1','S2','S3','S4','S5'] }   (whole-contract hole: stagesRun [])
  // r.previewQuery: the experimentalEvaluatePreviewQuery result of the same inputs, unchanged
  // r.snapshotStatements 'ValidatedNotRead'; r.notRun: missing evidence stages, Classification, PossibleClasses, S6, QueryEvidence, Needs, Acquisition, MultiQuery
} else {
  // 'Complete': the query has no hole, whatever holes the rest of the program has
  // r.outputs['q']:  { evidence: Known | Unresolved (with provenance when Known), origin: 'computed' }
  // r.queryEvidence: the full S6 result, unchanged; r.snapshotStatements 'ReadByS6'
  // r.stagesRun ['S1','S2','S3','S4','S5','S6']; r.notRun ['Needs','Acquisition','MultiQuery']
}
// Both: dependents of any hole keep its marker; r.publication 'Blocked'; r.markers / r.inspectable from the compiler; r.remainingScope
```

With several queries the result has `scope: 'multi-query-program-preview-from-raw-records'` and one entry per query instead of the one-query fields:

```ts
// r.queries:              ['qa', 'qb']   (code-point order)
// r.queryPreviewResults:  [{ query: 'qa', queryAuthoring: 'Complete',   snapshotStatements: 'ReadByS6',         stagesRun: ['S1',…,'S6'], notRun: [], queryEvidence },
//                          { query: 'qb', queryAuthoring: 'Incomplete', snapshotStatements: 'ValidatedNotRead', stagesRun: ['S1',…,'S5'] or [], notRun: [...], previewQuery }]
// r.notRun ['Needs','Acquisition']; outputs, trace, markers, inspectable and publication as above
```

**Several queries.** The input is captured once (below), then each query runs its own branch from its own compiled contract over that one copy: a fresh selection per query, nothing reused. A hole in one query never stops an independent complete query, and an independent Finding stays `True`, `False` or `Unknown` beside another query's hole. The program evaluator runs once with every complete query's evidence and every holed query's stages. Stages and snapshot-statement handling are reported per query, since a mixed program has no single value for either. A configuration error in any query fails the whole call. The one-query result shape is unchanged; only its `remainingScope` text was updated.

**Branch.** Read per query from its compiled contract: no contract hole means `Complete`. Holes elsewhere (applicability, a Finding urgency, another query) never make the query holed, and the branch is never inferred from the evidence: `Unresolved` patient evidence is still `Complete`.

**Supported shapes.** A whole-contract hole (no stage runs; nothing is read), a holed `establishes` or `refutes`, or both (S1–S4 from the query's complete settings, S5 for each complete sibling criterion, a `Marker` per hole slot; nothing classified, no S6 or `Evidence<Boolean>`). Or a complete query (S1–S6 unchanged). Normal compiled packages, copies, relabelled objects, packages with no query, and any caller-supplied query, results, markers, decisions, stage results, token maps or settings throw `RawPreviewConfigurationError`.

**Ownership of a complete query.** The query pipeline accepts only a `CompiledPackage`, and its public entry points still reject every preview package. An internal selection function, `selectForPreviewCompleteQuery` in `bound.ts` (not exported), accepts an authentic `PreviewPackage` and the ID of a query whose compiled contract is complete, rejecting any holed one. It runs the same S1–S4 selection, binds the S4 result to that exact package object and query ID, and records it in a private set. `queryContract`, the contract check shared by S5 and S6, accepts a `PreviewPackage` only with an S4 result from that set bound to the same package and query. A normal, copied or foreign S4 result, or one for another query, leaves the package rejected as before. The bound S4 result never leaves the call. Nothing is relabelled or recompiled, no `CompiledPackage` is fabricated, and S5/S6 code is unchanged apart from passing `s4` to that check.

**Two evaluators, connected.** Holed: the preview-query evaluator runs unchanged, then the one program evaluator (I2's) runs with no query evidence, told which stages ran, so the query's trace entry states them. Complete: the normal S5/S6 pipeline produces the query evidence, which the same program evaluator reads unchanged. Every other output, trace entry and Finding attribute equals isolated preview of the same package with that evidence supplied.

**Authoring incompleteness versus patient uncertainty.** A marker says the program is incomplete; it survives every dependent expression (Kleene `all` never removes it, so `all(False, marker)` is the marker) and any patient input. `Unknown` and `Unresolved` say patient data is insufficient. A Finding whose status reads no hole keeps its evaluated status (`True`, `False` or `Unknown`) when only its urgency is holed.

**Ownership.** The preview-query or query-evidence result is computed inside the call and returned unchanged, so interleaved normal and preview evaluations never share results.

## I7 identity sub-slice: `experimentalNeedIdentity`

**Scope.** The first I7 sub-slice only, implemented experimentally (2026-11-13) from the [identity proposal](../../docs/superpowers/records/pathway-language/need-identity-proposal.md) (section 7 records the implementation). It constructs a contract digest and a structured Need key. It does not decide whether a Need exists, evaluate patient evidence, or create Needs, deferral records, obligations, placeholders or partial keys. I7 remains incomplete.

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

## I7 single-query Need existence and deferral: `experimentalQueryNeed`

**Scope.** The second I7 sub-slice, implemented experimentally on 2026-11-13. It is specified in the [first-program contract](../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md) §8, *Single-query existence and deferral*.
- **Unit:** one explicitly requested complete query of an authentic `CompiledPackage`, evaluated once.
- **Current state only:** an evidence Need is not labelled Opened, Reopened or Satisfied.
- **Not implemented:**
  - program-level backward materiality (G1);
  - `CorrectRecord` / `ResolveConflict` obligations;
  - lifecycle and attempt history;
  - `fulfilled_by`;
  - the scope source's own Need (G5);
  - fulfiller selection, acquisition and dispatch.
- **Obligations:** a missing obligation never means none is required.
- **Causes:** reported exactly as S6 attributes them, with the EA-083/EA-092 limitation. They must not drive acquisition or conflict resolution.
- I7 is still incomplete.

**Input.** Exactly `{ package, query, subject, revisions, retractions, contextEncounter, contextEpisode, snapshot }` (the snapshot is required).
- **Rejected input:** a `PreviewPackage`, a copied or fabricated package, an ID that is not one of the package's EvidenceQueries, and any other field (evidence, stage results, keys, digests, causes, namespaces). Each throws `QueryNeedConfigurationError`.
- **One evaluation:**
  - Each field is read once, and the runtime input is captured once (the raw-execution capture).
  - The key comes from `experimentalNeedIdentity` and the evidence from `experimentalSelectForQuery` + `experimentalQueryEvidence`, both computed inside the call from that one captured input and the same package object and query.
  - There is no cache or lookup across calls.
- **Validation order:** input shape, package kind, capture and snapshot, identity checks, selection and evidence checks, then the outcome.

**Result** (detached, deep-frozen): `{ experimental, query: { package, id }, snapshot, queryEvidence, need, notImplemented }`.
- `queryEvidence` is the unchanged query-evidence result: the evidence plus the S6 trace.
- `need` is one of:

| Evidence | Bindings | `need` |
|---|---|---|
| `Known(true/false)` | well-formed | `{ kind: 'none' }` |
| `Unresolved{causes}` | both `known` | `{ kind: 'evidence', key, causes }` (causes exactly the evidence's, in order) |
| `Unresolved{causes}` | any `unknown` | `{ kind: 'deferred', unresolvedBindings }` (`episode` before `encounter`; no key) |
| any | malformed | `QueryNeedConfigurationError` |

**Tests.**
- **Unit tests** (`src/__tests__/query-need.test.ts`, 11), with expectations from the outcome table and contract §6.3:
  - `Known(true)` and `Known(false)`;
  - rows 1–3: the causes `{Missing, InsufficientEvidence}`, then `{Missing, Unavailable, InsufficientEvidence}`, then `{Conflicting}`, all under one key with no state in it;
  - key changes by contract, namespace, query, subject, episode and encounter;
  - all three deferrals;
  - malformed bindings and rejected fields;
  - copied, fabricated, foreign-query and preview packages;
  - interleaved evaluations of identical query IDs in two packages, and two queries in one package;
  - frozen outputs and unchanged caller inputs.
- **Fixture runner:**
  - **Checked:** over the 124 evaluation fixtures, for each `needs` block:
    - evidence-Need existence (86 Needs; 32 `Known` with none);
    - key components, with the query in the runner's fixed namespace `fixture`;
    - causes;
    - deferrals (6, including case 149);
    - the 7 `needDeferred` trace facts.
  - **Digest mapping:** `d1` and `d-ak1` each map to exactly one computed digest, and to different ones.
  - **Unchecked:** the 62 obligations (60 `CorrectRecord`, 2 `ResolveConflict`), so no `needs` block is reported as passing whole.
- **Fault check** (not committed): 11 injected faults. Each made unit tests fail; the faults caught by fixtures as well are marked:
  - an Unresolved result treated as Known (fixtures too);
  - a deferral reported as no Need (fixtures too);
  - a Need emitted for a Known result (fixtures too);
  - causes dropped, reordered or one removed (fixtures too, each);
  - the snapshot, or the causes, in the key;
  - another query's key;
  - evidence reused by query ID across evaluations (fixtures too);
  - a key emitted for an unresolved binding (fixtures too).

## PPL compiler (I1): `experimentalCompile` and `experimentalCompilePreview`

The first compiler subset, specified by [first-program-implementation-contract.md](../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md) §2, §5, §6 (compile rows), §7 and §8 (I1).

- It takes an **already-parsed JSON value**. Text parsing and duplicate-member detection are outside this subset.
- It **evaluates nothing**. No query runs, and no predicate or finding gets a value.

```ts
import { experimentalCompile, experimentalCompilePreview } from '@prism/pathway-language';

const program = JSON.parse(text);              // e.g. programs/schematic-demo-finding.ppl.json
const r = experimentalCompile(program);
if (r.outcome === 'Compiled') r.package;       // CompiledPackage: complete, ordinary
else r.diagnostics;                            // [{ code, location, hole?, message }]

const p = experimentalCompilePreview(program); // accepts correctly typed holes
if (p.outcome === 'PreviewPackage') p.package.markers; // [{ output: 'f.alarm.status', holes: [...] }]
```

| Entry point | Complete program | Well-formed, with typed holes | Structural error |
|---|---|---|---|
| `experimentalCompile` | `Compiled` + `CompiledPackage` | `CompileFailure`, `wellFormed: true`, one `UNRESOLVED_AUTHORING_HOLE` per hole (location `…/hole`, `hole` ID), `dependencyEdges` | `CompileFailure`, `wellFormed: false`, structural diagnostics |
| `experimentalCompilePreview` | `PreviewPackage` without markers | `PreviewPackage` with markers, `publication: 'Blocked'` | The same failure, with identical diagnostics |

**Package** (`src/compile/types.ts`). `CompiledPackage` and `PreviewPackage` share `CompiledProgram`, with different `kind` tags, so later code cannot mistake a preview for an executable package.

Every result, including failures, is a **detached, deep-frozen copy**: editing the source after compilation cannot change a package, and mutating a package throws. Every dictionary key is an own data property. So user-chosen identifiers such as `__proto__`, `constructor` or `toString`, as value-set or declaration IDs, survive enumeration and JSON serialization. `CompiledProgram` holds:

- `packageId` and the language and profile versions;
- `applicabilityId`;
- `declarations`: validated, in a deterministic topological order (dependencies first, ties by identifier);
- `references`: citation shapes only;
- `valueSets`: validated with S2’s own `expansionProblem`;
- `dependencyEdges`: `{reader, read, locations}`, deduplicated, with every authoring `ref` pointer kept;
- `holes`: `{id, type, explains, cites, location}`.

Each declaration keeps its source JSON Pointer:

- **Predicate** (with `applicability: true` for the top-level one): `expr`, a tree of `ref`, `evidenceValue`, `all` and `hole`, each node with its location.
- **EvidenceQuery**: `contract` is a whole-contract hole, a validated `explicit-assertion-v0` contract or, in a `PreviewPackage` only, an `explicit-assertion-v0-incomplete` contract.
  - **Complete contract.** It has the record type, sources, value set, authority rule, the recognized admissible rules, `establishes`/`refutes` as `{field, enumType, value}`, and a frozen copy of the authored contract (`source`) for S1–S3 reuse.
  - **Incomplete contract.** It has the same settings. Each criterion is `{kind: 'complete', criterion}` or `{kind: 'hole', hole, location}`, and `disjointness: {status: 'Pending', holes, locations}` (see below).
  - **Typing.** `CompiledPackage` is typed to hold complete contracts only, and `compile` checks this before producing one.
- **Finding**: `status`, `label`, `heading`, an `urgency` hole and `cites`.
- **Recommendation** (provider-assessment-loop R2; contract [R1 §2](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1.md)): see below. Compiled only, never evaluated.

`PreviewPackage` adds `markers` and the inspectable attributes: Finding `<id>.label`, `<id>.heading` and `<id>.cites`; Recommendation `<id>.action`.

**Supported subset.**

- Declarations: `EvidenceReference`, the required applicability `Predicate`, `EvidenceQuery`, `Predicate`, `Finding` and the fixed Education `Recommendation`.
- Program expressions: `ref` (declarations only), `evidenceValue` (in Predicate expressions), n-ary `all` (`all()` is True and is never a default), and typed holes. Holes are allowed only as a whole applicability expression (`Decision`), a whole query contract (`EvidenceSelectionContract<Boolean>`), a whole criterion (`Decision`, below) or a Finding `urgency` (`UrgencyRequirement`).
- Query contracts: exactly the explicit-assertion-v0 structure:
  - `demo-model@0.1` records, authority `demo-policy/same-source-amend@1`;
  - `admissible` episode and encounter recognized by exact shape, with `ctx.episode` / `ctx.encounter` only at those two positions;
  - `assertionKind` as `in` over `AssertionKind`;
  - criteria `eq(c.assertion, AssertionValue.<value>)` only, type-checked. Any other field is `UNSUPPORTED_CONSTRUCT`;
  - `disjoint(establishes, refutes)`, proved for two such equalities. Equal literals give `EXCLUSIVE_BRANCH_OVERLAP`; `UNSUPPORTED_PROOF_FRAGMENT` is kept for any other form but is unreachable under the restriction.
  - **Whole-criterion holes** (case 52). `establishes`, `refutes` or both may be `{"hole": {id, type: "Decision", explains, cites?}}`, replacing the whole criterion.
    - **Type.** `Decision`, the criterion’s type over the bound candidate `c`. The position fixes the binding, so there is no `over` member.
    - **Errors.** A wrong type is `TYPE_MISMATCH`, a missing `explains` is `SOURCE_INVALID`, and a hole inside a criterion is `UNSUPPORTED_CONSTRUCT`.
    - **Validation.** The sibling criterion and every other setting are validated exactly as in a complete contract.
    - **Normal compilation.** Fails, `wellFormed: true`, with one `UNRESOLVED_AUTHORING_HOLE` per hole at `…/<criterion>/hole`.
    - **Preview compilation.** Produces the incomplete contract above. Disjointness is `Pending`: not proved, not an overlap, and no value is assumed for the hole.
    - **Markers.** The query and its dependents are marked with the criterion holes.
    - **Rejection.** Every normal S4–S5 entry point and normal execution still reject the preview package.
    - **Preview evaluation.** `experimentalEvaluatePreviewQuery` (see [S5: preview evaluation](#s5-preview-evaluation-of-whole-criterion-holes-i4)).
- Everything else is rejected with a named code (`UNSUPPORTED_CONSTRUCT`, `UNKNOWN_EXECUTABLE_PROPERTY`, …). There is no general expression evaluator or theorem prover.

**Recommendation (R2, compiler only).** One fixed Education action, exactly as the accepted [R1 contract](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1.md) §2/§4 (owner-approved D-R1-1..7).

- **Members, all required** (no defaults): `action` `{kind: "Education", text, cites?}` (text verbatim); `indication` (a complete Decision expression, `ref`/`all`, or one whole Decision hole); `prerequisites` and `exclusions` (arrays of complete Decision expressions, `[]` valid as an authored statement, or `{"hole": …}` as the whole group); `safety` (`{"policy": "nonclinical-no-safety-checks@0"}`, which declares no checks and is not clinical clearance, or one whole `SafetyRequirement` hole); `review: "clinician_required"`. Optional `cites`, `rationale`.
- **Compiled form.** `indication` is an `Expr`; each group is `{kind: 'elements', elements}` or `{kind: 'hole', hole}`; `safety` is `{kind: 'policy', policy}` or `{kind: 'hole', hole}`. The package ID plus `id` is declaration identity only, never a patient action instance or approval.
- **Applicability binding (D-R1-7).** The compiler adds the edge `<id> → <applicability>` located at `<rec>/indication` to the ordinary `dependencyEdges`; an authored reference to the applicability merges into the same edge.
- **Holes: position before type.** A hole is legal only as the whole `indication`, a whole group or the whole `safety`. Anywhere else (a group element, inside `all`) it is `UNSUPPORTED_CONSTRUCT` at the hole value whatever its type, in both modes. A wrong type in a whole position is `TYPE_MISMATCH` at its `hole` member.
- **Not referenceable.** A `ref` to a Recommendation is `UNSUPPORTED_CONSTRUCT`.
- **Preview markers.** `<id>.indication` (the applicability's holes and the indication's), `<id>.prerequisites`, `<id>.exclusions`, `<id>.baseEligibility` (their union) and `<id>.disposition` (base plus a safety hole). A safety hole never marks base eligibility.
- **Normal evaluation (R4).** `experimentalExecuteWithSuppliedQueryResults`, `experimentalExecuteFromRawRecords` (one or more queries) and `experimentalReevaluateAssessmentTransition` evaluate a complete Recommendation: the local indication and group elements with the program's expression evaluator, the applicability from the same evaluation, then the reducer below. `outputs[<id>]` is the R1 §3 result: `identity` `{package, recommendation}` (declaration identity, never a patient action instance or approval), the compiled `action` verbatim, the reducer's fields. The trace gains `<id>.indication`, `.prerequisites`, `.exclusions` (authored pointers), `.baseEligibility` and `.disposition` (the declaration; names the Stage A row). References stay fixture strings (supplied) or NodeRefs (raw). `try:ppl` lists Recommendations in their own section.
- **Preview evaluation (R5).** `experimentalExecutePreviewWithSuppliedQueryResults` and `experimentalExecutePreviewFromRawRecords` (one or more queries) evaluate Recommendations in a PreviewPackage. A Recommendation with no marked input and an explicit safety policy gives exactly its normal output. Otherwise each component is evaluated where its own inputs are complete (with the reducer's combinators, never a manufactured Decision) and is `{marker: {holes}}` where they are not, per R1 §4: `indication` from the applicability and local indication, each group from its whole-group hole or marked elements, `baseEligibility` from I/P/X, `disposition` from base eligibility plus the safety hole. A decisive value never removes a marker. A safety hole gives `safety: {marker}`, never `NoChecksDeclared`. `unresolvedComponents` lists only unmarked Unknown components. Every evaluated marker is checked against the package's static marker. The trace names the holes and claims no disposition rule or safety statement when a marker prevents it. Zero-query raw execution stays rejected (the R1 sketches preview only through supplied results). Query-bound entry points (selection, preview-query evaluation, Need identity and existence, assessment validation and conversion) evaluate only the named query, which a Recommendation cannot affect.

**Recommendation disposition reducer (R3; also called by normal program evaluation since R4).** `experimentalReduceRecommendation(input, references)` is a pure reducer over already-evaluated, complete Decisions, following [R1 §2–§3](../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1.md):
- **Input:** `applicability`, `indicationLocal`, the `prerequisites` and `exclusions` group elements (each in the `DecisionOutput` shape, no marker; `[]` is an intentional empty group), and `safetyPolicy: 'nonclinical-no-safety-checks@0'`. `references` is `'fixture-ids'` (supplied strings) or `'node-refs'` (structured `NodeRef`s), ordered and deduplicated by identity, never by label.
- **Output:** `I = all(A, I_local)`, `P = all(…)`, `X = any(…)` with their evidence IDs; `baseEligibility = all(I, P, not X)` (value and causes only); `unresolvedComponents`; the ordered disposition rows with reason and `INDICATION_UNRESOLVED`; `selection: NotInChoice`, `safety: NoChecksDeclared`, `reviewRequirement: Clinician`, `finalization: NotSupported`. Detached and deeply frozen.
- **Errors:** missing, extra or malformed members (including markers, sparse or omitted groups, actions and labels) throw `RecommendationReducerConfigurationError`, never Unknown or an empty group.
- `Proposed` is an ActionProposal only: not approved, ordered, delivered or clinically cleared. Called directly, no program runs and no record is read.

**Preview markers** (§7). An output is marked if and only if it contains a hole or references a marked output; its marker is the union of the contributing hole IDs. Output names:

- `<id>` for applicability, Predicate and EvidenceQuery;
- `<id>.status` for a Finding;
- `<id>.urgency` for an urgency hole, which marks only that attribute and never the status;
- `<id>.indication`, `.prerequisites`, `.exclusions`, `.baseEligibility` and `.disposition` for a Recommendation (above).

Markers are computed statically from references, so no Boolean simplification can remove one. They are never patient causes or data requests.

**Mechanical checks, compilation and execution are different things.**

- `programs/check.py` checks JSON, quotations, digests and links without compiling anything.
- This compiler validates and types programs and derives dependencies, but executes nothing.
- I2 (below) executes program expressions over **supplied** query results. I3, S4 and S5 (per-record criteria and classification, key-level possible classes; above) are computed, and S6 too; `experimentalExecuteFromRawRecords` executes a program with one or more complete queries from raw records (I6). `experimentalExecutePreviewFromRawRecords` previews a program with one or more queries, each holed or complete, from raw records (I6). Needs are not generated (I7).

## Isolated program-expression execution (I2)

This runs the compiled program’s expressions: `ref`, `evidenceValue`, n-ary `all`, Predicate outputs, Finding status and attributes, and preview markers, all with explanation traces. **Every EvidenceQuery result is supplied by the caller.** No query runs (S1–S6), no patient record is read, and no Need is generated. **This is not end-to-end clinical evaluation**, and the API names say so.

```ts
import { experimentalCompile, experimentalExecuteWithSuppliedQueryResults } from '@prism/pathway-language';

const c = experimentalCompile(program);                      // must be 'Compiled'
const r = experimentalExecuteWithSuppliedQueryResults(c.package, new Map([
  ['q.demo', { status: 'Known', value: false, supportingEvidenceIds: ['s1/r2@1'] }],  // supplied, not computed
]));
r.outputs['p.demo'];  // { decision: { value: 'False' }, supportingEvidenceIds: ['s1/r2@1'] }
r.outputs['f.demo'];  // { status:   { value: 'False' }, supportingEvidenceIds: ['s1/r2@1'] }
```

| Supplied `q.demo` (schematic program) | `p.demo` | `f.demo` status |
|---|---|---|
| `Known(true, [s1/r1@1])` | `True` [s1/r1@1] | `True` [s1/r1@1] |
| `Known(false, [s1/r2@1])` | `False` [s1/r2@1] | `False` [s1/r2@1]: only this finding is not established |
| `Unresolved{Missing}` | `Unknown(Missing)` | `Unknown(Missing)` |
| *(absent)* | — | `MISSING_QUERY_RESULT`: an input error, never `Unresolved{Missing}` |

**Boundary.**

- `experimentalExecuteWithSuppliedQueryResults` accepts only an I1 `CompiledPackage`. `experimentalExecutePreviewWithSuppliedQueryResults` accepts only a `PreviewPackage`. A package is accepted only if the I1 compiler produced that exact object in this process, as recorded in a private registry, and as the requested kind. Tags, shape and frozenness are not proof of compilation, so frozen fabrications, copies, relabelled packages and compile failures are all rejected.
- Query results are a `Map` keyed by EvidenceQuery ID, so IDs such as `__proto__` are ordinary keys. Each value is the settled `Evidence<Boolean>` fixture shape: `{status: 'Known', value, supportingEvidenceIds}` or `{status: 'Unresolved', causes (nonempty, Stage A causes), candidateEvidenceIds}`. Arrays are validated element by element: an `undefined` element or a sparse-array hole is malformed.

Evidence IDs use the fixture notation `source/localId@revision[#digest]`. This is the representation **this experimental boundary** supports, not a restriction on underlying record identities.
- Input errors are returned together, as `outcome: 'ExecutionInputError'`, never as patient uncertainty:
  - `INVALID_PACKAGE`;
  - `INVALID_QUERY_RESULTS` (not a `Map`);
  - `MISSING_QUERY_RESULT` (every complete query needs one);
  - `UNEXPECTED_QUERY_RESULT` (unknown or non-query ID);
  - `MALFORMED_QUERY_RESULT`;
  - `RESULT_FOR_HOLED_QUERY`: a result can never fill an authoring hole.

**Semantics** (contract §3, §7).

- `evidenceValue`: `Known(true|false, ids)` becomes `True|False` with those supporting IDs, and `Unresolved(C, ids)` becomes `Unknown(C)` with those candidate IDs.
- `all` (n-ary Kleene):
  - any `False` gives `False`, supported by the union of the False operands’ supports;
  - otherwise any `Unknown` gives `Unknown`, with the union of those operands’ causes and candidates;
  - otherwise `True`, supported by every operand;
  - `all()` is `True` with empty support.
- Every operand is evaluated and traced, even after a decisive one.
- IDs are deduplicated and ordered by `(source, localId, revision, digest)`; causes follow Stage A order.
- **Preview:** outputs that depend on a hole are markers (`{marker: {holes}}`), never `Unknown`. A marker survives an otherwise decisive `False`. An urgency hole marks only `urgency`. A holed query, whole-contract or criterion hole, outputs `{marker, stagesRun: []}`; no evidence stage runs in this isolated execution (S1–S4 and the sibling criterion run only in `experimentalEvaluatePreviewQuery`). Unmarked outputs evaluate normally. `publication: 'Blocked'`, the compiler’s `markers` and the `inspectable` attributes are carried through, and the computed markers are cross-checked against the compiler’s static markers.

**Result.** `{outcome: 'Executed', mode, scope: 'program-expressions-with-supplied-query-results', packageId, outputs, findingAttributes, trace}`.

- `outputs` is keyed by declaration ID. A query output is `{evidence, origin: 'supplied'}`, or a marker.
- Each `trace` entry has `output` (`<id>`, or `<id>.status` / `<id>.urgency` for a Finding), the authored `source` field pointer, `result`, `because`, and `steps`. Each step records `source`, `form`, `result`, the outputs, holes or supplied results it `uses`, and `because`.
- Results are detached and deep-frozen, like compiler results. Later edits to the supplied map, the evidence objects or the source never change a completed result.

**GERD preview (PPL-04).** It needs no patient evidence. The outputs are:

- `applicability` is `Marker[H-SCOPE]`;
- `q.pd` is `Marker[H-EVIDENCE]`, with no stage run;
- `p.alarm` is `Marker[H-EVIDENCE]`;
- `f.alarm` status is `Marker[H-EVIDENCE, H-SCOPE]`, and its urgency is `Marker[H-URGENCY]`.

The label, heading and citation stay inspectable, and publication is blocked. No clinical question is answered.

## Running

```bash
npm install --prefix libs/pathway-language
npm run --prefix libs/pathway-language typecheck   # strict, noUncheckedIndexedAccess
npm run --prefix libs/pathway-language build       # tsc → dist/ (gitignored)
npm test --prefix libs/pathway-language            # independent tests + fixture runners (S1/S2/encounter/episode/assertionKind; I1 compile/preview)
```

This package has its own Jest configuration and is not part of the root Jest roots, which require the Docker test stack.

## Tests and fixture coverage

- **`src/__tests__/compile.test.ts`** has 64 independent I1 tests (counting each parameterized case). Programs are built in the test with their own identifiers, and expected codes and pointers are derived from contract §5. They cover:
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
- **`src/__tests__/program-examples.test.ts`** runs the sixteen [first-program examples](../../docs/superpowers/records/pathway-language/programs/README.md). It reports I1 compiler checks, I2 isolated program-expression checks, I2 preview-output checks, raw-input checks, raw-input preview checks, partial query-stage checks, complete-query preview checks, multi-query raw-input checks and multi-query preview checks separately:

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
- **`src/__tests__/fixtures.test.ts`** runs the committed [explicit-assertion-v0 fixtures](../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/README.md) and checks **only** their S1–S4 assertions, S5 `criterion`, `classification` and `possibleClasses` assertions, the preview expectations of preview fixtures, S6 coverage-cell and gap-relevance facts, S6 step A facts, step B `material` facts, step C cause attribution and the final `evidence`, plus one-way implications from downstream expectations. It also checks the S7 `decision`. It never reports a fixture as passing as a whole, because Needs are not computed and no program runs. On the current fixtures it reports:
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

## Interpretations where the contract is silent

These are implementation choices for review. None changes a fixture expectation.

1. **Envelope membership of a key.** A key is in the envelope if any of its occurrences *could* belong: record type and subject each either match or are absent or malformed. A key whose every occurrence definitely mismatches is listed in `outsideEnvelope`.
2. **Edge from an undeterminable-membership revision** (step 2, “treated as undeterminable”):
   - The identity rows apply first: an incomplete or malformed reference, or a cross-key reference.
   - Then the structural facts apply: self-reference, or an absent target (`unknown`).
   - Otherwise the edge is an undeterminable correction edge under step 7. It inherits the membership defect’s cause and reason, so a later retraction of the source does not clear its supersession uncertainty.
3. **A conflicted revision’s variant with undeterminable membership** is a possible content and also adds `excluded`.
4. **Authority input shapes.** An absent `author` is `Missing`. An `author` that is not an object is `Invalid`. A `supersedes` of `null` or a non-object is a malformed reference.
5. **Rejection reason when both subject and record type differ:** `SubjectChanged`.
6. **A retraction whose target key is not in the envelope** is listed in `outsideEnvelope` (“traced only”).

## S2 input rules

Review of 4608f95 settled the three interpretations it listed. They are now specified in contract §2.3 (still a proposed draft), with fixtures EA-093 to EA-100:

1. An absent `concept`, `concept.system` or `concept.code` is `Missing`, with reason `FieldAbsent:<path>`. A present malformed component is `Invalid` (`CodeMalformed`). Findings from different components accumulate.
2. Identifier syntax for the fictional model is as above: nonempty, not whitespace-only, never normalized. Before this, `{system: "demo-cs", code: ""}` was classified `OutOfDomain`, with no candidate and no cause. That treated an empty code as established nonmembership. EA-098a/b and EA-099a/b fail against the earlier code.
3. The expansion is bound by the same syntax and raises `S2ConfigurationError` when it violates it. There is no fixture for this, because the fixture format has no configuration-failure kind; the independent tests cover it.

Remaining notes:

- `KeyCandidacy.causes` is a union, not an S6 result. Under contract §4.2 step C, only a material record’s origin causes are attributed.
- Production code-system syntax is out of scope.

## Encounter check: settled and deferred decisions

Review of b8eb6fe settled these:

1. **EncounterRef syntax** (contract §2.4, cases 105–107): nonempty, not whitespace-only, never trimmed. On a record a violation is `Invalid`; in a known evaluation encounter it is a configuration error. Before this, `encounter: ""` against `Known(N1)` was `DoesNotMatch`. EA-105 and EA-106a/b fail against the earlier rule.
2. **Accumulating record and context findings** within the rule is confirmed.
3. **One snapshot** (contract §2): enforced by the boundary above.

**Since settled:** how several admissibility rules combine, including one rule’s mismatch beside another’s unresolved outcome (contract §2.7; “combined admissibility” above).

## Fork fallback (contract §2.1 step 7)

Step 5 records a fork only when no other defect exists. If that other defect later becomes historical, several heads can remain with no active defect. Example: `s1/r1@1` has two payloads, and the authorized `@2a` and `@2b` both supersede it. Step 7 then records a fork over the remaining heads, with cause `Conflicting` (cases 88–92). The fallback applies only when no defect is active. It is not a general test of whether an active defect “explains” the heads.

## I1 compiler: interpretations where the contract is silent

Each item below is an implementation choice, not an accepted semantic. None changes an example expectation. Review of 3ecd664 accepted items 1, 2 and 4.

Two former items are now settled in the contract:

- `UNDEFINED_REFERENCE` also covers undeclared catalogue fields and enum values (§5).
- Criteria are restricted to `c.assertion` (§2).

1. **A structural failure omits hole diagnostics.** When any structural diagnostic exists, both modes return the same structural diagnostics only, matching the examples’ `sameDiagnostics` rule. The contract does not say whether `UNRESOLVED_AUTHORING_HOLE` should also be listed when holes coexist with a structural error. Smallest counterexample: the GERD program with one `ref` renamed to a missing ID.
2. **Identifier namespaces.** Declaration and EvidenceReference IDs share one namespace; hole IDs have their own, and must also be unique. A duplicate is reported at every occurrence, with `INVALID_DECLARATION_ID` also used for duplicate hole IDs.
3. **“Allowed position”** for an expression form means anywhere in that field’s expression tree. Holes are accepted only as the whole field.
4. **“Smallest JSON Pointer”** for a cycle is compared by Unicode code point.
5. **Declarations with an invalid kind** keep their ID, so references to them add no `UNDEFINED_REFERENCE`.
6. **Citation shapes.** `lines` is a `[first, last]` range, and `quote` keys must fall inside it. Files, digests and quotations are not read.

## I2: decisions (review of 51609c5)

1. **Finding trace naming.** A Finding’s status trace entry is `<id>.status`, and an attribute’s is `<id>.<attribute>`, following the compiler’s marker convention. PPL-01 to PPL-03 now say `f.demo.status`, and the runner asserts those entries like any other.
2. **Known with empty support** is accepted by this isolated typed-result executor. Accepting it does not establish that the evidence-query policy could legitimately produce such a result; under explicit-assertion-v0, S6 never does.
3. **Evidence-ID notation** is this boundary’s supported representation: `source/localId@revision[#64-hex digest]`, with no `/`, `@` or `#` inside a component. It exists so IDs can be ordered by the contract §5.3 tuple. It is not a new restriction on record identities.

## Limitations

- **I2 executes program expressions only, over supplied query results.** It computes no query result (S1–S6), reads no records, evaluates no coverage, and generates no Needs, acquisitions, recommendations or urgency behavior.

- **I1 compiles; I2 executes program expressions only.** No stable serialized IR, manifest, signing or persistence exists. The compiler supports only the first-program subset and one fictional evidence model.

- Evidence stages: S1, S2, S3 (three rules and their per-revision combination), S4 selection, per-record S5 criterion values and classification, and key-level possible classes. Of S6, gap relevance, the step A base result, step B materiality, the step C cause union and attribution and the final `Evidence<Boolean>` exist; S7 projects one query’s evidence to a `Decision`; programs with one or more EvidenceQueries execute from raw records, and programs with one or more queries, each complete or holed, preview from raw records (I6, below); of Needs (I7) only the key and single-query existence/deferral exist (no obligations, lifecycle or program materiality), and there is no acquisition. S5 evaluates only S4 results of query-bound selection for the same compiled package and query (contract §3.5); query-bound selection runs S1–S4 for one query and stops there, so it is not end-to-end evaluation. The S4–S6 consequence of a revision that is `Inadmissible` beside an unresolved rule is unspecified; fixtures EA-119 to EA-124 are partial-stage for that reason.
- The encounter and episode checks each recognize exactly one authored rule shape, and the `assertionKind` check one shape (`in` over pinned codes). They do not evaluate expressions.
- S2 supports only the fixtures’ flat expansion format: no hierarchies, intensional definitions, terminology service, normalization, code-system conversion or version resolution.
- The fixtures assert S2 candidacy for 16 revisions. Variants, `excluded`/`unknown` propagation and configuration errors are covered by the independent tests only.
- One schematic authority rule and one fictional evidence model (`demo-model@0.1`). No clinical definitions.
- The fixtures assert S1 results only for some keys of some fixtures (see coverage above). No fixture asserts the retraction trace; it is covered by the independent tests only.
- **Asymmetry left by the concrete fallback.** With retraction authority missing on one of two heads, a fork recorded at step 5 stays active (EA-083: `Missing`, `Conflicting`). If the fork was suppressed by a now-historical conflict, only `Missing` remains (EA-092), because the fallback requires that no defect be active. Both results are unresolved with the same possible currents. Whether EA-092 should also be `Conflicting` would require a general rule for whether a defect explains multiple heads. That rule is deliberately not defined here. This is a known limitation of the narrow fallback, not an implementation error (review, 2026-10-05). Step C attributes exactly S1’s active defects, so it reproduces both fixtures; it neither hides nor repairs the asymmetry. Matching them shows that step C reports the current S1 contract faithfully, not that S1 captures every underlying conflict. Cause completeness must be revisited before building any behavior driven by causes, such as acquisition or conflict resolution.
