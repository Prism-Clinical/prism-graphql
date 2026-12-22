# K1 structural-analysis protocol

**Revision:** r3 (K1a method repair, 2026-12-17). r1 was written alongside the GBS pilot (§14 lists the refinements the pilot caused). r2 repaired the four findings of the [K1a review](../../reviews/K1a.md) and its scope clarification (§15); the pilot was reassessed in full under r2 (record format `k1-records/2`). r3 repairs the two limitations confirmed by the K1b.3 blocker review: a requirement that exists under one reading only, and necessary versus sufficient conditions (§16; record format `k1-records/3`). **Status:** r3 accepted (`164c31b`); identifier capacity amendment (§17, [D-K1b-4](../../DECISIONS.md#4-raised-decisions), 2026-12-22) proposed, awaiting independent re-review. **Compatibility:** records declaring `k1-records/2` keep r2 meaning and are validated by r2 rules; the r3 rules marked "(r3)" apply to `k1-records/3` records only (§16.6). The identifier grammar (§17) is shared by both formats. **Applies to:** K1b extraction and K1c synthesis. Record format: [records.schema.md](records.schema.md). Checker: [check-records.py](check-records.py).

This protocol describes **what a care-plan source requires**, structurally. It does not ask whether the Pathway Language (PPL) can express it; that is K1c (matrix) and K3 (mapping). Do not drop, merge or reshape a requirement because the language cannot express it today. Do not complete, correct or clinically interpret the source.

## 1. Inputs and procedure

Inputs: one source file listed in the pinned [corpus manifest](../../../corpus/manifest.json) and classified `care-plan source` in [corpus-classification.json](corpus-classification.json); this protocol; the schema. Nothing else. Do not use the design discussions, other care plans, clinical knowledge, the language implementation or earlier PAL artifacts to decide what a source says.

Procedure, in order:

1. Verify the source hash (`check-records.py --corpus-hashes`).
2. **Coverage pass.** Partition every line of the file into consecutive segments, each `analyzed` or `excluded` (§3).
3. **Unit pass.** In each analyzed segment, read sentence by sentence (and list item, table cell group). Identify each source requirement (§2), splitting compounds (§5).
4. **Structure pass.** For each record: modality, cue and cue evidence (§4), conditions with role, scope, temporal flag and provenance (§6), shared conditions of split instructions (§5.1), logic or readings (§6.4, §9), action timing (§6.5), relations and declared groups (§8), omissions (§10).
5. **Pattern pass.** Assign patterns (§7). Most are derived from the structure; check the derivation with the checker; then decide `repeated-assessment` and `other`.
6. **Run the checker** and fix every mechanical problem. Then do the self-review questions of §13.

## 2. Unit of analysis: one source requirement = one record

A **source requirement** is a statement in the source that, for a patient (or a person the plan covers, §7 `other-subject`), does one of:

- prescribes, recommends, permits, discourages or prohibits an action;
- states that an action is not required;
- defines a category, threshold, validity or adequacy rule that another requirement of the same source uses to decide or act;
- describes how a patient-level condition changes a care action (e.g. "X reduces the need for Y in patients with Z"), when the source states no instruction for it (`descriptive`, §4).

Four kinds of statement are easily confused; decide them by these tests, in order:

| Kind | Test | Recorded as |
|---|---|---|
| explicit instruction | the text directs, permits, discourages, prohibits or waives an action (cue word, imperative, step, table cell) | a record with that modality |
| descriptive statement | no instruction, but the text states how a named patient-level condition changes a care action ("X reduces the need for Y in patients with Z"); the record must carry that condition | `descriptive` record |
| historical guideline change | the text reports what a guideline did or no longer does ("removed from guidelines", "the 2018 shift brought …"), with no current instruction and no patient-level condition | not a record; line(s) `guideline-history` (§3) when the line holds nothing else, otherwise skipped inside the analyzed segment |
| background | epidemiology, mechanism, statistics, rationale | not a record (§3 `background`, `rationale-evidence`) |

A historical removal is never turned into a current prohibition or recommendation unless the text separately says so (e.g. "do not use X"). Not requirements (leave unrecorded; their lines may still sit in an analyzed segment): epidemiology, mechanisms, outcome statistics, evidence quality, guideline history, population-level comparisons of strategies ("approach A is more effective than B"), program-level statements about implementing the plan as a whole ("effective prevention requires systematic implementation of …"), rationale clauses ("because…", "due to…") that add no condition, and lead-in sentences that only announce what follows (§5.4).

One record carries **one action** (or one definition) under **one combination of conditions** with **one modality**. Action content — agent, dose, route, frequency, specimen, technique parameters stated with that action — stays inside the record's `statement` and does not create additional records.

## 3. Coverage

Every line belongs to exactly one segment. Segments are consecutive and may contain blank lines.

- `analyzed`: read under §2; must yield at least one record whose citation starts in it.
- `excluded`: no requirement can arise. Use exactly one reason:

| Reason | Use for |
|---|---|
| `title-metadata` | document title, metadata block, version/author lines, blank padding |
| `background` | epidemiology, pathophysiology, risk-factor statistics, overview prose |
| `rationale-evidence` | evidence summaries, outcome data, justification prose with no condition or action |
| `evidence-grading` | grading-system explanations and tables of grades per recommendation |
| `terminology-reference` | code tables (ICD, SNOMED, LOINC, CPT, RxNorm), glossaries of codes |
| `reference-list` | bibliographies, citations |
| `comparative-context` | other jurisdictions' or organizations' practice presented for comparison, not as this plan's instruction |
| `guideline-history` | a line that only reports a guideline's history or a change to it (§2) |

Rules: if a segment mixes requirements and excluded material, mark it `analyzed` (the unit pass skips non-requirement sentences). A summary, algorithm or conclusion section restating earlier content is **analyzed** — restatements are recorded and linked (§8.2), because they can add conditions. Excluding a segment is a claim that it contains no requirement; a reviewer checks it like any record. An exclusion reason is recorded for K1c, so excluded material (e.g. evidence grades attached to recommendations, terminology tables) remains countable as a source feature.

## 4. Modality

`modality` records the deontic force **as worded**. `modalityCue` is the exact word or phrase that sets it. The cue must occur (whole words, case-insensitive) in the record excerpt or in the record's `modalitySource`, a separately verified citation `{lines, excerpt}` of the heading, lead-in or other applicable text that carries the cue. Condition excerpts never count as cue evidence.

| Modality | Cue words (case-insensitive) |
|---|---|
| `required` | must, requires, required (including a column header "X Required"), requiring, is required, need(s) to, mandatory |
| `recommended` | should, recommend(s/ed), preferred, first-line, gold standard, ensure, priority/priorities include, reserve for |
| `permitted` | may, can, acceptable, reasonable, allows, allowing, consider, may be considered, appropriate … include |
| `discouraged` | discourage, avoid, less preferred, not recommended |
| `prohibited` | must not, should not, should never, never, do not, contraindicated/contraindicates/contraindications (including a "Contraindications …:" heading over a list), unacceptable, inappropriate, not be used |
| `not-required` | do not require, not needed, not necessary, no (as a table cell or a bare "no X" step) |
| `definitional` | is defined as, constitutes / do not constitute, means, indicates, is/are (NOT) considered, is NOT a, valid / valid if / remain valid, provides, determines, does/do not override |
| `instructed` | no cue: imperative verb, arrow step, numbered step, "Yes" table cell, label-and-colon regimen, statement of practice ("receive", "undergo") — `modalityCue` is `null` |
| `descriptive` | no cue: §2 fourth bullet — `modalityCue` is `null` |
| `unspecified` | omission records only (§10) — `modalityCue` is `null` |

Rules: an `instructed` record is not upgraded to `required`. (r3) **A necessity qualifier is not a modality cue.** "only", "only if", "only when", "if", "unless", "provided", "except" restrict or condition an action; they never set its force. "Use A only if X" is `instructed` (imperative "use") with X a `prerequisite` (§6.1); "A is acceptable only if X" is `permitted` from "acceptable"; satisfying the necessary condition never makes the action permitted or directed by itself (checker `E-CUE`: a cue made only of such words). A bare "no X" is `not-required`, never `prohibited`. A list item without its own cue inherits the cue of its heading or lead-in, cited by `modalitySource`. If a cue is not in the table, use the closest listed synonym and report the cue in the slice artifact for the protocol's next revision.

**Cue evidence is not a condition.** Citation support for the modality never creates an indication, prerequisite, exclusion, judgment or any other condition, and a non-judgment condition's excerpt must not contain the cue (checker `E-CUECOND`). A condition whose only content is the cue ("contraindications heading") is not a condition. The exception is a `judgment` condition: delegation words ("consider", "may be considered") are both the cue and the stated delegation (§6.1), so the judgment condition may cite them. `modalitySource` plays no part in logic or pattern derivation, so adding or removing it cannot change any derived pattern.

How headings and lead-ins contribute:

| The heading or lead-in … | Example | Recorded as |
|---|---|---|
| establishes modality only | "Contraindications to specific agents:" over a list | `modalitySource` on each item; no condition |
| establishes applicability only | "At labor presentation:" | an inherited condition on each item (§5.3) |
| establishes both | "Rash Requiring Review" | `modalitySource` citing it for the cue **and** a condition citing only the restricting words ("Rash") |
| supplies a shared condition (lead-in) | "Patients with risk factors need the following:" | a condition citing "Patients with risk factors" and `modalitySource` citing "need …" |
| is purely organizational | "Observation Duration", "Specimen Collection Procedure" | `section` only; no condition, no cue |

## 5. Splitting and inheritance

### 5.1 Compound sentences

Split a sentence into separate records when it contains **more than one action**, **one action under different condition combinations**, or **parts with different modality** (e.g. a list where one item says "consider"). Records split from one sentence, list or table share a `group` (§8.3). Keep as one record when the parts are the parameters of a single action (dose, route, frequency, duration) or when the conjunction joins conditions of one action (→ `logic`).

Alternative actions offered for the same situation ("give A, B or C") become one record per alternative, linked by `alternative-to` to the first alternative, in one group. A conditional branch ("if allergic, give C") is **not** an alternative: it is its own record with its own conditions.

**Shared conditions when splitting (deterministic).** A split never loses applicability. A group or relation records common origin only; it never stands in for a condition.

1. Every condition that governs the instruction **as a whole** is a condition of **every** record split from it: the instruction's population or applicability clause, its prerequisites and exclusions, inherited heading and lead-in conditions (§5.3), and the branch that introduces it. For a branch, this means "if X", "otherwise" or "else" (recorded as the negation of the earlier branch's condition, `interpretation` when the negated items are identified by position), and the outer condition of a nested conditional ("if A, do B; if C, also do D" gives D the conditions A and C).
2. A qualifier written inside one conjunct, immediately after the phrase it modifies, belongs to that conjunct only (parenthetical "obtain culture (unless valid within 5 weeks) and start prophylaxis" → only the culture).
3. A qualifier whose scope the words leave open has an open scope. This covers a qualifier before coordinated verbs ("immediately obtain … and start …") and a trailing qualifier after the last conjunct ("obtain culture with susceptibility testing request if penicillin-allergic"). It also covers a clause that may or may not govern a later coordinated clause ("may be considered for population P, but positive results require X").
4. An open scope is recorded on each record whose conditions differ between readings, as a `qualifier-scope` ambiguity with per-reading logic (§9).
5. The group declaration lists the conditions every member carries (`shared`, §8.3), and the checker verifies that every member has them and that they hold in every reading.
6. Clauses in different sentences do not share conditions (only headings and lead-ins are inherited, §5.3); a dependency across sentences is a relation or an `interpretation` condition.

### 5.2 Lists inside conditions

Split an enumeration into separate conditions when its items are **distinct findings or events** that serve as criteria ("any of: fever, rupture ≥18 h, preterm"). How they combine is decided by §6.4: a stated connective or sufficiency word gives the logic; without one, the combination is an `enumeration` ambiguity. Keep one condition when the items are **alternative values of one attribute of one event** ("≥4 hours of agent A, B or C"). Parenthetical lists that define a category used as a condition ("low-risk (rash, family history…)") become the category's criteria as separate conditions in the same record; they do not create a definition record unless the source states the definition as its own sentence.

### 5.3 Headings, lists and tables

- **Headings.** A heading is a line the source presents as the title of the following content: a short line without terminal punctuation followed by content, a numbered section title, a line underlined by `===`/`---`, a `[BRACKETED]` label, or a line ending in `:` that is not a complete sentence and introduces steps or a list ("At labor presentation:"). A complete sentence ending in `:` is a lead-in, not a heading. A label followed only by parameter bullets of one action ("Cefazolin for low-risk allergy:" + dose bullets) is the start of that action's record, not a heading. `section` names the nearest preceding heading (verbatim, with its line). **Levels:** heading levels are taken only from explicit markers (numbering depth, underline style, `[BRACKETED]` vs plain, indentation); when the source marks no levels, every heading is the same level, so a heading's scope ends at the next heading.
- **Inherited conditions.** A heading or list lead-in that states a condition (population, time point, status: "At labor presentation:", "Unknown status at onset", "(<37 weeks)") applies to every requirement beneath it (definitions included) until the next heading at the same or higher level. Record it as a condition of each such record, citing the heading line; cite only the words that restrict, never a cue word on the same line (§4). If the requirement's own text restates the heading's condition, cite the text instead and do not duplicate; if the wordings differ in a way that changes meaning (e.g. a different time anchor), record an ambiguity (§9).
- **Conditions are not inherited from preceding sentences** of a paragraph — only from headings and lead-ins. Where a sentence plainly depends on an earlier sentence, record the dependency as a relation or as an `interpretation` condition.
- **Tables.** Reconstruct rows from the header cell count. For each outcome column whose cells state an action or decision: if all rows have the same value, write one record with the table's common condition; otherwise one record per row. "Yes" → `instructed`; "No", "Not needed" → `not-required`. Flattened tables (cells one per line, often tab-prefixed) are cited across the cell lines.

### 5.4 Lead-ins and summaries

A sentence that only announces structure ("Risk stratification determines selection", "The following apply:") is not a record. Its conditions and modality are inherited by the items (§5.3); an authority it names (e.g. an institution choosing) is recorded on the items (§7 `other`).

## 6. Conditions

Each condition has `text` (neutral wording close to the source), `role`, `scope`, `temporal`, `provenance` and a citation.

### 6.1 Role

| Role | Definition | Test |
|---|---|---|
| `indication` | makes the requirement apply: triggers an action, permits it, or makes a definition hold | If it holds (with the logic's other conditions), does the source direct/permit the action? Yes → indication. |
| `prerequisite` | must hold for the action to be permissible or valid, but is not a reason to act | Necessary but not sufficient: "only if", "requires … before", "if available", "reserve for". (r3) May be negated: "only if no X" / "only in the absence of X" records X as a prerequisite and `not X` in logic — the absence of X is necessary, and neither it nor X's presence directs the action. |
| `exclusion` | its presence removes applicability or forbids the action (contraindications; "unless X"; "no X", "without X" phrased on the population) | Recorded as the **positive** finding X, negated in `logic` when the source states its absence. For a prohibition record, the condition that makes the prohibition apply is an exclusion. |
| `earlier-action` | concerns whether, when or how an earlier care action was performed or its result is still valid ("unless a valid culture within 5 weeks", "≥4 h of agent before delivery", "after inadequate prophylaxis") | Ask: is the condition about the patient, or about care already given? The latter is earlier-action. |
| `judgment` | the source delegates the decision to clinician judgment or a shared decision ("consider", "clinical judgment", "shared decision-making", "at discretion", "individualize") | A clinician's *observation* ("well-appearing", "signs of X") is an indication, not judgment. |

**(r3) Role records force; `not` records absence; the two are independent.** Every condition is recorded as its positive finding. Its role says what the condition does to the requirement (trigger, necessity, exclusion, earlier action, delegation); whether the source requires the finding present or absent is carried only by `not` in logic. Decide the role first, by the role tests above, then the polarity:

| Source | Role of X | Logic | Force |
|---|---|---|---|
| "If X, do A" | indication | `X` | X triggers A |
| "Do A only if X" | prerequisite | `X` | X necessary, not sufficient |
| "If no X, do A"; "do A unless X"; "do A without X" (population) | exclusion | `not X` | A applies by default; X removes it |
| "Do A only if no X" | prerequisite | `not X` | absence of X necessary, not sufficient |
| "Do not do A if X"; "avoid A when X"; "no A needed if X" | exclusion | `X` | X makes the prohibition, discouragement or waiver apply |

Mechanical consequences (checker `E-POLARITY`, r3 records): an `indication` or `judgment` condition is never negated (absence as a trigger is a negated exclusion; absence as a necessary condition is a negated prerequisite), and a positive `exclusion` occurs only in `prohibited`, `discouraged` or `not-required` records. The checker cannot tell whether "only if" or "if" was written; that the role matches the source wording is a review question.

**Missing evidence is not an exclusion.** When the source acts on an unknown or unavailable state ("status unknown", "results unavailable"), record that state as its own `indication` ("result unavailable"), never as `not X`. When the source says "no X" as the circumstance in which a requirement applies, record `not X` with X as an exclusion; when it says "only if no X", X is a prerequisite, negated (r3). The two must stay distinguishable: "no risk factors" requires the absence of risk factors; "risk factors unknown" is a different condition.

### 6.2 Scope

Time frame of the evidence the condition reads, relative to the decision, **only as stated** in the condition text, its governing clause, heading or lead-in. Words that fix it include "at presentation", "on admission", "during labor", "during current pregnancy", "previous pregnancy", "history of", "intrapartum".

| Scope | Meaning |
|---|---|
| `point-of-care` | the occasion at which the requirement's decision is made (the encounter, presentation, admission, procedure or time point the requirement names) |
| `current-episode` | earlier within the episode the plan governs (for a pregnancy plan: this pregnancy; e.g. a result from an earlier visit, intrapartum events read by a later postpartum decision) |
| `before-current-episode` | before the current episode (previous pregnancy, previous child, prior surgery) |
| `unspecified` | the source does not fix it ("history of X" without timing; a finding with no time words) |

A gestational-age or time-point bound on **when the decision is made** ("at 36 weeks", "<37 weeks" at admission) is `point-of-care`. The age or gestational age of another person (e.g. a newborn) is `unspecified` unless the text fixes it. A condition that is another requirement's decision or category (e.g. "treatment indicated") has no time words of its own and is `unspecified`. Never infer a scope from clinical knowledge; use `unspecified`.

### 6.3 Temporal flag

`temporal: true` when the condition itself depends on time: a gestational-age or age bound, a time window, a duration, an elapsed time, a deadline, a validity period, an ordering of events, persistence ("persistently"), or an anchor to an event ("at delivery", "when labor begins", "develops during labor").

### 6.4 Logic

With two or more conditions, `logic` combines their ids with `and`, `or`, `not` and parentheses; each condition appears exactly once. A single condition needs no logic (or `not c1`). **Record-level `logic` asserts that the structure is settled by the text.** Each connective in it must come from one of three sources:

- a connective or sufficiency word in the cited text: "and", "or", "either", "both", "any of", "all of", "one or more", "unless", "except", "without", "otherwise";
- a count that makes the items separate cases ("two patient populations: A; B" → `or`);
- a fixed rule of this protocol: inherited heading and lead-in conditions are conjoined (§5.3); "no X", "without X", "unless X" and "otherwise" give `not` (§6.1, §5.1).

Anything else is **not** written as record-level logic. It is a structural ambiguity with one logic expression per reading (§9):

- a list with no connective ("include: a, b, c", "(a, b, c)", "a; b");
- a word that admits two connectives ("reserved for A and B contraindications": both or either);
- an open qualifier scope (§5.1).

| Case | Example | Recorded as |
|---|---|---|
| explicit conjunction | "if fever and rash are both present" | `logic: "c1 and c2"` |
| explicit disjunction | "kidney disease or liver disease"; "any of: …" | `logic: "c1 or c2"` |
| unresolved conjunction vs disjunction | "reserved for allergy and intolerance" | readings `c1 and c2` / `c1 or c2` |
| enumeration without connective | "Warning signs include: cough, wheeze" | `enumeration` readings: any listed item (`or`) / the items together (`and`) |

**Time anchors.** A relative time ("later", "for 5 weeks", "within 4 hours", "old") is measured from a reference event. Three cases:

- **Explicit anchor.** The text names the reference event ("≥4 hours … before delivery", "4 hours after drug C"). The condition is `explicit` and its text may name the event.
- **Interpreted anchor.** The text does not name the event, but exactly one candidate is offered by position or reference ("Repeat it 2 hours later" after a recheck). The condition is `interpretation` and its text names the event.
- **Open anchor.** The text offers two or more candidate events: a heading and a sentence naming different events, or a sentence naming two earlier events. Record a `temporal-anchor` ambiguity naming the condition. The condition text then keeps the source words exactly (equal to its excerpt; checker), so no reference event is added. When the text offers no candidate at all, the condition text keeps the source words and no anchor is added.

### 6.5 Action timing

`actionTiming` records a time constraint on the **action** rather than its applicability: "immediately", "every 4 hours until delivery", "for 36–48 hours", "48 hours before discharge", "never delay … to achieve 4 hours". Time parameters internal to a technique (incubation time, infusion duration) are action content (§2), not action timing.

## 7. Pattern taxonomy

A record may carry several patterns. **Derived** patterns follow mechanically from the structure (§7.17 table); the checker requires them exactly. Two are analyst-assigned: `repeated-assessment` and `other`. Patterns describe the source's structure, never the language's support.

### 7.1 `multiple-indications`

- **Definition.** Two or more alternative conditions, each sufficient (with any shared context) to make the same requirement apply.
- **Include.** "Give X if any of: A, B, C"; "A or B indicates X".
- **Exclude.** Criteria that must all hold (→ `conjunctions-alternatives`); alternative *actions* (→ `alternative-recommendations`); alternative values of one attribute (§5.2).
- **Positive.** "Administer prophylaxis if any of: preterm, prolonged rupture, fever."
- **Counterexample.** "Give drug A or drug B" — one indication, two actions.
- **Distinguish.** Alternative indication = several reasons for one action. Alternative action = several actions for one reason. Derived: an `or` node with ≥2 operands each containing an `indication` condition.

### 7.2 `conjunctions-alternatives`

- **Definition.** Conditions combined with `and`, or alternatives among conditions that are not each an indication (e.g. alternative exclusions, alternative earlier actions).
- **Include.** "Term AND unknown status AND no risk factors"; "contraindicated if A or B".
- **Exclude.** A single condition; disjunctions of indications only (→ `multiple-indications`).
- **Positive.** "For term patients without risk factors, observation is reasonable."
- **Counterexample.** "If positive, give X" (one condition).
- **Distinguish.** Derived: any `and` node, or any `or` node that does not qualify for 7.1.

### 7.3 `required-prerequisites`

- **Definition.** A condition necessary for the action to be permissible or valid that is not itself a reason to act.
- **Include.** "Only if susceptibility confirmed", "if available", "reserve for", "(only 2nd–3rd trimester)", "with appropriate instruction".
- **Exclude.** Conditions that alone direct the action (→ indication).
- **Positive.** "Drug C (only if susceptibility confirmed)."
- **Counterexample.** "If the culture is positive, give prophylaxis" — the positive culture is the reason to act.
- **Distinguish.** Prerequisite vs indication: would the source direct the action whenever this condition holds? Yes → indication; only together with some other reason → prerequisite. Derived: role `prerequisite`.

### 7.4 `exclusions-contraindications`

- **Definition.** A condition whose presence removes applicability or forbids the action, including contraindications and population exceptions phrased as absence ("no X", "without X", "unless X").
- **Include.** "Contraindicated in history of reaction R"; "do not require screening if A"; "unless allergic".
- **Exclude.** Unknown or unavailable information (→ an indication on the unknown state, §6.1); an earlier action already done (→ `completion-of-earlier-actions`).
- **Positive.** "Drug C: contraindicated with history of colitis."
- **Counterexample.** "When results are unavailable, give prophylaxis if risk factors are present" — unavailability is an indication, not an exclusion.
- **Distinguish.** Exclusion vs missing evidence: an exclusion is a known, present finding; missing evidence is the absence of knowledge. Derived: role `exclusion`.

### 7.5 `mixed-evidence-scope`

- **Definition.** One requirement reads evidence from two or more stated time frames (point of care, earlier in the current episode, before the current episode).
- **Include.** "Bacteriuria during current pregnancy or a previous affected infant"; "well-appearing newborn after inadequate intrapartum prophylaxis".
- **Exclude.** Conditions whose scope the source does not state.
- **Positive.** "Unknown status at labor + colonization in a previous pregnancy."
- **Counterexample.** "Fever ≥38 °C or rupture ≥18 h at labor" — both point of care.
- **Distinguish.** Derived: ≥2 distinct scopes other than `unspecified`.

### 7.6 `shared-evidence`

- **Definition.** The source explicitly uses the same evidence item as input to two or more different decisions, and says so (one statement names the reuse, or both decisions name the item as an input in the same terms).
- **Include.** "Document dose times for neonatal risk assessment" plus an adequacy rule that uses dose times; a calculator listing inputs that another requirement also reads, when the source states the reuse.
- **Exclude.** Two requirements that merely mention the same concept (e.g. gestational age appears everywhere) — not recorded; this under-counts by design (§12). A decision that consumes another decision's output (→ `dependent-decisions`).
- **Positive.** "The model incorporates … prophylaxis timing" + "document timing of doses for neonatal risk assessment".
- **Counterexample.** "Category K defined by R1" used by R2 → dependency, not shared evidence.
- **Distinguish.** Shared evidence: two decisions read the same *observation*. Dependency: one decision reads another decision's *result*. Derived: participates in `shares-evidence-with`.

### 7.7 `dependent-decisions`

- **Definition.** A requirement's condition is the result of another requirement's decision, classification or definition in the same source.
- **Include.** "Cefazolin for low-risk allergy", where low-risk is defined by another record; "adequate prophylaxis" used by neonatal observation rules; "not required because they automatically receive X".
- **Exclude.** The result of an *action* (a test result, a response to treatment → `conditional-follow-up`).
- **Positive.** "Well-appearing infants with adequate prophylaxis: 48 h", with adequacy defined elsewhere.
- **Counterexample.** "If the culture returns positive, give prophylaxis" — follow-up on a test result.
- **Distinguish.** Derived: source of a `depends-on` relation.

### 7.8 `temporal-conditions`

- **Definition.** Applicability, satisfaction or validity depends on time, or the action carries a time constraint (§6.3, §6.5).
- **Include.** Gestational-age windows, validity periods, "within N hours", "until delivery", "immediately", "persistently", "develops during labor".
- **Exclude.** Technique-internal times (incubation, infusion duration); repetition itself without a time bound (→ `repeated-assessment` alone).
- **Positive.** "Results remain valid for 5 weeks."
- **Counterexample.** "Inoculate into broth for 18–24 hours before subculture" (technique).
- **Distinguish.** Temporal restriction vs repeated assessment: a temporal restriction limits *when* something applies or *how long* it lasts; repeated assessment means the *assessment recurs*. A monitoring requirement "for 36–48 hours" carries both. Derived: any condition `temporal: true` or `actionTiming` present.

### 7.9 `provider-judgment`

- **Definition.** The source delegates a decision to the clinician or to shared decision-making.
- **Include.** "Consider via shared decision-making"; "may be considered"; "at clinician discretion".
- **Exclude.** Clinician observations used as evidence ("well-appearing", "clinical signs"); institutional policy choices (→ `other`, label `institutional-policy`); a source that states a criterion vaguely without delegating (→ ambiguity or omission).
- **Positive.** "Colonization in a previous pregnancy (consider via shared decision-making)."
- **Counterexample.** "Evaluate immediately if clinical signs develop" — an observation-triggered instruction.
- **Distinguish.** Provider judgment vs incomplete authoring rule: judgment is **stated delegation** (a cue such as consider/discretion/shared decision); an incomplete rule is a criterion the source uses without defining and without delegating (→ §10 omission). Derived: role `judgment`.

### 7.10 `conditional-follow-up`

- **Definition.** A requirement triggered by the outcome or occurrence of an earlier action of the same plan (a test result, the course of a treatment, a change during observation).
- **Include.** "If the culture returns positive, give prophylaxis when labor begins"; "if labor stops, discontinue antibiotics"; "positive results require prophylaxis".
- **Exclude.** Consuming another requirement's classification (→ `dependent-decisions`); a condition about whether an earlier action was done or is still valid (→ `completion-of-earlier-actions`).
- **Positive.** "If negative, repeat screening at 36–37 weeks."
- **Counterexample.** "Unless a valid culture exists within 5 weeks, obtain a culture" (completion of an earlier action).
- **Distinguish.** Derived: source of a `follows` relation to the record of the earlier action.

### 7.11 `repeated-assessment` (analyst-assigned)

- **Definition.** The requirement asks for an assessment, observation or test to recur or continue over a period (serial examinations, monitoring for N hours, repeat screening, re-check on readmission).
- **Include.** "Structured serial examinations for 36–48 hours"; "repeat screening at 36–37 weeks"; observation-duration requirements.
- **Exclude.** Repeated *treatment* doses ("every 4 hours until delivery" → `temporal-conditions` via action timing); a single assessment at a time point.
- **Positive.** "Well-appearing newborns undergo serial examinations for 36–48 hours."
- **Counterexample.** "Maintenance: 1 g every 8 hours until delivery."
- **Distinguish.** See 7.8.

### 7.12 `completion-of-earlier-actions`

- **Definition.** A condition about whether, when, how or with what agent an earlier care action was performed, or whether its result is still valid.
- **Include.** "Unless a valid culture within 5 weeks"; "≥4 hours of agent before delivery constitutes adequate prophylaxis"; "after inadequate prophylaxis".
- **Exclude.** The *content* of the earlier action's result (→ `conditional-follow-up`); a patient finding.
- **Positive.** "Results remain valid for 5 weeks."
- **Counterexample.** "If the culture is positive …" (result content).
- **Distinguish.** Completion vs exclusion: "unless already done and valid" is completion; "unless allergic" is exclusion. Derived: role `earlier-action`.

### 7.13 `alternative-recommendations`

- **Definition.** Two or more actions offered for the same situation, any one of which satisfies the source.
- **Include.** "Drug A preferred; drug B acceptable alternative"; "three equivalent approaches; institutions choose"; "amoxicillin, cephalexin or nitrofurantoin".
- **Exclude.** Branches for different situations (allergic vs not); alternative conditions (→ 7.1).
- **Positive.** "Culture is the gold standard; NAAT from enriched broth is acceptable."
- **Counterexample.** "Cefazolin for low-risk allergy" vs "penicillin" — different situations.
- **Distinguish.** Derived: participates in `alternative-to`.

### 7.14 `conflicting-recommendations`

- **Definition.** Two requirements prescribe incompatible actions or modalities for the same explicitly stated situation, under their **literal** text, and the source does not resolve which governs.
- **Include.** "Always do X when S" and "never do X when S".
- **Exclude.** Incompatibility that appears only under one reading (→ an entry in `ambiguities` on the record naming the possible conflict); overlapping requirements that a single action can satisfy (48 h satisfies both "36–48 h" and "48 h"); differences in wording only.
- **Positive.** (Not found in the pilot.) "Repeat test T at visit V" and "do not repeat test T at visit V".
- **Counterexample.** "Reserve vancomycin for contraindications" vs "vancomycin for unknown susceptibility" — compatible or not depending on whether unknown susceptibility counts as a contraindication → ambiguity.
- **Distinguish.** Derived: participates in `conflicts-with`. Never resolve a conflict; never choose precedence.

### 7.15 `missing-source-information`

- **Definition.** The source itself creates a gap that a real rule would need filled. Recorded only when (a) the source names a branch, exception or outcome but gives no action for it ("no prophylaxis unless chorioamnionitis develops" — nothing said for when it develops); (b) the source uses a category it coins as a decision criterion without defining it anywhere ("at-risk infants"); or (c) the source's own case partition leaves a stated case without an outcome (a table that omits a combination its rows define).
- **Include.** As above; the record describes the omission and cites the surrounding text.
- **Exclude.** Clinical details a clinician might want but the source's structure does not call for; clinical observation terms ("well-appearing"); action parameters not given ("adjust for renal impairment" with no adjustment — recorded in the statement, not as an omission); stated delegation (→ judgment).
- **Positive.** "GBS negative → no IAP unless chorioamnionitis develops": the action on chorioamnionitis is not stated.
- **Counterexample.** "Consider via shared decision-making" — stated delegation, not an omission.
- **Distinguish.** Source omission vs implementation limitation: an omission is something the **source** does not say; an implementation limitation is something the source says that the **language** cannot express. K1 records only omissions; implementation limitations are assessed in K1c/K3 (§11). Derived: record or any condition with provenance `unstated-clinical`.

### 7.16 `other` (analyst-assigned, must be described)

Use when a structural feature is present that none of 7.1–7.15 captures. Each entry has a kebab-case `label` and a `description` of what is present. Reuse an existing label when the same structure recurs; coin a new label only when none fits, and report it. Labels in use after the pilot:

| Label | Structure |
|---|---|
| `procedure-specification` | a requirement constraining how an action is performed (specimen technique, collection order, laboratory method, who performs it) rather than whether |
| `evidence-precedence` | a rule that one evidence item does not override, or overrides, another ("negative result does not override risk factors") |
| `action-precedence` | a rule ordering concurrent care actions ("do not delay intervention X to complete Y") |
| `institutional-policy` | the decision is delegated to an institution or protocol, not to the point-of-care clinician |
| `other-subject` | the requirement's action or evidence concerns a person other than the plan's patient (e.g. a newborn) |
| `computed-risk-model` | the decision is computed by a named model or calculator from several inputs |

`other` never replaces a derived pattern and never hides a requirement: the record still exists with its full structure.

### 7.17 Derivation summary and overlaps

| Pattern | Derived from |
|---|---|
| multiple-indications | `or` node with ≥2 operands containing an indication |
| conjunctions-alternatives | any `and` node, or any other `or` node |
| required-prerequisites | condition role `prerequisite` |
| exclusions-contraindications | condition role `exclusion` |
| mixed-evidence-scope | ≥2 distinct stated scopes |
| shared-evidence | participates in `shares-evidence-with` |
| dependent-decisions | has `depends-on` |
| temporal-conditions | a condition with `temporal: true`, or `actionTiming` |
| provider-judgment | condition role `judgment` |
| conditional-follow-up | has `follows` |
| completion-of-earlier-actions | condition role `earlier-action` |
| alternative-recommendations | participates in `alternative-to` |
| conflicting-recommendations | participates in `conflicts-with` |
| missing-source-information | provenance `unstated-clinical` on the record or a condition |
| repeated-assessment, other | analyst |

**Readings.** For a record with a structural ambiguity (§9), each pattern is derived **per reading**. A reading uses its own logic and only the conditions that logic references; relations, action timing and record provenance are common to all readings. A pattern derived in **every** reading goes in `patterns` (it holds whatever the text means). A pattern derived in **some but not all** readings goes in `readingDependentPatterns`; the checker requires both lists exactly. Analyst-assigned patterns are not reading-dependent, except (r3) on a record that is absent under some reading (§9): no pattern holds in a reading where the requirement does not exist, so every pattern of such a record, analyst-assigned ones included, is reading-dependent. An absent reading derives no pattern. A reading-dependent pattern never enters a definitive count (§12).

(r3) **Prerequisite polarity and patterns.** `required-prerequisites` is derived from role `prerequisite` whatever its polarity, so "only if no X" counts once, as a prerequisite, not as `exclusions-contraindications`. A negated `exclusion` still gives `exclusions-contraindications`. No condition gives both. `multiple-indications`, `conjunctions-alternatives`, `conditional-follow-up` and `dependent-decisions` are derived as before; a prerequisite is never an indication operand of `multiple-indications`.

Overlaps are allowed and expected: a record carries **every** pattern its structure supports. The overlap rule is therefore not "pick one" but "decide the structure", and the structural decision rules are the role test (§6.1), scope (§6.2), the relation definitions (§8) and the literal-incompatibility test (7.14).

## 8. Relations and groups

### 8.1 Relation types

| Type | From → to | Meaning |
|---|---|---|
| `restates` | later → earlier first occurrence(s) | same action(s), same modality, conditions equal or a subset — fully covered by the target(s) taken together; adds nothing. Excluded from distinct counts. |
| `refines` | later → earlier | same action as the target, adding or changing a condition, timing, modality or detail |
| `exception-to` | exception → rule | this record carves an exception or contraindication out of the target rule |
| `alternative-to` | alternative → first alternative | §7.13 |
| `depends-on` | consumer → producer | §7.7 |
| `follows` | follow-up → earlier action | §7.10 |
| `shares-evidence-with` | either direction (stored once) | §7.6 |
| `conflicts-with` | either direction (stored once) | §7.14 |
| `about` | omission → record | the record the omission concerns (§10) |

### 8.2 Repeated statements

Record every occurrence (traceability), but link later occurrences: `restates` when fully covered (excluded from distinct counts); `refines` when anything is added or changed (counted, linked). Point `restates` at the first occurrence, never at another restatement. Do not record the same occurrence twice: two records with the same citation must belong to the same group (the checker enforces this).

### 8.3 Groups

Records split from one sentence, list or table share `group` (`<PREFIX>-Gnn`, two or more digits, §17). Each group is **declared** at document level with `shared`: the citations of the conditions that govern the whole construct (§5.1). The list is empty when nothing is shared, e.g. a heading that supplies only a cue. Every member, except an omission record (which describes a gap and carries no guard), must carry a condition with each shared citation, and that condition must hold in every reading. An omission record that cites the same text as the record it concerns joins that record's group. Group members' citations form one contiguous block, apart from lines excluded by coverage. Relations inside a group (alternatives, follow-ups) are still recorded explicitly; the group records only common origin. K1c can count by group to avoid inflating a pattern by splitting.

## 9. Ambiguity

Record an entry in `ambiguities` when the literal text supports two or more materially different readings. Each entry has:

- a `kind`:
  - `connective` (and vs either);
  - `enumeration` (list without connective);
  - `qualifier-scope`;
  - `temporal-anchor`;
  - `reference` (what a word refers to);
  - `modality` (prohibition vs lack of requirement);
- a `description`;
- two or more `readings`;
- optionally, the `conditions` it concerns. These are required for `temporal-anchor`.

Never choose a reading: the statement keeps the source wording, and no record field may encode one reading as established fact.

**Structural and non-structural ambiguities.**

- **Structural.** The readings differ in which conditions apply or how they combine. Every reading carries its own `logic`, and the record carries **no** record-level `logic`. At most one structural ambiguity per record. `connective` and `enumeration` ambiguities are always structural (checker).
  - Conditions common to every reading are referenced by every reading; that common structure is what the record states whatever the reading.
  - A condition referenced by only some readings exists as words in the source, so its provenance covers what it says. Whether it applies to the record is carried only by the readings.
  - Where the readings need opposite roles for the same words, record two conditions citing them (e.g. "if present" as an indication for one reading and as an exclusion negated by another).
- **(r3) Existence.** A reading may also say that under it the source states **no such requirement** (`absent: true`), or that the requirement holds **without condition** (`unconditional: true`). §16 gives the rules.
- **Non-structural.** The readings do not change the conditions or their combination; for example, a time anchor that is open in every reading, or what "immediately" governs where no condition changes. The readings carry text only and record-level logic stays.

Patterns are derived per reading (§7.17): certain patterns in `patterns`, reading-dependent ones in `readingDependentPatterns`.

| Situation | Example | Patterns |
|---|---|---|
| readings that change a pattern | "include: cough, wheeze" (`or` gives `multiple-indications`, `and` gives `conjunctions-alternatives`) | both reading-dependent |
| readings that share a pattern | "reserved for allergy and intolerance" (both readings give `required-prerequisites`, `conjunctions-alternatives`) | certain |

A reading-dependent relation (e.g. an alternative that exists only under one reading) and a reading-dependent incompatibility with another record are described in the ambiguity, not recorded as relations. (r3) A record absent under some reading carries no relation, and no relation targets it: every relation would assert an endpoint that may not exist.

**Uncertainty is not omission.** An ambiguity is uncertainty about what the source **says**: the words allow two or more readings, and the record keeps them all. Missing source information (§10) is something the source **does not say** at all; it is recorded as an omission and never as a reading. A reading never supplies content the source lacks (a threshold, an action, a timing); if every reading would need such content, the gap is an omission.

Genuine ambiguity is decided by the text, not by clinical plausibility: "two readings exist that the words allow" — not "a clinician would know which is meant".

## 10. Missing source information (omission records)

An omission is a record with `provenance: unstated-clinical`, `modality: unspecified`, `modalityCue: null`, pattern `missing-source-information`, an `about` relation to the record concerned (where one exists), and a citation of the surrounding text that creates the gap (§7.15 a–c). The statement says what the source does **not** state, in the form "The source does not state …". It never proposes the missing content (no threshold, drug, timing, precedence, contraindication or authority). An omitted *condition* of an otherwise stated requirement may instead be a condition with provenance `unstated-clinical` on that record.

## 11. Provenance classes

Exactly one class per record and per condition (SPEC §6).

| Class | Decision rule | Example | Counterexample |
|---|---|---|---|
| `explicit` | The cited text states it, including through §5.3 inheritance from a heading or lead-in and the §5.3 table rules. Neutral rewording is allowed; adding a term, threshold, link or reading is not. | "Penicillin G is the preferred agent" → recommended, explicit. | Linking a regimen to "high-risk allergy" because it is printed below that paragraph, when the text does not say so → interpretation. |
| `interpretation` | A reasonable reading the text does not settle: links by position or proximity between sentences, identifying the items an "either"/"otherwise" refers to, an anchor with exactly one candidate event (§6.4), treating a phrase as a condition the text implies but does not state. Where the text supports two or more readings, none is chosen: record an ambiguity (§9). | "Appropriate prenatal antibiotics include …" read as applying to the treatment-indicated rows of the preceding table. | "Low-risk allergy allows cephalosporin use" — stated; explicit. |
| `unstated-clinical` | The source creates a gap a real rule would need filled (§7.15 a–c); the record or condition describes the gap only. | "The source does not state the action when chorioamnionitis develops." | A clinician's wish for more detail not called for by the source's structure → not recorded. |
| `authoring-assumption` | A nonclinical modelling choice made when **authoring** a program (IDs, value-set names, scenario structure). | K4: naming a value set `gbs-positive-results`. | Any K1 record: extraction makes no authoring choice. **Not assigned in K1** (checker `E-PROFILE`). |
| `implementation-limitation` | The language or runner cannot express or execute a source requirement. | K3: "no encounter ordering (L-4) cannot express 'readmission >5 weeks later'". | A K1 record of the same requirement: it is `explicit` with pattern `temporal-conditions`; capability is assessed in K1c/K3. **Not assigned in K1** (checker `E-PROFILE`). |

Rules: the record's provenance covers its action and modality; each condition's provenance covers that condition's content. The logical structure has its own status: record-level `logic` asserts a structure settled by the text (§6.4), and readings carry a structure the text leaves open (§9). Choosing a reading is therefore never recorded as an `explicit` structure, and a structure is never invented to make a reading definite. An `interpretation` is never written as `explicit`. Mechanical structure choices made by this protocol (record IDs, split boundaries, condition IDs, segment boundaries) are method, not provenance: they are defined by the rules above and reviewed as such.

## 12. Citations, normalization and counting

**Citation.** Every record carries `file`, `sha256` (equal to the manifest and to the actual bytes), `lines` (1-based, inclusive, first ≤ last) and a verbatim `excerpt`. Every condition, action timing, `modalitySource` and group `shared` entry carries `lines` and `excerpt` from the same file, verified the same way.

**Lines.** Bytes are decoded as UTF-8; a leading byte-order mark is removed; the text is split on LF; one trailing CR is removed from each line; a final empty piece after a trailing LF is not a line.

**Whitespace normalization.** Each cited line is normalized by collapsing every run of Unicode whitespace (including tabs) to one space and trimming. Non-blank normalized lines are joined with one space. The normalized excerpt must occur in that text **and** the occurrence must touch the first and the last cited line (so ranges are tight). The first and last cited lines must not be blank. No other normalization (case, punctuation, Unicode form, quotes, dashes) is applied: excerpts are copied byte-for-byte apart from whitespace.

**Mechanical vs semantic.** The checker proves that a citation is present at the stated lines, that structure and patterns are consistent and that every line is accounted for. It does not prove that the excerpt supports the statement, that a role or scope is right, or that an exclusion is justified. Those are review questions (REVIEW §3.2–3.3).

**Counting guidance for K1c** (not performed here):
- Count *distinct requirements* as records without a `restates` relation, and report record counts and group counts separately.
- **Definitive pattern frequencies count `patterns` only.** Report `readingDependentPatterns` as a separate "possible" count beside them, never added to the definitive count.
- Report ambiguities by kind, structural and non-structural separately.
- Report conditions referenced by every reading separately from conditions that occur only in some readings. (r3) All conditions of a record absent under some reading occur in some readings only.
- (r3) Report records absent under some reading separately ("possible requirements"; checker summary line). They count as records and as distinct requirements (they are not restatements), but none of their patterns enters a definitive count, and they never stand in for a requirement in a reading where they are absent.
- Report records with `modalitySource` as a count of inherited cues; they contribute nothing to conditions or patterns.
- Report derived and analyst-assigned patterns separately; report `other` by label; treat `shared-evidence` as a conservative lower bound (§7.6); count omissions separately from stated requirements; report excluded segments by reason so excluded source features stay visible.

## 13. Self-review before submitting records

Answer for each source: (1) Could another analyst reproduce each record from the text and this protocol? Where not, is there an ambiguity entry? (2) Is every interpretation labelled? (3) Is any requirement dropped because it seemed unimportant or inexpressible? (4) Are restatements linked, and splits grouped? (5) Does any omission propose content? (6) Is any scope or temporal flag inferred rather than read? (7) Is any `other` label new, and is it described? (8) Does any record-level logic use a connective the text does not state (§6.4)? (9) Does every record split from one instruction carry the instruction's shared conditions (§5.1)? (10) Is any condition there only to carry a cue (§4)? (11) Does any condition text add a reference event the text does not name (§6.4)?

## 14. Pilot refinements folded into r1

The GBS pilot (K1a) changed the draft protocol before the records were finalized; every pilot record was rechecked against the final text:

1. Added the `descriptive` modality (§2, §4) for decision-relevant effect statements without an instruction; without it such statements would have been dropped or promoted to instructions.
2. Added the bare "no X" → `not-required` and table "No/Not needed" rules (§4, §5.3) after a summary step "no IAP unless …" and a table cell "No" admitted both a prohibition and a no-requirement reading.
3. Restricted condition inheritance to headings and lead-ins (§5.3) after paragraph-level inheritance produced inconsistent condition sets for adjacent sentences.
4. Added the heading-restatement rule (§5.3) after a heading ("at Labor Onset") and its first sentence ("at delivery") gave different time anchors.
5. Added `earlier-action` as a role distinct from `exclusion` (§6.1) for "unless already valid" conditions.
6. Added the literal-incompatibility test (7.14) after two reading-dependent tensions were found; both are ambiguities, not conflicts.
7. Made `shared-evidence` explicit-reuse only (7.6) after concept co-mention would have marked most records.
8. Coined six `other` labels (§7.16).
9. Added the omission triggers (a)–(c) (§7.15) to bound omission records.
10. Extended the §4 cue table with the cues the pilot met (allowing, requiring, "X Required" header, reserve for, contraindications heading, do not constitute, is NOT a, remain valid, determines, does not override); before the extension "Reserve for" was recorded with the closest synonym.
11. Excluded program-level implementation statements from §2 after a conclusion sentence ("effective prevention requires systematic implementation of …") was first recorded as a restatement with a different modality, which §8.1 does not allow.
12. Distinguished headings, lead-ins and regimen labels (§5.3) and fixed gestational-age scope (§6.2) after the first pilot run.
13. Omission records join the group of the record they concern (§8.3), after the checker's duplicate-citation rule (`E-DUPCITE`) flagged both omissions.

## 15. Review repairs in r2

The [K1a review](../../reviews/K1a.md) found four defects; r2 corrects the method, not only the cited records. The pilot was reassessed in full under r2 (see the K1a artifact's repair section for the record-by-record mapping).

1. **F1 — unresolved structure.** Record-level logic now asserts a structure settled by the text (§6.4: stated connectives, counts, fixed protocol rules). Lists without a connective, and/either wordings and open qualifier scopes become structural ambiguities with per-reading logic (§9). Patterns are derived per reading; only patterns common to all readings are certain, and the rest are `readingDependentPatterns`, kept out of definitive counts (§7.17, §12). Time anchors are explicit, interpreted or open; an open anchor keeps the source words (§6.4).
2. **F2 — shared conditions of split instructions.** §5.1 gives six deterministic rules (shared guards on every split record, branches and nested conditionals, one-conjunct qualifiers, open scopes). Groups are declared with their shared conditions, and the checker verifies them on every member and every reading (§8.3). Headings scope to the next heading when the source marks no levels (§5.3).
3. **F3 — citation support is not a condition.** Cue evidence moved to `modalitySource`; condition excerpts no longer count as cue evidence, and a non-judgment condition that cites the cue is an error (§4). The heading/lead-in table distinguishes modality-only, applicability-only, both, a shared lead-in condition and organizational headings.
4. **F4 — validation.** The record format is `k1-records/2`. The checker validates types before use, rejects explicit nulls and booleans used as integers, and keeps shape-invalid records out of derivation (records.schema.md).
5. **Scope clarification.** §2 now separates explicit instructions, descriptive statements, historical guideline changes and background. A guideline-history line is covered by the new `guideline-history` exclusion reason (§3) and never becomes a current prohibition.

## 16. Method repair r3 (K1b.3 blocker)

The [K1b.3 blocker confirmation](../../reviews/K1b/K1b.3.md) and [K1a invalidation](../../reviews/K1a.md) found two general limitations. r3 adds the smallest representation for each; nothing else in r2 changes.

### 16.1 Existence per reading

A structural ambiguity's reading (r3 records) is exactly one of:

| Reading | Meaning |
|---|---|
| `{text, logic}` | the requirement exists and applies when the logic holds |
| `{text, unconditional: true}` | the requirement exists without condition under this reading |
| `{text, absent: true}` | under this reading the source states no such requirement: its words do not create this action (or definition) |

Rules (checker `E-AMBIG`, `E-TYPE`, `E-LOGIC`):
1. `absent` and `unconditional` take only `true`; a reading carries exactly one of `logic`, `unconditional`, `absent`. A structural reading with none of them is an error: missing logic is never read as absence or as no condition, and malformed logic is an error, never absence.
2. Only `qualifier-scope` and `reference` ambiguities may have absent or unconditional readings: the open question is whether the words attach an action (or a condition) to this record. `connective`, `enumeration`, `temporal-anchor` and `modality` ambiguities keep r2 rules.
3. At least one reading is not absent, and the readings differ pairwise in structure (r2 rule; `absent` and `unconditional` each count as one structure, so two absent readings are never distinct). An ambiguity whose readings are all absent is never valid: such a "requirement" is not stated by the source under any reading.
4. An absent reading carries no logic and no conditions; it is not "present with an unmet condition", not "unknown information", not `not-required`, not a prohibition and not an omission. An omission record (§10) never carries existence markers: uncertainty is not omission.
5. A record with conditions references each of them in some reading; an unconditional reading of such a record says the requirement holds without them in that reading. A record with **no** conditions expresses "exists under one reading, absent under another" with an unconditional and an absent reading, so no patient condition is ever invented to carry existence.
6. The record stays grounded as before: its citation is the source text that, under the present readings, states the requirement; the statement keeps the source wording and names the open scope.

### 16.2 Groups, inheritance and splits

- Shared group conditions (§8.3), heading and lead-in conditions (§5.3) and the conditions of the branch that introduces a split (§5.1) govern **every reading in which the requirement exists**; an absent reading is not required to reference them, and an unconditional reading cannot occur on a record that carries them.
- Splitting is unchanged: each action is its own record. When one open construct can create several actions, each record says for itself, by readings, whether it exists; records in one group that carry the same open construct (same ambiguity kind and description) list the same readings in the same order (checker `E-AMBIG`), so a reading means one thing across the group. Alternatives and nested branches inside an absent record are described in its ambiguity, never recorded as relations.

### 16.3 Patterns and counts

See §7.17 and §12: an absent reading derives nothing; a record absent under some reading has no certain patterns, its analyst-assigned patterns are reading-dependent, its conditions are some-reading conditions, it is counted as a possible requirement, and its ambiguity is structural.

### 16.4 Relations

A record absent under some reading has no relations, and no relation (`restates`, `refines`, `exception-to`, `alternative-to`, `depends-on`, `follows`, `shares-evidence-with`, `conflicts-with`, `about`) targets it (checker `E-REF`). Its links are described in the ambiguity, as §9 already requires for reading-dependent relations. So a reference can never make a requirement exist in a reading where it is absent.

### 16.5 Necessary versus sufficient

§4 (necessity qualifiers are not cues), §6.1 (role records force, independent of polarity; negated prerequisites), §7.17 (prerequisite patterns whatever the polarity). Neutral contrasts, all with the same action and condition:

| Source | Modality | X role, polarity | Certain patterns |
|---|---|---|---|
| A. Perform A only if X | instructed | prerequisite, positive | required-prerequisites |
| B. If X, perform A | instructed | indication, positive | — |
| C. Perform A only if no X | instructed | prerequisite, negated | required-prerequisites |
| D. If no X, perform A | instructed | exclusion, negated | exclusions-contraindications |
| E. A is acceptable only if no X | permitted ("acceptable") | prerequisite, negated | required-prerequisites |
| F. Avoid A when X | discouraged | exclusion, positive | exclusions-contraindications |
| G. Do not perform A when X | prohibited | exclusion, positive | exclusions-contraindications |
| H. (silent about A) | no record | — | — |

A record whose logic holds states what its modality says, and its prerequisites are necessary conditions of that statement; a prerequisite's satisfaction never by itself directs or permits the action.

### 16.6 Compatibility

`k1-records/2` records keep r2 meaning: the checker validates them by r2 rules (existence markers are unknown fields; polarity and cue rules do not apply), and their summaries are unchanged. They are not reinterpreted. Migration of an accepted record to `k1-records/3` is a new extraction decision for the re-accepting reviewer (README §7 rule 9); the K1a artifact lists the candidates. (Amendment §17: the identifier grammar is shared by both formats; it is not an r2/r3 semantic difference.)

## 17. Identifier capacity amendment (2026-12-22, D-K1b-4)

[D-K1b-4](../../DECISIONS.md#4-raised-decisions) (Option C, items 1–5) and the [K1a reopening](../../reviews/K1a.md) remove the fixed widths that limited a source to 999 record IDs and 99 group IDs. This is a grammar extension of identifiers only: no field, reading, role, pattern, relation or coverage rule changes, and no existing ID changes.

### 17.1 Grammar

One rule for every `idPrefix` and for both record formats (`k1-records/2` and `/3`):

| Identifier | Form | Numeric suffix (canonical) |
|---|---|---|
| record | `<idPrefix>-R<n>` | `00[1-9]`, `0[1-9][0-9]` or `[1-9][0-9]{2,}`: at least three digits, zero-padded to three, never more padding |
| group | `<idPrefix>-G<n>` | `0[1-9]` or `[1-9][0-9]+`: at least two digits, zero-padded to two, never more padding |

- Valid: R001, R009, R010, R099, R100, R999, R1000, R1001, R9999, R10000, R100000; G01, G09, G10, G99, G100, G101, G999, G1000, G10000.
- Not valid: R0, R00, R000, R1, R01, R0001, R0999, R01000; G0, G00, G1, G001, G099, G0100; any sign, space, decimal point, exponent, trailing character or non-ASCII digit; another prefix or kind.
- The value is positive and has exactly one spelling, so two different strings never name the same number. There is no upper bound and no contiguity requirement. Retired IDs are still never reused (records.schema.md §4).
- An ID is an exact string. It is never normalized, truncated or aliased: validation, reporting, relations and group membership use the string as written.

### 17.2 Order

Record IDs still increase in file order (gaps allowed). Order is numeric: a longer canonical suffix is larger, and equal widths compare digit by digit (R998 < R999 < R1000 < R1001; R9999 < R10000). The checker compares (width, digits) and never converts an ID to an integer, so there is no digit limit and long IDs cannot raise an exception. Groups have no order requirement.

### 17.3 Capacity

The grammar is unbounded. Physical limits (memory, file size) remain and are not a method rule. Block allocations for the remaining K1b.7 parts and the earlier-part change-ID convention (D-K1b-4 items 6–7) belong to a separate K1b PLAN repair.

### 17.4 Compatibility and version

The labels `r3` and `k1-records/3` are kept:
- every accepted record file is byte-identical and its checker output is unchanged ([amendment evidence](../K1a/id-expectations.md));
- no field meaning changes;
- every accepted ID is already canonical.

The amendment only newly rejects R000, G00 and non-ASCII digits, which the `\d` class used to accept and which no accepted file contains. A new label would force migration of accepted files and of the K1b.7a acceptance digest without changing any meaning. Precedent: r3 repair round 2 changed checker behaviour under the same label. `k1-records/2` documents keep every r2 rule; only the identifier grammar is shared (§16.6).
