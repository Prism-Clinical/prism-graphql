# AV-A1 — Authoring principles and representative examples

Executor: Claude Opus 5.5 execution session, 2026-12-21, worktree features/feat-ppl-av-a1 (not the reviewer)
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: ea30a9c898fb008150186cf14ca594782d7f098d
Expectations commit: 4e6baef838b31eb41bbc008e438f74be56812fd5
Repair 1: claim base 52adc30deeeaf941ac0d58fe00aa96a93337096d; expectations commit 779abb8993bc9fe33b4bd3020112efef80770dbd ([§ Repair 1](#repair-1))

**Every piece of native text in this artifact is illustrative and non-final.** No tool reads it. The grammar is AV-A2a's work and its spelling is the owner's decision (D-AV-02, `open`). A JSON counterpart that compiles shows that the *JSON* is a supported program. It does not show that the text beside it means the same thing.

**Contents:** [Summary](#executive-summary) · [Given → produced](#given--produced) · [Principles](#1-principles) · [Mental model](#2-the-authors-mental-model) · [Examples](#3-representative-examples) · [Fidelity](#4-semantic-fidelity-review) · [Coverage](#5-construct-coverage) · [Design questions](#6-design-questions) · [Readability](#7-what-a-physician-should-eventually-evaluate) · [Limitations](#8-limitations-found) · [Claims and controls](#claims-by-evidence-class) · [Verification](#verification) · [Repair 1](#repair-1)

## Executive summary

- **14 principles** for native PPL (§ 1), each with a counterexample. For 12 of them the counterexample has a JSON form that the compiler rejects today, and the real diagnostic is shown. Two (readability, author-facing diagnostics) have no compiler diagnostic, and the table says so.
- **A 21-concept glossary** (§ 2), built around one distinction: an *unfinished rule* is the author's to settle; *missing patient information* is a normal result of a finished rule.
- **Nine paired examples** (§ 3). Five are byte-for-byte copies of accepted programs. Four are small labelled derivations, needed for constructs the others do not show. H and I were added by [Repair 1](#repair-1), so that every construct in § 5 has a worked example.
- **All committed predictions held on their first run**, in the submission and in the repair: 5 programs compile, 4 are refused only for their holes and preview correctly, 14 counterexamples are rejected with the predicted code and location, and 4 author mistakes compile silently, as predicted.
- **No new semantic was needed**, so the stop condition does not apply. The slice did find seven places where a mistake or a loss passes the compiler unnoticed (§ 8). The most important is that a Finding that forgets to read `applicability` compiles cleanly. § 1 ends with a table of what the compiler enforces and what a principle only recommends.
- **Nothing is approved here.** D-AV-01 is `proposed` and D-AV-02 is `open`. Recommendations in § 6 are proposals for A2a and A2b.

## Given → produced

- **Given:** the repository at the claim base, AV-A0's inventory, the first-program contract (P1–P8), the Recommendation contract (R1), the R6 and R9 companions and Stage A §§ 2.2–2.3.
- **Produced:** this file and `AV-A1/examples/` (9 `*.ppl.txt`, 9 `*.json`), plus the AV-A1 tracker row and history.
- **Not produced:** grammar, reserved words, parser, new capability, test-case format, UI, usability findings.

The candidate texts were drafted with a throwaway script so that spelling stays uniform across examples. The script is not committed and is not a parser or a proposed formatter. The texts of H and I are edits of the texts of F and B.

## Authority and decisions

| Relied on | For |
|---|---|
| OD-1, OD-2, OD-4, OD-6, OD-9 | Native text for physicians; accepted semantics kept |
| R-SEM-3, R-SEM-4, R-SEM-5, R-SEM-7, R-SEM-8 | No unsupported construct, no default, located diagnostics, declared version, holes never complete |
| P1–P8 ([first-program contract](../../first-program-implementation-contract.md) § 9, approved 2026-10-05) | Expressions, `ctx.`, Finding, references, holes, codes, preview |
| D-R1-1..7 ([R1](../../provider-assessment-loop/artifacts/R1.md)) | Recommendation components, explicit empty groups, applicability binding |
| D-R7-1..4 (**provisional**, [R7](../../provider-assessment-loop/artifacts/R7.md)) | The episode-only rule in example D |

New decisions proposed: none. D-AV-01 and D-AV-02 are not changed or assumed.

## 1. Principles

"Diagnostic" is what the compiler reports today for the JSON form of the counterexample, in both normal and preview mode. The IDs (N1 …) name the checks in the [script](#verification-script). A location is a JSON Pointer; `""` is the whole program.

### 1.1 Executable meaning is explicit

- **Why it matters to the author.** What the program does is what the page says. Nothing acts on the patient's record that the author cannot point to.
- **Prevents.** Reading silence as a rule: "no population stated, so it applies to everyone", or "not affirmed, so denied".
- **Example.** `applicability applicability` / `holds when all()` states unconditional scope on purpose. Refutation is written separately from establishment.
- **Counterexample.** A program with no applicability. **Diagnostic (N1):** `SOURCE_INVALID` at `""`, *missing required property 'applicability'*, plus `UNDEFINED_REFERENCE` at `/nodes/2/status/all/0/ref`, because the Finding reads it. A second one: `establishes` and `refutes` both on `Affirmed`. **Diagnostic (N1b):** `EXCLUSIVE_BRANCH_OVERLAP` at `/nodes/0/contract/obligations/0`.
- **Preserves.** P2 (an empty `all` is authored, never a default); evidence-query contract §§ 3.3–3.4 (failing the positive criterion is not a negative).

### 1.2 One way to write each construct

- **Why.** Two authors writing the same rule produce the same text, and a reader learns one form.
- **Prevents.** Treating a stylistic variant as a different rule, or a different rule as a variant.
- **Example.** `holds when evidence value of q.demo` is the only way to turn evidence into a yes/no/unknown decision.
- **Counterexample.** Skipping that step: `status when all(applicability, q.demo)`. **Diagnostic (N2):** `TYPE_MISMATCH` at `/nodes/2/status/all/1`, *all requires Decision operands, found Evidence&lt;Boolean&gt;*.
- **Limit.** The compiler does not enforce this principle in general. `all(x)` and `x` both compile (X2). A2a decides whether the text offers both ([Q3](#6-design-questions)).
- **Preserves.** P1.

### 1.3 Declarations have stable, author-chosen IDs

- **Why.** Results, citations and saved questions refer to `q.demo`. The author must find the same rule under the same name next month.
- **Prevents.** Confusing two rules with one name, and identity that shifts when a rule is moved or its wording edited.
- **Example.** `predicate p.demo`. Moving it in the file changes nothing.
- **Counterexample.** Two declarations named `p.demo`. **Diagnostic (N3):** `INVALID_DECLARATION_ID` at `/nodes/1/id` and `/nodes/3/id`.
- **Limit.** A consistent rename compiles silently (U3). For an evidence query it also changes the Need key, because the key names the query.
- **Preserves.** P3 (`ctx.` reserved); D-R1-2 (editing text or citations does not change a declaration's identity).

### 1.4 Dependencies are written references, except the one the compiler defines

- **Why.** An author can trace a conclusion to everything it depends on by following names.
- **Prevents.** Hidden influence, and rules that silently read a misspelt name.
- **Example.** `status when all(applicability, p.demo)`.
- **Counterexample.** `status when all(applicability, p.dmeo)`. **Diagnostic (N4):** `UNDEFINED_REFERENCE` at `/nodes/2/status/all/1/ref`.
- **The exception.** Every Recommendation is bound to the program's applicability by the compiler (D-R1-7). The author does not write it, and candidate text should not pretend they did. **A Finding has no such binding**: its author must write `applicability`, and forgetting it compiles silently (U1). See [L1](#8-limitations-found).
- **Preserves.** P5; D-R1-7.

### 1.5 Undecided parts are visible, typed holes

- **Why.** The author can save honest work in progress. Anyone can see what is still undecided and what kind of answer is needed.
- **Prevents.** A blank, a "TODO" or a guess being taken for a rule.
- **Example.** `holds when undecided H-SCOPE : Decision` with `explains "Population and encounter scope …"`.
- **Counterexample.** A hole that does not say what is undecided. **Diagnostic (N5):** `SOURCE_INVALID` at `/applicability/expr/hole`, *missing required property 'explains'*.
- **Preserves.** P6, P8. A program with holes is refused by normal compilation and is always `Blocked` in preview.

### 1.6 No invented clinical defaults

- **Why.** Only the author makes clinical decisions, including the decision that nothing is required.
- **Prevents.** An omitted exclusion list being read as "nothing excludes this patient".
- **Example.** `exclusions none` is a statement. `exclusions undecided H-EDU-EXCLUSIONS : Decision` is an open question. They are never interchangeable.
- **Counterexample.** A Recommendation with no `exclusions` line. **Diagnostic (N6):** `SOURCE_INVALID` at `/nodes/2`, *missing required property 'exclusions'*.
- **Preserves.** R-SEM-4; D-R1-1; Stage A § 6.2.

### 1.7 Readable without JSON expertise

- **Why.** The author is a physician (OD-2). Brackets and pointers are not part of their reasoning.
- **Prevents.** Errors of punctuation, and authors who need an intermediary to say what the rule means.
- **Example.** `record.assertionKind is one of ClinicianDocumented, PatientReport`.
- **Counterexample.** The same rule as `"assertionKind": {"in": ["ClinicianDocumented", "PatientReport"]}` inside a native file.
- **Diagnostic.** None. This is a style principle; the JSON is valid today. No usability claim is made: nobody has tested this text (§ 7).
- **Preserves.** The words still name exactly the authored rule. Readability never removes a mandatory part.

### 1.8 Diagnostics speak the author's language

- **Why.** An author who cannot find the problem cannot fix it, and will ask someone else to (OD-9).
- **Prevents.** Fixing the wrong line, or treating an unfinished rule as a mistake.
- **Example (wish, not behavior).** "Line 41, recommendation r.gerd.small-frequent-meals: say which exclusions apply, or write `exclusions none`. [SOURCE_INVALID]"
- **Counterexample (today's real message, N6).** `SOURCE_INVALID` at `/nodes/2`, *missing required property 'exclusions'*.
- **Diagnostic.** None can exist: this principle is about the diagnostics themselves. The stable code stays the compared value, and the wording is separate (P7).
- **Preserves.** P7; R-SEM-5.

### 1.9 The file declares its language and capability versions

- **Why.** A rule keeps the meaning it had when it was written.
- **Prevents.** An old file being reinterpreted under newer rules.
- **Example.** `language ppl-1` and `capabilities ppl-core-v0` at the top of every file.
- **Counterexample.** `language ppl-2`. **Diagnostic (N9):** `SOURCE_INVALID` at `/ppl/languageVersion`, *unsupported language version (ppl-1 only)*.
- **Preserves.** R-SEM-7. Both versions are part of the query contract digest ([`identity.ts:117-118`](../../../../../../libs/pathway-language/src/identity.ts)).

### 1.10 Unsupported means rejected

- **Why.** The author learns at once that the language cannot say something, and does not find out from a wrong result.
- **Prevents.** A clause that is accepted and then ignored.
- **Example.** Alternatives and urgency cannot be authored today, so candidate text has no form for them other than an urgency hole.
- **Counterexample.** `status when any(applicability, p.demo)`. **Diagnostic (N10):** `UNSUPPORTED_CONSTRUCT` at `/nodes/2/status`. Also `urgency "immediate"`. **Diagnostic (N10b):** `UNSUPPORTED_CONSTRUCT` at `/nodes/2/urgency`, *urgency is supported only as a typed hole*.
- **Preserves.** R-SEM-3; Stage A § 2.2.

### 1.11 Authored rules are separate from patient data

- **Why.** One program is reviewed once and used for many patients.
- **Prevents.** A rule tuned to, or containing, one patient's record.
- **Example.** The query names *kinds* of records. Records, the current episode and the current encounter arrive at evaluation.
- **Counterexample.** A program that carries a `records` list. **Diagnostic (N11):** `UNKNOWN_EXECUTABLE_PROPERTY` at `/records`.
- **Preserves.** First-program contract § 6 (compilation versus evaluation); evidence-query contract §§ 1.4–1.6.

### 1.12 Evidence, interpretation, Findings and Recommendations stay separate

- **Why.** "What was documented", "what it means", "what we report" and "what we propose" are four different clinical judgments, reviewed separately.
- **Prevents.** An action that depends on how a finding is worded, or a finding treated as an order.
- **Example.** `evidence query` → `predicate` → either `finding` or `recommendation`, each reading the predicate.
- **Counterexample.** `indicated when f.demo`. **Diagnostic (N12):** `UNSUPPORTED_CONSTRUCT` at `/nodes/5/indication/ref`, *a Finding ('f.demo') is not referenceable in this subset*.
- **Preserves.** P4; D-R1-2.

### 1.13 Uncertainty has one consistent form

- **Why.** "Unknown" always means unknown, with its reason, wherever it appears.
- **Prevents.** Missing information becoming "no".
- **Example.** `holds when evidence value of q.demo` gives true, false, or unknown with a cause. No extra clause exists.
- **Counterexample.** `holds when evidence value of q.demo, or false if missing`, in JSON `"ifMissing": false` beside `evidenceValue`. **Diagnostic (N13):** `UNKNOWN_EXECUTABLE_PROPERTY` at `/nodes/1/expr/ifMissing`.
- **Preserves.** Evidence-query contract § 4 (complete coverage with no record is `Unresolved{Missing}`, never false); Kleene `all` (P2).

### 1.14 Sources stay attached

- **Why.** A reviewer can go from a rule to the exact passage it came from.
- **Prevents.** A rule whose origin cannot be checked, and a citation mistaken for clinical support.
- **Example.** `evidence reference src.gerd.l85-86` with file, SHA-256, line range and quoted lines; then `cites src.gerd.l85-86`.
- **Counterexample.** `cites src.gerd.l85-87`, which is not declared. **Diagnostic (N14):** `UNDEFINED_REFERENCE` at `/nodes/0/cites/0`.
- **Limit.** The compiler checks that a cited reference exists. It does not open the file or compare the quote, and a program with every citation removed compiles silently (U2).
- **Preserves.** P5 (citations are non-executable); Stage A § 5.

### What the compiler enforces, and what a principle only recommends

A principle is a recommendation to authors and to the language design. It is a rule only where the middle column says so.

| Principle | The compiler rejects | The compiler accepts; only the author, a reviewer or a later tool can notice |
|---|---|---|
| 1.1, 1.6 Explicit, no defaults | A missing mandatory part (N1, N6) | A part that is written but wrong |
| 1.2 One form | A query used where a decision is needed (N2) | `all(x)` for `x` (X2); nested groups flattened, or the reverse (T1) |
| 1.4 Written references: **Finding and applicability** | A name that is not declared, or that may not be read (N4, N12, T3b–T3e) | A Finding that does not read `applicability` (U1). **Reading it is this principle's recommendation, not a language rule.** Only a Recommendation is bound to it automatically (D-R1-7). Also a reference to the wrong, but valid, declaration (T3a) or a dropped one (T2) |
| 1.5 Typed holes | A missing ID, type or explanation (N5, T7a) | An explanation that no longer says what is undecided (T7b) |
| 1.10 Unsupported means rejected | Every form outside the subset (N10, N10b) | — |
| 1.14 Sources stay attached: **citations** | A cited ID that is not a declared reference (N14, T6), or `cites` where no owner exists (T4b) | A citation that was never written, was removed (U2, T5), or sits on the wrong owner (T4a); a quote or digest that does not match the file. **Keeping citations is a recommendation. The compiler checks only that what is written resolves** |
| 1.7, 1.8 Readability, diagnostics | — | Everything: no compiler check exists |

## 2. The author's mental model

### 2.1 How the pieces fit

```text
 AUTHOR WRITES (once, reviewed)                         ARRIVES AT EVALUATION (per patient)
 source passage ..cited by.. any declaration            records, current episode and encounter,
 value set ---> evidence query --> predicate            statements of what each source covered
                    |                |  |
   provider assessment (a question)  |  +--> finding          (what the pathway establishes)
                                     +-----> recommendation   (indication, prerequisites, exclusions, safety)
 applicability --(written by the author)--> finding
 applicability --(bound by the compiler)--> recommendation
```

A program asks *evidence queries* of the record. *Predicates* turn the answers into decisions. *Findings* report what is established, and *Recommendations* propose an action for a clinician to review.

### 2.2 Unfinished rule or missing patient information?

| | Unfinished rule (authoring hole) | Missing patient information |
|---|---|---|
| What is unknown | What the author means | What is true of this patient |
| Who can settle it | The author, by editing the program | New or corrected evidence |
| When it shows | At compile time, for every patient | At evaluation, for this patient |
| What the author sees | `UNRESOLVED_AUTHORING_HOLE`; in preview, a marker naming the hole | The program compiles; the result is unknown with a cause, such as `Missing` |
| Is the program finished | No. It is `Blocked` | Yes. This is a correct result |
| Can a provider's answer settle it | **Never** | Sometimes, as new evidence that is then evaluated |
| Example | B: `undecided H-EVIDENCE` | A, evaluated with no matching record |

Both can occur together: a preview can show a marker in one place and `Unknown(Missing)` in another (PPL-08b shows the same with `Conflicting`). A marker is never converted into an unknown, and a hole never generates a question to a provider.

### 2.3 Glossary

"Unavailable" means what happens when the information the concept needs is not there.

| Concept | The author supplies | The engine determines | May refer to | When information is unavailable | Limits today |
|---|---|---|---|---|---|
| **Program and package** | Versions, a package ID, a state, an optional nonclinical label | Whether the program compiles, and the dependency order | Everything declared inside it; no other package | Omitted package or version: error | `state`, `nonclinical` and the source status are checked for type only and not carried into the compiled program. Compiling is not clinical approval |
| **Applicability** | For whom the whole program applies: a decision, or a hole | True, false or unknown for this patient | Predicates | Unknown applicability makes a Finding that reads it unknown, unless another part is already false. A Recommendation becomes unresolved unless something else decides it | Cannot read a query directly. Must be read explicitly by each Finding |
| **Evidence query** | One yes/no question of the record, and the full contract for answering it | Known true, known false, or unresolved with causes | A value set; the current episode and encounter | Unresolved with its causes. Never false because nothing was found | One answer type (yes/no), one subject (the patient), one policy |
| **Record model** | The name of a published record type | Which records are well formed | Nothing | A missing field gives `Missing`; a malformed one gives `Invalid` | One fictional model, `demo-model/DemoAssessment@0.1` |
| **Evidence sources** | The finite list of sources to read | Whether each was completely covered | Source IDs only | A source not covered gives `InsufficientEvidence`; a failed retrieval gives `Unavailable` | IDs are free text. A misspelt source is not detected at compile time |
| **Value set** | A pinned ID, its codes, and the code systems it covers | Whether a record's code is in the set, by exact match | Nothing | A code from a system not covered gives `Unavailable`, not "no match" | Written out in full in the program. No terminology server, hierarchy or synonyms |
| **Establishing and refuting evidence** | Two separate criteria: what counts as yes and what counts as no | Which records support, refute or say nothing | The record's `assertion` | A record that meets neither criterion adds nothing | One form: `assertion` equals one of three values. The two may not overlap |
| **Admissibility** | Which records may count: episode, encounter and kind of assertion | Whether each candidate is admissible | The current episode and encounter | If the only evidence is inadmissible: unresolved with `Inadmissible` | Exactly three rules, all mandatory. No time window |
| **Episode and encounter scope** | Same episode always; then same encounter, or any encounter | Whether each record matches | `ctx.episode`, `ctx.encounter` | An unknown current encounter leaves a same-encounter query unresolved. An any-encounter query does not read it | Any-encounter scope has no "latest wins": disagreeing visits are `Conflicting` (D-R7-4, provisional) |
| **Predicate** | A decision over evidence or other predicates | True, false or unknown with causes | Queries (through *evidence value of*), predicates, applicability | Unknown, with the query's causes | `all` only. No authored "any" or "not" |
| **Finding** | A decision-valued status, a label, optional heading and citations | The status | Predicates and applicability | Unknown status, with causes | Nothing may refer to it. Urgency can only be a hole. It is not an order |
| **Recommendation** | An action, indication, prerequisites, exclusions, safety and review requirement | One of not applicable, withheld, unresolved, proposed, with a reason | Predicates and applicability | Unresolved, unless a known part already decides | One kind, `Education`, with fixed text. Nothing may refer to it. Always needs clinician review |
| **Indication** | Who the action is for | The effective indication: applicability **and** the authored part | Predicates and applicability | Unknown indication cannot be proposed | No diagnosis derivation or treatment history (R1-G1), so "first-line" cannot be expressed |
| **Prerequisites** | What must all hold first, or explicitly none | True only if every one holds; none is true | Same | Unknown never counts as met | A known-false prerequisite gives not applicable |
| **Exclusions** | What rules the action out, or explicitly none | True if **any one** holds; none is false | Same | Unknown is never treated as cleared | The "any" is built in. The author lists conditions and does not write "any" |
| **Safety declaration** | One named policy statement, or a hole | Nothing: no check is run | One policy name | Omitted: error | Only `nonclinical-no-safety-checks@0`. It says no checks are declared. It is **not** clearance |
| **Provider assessment descriptor** | The exact question, and what each answer records | Whether a request may be issued and an answer accepted | Its own query (it is written inside it) | See § 2.4 | One answer type; one code in the value set; `ClinicianDocumented` must be admissible. No holes inside it |
| **Source reference and citation** | File, digest, lines and quote; then which declarations cite it | That a cited reference exists | Reference IDs | An undeclared citation is an error | Never affects a result. Quote and file are not checked by the compiler |
| **Authoring hole** | An ID, the expected type, and what is undecided | Which outputs it leaves undetermined | References, as its own citations | Normal compilation refuses; preview marks | Whole positions only: not one item in a list, not inside an assessment |
| **Patient-level uncertainty** | Nothing | Unknown, with causes: `Missing`, `Conflicting`, `Unavailable`, `Invalid`, `Inadmissible`, `InsufficientEvidence` | — | — | Causes are explanatory. They select no remedy |
| **Need for additional evidence** | Nothing | For one finished query: none, evidence needed, or deferred because the episode or encounter is unknown | — | Deferred, not guessed | Experimental and per query. None exists for a Recommendation, and nothing tracks a Need to completion |

### 2.4 From an unresolved query to a provider's answer

An unresolved query does **not** automatically become a question. All of these must be true ([B1](../../provider-assessment-loop/artifacts/B1.md) § 3): the program has no holes; someone explicitly selects that query; it is unresolved; its episode, and its encounter if the rule uses one, are known; and the author wrote an assessment for it. Several queries may be unresolved, and none is chosen for the user.

An answer does **not** set a Finding or approve a Recommendation. An accepted answer becomes a new clinician-documented record in the answer source `s-assess`. The whole program is then evaluated again, with the same admissibility, coverage and conflict rules. If the chart says the opposite, the result is `Conflicting`, not the provider's latest word.

## 3. Representative examples

### 3.1 Labels and outcomes

| | Example (text · JSON) | Status label | Source, blob pinned at the claim base | Normal compile: expected = observed | Preview: expected = observed |
|---|---|---|---|---|---|
| **A** | [text](AV-A1/examples/A-schematic-finding.ppl.txt) · [json](AV-A1/examples/A-schematic-finding.json) | schematic, nonclinical | [`programs/schematic-demo-finding.ppl.json`](../../programs/schematic-demo-finding.ppl.json) `a468d3f3` | Compiled, 0 diagnostics | 0 markers |
| **B** | [text](AV-A1/examples/B-gerd-dysphagia-holes.ppl.txt) · [json](AV-A1/examples/B-gerd-dysphagia-holes.json) | source-grounded, incomplete | [`programs/gerd-progressive-dysphagia.ppl.json`](../../programs/gerd-progressive-dysphagia.ppl.json) `306ec75c` | Refused: 3 × `UNRESOLVED_AUTHORING_HOLE`, well formed | 5 markers, 3 holes |
| **C** | [text](AV-A1/examples/C-gerd-education.ppl.txt) · [json](AV-A1/examples/C-gerd-education.json) | synthetic companion, nonclinical | [`R6/gerd-education.companion.ppl.json`](../../provider-assessment-loop/artifacts/R6/gerd-education.companion.ppl.json) `4220d46f` | Compiled, 0 diagnostics | 0 markers |
| **D** | [text](AV-A1/examples/D-gerd-education-episode-scope.ppl.txt) · [json](AV-A1/examples/D-gerd-education-episode-scope.json) | synthetic companion, nonclinical | [`R9/gerd-education.episode-only.ppl.json`](../../provider-assessment-loop/artifacts/R9/gerd-education.episode-only.ppl.json) `9f720885` | Compiled, 0 diagnostics | 0 markers |
| **E** | [text](AV-A1/examples/E-gerd-education-holes.ppl.txt) · [json](AV-A1/examples/E-gerd-education-holes.json) | source-grounded, incomplete | [`R1/gerd-education.sketch.ppl.json`](../../provider-assessment-loop/artifacts/R1/gerd-education.sketch.ppl.json) `9817a3bd` | Refused: 5 × `UNRESOLVED_AUTHORING_HOLE`, well formed | 6 markers, 5 holes |
| **F** | [text](AV-A1/examples/F-schematic-queries-and-groups.ppl.txt) · [json](AV-A1/examples/F-schematic-queries-and-groups.json) | schematic derivation, nonclinical | [`PPL-07a`](../../programs/examples/PPL-07a.json) `a0c0f86b` plus `r.demo` shaped as in [R1](../../provider-assessment-loop/artifacts/R1.md) § 6.3 | Compiled, 0 diagnostics | 0 markers |
| **G** | [text](AV-A1/examples/G-schematic-criterion-hole.ppl.txt) · [json](AV-A1/examples/G-schematic-criterion-hole.json) | schematic, nonclinical, incomplete | [`PPL-08a`](../../programs/examples/PPL-08a.json) `f394589d` over A's source | Refused: 1 × `UNRESOLVED_AUTHORING_HOLE`, well formed | 3 markers, 1 hole |
| **H** | [text](AV-A1/examples/H-schematic-nested-all.ppl.txt) · [json](AV-A1/examples/H-schematic-nested-all.json) | schematic derivation, nonclinical | F, with `p.alt` changed (Repair 1) | Compiled, 0 diagnostics | 0 markers |
| **I** | [text](AV-A1/examples/I-gerd-hole-citation.ppl.txt) · [json](AV-A1/examples/I-gerd-hole-citation.json) | derivation of a source-grounded program, incomplete | B, with one citation added to `H-SCOPE` (Repair 1) | Refused: 3 × `UNRESOLVED_AUTHORING_HOLE`, well formed | 5 markers, 3 holes |

- Every preview is a `PreviewPackage` with publication `Blocked`, including those with no holes.
- A to E are byte-identical to their sources. G equals the PPL-08a program. F is new: its package ID and source status are relabelled so it cannot be mistaken for PPL-07a. H and I are relabelled the same way, and differ from F and B only as stated.
- Copies keep the source's relative `file` paths, which resolve from the *original* directory. See [Q6](#6-design-questions).
- The labels answer gap G08 for these files only. They are descriptions, not a taxonomy or a format.

### 3.2 A — a complete program

**Purpose.** Shows the shortest complete chain: evidence query, predicate, Finding. It has no clinical meaning.

```text
language ppl-1
capabilities ppl-core-v0
source status "…"

package schematic.demo-finding
  state Draft
  nonclinical true

value set demo-vs/item-x@1
  covers code systems demo-cs
  includes code item-x from demo-cs

applicability applicability
  holds when all()
  rationale "…"

evidence query q.demo
  subject patient
  output Evidence<Boolean>
  records demo-model/DemoAssessment@0.1
  sources s1, s2
  about value set demo-vs/item-x@1
  corrections by demo-policy/same-source-amend@1
  admit only when
    record.episode is ctx.episode
    record.encounter is ctx.encounter
    record.assertionKind is one of ClinicianDocumented, PatientReport
  policy explicit-assertion-v0
  establishes when record.assertion is AssertionValue.Affirmed
  refutes when record.assertion is AssertionValue.Denied
  require establishes and refutes never overlap
  rationale "…"

predicate p.demo
  holds when evidence value of q.demo

finding f.demo
  status when all(applicability, p.demo)
  label "Schematic finding: demonstration item affirmed (nonclinical)"
```

(`"…"` shortens long prose here only. The file has it in full.)

| JSON | Native candidate | Choice made for illustration |
|---|---|---|
| `/ppl` | `language`, `capabilities`, `source status` | Three header lines, not one |
| `/package` | `package <id>` with `state`, `nonclinical` | `true` is written, not implied by the word |
| `/valueSets/<id>` | `value set <id>`, `covers code systems`, `includes code … from …` | Codes written out in the program |
| `/applicability` | `applicability <id>`, `holds when` | Repeats the ID, so nothing is defaulted |
| `/nodes/0/contract/retrieve` | `records`, `sources`, `about value set` | `retrieve` is not a word the author sees |
| `…/corrections/authority` | `corrections by` | |
| `…/admissible` | `admit only when` and three lines | `record.` replaces the JSON variable `c` |
| `…/policy` | `policy` | |
| `…/establishes`, `…/refutes` | `establishes when`, `refutes when` | `is` for `eq` |
| `…/obligations` | `require establishes and refutes never overlap` | Kept, though only one value is legal |
| `/nodes/1/expr` | `holds when evidence value of` | |
| `/nodes/2/status`, `label` | `status when all(…)`, `label` | |

**Undecided:** whether fixed lines such as `subject patient` may be left out ([Q12](#6-design-questions)); whether `applicability` needs an ID.

### 3.3 B — a source-grounded program with holes

**Purpose.** Shows how an author keeps a real source passage and admits what is not yet decided. No clinical question is answered.

```text
applicability applicability
  holds when undecided H-SCOPE : Decision
    explains "Population and encounter scope in which this alarm applies (…). Not decided."

evidence query q.pd
  subject patient
  output Evidence<Boolean>
  contract undecided H-EVIDENCE : EvidenceSelectionContract<Boolean>
    explains "What establishes presence or explicit absence of progressive dysphagia for this alarm, …"
  cites src.gerd.l85-86
```

| JSON | Native candidate | Choice made for illustration |
|---|---|---|
| `/references/0` | `evidence reference <id>`, `file`, `sha256`, `lines 85 to 86`, `quote line 85 "…"` | One line per quoted line, with its number |
| `…/hole` (id, type, explains) | `undecided <ID> : <type>` then `explains "…"` | The word `undecided`; the type keeps its exact name |
| `/nodes/0/contract/hole` | `contract undecided …` | `contract` appears only when the whole contract is a hole |
| `/nodes/2/heading`, `urgency` | `heading "…"`, `urgency undecided …` | Urgency has no other form |
| `cites` | `cites <id>` | Last line of the declaration |

**Outcome.** Refused at `/applicability/expr/hole`, `/nodes/0/contract/hole` and `/nodes/2/urgency/hole`. In preview: `applicability` [H-SCOPE], `q.pd` and `p.alarm` [H-EVIDENCE], `f.alarm.status` [H-EVIDENCE, H-SCOPE], `f.alarm.urgency` [H-URGENCY]. The label and heading stay visible.

**Undecided:** whether physicians should see type names such as `EvidenceSelectionContract<Boolean>` ([Q7](#6-design-questions)).

### 3.4 C — a complete Education Recommendation

**Purpose.** Shows every Recommendation part, a provider assessment and two citations. Its conditions are trial assumptions listed in [R6/mapping.md](../../provider-assessment-loop/artifacts/R6/mapping.md), not clinical rules.

```text
recommendation r.gerd.small-frequent-meals
  action Education
    text "Eat smaller, more frequent meals (4-6 small meals vs 3 large meals)"
    cites src.gerd.l104-110
  indicated when p.gerd.clinician-reported
  prerequisites none
  exclusions none
  safety policy nonclinical-no-safety-checks@0
  review clinician_required
```

| JSON | Native candidate | Choice made for illustration |
|---|---|---|
| `/nodes/2/action` | `action Education` with `text` and its own `cites` | The action's citation stays separate from the declaration's |
| `/nodes/2/indication` | `indicated when` | Applicability is not shown, because the compiler adds it (D-R1-7) |
| `/nodes/2/prerequisites: []`, `exclusions: []` | `none` | An explicit word for an explicit empty list |
| `/nodes/2/safety/policy`, `review` | `safety policy …`, `review clinician_required` | Exact policy name kept, because it says *no* checks |
| `/nodes/0/assessment` | `provider assessment` with `prompt`, `answer type`, `answer affirmed means …`, `answer denied means …` | The mapping is written out, though only one is legal |

**Undecided:** how the text shows that applicability also applies ([Q4](#6-design-questions)); how a long prompt is written without changing it ([Q5](#6-design-questions)).

### 3.5 D — episode scope

**Purpose.** Shows the only difference between "this visit" and "any visit in this episode". D's text differs from C's by one rule:

```diff
-    record.encounter is ctx.encounter
+    record.encounter is not checked (any encounter in the episode)
```

- **JSON.** `/nodes/0/contract/admissible/encounter` is `{"anyInEpisode": true}`. Everything else, including the package ID, equals C.
- **Illustrative choice.** "Not checked" is the literal meaning: neither the record's nor the current encounter is read (evidence-query contract § 2.4). The words in brackets are the JSON member's name in English. They are slightly narrower than the rule, because a record with *no* encounter is admitted too.
- **Kept mismatch.** The prompt still says "In this pregnancy episode **and encounter**", and the rationale says both rules are required. [R9/mapping.md](../../provider-assessment-loop/artifacts/R9/mapping.md) § 2 kept this on purpose, and so does this copy. The compiler does not compare wording with rules ([L5](#8-limitations-found)).
- **Undecided:** the spelling of the rule. It is provisional (D-R7-1).

### 3.6 E, F and G — constructs the first four do not show

| Example | Why it is needed | Correspondence and choices | Undecided |
|---|---|---|---|
| **E** | Holes in every Recommendation component. The accepted source model for C | `indicated when undecided …`, `prerequisites undecided …`, `exclusions undecided …`, `safety undecided … : SafetyRequirement`. Its source status predates implementation and still says "not compilable"; it is kept verbatim although the program now previews | How `none` and `undecided` are kept visually distinct |
| **F** | Two queries; nonempty prerequisites and exclusions; an indication of `all()` | `prerequisites p.alt`, `exclusions p.demo`. Commas separate several items. The text does not say that *every* prerequisite must hold but *any* exclusion suffices | Whether the text should say so ([Q4](#6-design-questions)) |
| **G** | One criterion undecided while the rest of the contract is complete; two Findings | `establishes when undecided H-ALT-EST : Decision`. The other lines stay, including the no-overlap line, which cannot be proved until the hole is filled | None beyond Q7 |

F's Recommendation excludes on the same predicate it could be indicated by. It is a compile example with no clinical meaning.

### 3.7 H — a predicate that reads a predicate, in nested groups

**Purpose.** Shows two forms no accepted program uses: an `all` inside an `all`, and one predicate reading another. It has no clinical meaning.

```text
predicate p.demo
  holds when evidence value of q.demo

predicate p.alt
  holds when all(
    p.demo,
    all(
      evidence value of q.alt
    )
  )
```

| JSON | Native candidate | Choice made for illustration |
|---|---|---|
| `/nodes/3/expr/all` | The outer `all(` … `)` | One operand per line, so that each boundary is visible. On one line it reads `all(p.demo, all(evidence value of q.alt))` |
| `/nodes/3/expr/all/0` is `{"ref": "p.demo"}` | `p.demo` | A bare name reads a **predicate**: its decision is used as it is |
| `/nodes/3/expr/all/1` is `{"all": […]}` | The inner `all(` … `)`, second operand of the outer one | Kept although it has one operand |
| `/nodes/3/expr/all/1/all/0` is `{"evidenceValue": {"ref": "q.alt"}}` | `evidence value of q.alt` | These words read an **evidence query** and turn its answer into a decision |

- **The two references are not interchangeable.** `p.demo` in the place of `evidence value of q.demo` is legal. A bare `q.demo` there is `TYPE_MISMATCH` (T3e).
- **Do not flatten.** `all(p.demo, evidence value of q.alt)` compiles too, with the same edges between declarations (T1). The current truth result would be the same, by reading the three-valued `all`. It is still a different source: the compiled expression and the locations differ. Whether an author may write either is Q3. Lowering must keep what was written.
- **What it adds.** One edge, `p.alt → p.demo`. `p.alt` is now true only if `p.demo` is.
- **Side effect of a minimal derivation.** `r.demo` requires `p.alt` and excludes on `p.demo`, so in H it can never be proposed. This follows from reading the rules; H was not evaluated.

**Undecided:** the grouping form, and whether a group of one is allowed ([Q3](#6-design-questions)).

### 3.8 I — a citation that belongs to a hole

**Purpose.** Shows an author recording which passage an *open question* is about, without implying that the passage settles it. The reference is the one B already declares. No clinical question is answered.

```text
applicability applicability
  holds when undecided H-SCOPE : Decision
    explains "Population and encounter scope … Not decided."
    cites src.gerd.l85-86
```

The JSON is `"cites": ["src.gerd.l85-86"]` inside the `hole` object, beside `id`, `type` and `explains`. A citation says where to look. It belongs to exactly one owner:

| Owner | Candidate place | JSON location | Shown in |
|---|---|---|---|
| **The hole** | Under `undecided …`, level with its `explains` | `/applicability/expr/hole/cites` | **I** |
| The applicability declaration | Level with `holds when` | `/applicability/cites` | No example. Moving I's citation there compiles silently (T4a) |
| A query or predicate | Level with `contract` or `holds when` | `/nodes/0/cites`, `/nodes/1/cites` | B, I |
| A Finding | Level with `status when`. In B and I it is the line after the urgency hole's `explains`, one level further out | `/nodes/2/cites` | B, I |
| A Recommendation | Level with `review` | `/nodes/2/cites` | C |
| An action | Under `action Education`, level with `text` | `/nodes/2/action/cites` | C |
| Not a citation: `rationale` and `explains` | Quoted prose, which may mention a passage in words | `/applicability/rationale` | A, C. Nothing checks it |

- **What the compiler keeps.** The preview package keeps the citation in `holes[].cites`, and the `applicability` declaration's own list stays empty. Markers and edges do not change. **Normal compilation shows nothing:** its refusal equals B's, and no diagnostic mentions the citation ([L7](#8-limitations-found)).
- **Undecided:** in this candidate only indentation tells the hole's `cites` from the declaration's. If AV-A2a decides that indentation carries no meaning (the Q1 proposal), this layout is ambiguous and needs another mark ([Q6](#6-design-questions)).

## 4. Semantic fidelity review

**Method.** Each text was compared with its JSON member by member. The script adds a weak mechanical check: every authored value occurs in the text at least as often as in the JSON; prose occurs as a whole quoted string; and the count of `none` equals the count of empty groups. The check does not read position or meaning. Swapping the two criteria in A passes it (control F6), so the manual comparison, and the reviewer's, remain necessary. **Finding a value in the text never shows that the text means the same as the JSON.** For H and I the script also compares the changed declaration line by line with a hand-written form, and every other line with F or B. That catches the flattening and the moved citation that the count misses (T1x, T3y, T4x). It is a comparison of characters, not a parse, and it proves nothing about meaning.

| Item | A | B | C | D | E | F | G | H | I | Where it could be lost |
|---|---|---|---|---|---|---|---|---|---|---|
| Package identity | yes | yes | yes | yes | yes | yes | yes | relabelled | relabelled | C and D share one package ID, as their sources do |
| Declaration identity | yes | yes | yes | yes | yes | yes | yes | yes | yes | |
| Language and capability versions | yes | yes | yes | yes | yes | yes | yes | yes | yes | |
| Applicability dependencies | written | written | compiler-bound | compiler-bound | compiler-bound | both | written | both, as F | written | The text of C to F, and of H, does not show the binding |
| Query contract, record type, sources | yes | hole | yes | yes | — | yes | yes | yes | hole | |
| Pinned value set: ID, codes, covered systems | yes | — | yes | yes | — | yes | yes | yes | — | `covers code systems` looks optional and is not: it separates "not in the set" from "cannot tell" |
| Episode and encounter rules | yes | hole | yes | yes, by one line | — | yes | yes | yes | hole | A shorthand such as "this visit" would hide two rules |
| Assertion kinds | yes | hole | yes | yes | — | yes, differing | yes | yes, differing | hole | |
| Establishing and refuting criteria | yes | hole | yes | yes | — | yes | one hole | yes | hole | "Refutes otherwise" would be wrong |
| Recommendation components | — | — | yes | yes | holes | yes | — | yes | — | |
| Empty or unresolved groups | — | — | `none` | `none` | `undecided` | listed | — | listed | — | |
| Assessment prompt and answers | — | — | verbatim | verbatim | — | — | — | — | — | Any reflowed space changes the descriptor digest |
| Citations | — | yes | yes, two levels | yes | yes | — | — | — | yes, on the hole too | |
| Hole ID, type, explanation | — | yes | — | — | yes | — | yes | — | yes | |
| Wording and precision | yes | yes | yes | yes | yes | yes | yes | yes | yes | `(4-6 small meals vs 3 large meals)`, bullets and quotation marks kept |
| Expression grouping and operand order | yes | yes | yes | yes | — | yes | yes | yes, nested | yes | Flattening passes the compiler and the occurrence count (T1, T1x) |

(— means the construct is absent from the source program.)

**H and I, compared by hand, member by member** (Repair 1). Members not listed are F's or B's unchanged lines, which were compared again with the new JSON.

| JSON member | Value | Text line | Same? |
|---|---|---|---|
| H `/package/id`, `/ppl/sourceStatus` | New labels | `package …nested-all`, `source status "…"` | yes |
| H `/nodes/3/id`, `kind` | `p.alt`, `Predicate` | `predicate p.alt` | yes |
| H `/nodes/3/expr/all` | 2 operands, in order | `holds when all(` … last `)`, two operands separated by one comma | yes |
| H `…/all/0/ref` | `p.demo` | `p.demo`, first operand | yes |
| H `…/all/1/all` | 1 operand | Inner `all(` … `)`, second operand | yes |
| H `…/all/1/all/0/evidenceValue/ref` | `q.alt` | `evidence value of q.alt` | yes |
| H `/nodes/0`–`/nodes/2`, `/nodes/4`, `/nodes/5` | As F | As F | yes |
| I `/package/id`, `/ppl/sourceStatus` | New labels | `package …av-a1-hole-cites`, `source status "…"` | yes |
| I `/applicability/expr/hole/id`, `type` | `H-SCOPE`, `Decision` | `undecided H-SCOPE : Decision` | yes |
| I `…/hole/explains` | As B, to the character | `explains "…"` under the hole | yes |
| I `…/hole/cites/0` | `src.gerd.l85-86` | `cites src.gerd.l85-86` under the hole | yes, if indentation is read as ownership |
| I `/applicability/cites` | Absent | No `cites` level with `holds when` | yes |
| I `/references/0`, `/nodes/0`–`/nodes/2` | As B | As B | yes |

### 4.1 What the author must write, and what the compiler derives

| Mandatory in the source (an omission is an error) | Mandatory, but only one value is legal today | Derived by the compiler (never written) |
|---|---|---|
| Versions; package ID and state; applicability; every ID and kind; sources; value-set ID, codes and covered systems; the encounter rule; assertion kinds; both criteria; Finding status and label; action text; indication; prerequisites; exclusions; hole ID, type and explanation | `language`, `capabilities`; `subject patient`; `output Evidence<Boolean>`; record type; correction authority; policy; episode rule; `disjoint` obligation; `Education`; safety policy; `clinician_required`; `ReportedAssertion` and its two answers | Dependency edges and order; Recommendation → applicability; the effective indication; "every" for prerequisites and "any" for exclusions; markers; digests |

The middle column is where shorthand is tempting. Leaving these lines out would be lossless only while each has one value. When a second value arrives, an omitted line would become a hidden default. The candidates therefore write all of them, at the cost of longer text ([Q12](#6-design-questions)).

### 4.2 Text that affects identity

| Edit | Need key | Contract digest | Descriptor digest |
|---|---|---|---|
| Package ID or query ID | changes | same | same |
| Version, record type, sources, value-set ID, codes or covered systems, any contract rule | changes, through the digest | changes | same |
| Order of sources, codes or assertion kinds | same | same | same |
| Prompt wording, including one space | same | same | changes |
| Label, heading, rationale, citation, declaration order | same | same | same |

Source: [`identity.ts:86-127`](../../../../../../libs/pathway-language/src/identity.ts), B1-P2 and D-R1-2. This was read, not run. No fingerprint exists for the whole program (gap G04), so editing a Recommendation's text changes no digest.

## 5. Construct coverage

Every construct the compiler accepts has a disposition. "Line" is in [`compile.ts`](../../../../../../libs/pathway-language/src/compile/compile.ts) at the claim base. The candidate form is illustrative.

| Construct | Line or contract | Example | JSON location (in that example) | Candidate form | Open question | Owner |
|---|---|---|---|---|---|---|
| Language and capability version | 716-723 | all | `/ppl/*Version` | `language`, `capabilities` | Q9 | A2a |
| Source status | 722 | all | `/ppl/sourceStatus` | `source status "…"` | Q9 | A2a |
| Package: ID, state, nonclinical | 724-732 | all | `/package` | `package`, `state`, `nonclinical` | Q1 | A2a |
| Evidence reference | 828-845 | B | `/references/0` | `evidence reference` | Q6 | A2a |
| Value set | 734-756 | A | `/valueSets/demo-vs~1item-x@1` | `value set` | Q8 | A2a |
| Applicability | 767-776 | A | `/applicability` | `applicability <id>` | Q2 | A2a |
| Evidence query: subject, output | 864-872 | A | `/nodes/0` | `subject`, `output` | Q12 | A2a |
| Record type, sources, value-set pin | 380-396 | A | `/nodes/0/contract/retrieve` | `records`, `sources`, `about value set` | Q8 | A2a |
| Correction authority | 403 | A | `/nodes/0/contract/corrections` | `corrections by` | Q12 | A2a |
| Episode rule | 424 | A | `…/admissible/episode` | `record.episode is ctx.episode` | Q10 | A2a |
| Encounter rule: same encounter | 428 | A | `…/admissible/encounter` | `record.encounter is ctx.encounter` | Q10 | A2a |
| Encounter rule: any in episode | 428; D-R7-1 | D | `…/admissible/encounter` | `record.encounter is not checked (…)` | Q10 | A2a |
| Assertion kinds | 434 | A, F | `…/admissible/assertionKind` | `is one of …` | Q10 | A2a |
| Policy | 409 | A | `…/policy` | `policy` | Q12 | A2a |
| Establishing and refuting criteria | 304-350 | A | `…/establishes`, `…/refutes` | `establishes when`, `refutes when` | Q3 | A2a |
| Disjointness obligation | 456-475 | A | `…/obligations` | `require … never overlap` | Q12 | A2a |
| Provider assessment | 515-585; B1-P1 | C | `/nodes/0/assessment` | `provider assessment` | Q5 | A2a |
| Several queries | first-program § 8 | F | `/nodes/0`, `/nodes/1` | Repeated declarations | none | A2a |
| Predicate | 858-863 | A | `/nodes/1` | `predicate`, `holds when` | Q2 | A2a |
| Expression `ref` | 201-227 | A | `/nodes/2/status/all/0` | The bare ID | Q2 | A2a |
| Expression `evidenceValue` | 229-241 | A | `/nodes/1/expr` | `evidence value of` | Q3 | A2a |
| Expression `all`, with operands | 242-258 | A | `/nodes/2/status` | `all(a, b)` | Q3 | A2a |
| Expression `all`, empty | P2 | A, F | `/applicability/expr` | `all()` | Q3 | A2a |
| `all` nested in `all` | 242-258 | H | `/nodes/3/expr/all/1` | `all(a, all(b))` | Q3 | A2a |
| A predicate reading a predicate | 201-227 | H | `/nodes/3/expr/all/0` | The bare ID | Q2, Q3 | A2a |
| Finding: status, label, heading | 919-939 | A, B | `/nodes/2` | `finding` | Q1 | A2a |
| Finding: urgency hole | 923-932 | B | `/nodes/2/urgency` | `urgency undecided` | Q7 | A2a |
| Recommendation: action | 596-618 | C | `/nodes/2/action` | `action Education` | Q1 | A2a |
| Recommendation: indication | 901 | C, F | `/nodes/2/indication` | `indicated when` | Q4 | A2a |
| Groups: empty | 622-643 | C | `/nodes/2/exclusions` | `none` | Q4 | A2a |
| Groups: nonempty | 622-643 | F | `/nodes/5/prerequisites`, `/exclusions` | Comma-separated list | Q4 | A2a |
| Safety policy, review | 645-660, 905-908 | C | `/nodes/2/safety`, `/review` | `safety policy`, `review` | Q12 | A2a |
| Hole: applicability | 861 | B, E | `/applicability/expr/hole` | `undecided … : Decision` | Q7 | A2a |
| Hole: whole contract | 878-882 | B | `/nodes/0/contract/hole` | `contract undecided` | Q7 | A2a |
| Hole: criterion | 317-320 | G | `/nodes/1/contract/establishes/hole` | `establishes when undecided` | Q7 | A2a |
| Holes: indication, prerequisites, exclusions, safety | 901-904 | E | `/nodes/0/<part>/hole` | `<part> undecided` | Q7 | A2a |
| Hole's own `cites` | 162-181 | I | `/applicability/expr/hole/cites` | `cites` under the hole | Q6, Q7 | A2a |
| `cites` on a declaration or action | 144-160 | B, C | `/nodes/0/cites` | `cites` | Q6 | A2a |
| Rationale | 857 | A, C | `/applicability/rationale` | `rationale "…"` | Q5 | A2a |
| Diagnostics and locations | `compile/types.ts:11-30` | N1–N14 | — | Not program text | Q11 | A2b |
| Normal and preview compilation | 1066-1108 | A–I | — | Requested outside the file | Q11 | A2b |
| Identity-bearing text | `identity.ts:86-127` | C, D | — | § 4.2 | Q13 | A2b |

**Every program construct in the table has a worked example.** The last three rows are not program text: diagnostics are shown by N1–N14, and the other two by the examples named. No tracked `*.ppl.json` program uses nested `all`, a predicate reading a predicate, or a hole's own `cites`; H and I are derivations made to show them ([Repair 1](#repair-1)). **Constructs with no candidate form, because the compiler rejects them:** `any`, `not`, `DerivedValue`, `Choice`, `Need`, `Group`, any action other than Education, urgency values, library calls, and all time or recency rules.

## 6. Design questions

Each recommendation is a **proposal for the owning slice**. None is approved, and none anticipates D-AV-01 or D-AV-02.

| # | Question | Raised by | Proposal for consideration | Owner |
|---|---|---|---|---|
| Q1 | **Declaration spelling and boundaries.** What starts and ends a declaration? Is indentation meaningful, or only a layout habit? | All. The candidates only *look* indentation-based | Meaning should not depend on invisible characters. If indentation is not significant, each part needs an unmistakable first word, and nested parts (a hole's or an action's `cites`) need a visible end or a different word (I, C) | A2a |
| Q2 | **Identifiers and references.** Which characters may an ID contain? How is `src.gerd.l85-86` told from a subtraction, or an ID from a keyword? Does applicability need an authored ID? | B (hyphens and dots); A (`applicability applicability`); X3 (another ID compiles) | Keep existing IDs unchanged. Decide the applicability ID explicitly, because a fixed one would reject programs that compile today. Note that the compiler accepts IDs containing spaces | A2a |
| Q3 | **Expression grouping.** `all(a, b)` or `a and b`? Is `all(a)` allowed as well as `a`? Is `all()` clear to a physician? May groups be nested, and may a tool flatten them? | A, F, H, X2, T1 | Function form with parentheses: no precedence rule is needed. If `all()` gets a word such as "always", it must stay an authored statement. Keep nesting exactly as written: no rewriting between nested and flat | A2a |
| Q4 | **Groups and the applicability binding.** Should the text say that every prerequisite must hold, that any one exclusion suffices, and that applicability also applies? | C, F | Say it in the fixed wording, not in an author-written operator. Show the binding in tooling, or in a fixed phrase that is not a reference | A2a |
| Q5 | **Strings, quoting and assessment wording.** How is a long prompt or rationale written over several lines? What are the escapes? | C: the prompt is 287 characters on one line, and its spaces affect a digest | Exact strings only, with no silent trimming or reflow. If a multi-line form is offered, define its value to the character | A2a |
| Q6 | **Citation attachment.** Where does a citation go, and how does the text show its owner: hole, declaration or action? What is `file` relative to? Must the author type a 64-character digest? | B, C (the action and the declaration cite separately); I (in this layout only indentation separates the hole's citation from the declaration's; the wrong owner compiles, T4a); copied files whose paths no longer resolve | Keep all three citation levels distinct (hole, declaration, action), by more than invisible characters. Fix the path base. Let a tool compute and check the digest, but keep it in the text | A2a |
| Q7 | **Hole notation.** Is `undecided` clear? Must the author write the type, when the position already fixes it? | B, E, G, I | Keep the ID and explanation mandatory. If the type may be omitted in text, lowering must fill it from the position and nowhere else, so that a *wrong* type still fails | A2a |
| Q8 | **Value-set authoring.** Must every code be typed in the program? Is one unquoted token enough for `demo-vs/item-x@1`? | A, C | Keep ID, codes and covered systems visible in the file, since all three are in the contract digest. Import is a separate capability and is not proposed | A2a |
| Q9 | **Version header.** One line or two? What marks a file as native PPL? Is the source status prose, a comment or a field? | All; gap G09 | Header first, before anything else can be misread. Keep the source status as text, not a comment, or its content is lost | A2a |
| Q10 | **Scope rules.** Are `record.` and `ctx.` acceptable to a physician? How is "any visit in this episode" worded without promising recency? | A, D | Three separate, always-present lines. Avoid "current" and "latest", which the engine cannot honor | A2a |
| Q11 | **Diagnostic positions.** Where does an error about something *missing* point? Which span does a pointer to a parent get? How are two diagnostics with one cause shown? | N1 (two diagnostics, one cause; pointer `""`); N6 (`/nodes/2`, not the missing line) | Point a missing part at the declaration's first line and name the part. Keep the code. Never suppress the second diagnostic | A2b |
| Q12 | **Fixed lines.** May lines with a single legal value be omitted? | A; § 4.1 | Write them all until the owner decides. An omission would need a rule tied to the capability version | A2a, A2b |
| Q13 | **Preservation of identity-bearing text.** How is it shown that lowering keeps every value in § 4.2? What happens to comments, blank lines and member order? | § 4.2, C and D; H (flattening keeps every edge); I (normal compilation never shows a hole's citation) | Canonical JSON equality with the source, plus digest equality. Equality of compiled results alone would miss both. Comments and layout never reach a digest | A2b |

## 7. What a physician should eventually evaluate

No person has read these texts. No usability result exists, and none is implied. The questions below are for later author slices (AV-C1, AV-D3, AV-D4).

- **Restating.** After reading C, can the author say in their own words who would get the advice, and what would stop it?
- **Noticing.** Can they find the one difference between C and D, and say what it changes at the next visit?
- **Unfinished or missing.** Shown B, and separately an unknown result from A, can they say which one is theirs to fix?
- **Asked or answered.** Shown I, do they understand that a citation under `undecided` marks the passage in question, and does not answer it?
- **Groups.** Shown H, can they say which parts belong to the inner group, and which name is another rule rather than a question of the record?
- **None or undecided.** Do they read `exclusions none` as their own statement, not as "nobody has looked"?
- **Every or any.** Do they correctly predict what two prerequisites do, and what two exclusions do?
- **Safety wording.** Does `safety policy nonclinical-no-safety-checks@0` read as "no checks were declared", or as "safe"?
- **Terms.** Which words need explaining: *predicate*, *admit*, *refutes*, *output*, `Evidence<Boolean>`, `ctx`?
- **Repair.** Given a diagnostic, can they correct the text without help?
- **Length.** Do the fixed lines help them, or hide the lines that matter?

## 8. Limitations found

No example needed a semantic the evaluator lacks. These are existing behaviors that the examples exposed. **L1 to L7 are observed; none is changed here.**

| # | Limitation | Evidence | Consequence for authors | Suggested owner |
|---|---|---|---|---|
| L1 | A Finding that does not read `applicability` compiles with no diagnostic, while a Recommendation is bound automatically | U1; P5; D-R1-7 | Two similar-looking declarations behave differently. An author can report a Finding outside the program's scope without noticing | A2a (wording), C1 (guide). A warning would be a new capability: A6 |
| L2 | Removing every citation, or the nonclinical label, compiles with no diagnostic | U2, U4, T5; moving a citation to another owner also compiles (T4a) | Compiling the lowered JSON cannot prove that nothing was lost | A2b (equivalence rule) |
| L3 | `state`, `nonclinical`, `sourceStatus` and rationales are not in the compiled package | `compile/types.ts` (`CompiledProgram`) | Comparing compiled packages would miss their loss. Compare the lowered source | A2b |
| L4 | An assessment compiles on a query whose sources omit the answer source `s-assess` | X1; [B2b](../../provider-assessment-loop/artifacts/B2b.md) § 1 (answers are written only there) | The author can write a question whose accepted answer lies outside the query's evidence. Read from the contract; the loop was not run | A2a (wording), C1; A6 if a check is wanted |
| L5 | Wording is never compared with rules | D's prompt says "and encounter"; R9 mapping § 2 | A prompt can promise a scope the rule does not have | C1 (guide) |
| L6 | Free-text identifiers are not checked against anything | `sources` accepts any distinct strings (`compile.ts:387-391`) | A misspelt source is found only at evaluation, as insufficient evidence | A2a, C1 |
| L7 | A hole's own citation is kept in the preview package (`holes[].cites`) but appears in no diagnostic, marker or `inspectable` entry, and nowhere in the result of normal compilation | I: its normal result equals B's | An author who sees only the refusal is not shown the passage they attached. Equal normal results do not show that a hole's citation was kept | A2b |

Known limits that the examples inherit: one record model, one policy, one action kind, no clock, no recency (G15); no diagnosis derivation or treatment history (R1-G1), so C's "first-line" stays a quotation; episode-only scope is provisional. The library README still contradicts itself on episode-only support (G10). This artifact follows `:34` and `:377`.

## Claims by evidence class

| Claim | Evidence class (SPEC § 5) | Label | Evidence |
|---|---|---|---|
| A, C, D, F and H compile; B, E, G and I are refused only for their holes and preview with the expected markers | Compiler observation | [code] | Script, run at the submission tree |
| N1–N14 give the stated code and location in both modes | Compiler observation | [code] | Script |
| U1–U4 and X1–X4 are accepted | Compiler observation | [code] | Script |
| H's compiled groups, operands, locations and edges, and I's citation owner, are as § 3.7 and § 3.8 say | Compiler observation | [code] | Script, H- and I- checks; faults T1–T7b |
| A–E are byte-identical to accepted programs; F, G, H and I derive as stated | File comparison | [code] | Script |
| The candidate texts keep every authored part | Manual comparison plus a weak mechanical check; line comparison for H and I | [proposed] | § 4. **Not** proof of equivalence |
| Identity table in § 4.2 | Reading of code and contracts, not run | [code], [contract] | `identity.ts:86-127` |
| The glossary matches accepted semantics | Reading of contracts | [contract] | Evidence-query contract §§ 1–4; first-program contract; R1; B1; R7 |
| The texts are readable by a physician | None | [unknown] | No human evidence |
| Principles, forms and recommendations | Proposal | [proposed] | §§ 1, 3, 6 |

## Acceptance accounting

| Case / requirement | Expected | Evidence | Status |
|---|---|---|---|
| AVC-P02: only constructs accepted at `ppl-core-v0` | No diagnostic other than expected holes | § 3.1, script | pass |
| AVC-P02: every example has a compiling JSON counterpart, result recorded | 9 pairs | Script: pairing, normal and preview checks | pass (B, E, G and I compile in preview, the mode they are labelled for) |
| AVC-P02: no time, choice, `any`/`not` or second record model | None used | Same; § 5 list of absent forms | pass |
| R-SEM-4: no default through convenience | Every omission is an error or a hole | §§ 1.1, 1.6, 4.1 | pass for the candidates; A2a must keep it |
| 14 principles, each with a counterexample | 14 | § 1 | pass: 12 with a real diagnostic, 2 stated as having none |
| Glossary concepts | 21 | § 2.3 | pass |
| Coverage disposition for every construct | No row without one, and every program construct names its example (*Required work* 4) | § 5 | pass. At the original submission two rows had no example (finding F1); H and I supply them |
| Questions assigned to A2a or A2b | 11 assigned topics | § 6, Q1–Q13 | pass |

## Controls and faults

The prompt marks fault injection as not applicable. Seven quick edits, made on a scratch copy, tested whether the script can fail at all.

| Control or fault | Expected observation | Observed | Reverted and re-passed? |
|---|---|---|---|
| F1: drop `exclusions none` from C's text | Text check fails | Failed: 1 explicit empty group, not 2 | yes |
| F2: truncate the value-set pin in A's query | Text check fails | **Passed at first.** A rationale that mentions the pin masked the loss. The check was then changed to count outside quoted prose, and it failed as it should | yes |
| F3: drop the encounter line from D's text | Text check fails | Failed | yes |
| F4: change the hole ID in G's JSON | Compile, preview, text and derivation checks fail | 4 failed | yes |
| F5: drop the exclusion's reference in F's text | Text check fails | Failed | yes |
| F6: swap both criteria values in A's text | **Not detected**: position is not checked | Passed, as stated in § 4 | yes |
| F7: write `Denied` in both criteria of A's text | Text check fails | Failed | yes |

The F numbers here are controls, not review findings. Repair 1 added 21 faults that run inside the script; see [R1.4](#r14-verification-and-fault-controls).

## Expected outcomes (committed before execution)

Written before any file under `examples/`, or any counterexample edit, was compiled in this slice.

**What was already known.** AV-A0 observed and recorded the outcomes of the source programs of examples A to E, and `programs/examples/PPL-08a.json` records the expected compile and preview blocks of G. Those rows are regression expectations, not blind predictions. **Fresh predictions** (hand-derived by reading `compile.ts`, not run): example F, every counterexample N1 to N14, and every undetected edit U1 to U4.

| Example | Normal compile | Preview compile |
|---|---|---|
| A | Compiled, 0 diagnostics | PreviewPackage, 0 markers, Blocked |
| B | CompileFailure, wellFormed, 3 × `UNRESOLVED_AUTHORING_HOLE` | PreviewPackage, 5 markers |
| C, D | Compiled, 0 diagnostics | PreviewPackage, 0 markers |
| E | CompileFailure, wellFormed, 5 × `UNRESOLVED_AUTHORING_HOLE` | PreviewPackage, 6 markers |
| F | Compiled, 0 diagnostics, 8 dependency edges | PreviewPackage, 0 markers |
| G | CompileFailure, wellFormed, 1 × `UNRESOLVED_AUTHORING_HOLE` | PreviewPackage, 3 markers |

The exact pointers, hole IDs, edges, markers and diagnostics are the `EXPECT`, `N` and `SILENT` constants below. Everything in `N` is expected to fail identically in normal and preview mode with `wellFormed: false`. Everything in `SILENT` is expected to compile, which shows a mistake that the language does not catch today.

## Verification

Tools: Node v20.20.0, npm 10.8.2, Python 3.12.3. CI uses Node 22 and 24 (G19).

| Command (from the repository root) | Result |
|---|---|
| `npm ci --prefix libs/pathway-language`, then `npm run build --prefix libs/pathway-language` | Both succeeded; outputs untracked |
| The script below, first run, at `4e6baef` | 47 checks, all passed, exit 0 |
| The script as submitted at `48b25c74` | 51 checks, all passed, exit 0 |
| The script below, with Repair 1's additions | 91 checks, all passed, exit 0 ([R1.4](#r14-verification-and-fault-controls)) |
| `python3 docs/superpowers/records/pathway-language/authoring-validation/check-pack.py` | PASS |
| `… check-pack.py --base ea30a9c898fb008150186cf14ca594782d7f098d` | PASS |
| `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | No errors |

**Not run:** the Jest suite, fixture validators and CI (specification-only slice, no code changed); any evaluation of the examples; any parsing of the native text, because no parser exists.

**Changes to the script after the original expectations commit.** The expectation constants (`EXPECT`, `N`, `SILENT`) are unchanged. Two things changed after the first run had passed: the text check was strengthened (control F2), and four exploratory checks were added (X1–X4). The exploratory checks are observations, not predictions.

## Verification script

From the repository root, with `libs/pathway-language` built:

```bash
awk '/^```js av-a1-verify/{f=1;next} /^```/{f=0} f' docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A1.md | node -
```

```js av-a1-verify
// Run from the repository root of any checkout that has libs/pathway-language built.
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = process.cwd();
const { experimentalCompile, experimentalCompilePreview } = require(path.join(root, 'libs/pathway-language/dist/index.js'));
const PL = path.join(root, 'docs/superpowers/records/pathway-language');
const EX = path.join(PL, 'authoring-validation/artifacts/AV-A1/examples');
const read = (p) => fs.readFileSync(p, 'utf8'), json = (p) => JSON.parse(read(p));
const S = 'schematic', APP = 'applicability', Q = 'q.gerd.clinician-reported', PR = 'p.gerd.clinician-reported', R = 'r.gerd.small-frequent-meals';
const PAL = 'provider-assessment-loop/artifacts/';
// EXPECTATIONS (hand-written; committed before the first compile of these files).
// holes: [id, pointer]. edges: reader>read. markers: output:[holes]. src: byte-identical source.
const EDU = [`${PR}>${Q}`, `${R}>${APP}`, `${R}>${PR}`];
const ALL5 = 'H-EDU-EXCLUSIONS,H-EDU-INDICATION,H-EDU-PREREQUISITES,H-EDU-SAFETY,H-SCOPE';
const EXPECT = {
  'A-schematic-finding': { src: 'programs/schematic-demo-finding.ppl.json', holes: [], edges: ['f.demo>applicability', 'f.demo>p.demo', 'p.demo>q.demo'], markers: [] },
  'B-gerd-dysphagia-holes': { src: 'programs/gerd-progressive-dysphagia.ppl.json',
    holes: [['H-SCOPE', '/applicability/expr/hole'], ['H-EVIDENCE', '/nodes/0/contract/hole'], ['H-URGENCY', '/nodes/2/urgency/hole']],
    edges: ['f.alarm>applicability', 'f.alarm>p.alarm', 'p.alarm>q.pd'],
    markers: ['applicability:H-SCOPE', 'f.alarm.status:H-EVIDENCE,H-SCOPE', 'f.alarm.urgency:H-URGENCY', 'p.alarm:H-EVIDENCE', 'q.pd:H-EVIDENCE'] },
  'C-gerd-education': { src: PAL + 'R6/gerd-education.companion.ppl.json', holes: [], edges: EDU, markers: [] },
  'D-gerd-education-episode-scope': { src: PAL + 'R9/gerd-education.episode-only.ppl.json', holes: [], edges: EDU, markers: [] },
  'E-gerd-education-holes': { src: PAL + 'R1/gerd-education.sketch.ppl.json',
    holes: [['H-SCOPE', '/applicability/expr/hole'], ['H-EDU-INDICATION', '/nodes/0/indication/hole'], ['H-EDU-PREREQUISITES', '/nodes/0/prerequisites/hole'], ['H-EDU-EXCLUSIONS', '/nodes/0/exclusions/hole'], ['H-EDU-SAFETY', '/nodes/0/safety/hole']],
    edges: [`${R}>${APP}`],
    markers: ['applicability:H-SCOPE', `${R}.indication:H-EDU-INDICATION,H-SCOPE`, `${R}.prerequisites:H-EDU-PREREQUISITES`, `${R}.exclusions:H-EDU-EXCLUSIONS`,
      `${R}.baseEligibility:H-EDU-EXCLUSIONS,H-EDU-INDICATION,H-EDU-PREREQUISITES,H-SCOPE`, `${R}.disposition:${ALL5}`] },
  'F-schematic-queries-and-groups': { holes: [], markers: [],
    edges: ['f.demo>applicability', 'f.demo>p.alt', 'f.demo>p.demo', 'p.alt>q.alt', 'p.demo>q.demo', 'r.demo>applicability', 'r.demo>p.alt', 'r.demo>p.demo'] },
  'G-schematic-criterion-hole': { holes: [['H-ALT-EST', '/nodes/1/contract/establishes/hole']],
    edges: ['f.both>applicability', 'f.both>p.alt', 'f.both>p.demo', 'f.demo>applicability', 'f.demo>p.demo', 'p.alt>q.alt', 'p.demo>q.demo'],
    markers: ['f.both.status:H-ALT-EST', 'p.alt:H-ALT-EST', 'q.alt:H-ALT-EST'] },
};
// Counterexamples: [id, base example, edit, expected diagnostics "CODE pointer"]. Same result expected in both modes.
const N = [
  ['N1', 'A', (d) => { delete d.applicability; }, ['SOURCE_INVALID ', 'UNDEFINED_REFERENCE /nodes/2/status/all/0/ref']],
  ['N1b', 'A', (d) => { d.nodes[0].contract.refutes.eq[1].enum = 'AssertionValue.Affirmed'; }, ['EXCLUSIVE_BRANCH_OVERLAP /nodes/0/contract/obligations/0']],
  ['N2', 'A', (d) => { d.nodes[2].status.all[1] = { ref: 'q.demo' }; }, ['TYPE_MISMATCH /nodes/2/status/all/1']],
  ['N3', 'A', (d) => { d.nodes.push(structuredClone(d.nodes[1])); }, ['INVALID_DECLARATION_ID /nodes/1/id', 'INVALID_DECLARATION_ID /nodes/3/id']],
  ['N4', 'A', (d) => { d.nodes[2].status.all[1].ref = 'p.dmeo'; }, ['UNDEFINED_REFERENCE /nodes/2/status/all/1/ref']],
  ['N5', 'B', (d) => { delete d.applicability.expr.hole.explains; }, ['SOURCE_INVALID /applicability/expr/hole']],
  ['N6', 'C', (d) => { delete d.nodes[2].exclusions; }, ['SOURCE_INVALID /nodes/2']],
  ['N9', 'A', (d) => { d.ppl.languageVersion = 'ppl-2'; }, ['SOURCE_INVALID /ppl/languageVersion']],
  ['N10', 'A', (d) => { d.nodes[2].status = { any: d.nodes[2].status.all }; }, ['UNSUPPORTED_CONSTRUCT /nodes/2/status']],
  ['N10b', 'A', (d) => { d.nodes[2].urgency = 'immediate'; }, ['UNSUPPORTED_CONSTRUCT /nodes/2/urgency']],
  ['N11', 'A', (d) => { d.records = [{ patient: 'fictional P1', assertion: 'Affirmed' }]; }, ['UNKNOWN_EXECUTABLE_PROPERTY /records']],
  ['N12', 'F', (d) => { d.nodes[5].indication = { ref: 'f.demo' }; }, ['UNSUPPORTED_CONSTRUCT /nodes/5/indication/ref']],
  ['N13', 'A', (d) => { d.nodes[1].expr.ifMissing = false; }, ['UNKNOWN_EXECUTABLE_PROPERTY /nodes/1/expr/ifMissing']],
  ['N14', 'B', (d) => { d.nodes[0].cites = ['src.gerd.l85-87']; }, ['UNDEFINED_REFERENCE /nodes/0/cites/0']],
];
// Edits the compiler does NOT catch: a clean compile is the expected (and instructive) result.
const SILENT = [
  ['U1', 'A', 'a Finding that does not read applicability', (d) => { d.nodes[2].status = { ref: 'p.demo' }; }],
  ['U2', 'C', 'every citation and reference removed', (d) => { delete d.references; for (const n of d.nodes) { delete n.cites; if (n.action) delete n.action.cites; } }],
  ['U3', 'A', 'a declaration renamed consistently', (d) => { d.nodes[1].id = 'p.other'; d.nodes[2].status.all[1].ref = 'p.other'; }],
  ['U4', 'C', 'the nonclinical label removed', (d) => { delete d.package.nonclinical; }],
];
// ---- REPAIR 1 (finding F1): examples H and I. Hand-written; committed before H or I was compiled. ----
// The constants above are the original ones, unchanged. Everything below named H, I, R1 or T is new.
Object.assign(EXPECT, {
  'H-schematic-nested-all': { holes: [], markers: [],
    edges: ['f.demo>applicability', 'f.demo>p.alt', 'f.demo>p.demo', 'p.alt>p.demo', 'p.alt>q.alt', 'p.demo>q.demo', 'r.demo>applicability', 'r.demo>p.alt', 'r.demo>p.demo'] },
  'I-gerd-hole-citation': {
    holes: [['H-SCOPE', '/applicability/expr/hole'], ['H-EVIDENCE', '/nodes/0/contract/hole'], ['H-URGENCY', '/nodes/2/urgency/hole']],
    edges: ['f.alarm>applicability', 'f.alarm>p.alarm', 'p.alarm>q.pd'],
    markers: ['applicability:H-SCOPE', 'f.alarm.status:H-EVIDENCE,H-SCOPE', 'f.alarm.urgency:H-URGENCY', 'p.alarm:H-EVIDENCE', 'q.pd:H-EVIDENCE'] },
});
const CITED = 'src.gerd.l85-86', NEST = '/nodes/3/expr';
const H_EXPR = { all: [{ ref: 'p.demo' }, { all: [{ evidenceValue: { ref: 'q.alt' } }] }] };
const H_COMPILED = { form: 'all', location: NEST, args: [
  { form: 'ref', target: 'p.demo', location: NEST + '/all/0' },
  { form: 'all', location: NEST + '/all/1', args: [
    { form: 'evidenceValue', location: NEST + '/all/1/all/0', arg: { form: 'ref', target: 'q.alt', location: NEST + '/all/1/all/0/evidenceValue' } }] }] };
const H_ORDER = ['applicability', 'q.alt', 'q.demo', 'p.demo', 'p.alt', 'f.demo', 'r.demo'];
const H_TEXT = ['predicate p.alt', '  holds when all(', '    p.demo,', '    all(', '      evidence value of q.alt', '    )', '  )'];
const I_EXPLAINS = 'Population and encounter scope in which this alarm applies (interpretation draft A1, A2; Q14). Not decided.';
const I_HOLE = { id: 'H-SCOPE', type: 'Decision', explains: I_EXPLAINS, cites: [CITED] };
const I_CITES = ['/applicability/expr/hole/cites', '/nodes/0/cites', '/nodes/1/cites', '/nodes/2/cites'].map((p) => `${p}/0 ${CITED}`);
const I_TEXT = ['applicability applicability', '  holds when undecided H-SCOPE : Decision', `    explains "${I_EXPLAINS}"`, `    cites ${CITED}`];
let bad = 0;
const check = (name, f) => { try { const note = f(); console.log(`ok   ${name}${note ? '  ' + note : ''}`); } catch (e) { bad++; console.log(`FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 12).join('\n     ')}`); } };
const sorted = (a) => [...a].sort();
const diags = (r) => sorted(r.diagnostics.map((x) => `${x.code} ${x.location}`));
const edges = (r) => sorted(r.dependencyEdges.map((e) => `${e.reader}>${e.read}`));
const file = (l) => Object.keys(EXPECT).find((k) => k.startsWith(l + '-'));

check(`pairing: ${Object.keys(EXPECT).length} names, each with .json and .ppl.txt, nothing else`, () => {
  assert.deepStrictEqual(fs.readdirSync(EX).sort(), Object.keys(EXPECT).flatMap((k) => [`${k}.json`, `${k}.ppl.txt`]).sort());
});
// Weak information-loss check: each authored value occurs in the text at least as often as in the JSON.
// Prose must occur as a whole quoted string; everything else is counted outside quoted strings, so a
// rationale that happens to mention an identifier cannot mask its loss.
// It does not check position or meaning, and it is not a parser.
function textLoss(src, raw) {
  const text = raw.split('\n').filter((l) => !l.startsWith('--')).join('\n');
  const bare = text.replace(/"(?:\\.|[^"\\])*"/g, '""'), PROSE = ['sourceStatus', 'rationale', 'explains', 'prompt', 'label', 'heading', 'text', 'file', 'quote'];
  const need = new Map(); let none = 0;
  const want = (s) => need.set(s, (need.get(s) ?? 0) + 1);
  (function walk(v, k) {
    if (Array.isArray(v)) { if (k === 'field') return want('record.' + v[1]); if (k === 'prerequisites' || k === 'exclusions') none += v.length === 0; v.forEach((e) => walk(e, k)); }
    else if (v && typeof v === 'object') for (const [kk, e] of Object.entries(v)) { if (k === 'quote') { want('quote line ' + kk); walk(e, k); continue; } if (k === 'valueSets') want(kk); if (k === 'answers') want('answer ' + kk); walk(e, kk); }
    else if (k === 'anyInEpisode') want('record.encounter is not checked');
    else if (k === 'kind') want({ Predicate: '\npredicate |\napplicability ', EvidenceQuery: '\nevidence query ', Finding: '\nfinding ', Recommendation: '\nrecommendation ', EvidenceReference: '\nevidence reference ', Education: 'action Education' }[v]);
    else if (PROSE.includes(k)) want(`"${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`);
    else want(String(v));
  })(src, '');
  const count = (s) => s.split('|\n').reduce((t, one, i) => t + bare.split(i ? '\n' + one : one).length - 1, 0);
  for (const [s, n] of need) { const c = s.startsWith('\n') ? count(s) : (s.startsWith('"') ? text : bare).split(s).length - 1; assert.ok(c >= n, `${JSON.stringify(s)}: ${n} in JSON, ${c} in text`); }
  assert.strictEqual((text.match(/^  (prerequisites|exclusions) none$/gm) ?? []).length, none, 'explicit empty groups');
  return `${need.size} distinct values, ${none} explicit empty group(s)`;
}
for (const [name, x] of Object.entries(EXPECT)) {
  const src = json(path.join(EX, name + '.json'));
  if (x.src) check(`${name}: byte-identical to ${x.src}`, () => assert.ok(fs.readFileSync(path.join(EX, name + '.json')).equals(fs.readFileSync(path.join(PL, x.src)))));
  check(`${name}: normal compile`, () => {
    const r = experimentalCompile(src);
    assert.deepStrictEqual(diags(r), sorted(x.holes.map(([, p]) => `UNRESOLVED_AUTHORING_HOLE ${p}`)));
    assert.deepStrictEqual(sorted(r.diagnostics.map((d) => d.hole)), sorted(x.holes.map(([h]) => h)));
    assert.strictEqual(r.outcome, x.holes.length ? 'CompileFailure' : 'Compiled');
    assert.strictEqual(r.wellFormed, true);
    assert.deepStrictEqual(edges(r.package ?? r), sorted(x.edges));
    return `${r.outcome}, ${r.diagnostics.length} diagnostic(s), wellFormed ${r.wellFormed}`;
  });
  check(`${name}: preview compile`, () => {
    const r = experimentalCompilePreview(src);
    assert.strictEqual(r.outcome, 'PreviewPackage');
    assert.strictEqual(r.package.publication, 'Blocked');
    assert.deepStrictEqual(sorted(r.package.markers.map((m) => `${m.output}:${sorted(m.holes)}`)), sorted(x.markers));
    // The authored hole text survives: ID, type and explanation.
    const authored = []; JSON.stringify(src, (k, v) => { if (k === 'hole') authored.push(`${v.id}|${v.type}|${v.explains}`); return v; });
    assert.deepStrictEqual(sorted(r.package.holes.map((h) => `${h.id}|${h.type}|${h.explains}`)), sorted(authored));
    return `${r.outcome}, ${r.package.markers.length} marker(s), ${r.package.holes.length} hole(s), publication ${r.package.publication}`;
  });
  check(`${name}: every authored value appears in the candidate text`, () => textLoss(src, read(path.join(EX, name + '.ppl.txt'))));
}
check('F is PPL-07a plus r.demo, relabelled', () => {
  const d = json(path.join(EX, file('F') + '.json')), base = json(path.join(PL, EXPECT[file('A')].src));
  base.nodes = json(path.join(PL, 'programs/examples/PPL-07a.json')).program.patch[0].value;
  assert.deepStrictEqual(d.nodes.slice(0, 5), base.nodes);
  assert.deepStrictEqual({ ...d, nodes: 0, package: { ...d.package, id: 0 }, ppl: { ...d.ppl, sourceStatus: 0 } }, { ...base, nodes: 0, package: { ...base.package, id: 0 }, ppl: { ...base.ppl, sourceStatus: 0 } });
});
check('G is the PPL-08a program exactly', () => {
  const base = json(path.join(PL, EXPECT[file('A')].src));
  base.nodes = json(path.join(PL, 'programs/examples/PPL-08a.json')).program.patch[0].value;
  assert.deepStrictEqual(json(path.join(EX, file('G') + '.json')), base);
});
for (const [id, l, edit, want] of N) check(`${id} (on ${l}): rejected`, () => {
  const d = json(path.join(EX, file(l) + '.json')); edit(d);
  for (const f of [experimentalCompile, experimentalCompilePreview]) { const r = f(d); assert.strictEqual(r.outcome, 'CompileFailure'); assert.strictEqual(r.wellFormed, false); assert.deepStrictEqual(diags(r), sorted(want)); }
  return experimentalCompile(d).diagnostics.map((x) => `${x.code} at ${JSON.stringify(x.location)}: ${x.message}`).join(' | ');
});
for (const [id, l, what, edit] of SILENT) check(`${id} (on ${l}): ${what}: compiles with no diagnostic`, () => {
  const d = json(path.join(EX, file(l) + '.json')); edit(d);
  assert.strictEqual(experimentalCompile(d).outcome, 'Compiled');
});
// EXPLORATORY, added after the committed expectations and the first run: not predictions.
const X = [
  ['X1', 'A', 'an assessment on a query whose sources omit s-assess compiles', (d) => { d.nodes[0].assessment = json(path.join(EX, file('C') + '.json')).nodes[0].assessment; }],
  ['X2', 'A', 'all(one operand) and the bare operand both compile: two spellings of one rule', (d) => { d.nodes[1].expr = { all: [d.nodes[1].expr] }; }],
  ['X3', 'A', 'applicability may carry another ID', (d) => { d.applicability.id = 'scope'; d.nodes[2].status.all[0].ref = 'scope'; }],
];
for (const [id, l, what, edit] of X) check(`${id} (on ${l}): ${what}`, () => {
  const d = json(path.join(EX, file(l) + '.json')); edit(d);
  assert.strictEqual(experimentalCompile(d).outcome, 'Compiled');
});
check('X4 (on B): a hole may carry its own cites', () => {
  const d = json(path.join(EX, file('B') + '.json')); d.nodes[0].contract.hole.cites = ['src.gerd.l85-86'];
  assert.deepStrictEqual(experimentalCompilePreview(d).package.holes.find((h) => h.id === 'H-EVIDENCE').cites, ['src.gerd.l85-86']);
});
// ---- REPAIR 1: structural checks of H and I. Each reads positions, not occurrences. ----
const parts = (l) => [json(path.join(EX, file(l) + '.json')), read(path.join(EX, file(l) + '.ppl.txt'))];
const [F_DOC, F_TXT] = parts('F'), [B_DOC, B_TXT] = parts('B');
const built = (r) => { assert.ok(r.package, `no package: ${diags(r)}`); return r.package; };
const byId = (p) => Object.fromEntries(p.declarations.map((d) => [d.id, d]));
const same = assert.deepStrictEqual;
// Every citation in a program, by the place that owns it.
const cited = (v, p = '') => (v && typeof v === 'object' ? Object.entries(v).flatMap(([k, e]) => (k === 'cites' ? e.map((c, i) => `${p}/cites/${i} ${c}`) : cited(e, `${p}/${k}`))) : []);
// The lines of one declaration in a candidate text, and the text without the lines a derivation may change.
const block = (t, first) => { const l = t.split('\n'), i = l.indexOf(first); assert.ok(i >= 0, `no line '${first}'`); return l.slice(i, l.indexOf('', i)); };
const others = (t, first) => { const b = block(t, first).join('\n'); return t.replace(b, '').split('\n').filter((l) => !/^(--|package |source status )/.test(l)); };
const relabelled = (d) => { const c = structuredClone(d); c.package.id = c.ppl.sourceStatus = ''; return c; };
const STRUCT = {
  H: {
    'H-src: p.alt is all(p.demo, all(evidenceValue q.alt)) in the JSON': (d) => same(d.nodes.find((n) => n.id === 'p.alt').expr, H_EXPR),
    'H-cmp: the compiled expression keeps both groups, each operand and its location': (d) => same(byId(built(experimentalCompile(d)))['p.alt'].expr, H_COMPILED),
    'H-edge: p.alt reads exactly p.demo and q.alt, from those places; p.demo is ordered before p.alt': (d) => {
      const p = built(experimentalCompile(d));
      same(p.dependencyEdges.filter((e) => e.reader === 'p.alt'), [{ reader: 'p.alt', read: 'p.demo', locations: [NEST + '/all/0'] }, { reader: 'p.alt', read: 'q.alt', locations: [NEST + '/all/1/all/0/evidenceValue'] }]);
      same(p.declarations.map((x) => x.id), H_ORDER);
    },
    'H-derive: the JSON is F except p.alt and two labels': (d) => { const [h, f] = [d, F_DOC].map(relabelled); h.nodes[3].expr = f.nodes[3].expr; same(h, f); },
    'H-rest: the compiled package is F\'s except the package ID, p.alt and its edges': (d) => {
      const [h, f] = [d, F_DOC].map((x) => { const p = built(experimentalCompile(x)), decl = byId(p); delete decl['p.alt']; return { ...p, packageId: '', declarations: decl, dependencyEdges: p.dependencyEdges.filter((e) => e.reader !== 'p.alt') }; });
      same(h, f);
    },
    'H-text: the p.alt lines are exactly the nested form; every other line is F\'s': (d, t) => { same(block(t, H_TEXT[0]), H_TEXT); same(others(t, H_TEXT[0]), others(F_TXT, H_TEXT[0])); },
  },
  I: {
    'I-src: the four citations and their owners in the JSON': (d) => same(cited(d), I_CITES),
    'I-hole: H-SCOPE keeps its ID, type and explanation, in the JSON and in the preview package': (d) => {
      same(d.applicability.expr, { hole: I_HOLE });
      same(built(experimentalCompilePreview(d)).holes.find((h) => h.id === 'H-SCOPE'), { ...I_HOLE, location: '/applicability/expr/hole' });
    },
    'I-owner: in the preview package the hole owns the citation and the applicability declaration owns none': (d) => {
      const p = built(experimentalCompilePreview(d));
      same(Object.fromEntries(p.holes.map((h) => [h.id, [...h.cites]])), { 'H-EVIDENCE': [], 'H-SCOPE': [CITED], 'H-URGENCY': [] });
      same(Object.fromEntries(p.declarations.map((x) => [x.id, [...x.cites]])), { applicability: [], 'q.pd': [CITED], 'p.alarm': [CITED], 'f.alarm': [CITED] });
    },
    'I-ref: the hole\'s citation resolves to B\'s reference record, unchanged': (d) => {
      const p = built(experimentalCompilePreview(d)), id = p.holes.find((h) => h.id === 'H-SCOPE').cites[0], { kind, ...ref } = B_DOC.references[0];
      same(p.references.find((r) => r.id === id), { ...ref, location: '/references/0' });
    },
    'I-normal: normal compilation returns exactly B\'s refusal and never mentions the citation': (d) => { const r = experimentalCompile(d); same(r, experimentalCompile(B_DOC)); assert.ok(!JSON.stringify(r).includes(CITED)); },
    'I-derive: the JSON is B, and the preview package is B\'s, except that citation and the labels': (d) => {
      const [i, b] = [d, B_DOC].map(relabelled); delete i.applicability.expr.hole.cites; same(i, b);
      const [x, y] = [d, B_DOC].map((z) => { const p = structuredClone(built(experimentalCompilePreview(z))); p.packageId = ''; p.holes.find((h) => h.id === 'H-SCOPE').cites = []; return p; }); same(x, y);
    },
    'I-text: the applicability lines put the citation under the hole; every other line is B\'s': (d, t) => { same(block(t, I_TEXT[0]), I_TEXT); same(others(t, I_TEXT[0]), others(B_TXT, I_TEXT[0])); },
  },
};
const failing = (l, d, t) => Object.entries(STRUCT[l]).filter(([, f]) => { try { f(structuredClone(d), t); return false; } catch (e) { if (!(e instanceof assert.AssertionError)) throw e; return true; } }).map(([n]) => n.split(':')[0]);
for (const l of Object.keys(STRUCT)) { const [d, t] = parts(l); for (const [n, f] of Object.entries(STRUCT[l])) check(n, () => f(d, t)); }

// ---- REPAIR 1: targeted faults on temporary (in-memory) copies: [id, example, what, edit, compiler, structural checks that must fail].
// compiler: 'accepts' = the same outcome kind as the unedited example, no extra diagnostic; else the exact diagnostics in both modes.
const hole = (d) => d.applicability.expr.hole, H4 = ['H-src', 'H-cmp', 'H-edge', 'H-rest'], H3 = ['H-src', 'H-cmp', 'H-edge'];
const FAULTS = [
  ['T1', 'H', 'flatten the nested groups', (d) => { d.nodes[3].expr.all = [{ ref: 'p.demo' }, { evidenceValue: { ref: 'q.alt' } }]; }, 'accepts', H3],
  ['T2', 'H', 'remove the predicate reference', (d) => { d.nodes[3].expr.all.shift(); }, 'accepts', H3],
  ['T3a', 'H', 'reference the wrong declaration (applicability)', (d) => { d.nodes[3].expr.all[0].ref = 'applicability'; }, 'accepts', H3],
  ['T3b', 'H', 'reference an undeclared name', (d) => { d.nodes[3].expr.all[0].ref = 'p.dmeo'; }, ['UNDEFINED_REFERENCE /nodes/3/expr/all/0/ref'], H4],
  ['T3c', 'H', 'reference a Finding', (d) => { d.nodes[3].expr.all[0].ref = 'f.demo'; }, ['UNSUPPORTED_CONSTRUCT /nodes/3/expr/all/0/ref'], H4],
  ['T3d', 'H', 'reference the predicate itself', (d) => { d.nodes[3].expr.all[0].ref = 'p.alt'; }, ['CYCLIC_EXECUTION_DEPENDENCY /nodes/3/expr/all/0/ref'], H4],
  ['T3e', 'H', 'reference the query as if it were a predicate', (d) => { d.nodes[3].expr.all[0].ref = 'q.demo'; }, ['TYPE_MISMATCH /nodes/3/expr/all/0'], H4],
  ['T4a', 'I', 'move the citation to the applicability declaration', (d) => { delete hole(d).cites; d.applicability.cites = [CITED]; }, 'accepts', ['I-src', 'I-hole', 'I-owner', 'I-ref', 'I-derive']],
  ['T4b', 'I', 'move the citation beside the hole, inside the expression', (d) => { delete hole(d).cites; d.applicability.expr.cites = [CITED]; }, ['UNKNOWN_EXECUTABLE_PROPERTY /applicability/expr/cites'], ['I-src', 'I-hole', 'I-owner', 'I-ref', 'I-normal', 'I-derive']],
  ['T5', 'I', 'remove the citation', (d) => { delete hole(d).cites; }, 'accepts', ['I-src', 'I-hole', 'I-owner', 'I-ref']],
  ['T6', 'I', 'cite an undeclared reference', (d) => { hole(d).cites = ['src.gerd.l85-87']; }, ['UNDEFINED_REFERENCE /applicability/expr/hole/cites/0'], ['I-src', 'I-hole', 'I-owner', 'I-ref', 'I-normal', 'I-derive']],
  ['T7a', 'I', 'remove the explanation', (d) => { delete hole(d).explains; }, ['SOURCE_INVALID /applicability/expr/hole'], ['I-hole', 'I-owner', 'I-ref', 'I-normal', 'I-derive']],
  ['T7b', 'I', 'alter the explanation', (d) => { hole(d).explains = 'Decided.'; }, 'accepts', ['I-hole', 'I-normal', 'I-derive']],
];
for (const [id, l, what, edit, compiler, want] of FAULTS) check(`${id} (on ${l}): ${what}`, () => {
  const [d, t] = parts(l), x = EXPECT[file(l)]; edit(d);
  const n = experimentalCompile(d), p = experimentalCompilePreview(d);
  if (compiler === 'accepts') {
    same([n.outcome, n.wellFormed, diags(n)], [x.holes.length ? 'CompileFailure' : 'Compiled', true, sorted(x.holes.map(([, h]) => `UNRESOLVED_AUTHORING_HOLE ${h}`))]);
    assert.strictEqual(p.outcome, 'PreviewPackage');
  } else for (const r of [n, p]) same([r.outcome, r.wellFormed, diags(r)], ['CompileFailure', false, compiler]);
  same(failing(l, d, t), want);
  return `${compiler === 'accepts' ? 'NOT caught by the compiler' : 'caught by the compiler: ' + compiler}; caught by ${want.join(', ')}`;
});
// The same faults in the candidate text. No tool reads the text, so only these comparisons can catch them.
// Last column: does the original occurrence count (textLoss) also notice?
const TEXT_FAULTS = [
  ['T1x', 'H', 'flatten the groups', (t) => t.replace(H_TEXT.slice(1).join('\n'), '  holds when all(p.demo, evidence value of q.alt)'), false],
  ['T2x', 'H', 'remove the predicate reference', (t) => t.replace('    p.demo,\n', ''), true],
  ['T3x', 'H', 'name the wrong declaration', (t) => t.replace('    p.demo,\n', '    applicability,\n'), true],
  ['T3y', 'H', 'drop "evidence value of"', (t) => t.replace('      evidence value of q.alt', '      q.alt'), false],
  ['T4x', 'I', 'move the citation out to the declaration', (t) => t.replace(`${I_TEXT[2]}\n    cites`, `${I_TEXT[2]}\n  cites`), false],
  ['T5x', 'I', 'remove the citation', (t) => t.replace(`    cites ${CITED}\n`, ''), true],
  ['T6x', 'I', 'cite an undeclared reference', (t) => t.replace(`    cites ${CITED}\n`, '    cites src.gerd.l85-87\n'), true],
  ['T7x', 'I', 'alter the explanation', (t) => t.replace(I_EXPLAINS, 'Decided.'), true],
];
for (const [id, l, what, edit, counted] of TEXT_FAULTS) check(`${id} (text of ${l}): ${what}`, () => {
  const [d, t] = parts(l), m = edit(t); assert.notStrictEqual(m, t);
  same(failing(l, d, m), [`${l}-text`]);
  let seen = false; try { textLoss(d, m); } catch { seen = true; }
  assert.strictEqual(seen, counted, 'occurrence count');
  return `caught by ${l}-text; occurrence count ${seen ? 'also notices' : 'does NOT notice'}`;
});
console.log(bad ? `${bad} check(s) FAILED` : 'all checks passed');
process.exitCode = bad ? 1 : 0;
```

## Remaining work and handoff

- **Gaps in this slice:** none known after Repair 1. The candidate texts are untested with people and unproven as equivalent, by design.
- **Open decisions:** D-AV-01 (`proposed`) and D-AV-02 (`open`), unchanged.
- **For the reviewer to challenge:** whether examples F and G are necessary; whether indentation shows the owner of a hole's citation clearly enough for an illustration (I); whether `record.encounter is not checked` is the honest wording; whether the applicability asymmetry (L1) belongs in A2a, C1 or A6; whether writing every fixed line (Q12) is right for a physician; the manual fidelity table in § 4.
- **Next action:** `REVIEW AV-A1` (re-review of Repair 1), by a different session. AV-A2a stays queued until AV-A1 is accepted.

## Repair 1

2026-12-21. Repairs finding F1 of the [independent review](../reviews/AV-A1.md) at `52adc30deeeaf941ac0d58fe00aa96a93337096d`. Claim base: the same commit. Claim: `29ff6bbbbf346babfb669dafaeede9e99562905f`.

### R1.1 Finding and reproduction

**Finding.** The coverage table (§ 5) had two rows without an author example, although the prompt's *Required work* 4 asks for "the example that shows each".

**The table before this repair**, at the review commit (`AV-A1.md:465`, `:477`, `:484`, `:559`), kept here because § 5 is corrected below:

| Original row | Example cell | JSON location cell |
|---|---|---|
| `all` nested, or a predicate reading a predicate | none | — |
| Hole's own `cites` | none (checked by X4) | `…/hole/cites` |

The paragraph under the table said "Two constructs have no worked example", and the acceptance row passed itself with "two constructs without a worked example are named". Naming a gap is not showing the construct.

**Reproduction, independent of the review's wording.** A structural scan of the JSON (no compilation) looked for an `all` inside an `all`, a `ref` from one Predicate to another, and `cites` inside a `hole` object.

| | A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|---|
| `all` inside `all` | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Predicate reading a Predicate | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Holes / holes with their own `cites` | 0 / 0 | 3 / 0 | 0 / 0 | 0 / 0 | 5 / 0 | 0 / 0 | 1 / 0 |

The same scan of the 15 tracked `*.ppl.json` programs found none either. Both forms are supported: `compile.ts:242-258` types each operand of an `all` with the same function, so an operand may be another `all` or a `ref` to any Decision declaration; `compile.ts:167` allows `cites` in a hole. X4 only edits JSON in memory, so it leaves no text for an author to look at.

### R1.2 Expectations (committed before H or I was compiled)

Derived by hand from `compile.ts` at the review commit and first-program contract §§ 2, 3, 5 and 7. The original expectations above are unchanged.

**Not blind.** The review reports that both edits compile (nested `all` normally, the hole citation in preview). The outcome kind is therefore a regression expectation. The structure, locations, ordering, markers and every fault result below are fresh predictions.

**H — `H-schematic-nested-all`, derived from F.** Three values change: `nodes[3].expr`, the package ID (`schematic.av-a1.nested-all`) and the source status. The last two are labels, so that H cannot be mistaken for F.

| | Prediction |
|---|---|
| Normal compile | `Compiled`, well formed, 0 diagnostics |
| Preview compile | `PreviewPackage`, `Blocked`, 0 holes, 0 markers |
| Declarations, in compiled order | `applicability`, `q.alt`, `q.demo`, `p.demo`, `p.alt`, `f.demo`, `r.demo`. In F, `p.alt` comes before `p.demo`; the new dependency reverses them |
| `p.alt` structure | Outer `all` at `/nodes/3/expr` with two operands: `ref p.demo` at `…/all/0`, and an inner `all` at `…/all/1` with one operand, `evidenceValue` at `…/all/1/all/0` reading `q.alt`. Not flattened |
| Edges | F's 8 plus one, `p.alt → p.demo` at `/nodes/3/expr/all/0`. `p.alt → q.alt` stays, at its new place `/nodes/3/expr/all/1/all/0/evidenceValue` |
| Unchanged from F | Value set, both query contracts, applicability, `p.demo`, `f.demo`, `r.demo`, and every edge not read by `p.alt`. No citation, reference, default or query is added |

**I — `I-gerd-hole-citation`, derived from B.** Three values change: `applicability.expr.hole.cites` is added with the existing `src.gerd.l85-86`, plus the package ID and the source status as labels.

| | Prediction |
|---|---|
| Normal compile | `CompileFailure`, well formed, 3 × `UNRESOLVED_AUTHORING_HOLE` at the same places as B. The whole result equals B's: the refusal does not mention the citation |
| Preview compile | `PreviewPackage`, `Blocked`, 3 holes, the same 5 markers as B |
| Hole `H-SCOPE` | ID, type `Decision` and explanation as in B; location `/applicability/expr/hole`; `cites` is `["src.gerd.l85-86"]` |
| Citation owners | `H-SCOPE`, `q.pd`, `p.alarm`, `f.alarm`. The `applicability` declaration, `H-EVIDENCE` and `H-URGENCY` own none |
| Reference identity | One reference, `src.gerd.l85-86`, equal to B's record (file, digest, lines 85–86, both quotes) |
| Declarations and edges | `applicability`, `q.pd`, `p.alarm`, `f.alarm`; B's 3 edges. A citation adds no edge |
| Unchanged from B | Every other value and marker. No default fills the hole |

**Faults.** 13 edits of the JSON (T1–T7b) and 8 of the text (T1x–T7x), in the constants `FAULTS` and `TEXT_FAULTS` of the script. Predicted: the compiler **accepts** T1, T2, T3a, T4a, T5 and T7b, so only the example verifier can catch them; it **rejects** T3b, T3c, T3d, T3e, T4b, T6 and T7a with the listed code and place. No compiler sees the text faults. The original occurrence count misses T1x, T3y and T4x.

**Totals.** The original 51 checks, plus 40: 6 generic (3 each for H and I), 13 structural, 13 JSON faults, 8 text faults. Expected: 91 passed.

### R1.3 Repair

- **Two pairs added:** [H](#37-h--a-predicate-that-reads-a-predicate-in-nested-groups) and [I](#38-i--a-citation-that-belongs-to-a-hole). The seven original pairs are unchanged and stay as controls. No grammar, semantic, compiler or decision changed.
- **Corrected in place:** summary, counts, § 3.1, § 4, § 5, Q1, Q3, Q6, Q7, Q13, § 7, L2, claims and acceptance. The replaced table rows are quoted in R1.1.
- **Added:** the table of enforced and recommended behavior (end of § 1), L7, and the comparison of H and I by hand (§ 4).
- **Not changed:** the original expectations section, the constants `EXPECT`, `N`, `SILENT` and `X` of the original script, and what every original check tests. The pairing check now expects nine names, and the text check became a named function, with the same body, so that faults can call it.

### R1.4 Verification and fault controls

The expectations and the unrun script were committed at `779abb8993bc9fe33b4bd3020112efef80770dbd` and pushed (with a merge of AV-A3's claim, `81b140dbfb23a1d2671bda2d49373182cee3246a`) before the first run.

| Run | Result |
|---|---|
| Original script, before any change, after a clean `npm ci` and build | 51 passed, exit 0 |
| Extended script, first run, at `81b140d` | **91 passed, 0 failed. No prediction missed** |
| Extended script, final | 91 passed, exit 0 |
| Clean clone of the pushed branch at `fd77ac8ba8b776cc07de94a46e5000c4a9d4763f`, full history, `npm ci` and build | 91 passed, exit 0; output identical to the worktree run |
| `check-pack.py --base 52adc30d…`, `git diff --check`, `ppl-whitespace.sh`; relative links and anchors of this file | Pass; 71 links, 0 broken |

**Not run:** the Jest suite, fixture validators and CI. No library code changed.

One change followed the first run: a fault now counts as detected only when a check fails by *assertion*. Before, any exception counted, so a defect in the check itself could have looked like a detection. All results stayed the same.

**What catches each fault.** Results equal predictions.

| Fault | Compiler | Verifier |
|---|---|---|
| T1 flatten the groups | **Accepts** (same edges) | Structure, compiled shape, edge locations |
| T2 remove `p.demo` | **Accepts** | Structure, compiled shape, edges |
| T3a read `applicability` instead | **Accepts** | Structure, compiled shape, edges |
| T3b undeclared name | `UNDEFINED_REFERENCE` | also |
| T3c a Finding | `UNSUPPORTED_CONSTRUCT` | also |
| T3d itself | `CYCLIC_EXECUTION_DEPENDENCY` | also |
| T3e a bare query | `TYPE_MISMATCH` | also |
| T4a move the citation to the declaration | **Accepts** | Owner, hole, reference, derivation |
| T4b move it beside the hole | `UNKNOWN_EXECUTABLE_PROPERTY` | also |
| T5 remove the citation | **Accepts** | Owner, hole, reference |
| T6 unknown citation ID | `UNDEFINED_REFERENCE` | also |
| T7a remove the explanation | `SOURCE_INVALID` | also |
| T7b alter the explanation | **Accepts** | Hole, normal result, derivation |
| T1x, T3y, T4x: flatten, drop `evidence value of`, move the citation, in the text | Not applicable | Line comparison only; the occurrence count misses them |
| T2x, T3x, T5x, T6x, T7x in the text | Not applicable | Line comparison and occurrence count |

"Accepts" means the same outcome as the unedited example: `Compiled` for H, and for I the refusal for its three holes with a successful preview.

**On real files.** Twelve of these faults (T1, T2, T3a, T3b, T4a, T5, T6, T7a, T7b, T1x, T4x, T5x) were also written, one at a time, into a scratch clone. The whole script exited 1 each time, and passed once the file was restored. For T1 and T4a, no original kind of check failed: only the new structural ones did. The first attempt at this run was void: the script had been extracted as an empty file, so nothing ran and nothing failed. It was repeated with a guard against an empty run.

### R1.5 Limitations

- The texts of H and I are illustrative. Nothing parses or runs them, and neither the line comparison nor the comparison by hand proves that text and JSON mean the same.
- Neither H nor I was evaluated on patient records. Only compilation was observed.
- The verifier's exact forms cover H and I. In A to G, position is still checked only by hand (control F6).
- In I, ownership of the citation rests on indentation, an open question for AV-A2a (Q1, Q6). No spelling is proposed as final.
- D-AV-01 stays `proposed` and D-AV-02 `open`. No decision was needed for this repair.
