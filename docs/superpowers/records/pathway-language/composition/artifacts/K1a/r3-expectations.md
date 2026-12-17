# K1a method repair — expectations before implementation (2026-12-17)

Written and committed **before** any change to `PROTOCOL.md`, `records.schema.md` or `check-records.py`, under EXECUTE §7. All expected values below come from the neutral source wording and the protocol text. None were produced by running an amended checker.

If an expectation proves wrong after implementation, it stays here unchanged and the correction is recorded separately in the K1a artifact.

- **Repair base:** `33036ef9b8771c312f460bf65428c0691eedf90c`. Claim `fc94b2b`.
- **Repair scope:** [K1a invalidation](../../reviews/K1a.md), items 1 (absent requirement) and 2 (necessary versus sufficient).

## 1. Reproduction (current r2 checker, unchanged)

Command: `python3 -I artifacts/K1a/reproduce.py`. Its output at the base checker is reproduced in full:

```
## F1(a) enumeration (convention: ordered distinct leaves from c1..c4, leaf negation, and/or nodes)
leaves -> trees: {1: 8, 2: 96, 3: 1536, 4: 15360} total 17000
unsatisfiable: 0; tautologies: 0

## F1(b) checker on temporary copies of the UTI records
| Candidate | Exit | Codes | Meaning |
|---|---|---|---|
| unmodified copy (control) | 0 | pass | R135 narrow reading `c1`: asserts a TMP-SMX requirement |
| narrow reading without logic | 1 | E-AMBIG | rejected: every structural reading must carry logic |
| narrow reading `c1 and not c1` | 1 | E-LOGIC | rejected: a condition at most once per logic |
| relabelled instructed, cue null | 0 | pass | accepted, but still asserts a TMP-SMX instruction under the narrow reading |
| R135 deleted | 0 | pass | accepted, but the broad reading's TMP-SMX restriction is lost |

## F2 neutral statements encoded under r2 (structured fields only)
| # | Statement | Modality | Cue? | Conditions (role, negated) | Patterns |
|---|---|---|---|---|---|
| 1 | Perform A only if X is present. | instructed | — | [('prerequisite', False)] | required-prerequisites |
| 2 | If X is present, perform A. | instructed | — | [('indication', False)] | — |
| 3 | A is permitted if X is present. | permitted | permitted | [('indication', False)] | — |
| 4 | Perform A only if X is absent. | instructed | — | [('exclusion', True)] | exclusions-contraindications |
| 5 | If X is absent, perform A. | instructed | — | [('exclusion', True)] | exclusions-contraindications |
| 6 | A is permitted if X is absent. | permitted | permitted | [('exclusion', True)] | exclusions-contraindications |
| 7 | Do not perform A if X is present. | prohibited | Do not | [('exclusion', False)] | exclusions-contraindications |
| 8 | (the source states no requirement concerning A) | — | — | no record | — |
| E | A is acceptable only if no X. | permitted | acceptable | [('exclusion', True)] | exclusions-contraindications |

Statements with identical structured encodings (collapsed): [[4, 5], [6, 'E']]
```

**F1, general argument (not the enumeration).** Take a nonempty expression built from `and`, `or`, `not` and parentheses over distinct, independently variable conditions, with each condition used at most once and no constants. Such an expression admits a satisfying assignment, and also a falsifying one. The proof is by induction on the expression:

- a leaf takes either value;
- `not` swaps the two;
- the operands of `and` and `or` use disjoint conditions, so each operand can be set independently, which yields both values of the whole.

So a reading's logic always applies to some patient state. An impossible patient condition would not help: it would still describe patient applicability, whereas the absence of a requirement is a fact about the text.

**The enumeration is evidence, not the proof.**
- **Convention:** binary trees whose leaves are an ordered sequence of 1–4 distinct variables from c1..c4, each possibly negated (negation at the leaves), with each internal node `and` or `or`, evaluated on all 16 assignments.
- **Count:** that convention gives 17,000 trees: 8, 96, 1,536 and 15,360 by leaf count, the same totals as the blocker review.
- **Not unique:** repeated negation and redundant parentheses allow infinitely many spellings, so the count belongs to this convention only. The earlier figure of 17,460 came from a different, unpublished generator and is not used.

**F2.** Under r2, statement 4 ("only if X absent") and statement 5 ("if X absent") get identical structure. So do statement 6 ("permitted if X absent") and E ("acceptable only if no X"). Statements 1–3 stay distinct only because the X in "only if X" is positive, so it can take the `prerequisite` role.

The cause is r2 §6.1, "When the source says 'no X', record `not X` with X as an exclusion". It ties the role of an absence to the exclusion role, regardless of whether the absence is necessary or sufficient. In the UTI records:
- R043, R044 and R069 encode "use only if no … alternatives" like statement 5;
- R038 encodes "acceptable … only if no alternatives" like statement 6;
- R135 and R136 additionally take `permitted` from the cue "only if", which is not a permission word.

## 2. Design to be implemented (summary; full text goes in the protocol)

**F1: explicit existence per reading.**

In a `k1-records/3` document, a structural reading is exactly one of three things:
- `{text, logic}`: the requirement exists and applies when the logic holds;
- `{text, unconditional: true}`: it exists with no condition. This is allowed only when the record has no conditions, or when other readings reference them;
- `{text, absent: true}`: under this reading the source states no such requirement.

Rules:
- `absent` and `unconditional` accept only `true`.
- A reading carrying two of `logic`, `unconditional` and `absent` is rejected.
- A structural reading carrying none of them is rejected. There is no default.
- Absent and unconditional readings may appear only in `qualifier-scope` and `reference` ambiguities.
- At least one reading must be present (not absent).
- Omission records (`unstated-clinical`) never carry these markers.

Group `shared` conditions must hold in every **present** reading; an absent reading carries no conditions.

**Patterns, relations and counts:**
- An absent reading derives no pattern. The certain patterns of a record with an absent reading are therefore empty, and everything it derives is reading-dependent.
- Analyst-assigned patterns (`repeated-assessment`, `other`) on such a record go in `readingDependentPatterns`. This is the one exception to "analyst-assigned patterns are never reading-dependent".
- A record with an absent reading has no relations, and no relation may target it. Its links are described in the ambiguity (§9's existing device, extended to existence).
- Records that carry the same open construct (same group, same ambiguity kind and description) list the same readings in the same order.

**F2: role independent of polarity.**
- Every condition is recorded as its positive finding, and `not` expresses absence.
- The role records **force**:
  - `prerequisite`: necessary, never sufficient. It may now be negated ("only if no X").
  - `indication`: a trigger.
  - `exclusion`: its presence removes applicability ("unless X", "if no X, do A", "no X" as a population condition), or makes a prohibition, discouragement or waiver apply.
- r2's "no X → exclusion" becomes "no X stated as the circumstance in which a requirement applies → exclusion; no X stated as a necessary condition → prerequisite".
- Mechanical rules in `/3` documents:
  - `indication` and `judgment` conditions are never negated (`E-POLARITY`, new).
  - A positive (non-negated) `exclusion` occurs only in `prohibited`, `discouraged` or `not-required` records (`E-POLARITY`).
  - A modality cue may not consist only of a necessity or condition qualifier such as "only", "only if", "only when", "if", "unless" or "provided" (`E-CUE`).

**Compatibility.**
- The checker accepts `k1-records/2` and `k1-records/3`.
- `/2` documents are validated exactly as today: the new reading fields are unknown fields (`E-FIELD`), and the new polarity and cue rules do not apply.
- Accepted records stay `/2`. None is reinterpreted, and migration is the re-accepting reviewer's decision.
- The protocol becomes r3 and the schema `k1-records/3`.

## 3. Neutral example source and expected records (`/3` self-test fixture)

Synthetic source (22 lines). Line 1 is excluded as title metadata; lines 2–22 are analyzed. Headings: line 2 "Restrictions" (organizational), line 18 "Group G:" (a lead-in that supplies a condition) and line 20 "Doses" (organizational).

| # | Line | Text |
|---|---|---|
| E1 | 3 | Perform A only if X is present. |
| E2 | 4 | If X is present, perform A. |
| E3 | 5 | A is permitted if X is present. |
| E4 | 6 | Perform A only if X is absent. |
| E5 | 7 | If X is absent, perform A. |
| E6 | 8 | A is permitted if X is absent. |
| E7 | 9 | Do not perform A if X is present. |
| F | 10 | Avoid A when X is present. |
| C1 | 11 | If Y, perform A only if X. |
| C2 | 12 | If Y, perform A only if no X. |
| C3 | 13 | If Y or Z, perform A only if X. |
| C4 | 14 | Perform A only if both X and Y. |
| C5 | 15 | Perform A only if either X or Y. |
| C6 | 16 | A is acceptable only if no X. |
| C7 | 17 | Perform A only if X, unless W. |
| — | 18 | Group G: |
| G | 19 | Avoid A and B (use only if no X). |
| — | 20 | Doses |
| D | 21 | Give drug P and drug Q (record the dose and the time). |
| S | 22 | Perform A and B only if X. |

Statement H (the source is silent about an action) has no record. The semantic assertions check that no record states an action its excerpt does not contain.

### 3.1 Expected structure

"Neg" marks a condition under an odd number of `not`. N = necessary, never sufficient; T = trigger; Ex = exclusion. "Exists" lists the readings in which the requirement exists.

| Record | Ex. | Exists | Modality (cue) | Conditions: role, polarity | Logic / readings | Force | Certain patterns | Reading-dependent | Checker |
|---|---|---|---|---|---|---|---|---|---|
| R001 | E1 | always | instructed (—) | X prerequisite, pos | `c1` | X N | required-prerequisites | — | pass |
| R002 | E2 | always | instructed (—) | X indication, pos | `c1` | X T | — | — | pass |
| R003 | E3 | always | permitted ("permitted") | X indication, pos | `c1` | X T for the permission | — | — | pass |
| R004 | E4 | always | instructed (—) | X prerequisite, neg | `not c1` | absence of X N | required-prerequisites | — | pass |
| R005 | E5 | always | instructed (—) | X exclusion, neg | `not c1` | absence of X T (default rule, X removes it) | exclusions-contraindications | — | pass |
| R006 | E6 | always | permitted ("permitted") | X exclusion, neg | `not c1` | as R005, for the permission | exclusions-contraindications | — | pass |
| R007 | E7 | always | prohibited ("Do not") | X exclusion, pos | `c1` | X makes the prohibition apply | exclusions-contraindications | — | pass |
| R008 | F | always | discouraged ("Avoid") | X exclusion, pos | `c1` | X makes the discouragement apply | exclusions-contraindications | — | pass |
| R009 | C1 | always | instructed | Y indication pos; X prerequisite pos | `c1 and c2` | Y T, X N | conjunctions-alternatives, required-prerequisites | — | pass |
| R010 | C2 | always | instructed | Y indication pos; X prerequisite neg | `c1 and not c2` | Y T, absence of X N | conjunctions-alternatives, required-prerequisites | — | pass |
| R011 | C3 | always | instructed | Y, Z indication pos; X prerequisite pos | `(c1 or c2) and c3` | Y or Z T, X N | conjunctions-alternatives, multiple-indications, required-prerequisites | — | pass |
| R012 | C4 | always | instructed | X, Y prerequisite pos | `c1 and c2` | both N | conjunctions-alternatives, required-prerequisites | — | pass |
| R013 | C5 | always | instructed | X, Y prerequisite pos | `c1 or c2` | either satisfies the necessity | conjunctions-alternatives, required-prerequisites | — | pass |
| R014 | C6 | always | permitted ("acceptable") | X prerequisite neg | `not c1` | absence of X N for the permission | required-prerequisites | — | pass |
| R015 | C7 | always | instructed | X prerequisite pos; W exclusion neg | `c1 and not c2` | X N; W removes applicability | conjunctions-alternatives, exclusions-contraindications, required-prerequisites | — | pass |
| R016 | G | always | discouraged ("Avoid") | group G indication pos | `c1` | — | — | — | pass |
| R017 | G | always | discouraged ("Avoid") | group G indication pos | `c1` | — | — | — | pass |
| R018 | G | always | instructed (use of B) | group G indication pos; X prerequisite neg | `c1 and not c2` | absence of X N | conjunctions-alternatives, required-prerequisites | — | pass |
| R019 | G | broad reading only | instructed (use of A) | as R018 | qualifier-scope: "governs A and B" `c1 and not c2` / "governs B only" absent | absence of X N in the broad reading | — | conjunctions-alternatives, required-prerequisites | pass |
| R020 | D | always | instructed (give P) | none | — | — | — | — | pass |
| R021 | D | always | instructed (give Q) | none | — | — | — | — | pass |
| R022 | D | always | instructed (record the dose of Q) | none | — | — | — | — | pass |
| R023 | D | always | instructed (record the time of Q) | none | — | — | — | — | pass |
| R024 | D | broad reading only | instructed (record the dose of P) | none | qualifier-scope: "governs P and Q" unconditional / "governs Q only" absent | — | — | — | pass |
| R025 | D | broad reading only | instructed (record the time of P) | none | the same ambiguity, with the same readings in the same order | — | — | — | pass |
| R026 | S | always | instructed (perform A) | X prerequisite pos | qualifier-scope: "governs A and B" `c1` / "governs B only" unconditional | X N in one reading | — | required-prerequisites | pass |
| R027 | S | always | instructed (perform B) | X prerequisite pos | `c1` | X N | required-prerequisites | — | pass |

**Groups.** G01 is R016–R019, with shared `[18 "Group G"]`. G02 is R020–R025 and G03 is R026–R027, both with no shared condition. Relations: none.

Expected fixture counts: 27 records, all distinct; 29 conditions, all `explicit`. The "every reading / some readings only" split is:
- R019 and R024/R025: all of their conditions occur in some readings only, because the requirement itself is reading-dependent;
- R026: its one condition is in some readings only;
- all other records: every reading.

Three absence ambiguities and one unconditional ambiguity are all structural. Two records carry reading-dependent patterns only because of absence (R019, R026), and R024/R025 carry none. Three records exist only under some readings: R019, R024 and R025.

### 3.2 Expected checker behaviour on mutations (`/3` fixture unless stated)

The prompt's control numbers are used. "Semantic" means a valid structure that misstates the source: the checker is expected to **accept** it, and the source-based assertions (`artifacts/K1a/semantic-controls.py`) to detect it.

| # | Mutation | Expected |
|---|---|---|
| 1–3, 9, 16, 17–21, 25–29 | unmodified fixture (R019, R024, R026, R001, R004, R002, R005, R014, R007/R008, R009, R011–R013, R026, R019) | pass |
| 9 | R019 gets a third present reading `c1` ("only 'use' governs A") | pass, with patterns recomputed: certain ∅; reading-dependent conjunctions-alternatives, required-prerequisites |
| 4 | R024: both readings absent | `E-AMBIG` |
| 5 | R019 reading B: `absent` removed (no logic) | `E-AMBIG` |
| 6 | R019 reading B: `absent` plus logic `c1 and not c2` | `E-AMBIG` |
| 7 | R019 reading A: logic `""` | `E-LOGIC` |
| 8a | R019 reading B: `absent: "true"` (string) | `E-TYPE` |
| 8b | R019 reading B: `absent: false` | `E-AMBIG` |
| 8c | R024 reading A: `unconditional` plus logic `c1` | `E-AMBIG` (plus `E-LOGIC` for the unknown `c1`) |
| 10 | R019 reading A: logic `c1 and not c3` | `E-LOGIC` |
| 11 | R019 reading A: logic `not c2` (inherited group condition lost) | `E-GROUP`, `E-PATTERN` |
| 12 | (fault check) shared conditions demanded on an absent reading | the unmodified fixture must pass |
| 13 | R019 patterns include `required-prerequisites` | `E-PATTERN` |
| 14a | R019 gets relation `refines` R018 | `E-REF` |
| 14b | R018 gets relation `refines` R019 | `E-REF` |
| 15 | R019 reading B: logic `c2 and not c2` in place of `absent` | `E-LOGIC` |
| 16 | R025 readings in the reverse order | `E-AMBIG` |
| A1 | R024 `readingDependentPatterns: ["other"]` plus an `other` entry | pass |
| A2 | R024 `patterns: ["other"]` plus an `other` entry | `E-PATTERN` |
| A3 | R001 `readingDependentPatterns: ["other"]` (no absent reading) | `E-PATTERN` |
| U1 | R022 (zero conditions, no other reading) gets a qualifier-scope ambiguity of two unconditional readings | `E-AMBIG` (readings must differ) |
| U2 | R018 reading-level unconditional on a record in a group with shared conditions | `E-GROUP` |
| O1 | an omission record carrying an absent reading | `E-AMBIG` |
| K1 | absent reading in an `enumeration` ambiguity | `E-AMBIG` |
| 22 | R001 X role `indication` (patterns updated) | semantic (checker passes) |
| 23 | R001 `permitted` with cue "only if" | `E-CUE` |
| 24 | R004 X role `exclusion` (patterns updated) | semantic (checker passes) |
| 25 | R008 modality `prohibited` with cue "Avoid" | semantic (checker passes: the cue table is not enforced mechanically) |
| 30a | R005 logic `c1` (exclusion now positive in an instructed record) | `E-POLARITY` |
| 30b | R004 logic `c1` (negation lost on a prerequisite; patterns unchanged) | semantic (checker passes) |
| P1 | R002 logic `not c1` (negated indication) | `E-POLARITY` |
| H | an invented record "B is permitted" citing line 3 | semantic (checker passes) |
| F | a fabricated condition "parenthetical governs A" on R019 replacing the absent reading | semantic (checker passes if patterns are consistent) |
| L1 | the r2 demo document with an `absent` reading | `E-FIELD` (r2 unchanged) |
| L2 | the r2 demo document with a negated indication (`not c1` on DEMO-R002) | pass (r2 rules unchanged) |

The existing 89 r2 controls are expected to behave exactly as before.

## 4. Compatibility predictions

| Record set | Under the revised checker, as `/2` | Dry run as `/3` (temporary copy, schema field only) | Semantic migration candidates |
|---|---|---|---|
| GBS pilot (95 records) | pass, summary identical | pass | none: positive "only if" uses `prerequisite` (R022, R049, R090) |
| K1b.1 hyperthyroidism | pass, identical | pass | none |
| K1b.2 gestational diabetes | pass, identical | pass | none: R053, R069, R079 and R204 use positive prerequisites |
| K1b.3 UTI (blocked) | pass, identical | fail `E-CUE` at R135 and R136 (cue "only if") only | R038, R043, R044, R069, R135 and R136: "only if no alternatives" recorded as a negated exclusion should become a negated prerequisite. R135 needs the absent reading. |

Counts are expected to stay unchanged for every `/2` file, because the summary output is unchanged when no record has an absent reading.

## 5. Expected recovery matrix (UTI 508–511, from the source wording)

| Reading | Alternatives available | TMP-SMX use | Nitrofurantoin use |
|---|---|---|---|
| Both agents | yes | restriction present, necessary condition unmet | restriction present, necessary condition unmet |
| Both agents | no | restriction present, necessary condition met | restriction present, necessary condition met |
| Nitrofurantoin only | yes | no use requirement from this clause | restriction present, necessary condition unmet |
| Nitrofurantoin only | no | no use requirement from this clause | restriction present, necessary condition met |

The expected representation on a temporary copy:
- **R133/R134:** unchanged; discouraged, first trimester only, in every state.
- **R135 (TMP-SMX restriction):** `instructed`, cue `null`. c1 is the first trimester (indication); c2 is "alternatives available" (prerequisite, negated). Readings: broad `c1 and not c2`; narrow `absent`. No relations. Certain patterns ∅; reading-dependent conjunctions-alternatives, required-prerequisites, temporal-conditions.
- **R136 (nitrofurantoin restriction):** `instructed`, cue `null`, the same conditions, logic `c1 and not c2`. Certain patterns: conjunctions-alternatives, required-prerequisites, temporal-conditions. No `exclusions-contraindications`.

Neither record is `permitted`, and no exclusion depends on alternatives. The shared trimester condition (G30) appears in R135's broad reading and in R136. The copy passes the revised checker as `/3`.
