# K1 structural-analysis protocol

**Revision:** r1 (K1a, 2026-12-16). The draft was written alongside the GBS pilot; §14 lists the refinements the pilot caused. All were folded into r1, and every pilot record was then regenerated and rechecked against the final r1 text (checker and manual pass). **Status:** proposed method, awaiting independent review. **Applies to:** K1b extraction and K1c synthesis. Record format: [records.schema.md](records.schema.md). Checker: [check-records.py](check-records.py).

This protocol describes **what a care-plan source requires**, structurally. It does not ask whether the Pathway Language (PPL) can express it; that is K1c (matrix) and K3 (mapping). Do not drop, merge or reshape a requirement because the language cannot express it today. Do not complete, correct or clinically interpret the source.

## 1. Inputs and procedure

Inputs: one source file listed in the pinned [corpus manifest](../../../corpus/manifest.json) and classified `care-plan source` in [corpus-classification.json](corpus-classification.json); this protocol; the schema. Nothing else. Do not use the design discussions, other care plans, clinical knowledge, the language implementation or earlier PAL artifacts to decide what a source says.

Procedure, in order:

1. Verify the source hash (`check-records.py --corpus-hashes`).
2. **Coverage pass.** Partition every line of the file into consecutive segments, each `analyzed` or `excluded` (§3).
3. **Unit pass.** In each analyzed segment, read sentence by sentence (and list item, table cell group). Identify each source requirement (§2), splitting compounds (§5).
4. **Structure pass.** For each record: modality and cue (§4), conditions with role, scope, temporal flag and provenance (§6), logic (§6.4), action timing (§6.5), relations and groups (§8), ambiguity (§9), omissions (§10).
5. **Pattern pass.** Assign patterns (§7). Most are derived from the structure; check the derivation with the checker; then decide `repeated-assessment` and `other`.
6. **Run the checker** and fix every mechanical problem. Then do the self-review questions of §13.

## 2. Unit of analysis: one source requirement = one record

A **source requirement** is a statement in the source that, for a patient (or a person the plan covers, §7 `other-subject`), does one of:

- prescribes, recommends, permits, discourages or prohibits an action;
- states that an action is not required;
- defines a category, threshold, validity or adequacy rule that another requirement of the same source uses to decide or act;
- describes how a patient-level condition changes a care action (e.g. "X reduces the need for Y in patients with Z"), when the source states no instruction for it (`descriptive`, §4).

Not requirements (leave unrecorded; their lines may still sit in an analyzed segment): epidemiology, mechanisms, outcome statistics, evidence quality, guideline history, population-level comparisons of strategies ("approach A is more effective than B"), program-level statements about implementing the plan as a whole ("effective prevention requires systematic implementation of …"), rationale clauses ("because…", "due to…") that add no condition, and lead-in sentences that only announce what follows (§5.4).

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

Rules: if a segment mixes requirements and excluded material, mark it `analyzed` (the unit pass skips non-requirement sentences). A summary, algorithm or conclusion section restating earlier content is **analyzed** — restatements are recorded and linked (§8.2), because they can add conditions. Excluding a segment is a claim that it contains no requirement; a reviewer checks it like any record. An exclusion reason is recorded for K1c, so excluded material (e.g. evidence grades attached to recommendations, terminology tables) remains countable as a source feature.

## 4. Modality

`modality` records the deontic force **as worded**. `modalityCue` is the exact word or phrase in the cited text (record excerpt or one of its condition excerpts) that sets it; the checker verifies the cue occurs there.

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

Rules: an `instructed` record is not upgraded to `required`. A bare "no X" is `not-required`, never `prohibited`. A list item without its own cue inherits the list lead-in's cue (cite the lead-in in a condition so the cue is present). If a cue is not in the table, use the closest listed synonym and report the cue in the slice artifact for the protocol's next revision.

## 5. Splitting and inheritance

### 5.1 Compound sentences

Split a sentence into separate records when it contains **more than one action**, **one action under different condition combinations**, or **parts with different modality** (e.g. a list where one item says "consider"). Records split from one sentence, list or table share a `group` (§8.3). Keep as one record when the parts are the parameters of a single action (dose, route, frequency, duration) or when the conjunction joins conditions of one action (→ `logic`).

Alternative actions offered for the same situation ("give A, B or C") become one record per alternative, linked by `alternative-to` to the first alternative, in one group. A conditional branch ("if allergic, give C") is **not** an alternative: it is its own record with its own conditions.

### 5.2 Lists inside conditions

Split an enumeration into separate conditions when its items are **distinct findings or events**, each of which the source treats as a criterion ("any of: fever, rupture ≥18 h, preterm"). Keep one condition when the items are **alternative values of one attribute of one event** ("≥4 hours of agent A, B or C"). Parenthetical lists that define a category used as a condition ("low-risk (rash, family history…)") become the category's criteria as separate conditions in the same record; they do not create a definition record unless the source states the definition as its own sentence.

### 5.3 Headings, lists and tables

- **Headings.** A heading is a line the source presents as the title of the following content: a short line without terminal punctuation followed by content, a numbered section title, a line underlined by `===`/`---`, a `[BRACKETED]` label, or a line ending in `:` that is not a complete sentence and introduces steps or a list ("At labor presentation:"). A complete sentence ending in `:` is a lead-in, not a heading. A label followed only by parameter bullets of one action ("Cefazolin for low-risk allergy:" + dose bullets) is the start of that action's record, not a heading. `section` names the nearest preceding heading (verbatim, with its line).
- **Inherited conditions.** A heading or list lead-in that states a condition (population, time point, status: "At labor presentation:", "Unknown status at onset", "(<37 weeks)") applies to every requirement beneath it until the next heading at the same or higher level. Record it as a condition of each such record, citing the heading line. If the requirement's own text restates the heading's condition, cite the text instead and do not duplicate; if the wordings differ in a way that changes meaning (e.g. a different time anchor), record an ambiguity (§9).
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
| `prerequisite` | must hold for the action to be permissible or valid, but is not a reason to act | Necessary but not sufficient: "only if", "requires … before", "if available", "reserve for". |
| `exclusion` | its presence removes applicability or forbids the action (contraindications; "unless X"; "no X", "without X" phrased on the population) | Recorded as the **positive** finding X, negated in `logic` when the source states its absence. For a prohibition record, the condition that makes the prohibition apply is an exclusion. |
| `earlier-action` | concerns whether, when or how an earlier care action was performed or its result is still valid ("unless a valid culture within 5 weeks", "≥4 h of agent before delivery", "after inadequate prophylaxis") | Ask: is the condition about the patient, or about care already given? The latter is earlier-action. |
| `judgment` | the source delegates the decision to clinician judgment or a shared decision ("consider", "clinical judgment", "shared decision-making", "at discretion", "individualize") | A clinician's *observation* ("well-appearing", "signs of X") is an indication, not judgment. |

**Missing evidence is not an exclusion.** When the source acts on an unknown or unavailable state ("status unknown", "results unavailable"), record that state as its own `indication` ("result unavailable"), never as `not X`. When the source says "no X", record `not X` with X as an exclusion. The two must stay distinguishable: "no risk factors" requires the absence of risk factors; "risk factors unknown" is a different condition.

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

With two or more conditions, `logic` combines their ids with `and`, `or`, `not` and parentheses; each condition appears exactly once. A single condition needs no logic (or `not c1`). Logic records what the source says, not what a clinician would infer: "any of the following" is `or`; a list without a connective is recorded as the source frames it (lead-in "any"/"all"), else as an ambiguity.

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
- **Exclude.** Incompatibility that appears only under one reading (→ `ambiguity` on the record naming the possible conflict); overlapping requirements that a single action can satisfy (48 h satisfies both "36–48 h" and "48 h"); differences in wording only.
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

Records split from one sentence, list or table share `group` (`<PREFIX>-Gnn`). An omission record that cites the same text as the record it concerns joins that record's group. Group members' citations form one contiguous block. Relations inside a group (alternatives, follow-ups) are still recorded explicitly; the group records only common origin. K1c can count by group to avoid inflating a pattern by splitting.

## 9. Ambiguity

Record `ambiguity` (description and ≥2 readings) when the literal text supports two or more structurally different readings: different scope of a qualifier, different time anchor, "and" vs "either", a list's connective, or whether a phrase is a prohibition or a lack of requirement. Do not choose a reading in the record structure: the statement keeps the source wording; any condition that depends on one reading is `interpretation`. A reading-dependent incompatibility with another record is described in the ambiguity, not recorded as `conflicts-with`.

Genuine ambiguity is decided by the text, not by clinical plausibility: "two readings exist that the words allow" — not "a clinician would know which is meant".

## 10. Missing source information (omission records)

An omission is a record with `provenance: unstated-clinical`, `modality: unspecified`, `modalityCue: null`, pattern `missing-source-information`, an `about` relation to the record concerned (where one exists), and a citation of the surrounding text that creates the gap (§7.15 a–c). The statement says what the source does **not** state, in the form "The source does not state …". It never proposes the missing content (no threshold, drug, timing, precedence, contraindication or authority). An omitted *condition* of an otherwise stated requirement may instead be a condition with provenance `unstated-clinical` on that record.

## 11. Provenance classes

Exactly one class per record and per condition (SPEC §6).

| Class | Decision rule | Example | Counterexample |
|---|---|---|---|
| `explicit` | The cited text states it, including through §5.3 inheritance from a heading or lead-in and the §5.3 table rules. Neutral rewording is allowed; adding a term, threshold, link or reading is not. | "Penicillin G is the preferred agent" → recommended, explicit. | Linking a regimen to "high-risk allergy" because it is printed below that paragraph, when the text does not say so → interpretation. |
| `interpretation` | A reasonable reading the text does not settle: links by position or proximity between sentences, reading a lead-in's scope, choosing one reading of an ambiguity, treating a phrase as a condition the text implies but does not state. | "Appropriate prenatal antibiotics include …" read as applying to the treatment-indicated rows of the preceding table. | "Low-risk allergy allows cephalosporin use" — stated; explicit. |
| `unstated-clinical` | The source creates a gap a real rule would need filled (§7.15 a–c); the record or condition describes the gap only. | "The source does not state the action when chorioamnionitis develops." | A clinician's wish for more detail not called for by the source's structure → not recorded. |
| `authoring-assumption` | A nonclinical modelling choice made when **authoring** a program (IDs, value-set names, scenario structure). | K4: naming a value set `gbs-positive-results`. | Any K1 record: extraction makes no authoring choice. **Not assigned in K1** (checker `E-PROFILE`). |
| `implementation-limitation` | The language or runner cannot express or execute a source requirement. | K3: "no encounter ordering (L-4) cannot express 'readmission >5 weeks later'". | A K1 record of the same requirement: it is `explicit` with pattern `temporal-conditions`; capability is assessed in K1c/K3. **Not assigned in K1** (checker `E-PROFILE`). |

Rules: the record's provenance covers its action and modality; each condition's provenance covers that condition. An `interpretation` is never written as `explicit`. Mechanical structure choices made by this protocol (record IDs, split boundaries, condition IDs, segment boundaries) are method, not provenance: they are defined by the rules above and reviewed as such.

## 12. Citations, normalization and counting

**Citation.** Every record carries `file`, `sha256` (equal to the manifest and to the actual bytes), `lines` (1-based, inclusive, first ≤ last) and a verbatim `excerpt`; every condition and action timing carries `lines` and `excerpt` from the same file.

**Lines.** Bytes are decoded as UTF-8; a leading byte-order mark is removed; the text is split on LF; one trailing CR is removed from each line; a final empty piece after a trailing LF is not a line.

**Whitespace normalization.** Each cited line is normalized by collapsing every run of Unicode whitespace (including tabs) to one space and trimming. Non-blank normalized lines are joined with one space. The normalized excerpt must occur in that text **and** the occurrence must touch the first and the last cited line (so ranges are tight). The first and last cited lines must not be blank. No other normalization (case, punctuation, Unicode form, quotes, dashes) is applied: excerpts are copied byte-for-byte apart from whitespace.

**Mechanical vs semantic.** The checker proves that a citation is present at the stated lines, that structure and patterns are consistent and that every line is accounted for. It does not prove that the excerpt supports the statement, that a role or scope is right, or that an exclusion is justified. Those are review questions (REVIEW §3.2–3.3).

**Counting guidance for K1c** (not performed here): count *distinct requirements* as records without a `restates` relation; report record counts and group counts separately; report derived and analyst-assigned patterns separately; report `other` by label; treat `shared-evidence` as a conservative lower bound (§7.6); count omissions separately from stated requirements; report excluded segments by reason so excluded source features stay visible.

## 13. Self-review before submitting records

Answer for each source: (1) Could another analyst reproduce each record from the text and this protocol? Where not, is there an ambiguity entry? (2) Is every interpretation labelled? (3) Is any requirement dropped because it seemed unimportant or inexpressible? (4) Are restatements linked, and splits grouped? (5) Does any omission propose content? (6) Is any scope or temporal flag inferred rather than read? (7) Is any `other` label new, and is it described?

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
