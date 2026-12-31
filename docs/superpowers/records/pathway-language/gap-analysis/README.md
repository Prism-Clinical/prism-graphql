# PPL gap analysis: one care plan at a time

For: product owner. Date: 2026-12-23, updated 2026-12-24 (section 5c) and 2026-12-27 (primary objective, and decisions already made). Status: analysis only; no PPL code was changed.

Findings are labelled **Verified** (run, or read in the exact code), **Reported** (stated in a document, not confirmed) or **Judgement**. All patients are synthetic. Nothing here is clinical advice.

## 1. Summary

**Primary objective** (owner, 2026-12-26).

> A clinical author can write a care plan in English, have an agent translate it into executable PPL, independently verify that the translation preserves the intended clinical meaning, and evaluate its behavior against known patient scenarios.

This is the primary measure of success for the language, the compiler, the translation agent and the testing environment together. The text foundation (section 5c) goes ahead alongside it. A part that passes its own tests is not a success if this chain does not work from end to end.

**Strategy.** Make PPL work completely for one care plan section, then the rest of that plan, then a second plan. Add a language feature only when the current section needs it.

**Verdict.** PPL is a strong foundation but cannot yet run a real care plan through your workflow. Its handling of missing, conflicting and undecided information is good. What is missing is clinical vocabulary (medications, gestational age, lab values), the agent that writes PPL from English, and a way to show doctors what a plan does.

**Start with UTI, and with its treatment section** (source lines 161–210). PPL already has a working draft of that section. It matched 41 of 45 expected results across 16 example patients. But a clinician had to answer a yes/no question for every fact, including the trimester.

**The five most important gaps**

1. **No agent turns English into PPL** (G01). The authoring-validation plan rules it out. The foundation plan now tries one (slice P0.9).
2. **No view shows a doctor what the plan does** (G02).
3. **PPL cannot propose a medication** (G03). Drugs and doses are only text, so a dose ten times too high passed unnoticed.
4. **PPL cannot use gestational age or any number** (G04). Changing "38 weeks" to "36 weeks" changed nothing in the results.
5. **Work is not aimed at these gaps** (P01–P08). Much of the current plan builds a text language for people to write, and no active work adds clinical features.

**Decisions needed from you**

- Is UTI treatment the first target? *Recommended: yes.*
- Do we replace the decisions that say people, not an AI, write PPL? **Answered by the primary objective: yes.** Decisions P01–P03 in the authoring-validation plan still need new wording.
- Do we replace the custom text syntax with one that reuses CQL? **Answered: the custom syntax is paused and the trial is running (section 5c).**
- Who will review the UTI results clinically? *Recommended: name two people. Nobody is assigned.*

## 2. Why UTI first

| Reason | Evidence |
|---|---|
| It needs few of the hardest features | Repeated assessment appears in 10 of 149 UTI requirements, against 54 of 243 for chronic hypertension and 36 of 155 for gestational diabetes (Verified) |
| Its needs are shared | Medication actions were the most common need in a 96-statement sample across all eight plans: 29 statements (Reported; one earlier reviewer) |
| It is ready to test | 149 requirements are extracted and reviewed as a record set, with 34 ambiguities noted. No clinician has approved them |
| It has real difficulty | The source contradicts itself and has gaps, so it tests "undecided" properly |
| It leads to a second plan | The original design already includes a scenario where UTI and GBS overlap (Stage A specification, lines 791–803) |

**Alternatives.** GERD already has a small PPL program and more advice-only content, so it is easier. It would prove less, because it needs less of the missing vocabulary. Chronic hypertension and gestational diabetes depend on repeating schedules and treatment changes, which the design defers. They should come later. (Judgement)

## 3. What works today and should be kept

All Verified:

- **Undecided is built in.** An unfinished rule carries its explanation and blocks publication.
- **Unknown stays unknown.** Missing and conflicting evidence are reported as such, never guessed.
- **Strict checking.** Undefined references, misspelled fields and unsupported features are rejected.
- **Useful errors.** Two real mistakes in the UTI draft were explained well enough to fix at once.
- **Good test base.** All 2,017 library tests pass, including those for the unmerged lexer.
- **Reusable care plan records.** 1,318 requirements from eight care plans (one partly done) can test the translation agent.

## 4. The UTI treatment test

I fixed the expected results before running anything: 16 patients and 45 results. "Undecided" means the English contradicts itself or is silent.

**Result: 41 of 45 matched** (Verified). The other four are one problem: a rule marked undecided is shown as undecided for *every* patient. So nitrofurantoin and TMP-SMX show as undecided for a first-trimester patient and for a patient with no infection, where the answer should be "no".

**Questions in the English for a doctor to settle**

- **Second-trimester nitrofurantoin:** line 178 says only if no alternatives; line 199 says all standard agents are acceptable.
- **Weeks 28–37:** no rule for nitrofurantoin or TMP-SMX.
- **TMP-SMX:** no dose, and unclear whether it is a "standard agent".
- **Fosfomycin:** may it be used before the culture result is known?
- **G6PD:** what should happen when the status is unknown?
- **Allergies:** not mentioned.

**Planted mistakes** (Verified). I put 21 realistic mistakes into the draft, one at a time:

| Outcome | Count | Examples |
|---|---|---|
| Rejected by the compiler | 4 | Missing reference, misspelled field |
| Changed a drug result for at least one patient | 11 | G6PD check missing; contradiction settled silently |
| Changed displayed text only | 3 | Dose ten times too high; three-day course |
| Silent for all 16 patients | 3 | Term set to 36 weeks; missing or false citations |

The compiler stops structural mistakes. Clinical mistakes reach the doctor's review, so the review screen and the choice of example patients are safety features.

## 5. Gap register

**Needed for** says when the gap must close: **T** = UTI treatment section, **U** = the rest of the UTI plan, **L** = later plans or live use. Severity: **Blocker** = the workflow cannot run or an unsafe result can pass unnoticed; **Major** = a common care plan need is unsupported; **Minor** = everything else.

### 5a. Product gaps

| ID | Needed for | Gap | PPL today | Severity | What to do | Owner |
|---|---|---|---|---|---|---|
| G01 | T | No agent turns English into PPL | None; excluded by the authoring-validation plan | Blocker | Build one for UTI treatment. It lists unclear points as questions and marks them undecided | None found |
| G02 | T | Doctors cannot see what a plan does | Command-line output only; no screen | Blocker | Generate a plain list of every rule: when it applies, what stops it, what it does. Add results per example patient | None found for the rule list; AV-C2b plans a test page |
| G03 | T | No medication action or structured dose | Education is the only action type | Major | Add a medication proposal: drug, amount, unit, route, frequency, duration | None active |
| G04 | T | No gestational age, numbers or units | One yes/no style record type | Major | Add gestational age in weeks and days first; lab values with units for U | None active |
| G05 | T | No current time | Evidence dated 1999 was accepted as current, with no date shown | Blocker | Give every run a fixed "now", and show and check evidence dates | None active |
| G06 | T | No "any" or "not" when writing rules | Rejected; authors must split or restate rules | Major | Allow both. This also makes agent output shorter | None active |
| G07 | T | No safety checks, including allergies | Not performed; the result says so | Blocker | Add an allergy check. An allergy that cannot be checked must be shown as "not checked" | None active |
| G08 | T | A repeated field silently replaces the first | Accepted; in one test an alarm check disappeared | Blocker | Reject repeated fields when reading the file | None found for JSON |
| G09 | T | No example patients around limits | Tools planned, not built | Blocker | Generate patients on each side of every limit; the doctor confirms the expected results | AV-B5 to B8 cover part |
| G10 | T | Rules that can never apply are not reported | No check | Blocker | Report them on every compile | None found |
| G11 | T | Undecided rules show for every patient | Shown even when other conditions rule the patient out | Minor | Show "undecided" only when it could affect that patient | None found |
| G12 | T | Citations are not checked | False and missing citations both pass | Minor | Check that the source and lines exist; warn when there is no citation | None found |
| G13 | T | Set-aside evidence is not shown | Left out of the printed result | Blocker | List it with the reason | None found |
| G14 | T | No approval record | None | Blocker | Store who approved which version, and after seeing which patients | None found |
| G15 | T | No preference order between drugs | "Preferred" is only text | Major | Add an ordered choice, with the reason each option was ruled out | None active |
| G16 | U | No test orders or timed follow-up | Not supported. UTI needs a culture 1–2 weeks after treatment | Major | Add a test action and "after completion" timing | None active; in the original design |
| G17 | U | No word results, such as an organism or sensitivity | Yes/no question | Major | Add coded lab results | None active |
| G18 | U | No counting | Not supported. UTI needs "2 or more episodes" | Major | Add a simple count of separate episodes | None; deferred in the design |
| G19 | U | No repeating schedules | Not supported. UTI needs monthly cultures | Major | Add after G16 | None; deferred in the design |
| G20 | U | No stop or switch of a treatment | Not supported. UTI needs "discontinue at 38 weeks" and intravenous-to-oral change | Major | Add "stop" first, then "switch" | None; deferred in the design |
| G21 | U | No referral or admission action | Not supported | Major | Add with G16 | None active |
| G22 | L | No checks between rules or plans | Two contradictory gestational-age answers were accepted without warning (Reported) | Major | Needed when the second plan is added | In the design; not scheduled |
| G23 | L | Not connected to patient records, storage or login | Library only; no service uses it | Major | Plan after doctors have trialled UTI | None found |
| G24 | L | Errors give a position, not a rule name | For example `/nodes/27/contract/hole` | Minor | Add the rule name | AV-B2 covers source positions |

G04 has a safety side: until it is closed, a wrong limit inside a question's wording cannot be caught by any example patient.

### 5b. Gaps in the plan

AV means the authoring-validation plan on `feat/ppl-authoring-validation-workstream`.

| ID | Conflict or gap | Severity | What to do | Evidence |
|---|---|---|---|---|
| P01 | OD-1, OD-2 and R-PROD-1: people write plans in PPL text | Blocker | Replace: doctors write English, an agent writes PPL | `DECISIONS.md:23-24`, `SPEC.md:43` |
| P02 | OD-9 and R-PROD-2: no AI may decide what the author meant | Blocker | Replace: the doctor approves the behavior | `DECISIONS.md:31`, `SPEC.md:44` |
| P03 | AI-assisted translation is excluded, and the English source is never turned into rules | Blocker | Remove both limits; keep the source fingerprint | `SPEC.md:86`, `:94`, `:106`, `:139`, `:267` |
| P04 | Results stay hidden until the author commits predictions | Major | Keep for system trials, not for normal doctor review | `SPEC.md:81`, `:197` |
| P05 | The final trial has a physician write PPL alone | Major | Test whether doctors notice wrong behavior | `prompts/AV-D2.md:15`, `prompts/AV-C1.md:15` |
| P06 | The testing page waits for the text language | Major | Remove the dependency; test slices can use JSON | `TRACKER.md:29`, `:35`, `:37` |
| P07 | 13 of 35 AV slices mainly serve human-written text; 3 of those are accepted | Major | Pause the unfinished 10, including the lexer | Judgement on fit; counts Verified. Updated by section 5c: pause the custom syntax, not the move to text |
| P08 | No active work adds clinical features. The Composition study may not change the engine until it ends | Blocker | Start feature work for UTI now | `composition/SPEC.md:220` on `feat/ppl-composition-workstream` |
| P09 | No clinical reviewer is assigned | Blocker | Name two | Stage A specification, lines 957–959 |

Rules that keep expected results independent of the program still fit your workflow. Keep them.

### 5c. Improvement: reuse CQL for the medical logic (I01)

Added 2026-12-24. Status: **approved 2026-12-24; the trial is running.** Full specification: [`2026-12-24-ppl-text-cql-foundation-design.md`](../../../specs/2026-12-24-ppl-text-cql-foundation-design.md). It would help close G04, G06, G08 and G24.

**Proposal.** Write PPL as text. Use a limited set of CQL (Clinical Quality Language) for the medical logic, and define our own syntax only for what CQL lacks. JSON is removed from every part of PPL.

**Why.** PPL was designed as a hybrid of CQL-style expressions and restricted Datalog-style rules (RFC, lines 19 and 50–56). JSON was only the *initial* source format. Reusing CQL avoids inventing syntax that already exists, and its reference is a checklist against missing something. Changing now is cheap: `main` holds 15 PPL program files, all examples or trials.

| Layer | Source |
|---|---|
| Conditions, medical codes, units, dates | A limited set of CQL, with the same spelling and meaning |
| Named rules, dependencies, no loops | Datalog's ideas, which PPL already uses. Not its syntax: its "not" treats a missing fact as false |
| Reasons for unknown, undecided items, recommendations, exclusions | A small Prism layer |
| Running the rules | PPL's existing engine, not a CQL engine |

**What CQL does well** (Verified with `@cqframework/cql` 5.9.0 and `cql-execution` 3.3.2, both Apache 2.0)

- Its compiler rejected text used as a condition, a number compared with text, repeated definition names, undefined names and circular rules, each with a line number.
- "Unknown and true" stayed unknown; "unknown and false" was false. PPL does the same.
- It compared 266 days with 38 weeks correctly, and handled a date range.

**Where CQL alone is not enough** (Verified unless marked)

| Case | CQL result | PPL needs |
|---|---|---|
| Is there an alarm symptom, when the chart is empty? | `exists` gives false, so "no alarm" is true | Unknown, because evidence is missing |
| Why is a value unknown? | One `null`. Reasons stored beside it were lost once a rule used only the value | A reason that travels with the result |
| Undecided clinical decision | Accepted as a comment; the compiler does not enforce it | Tracked, and blocks publication |
| A rule that requires P and not P | Accepted silently | Rejected. PPL does not catch contradictory rules today either (G10) |
| Counting matching items | Duplicates are dropped by default: two matches among true, false, true counted as one | An explicit choice, when counting is added (G18) |

**Rules for the design**

1. Anything that looks like CQL means exactly what it means in CQL.
2. Unsafe features are rejected, not given a new meaning. Examples: `exists`, `Coalesce` and tests for `null`.
3. A ledger marks each CQL feature as adopted, left out or rejected, with the reason. The comparison table in `gerd-minimal-language-model.md` section 3.1 is a start.

**Fit with earlier decisions.** The RFC rejected full CQL *plus a separate engine* (line 148). This proposal keeps one engine, so it does not reopen that decision. It would replace the custom syntax proposed in D-AV-02, which is not approved.

**Limits.** The better format does not fix weak checks: G10, G11 and G13 still need compiler or engine work. CQL's JavaScript compiler is in beta. Using only its published grammar avoids that dependency, but we would write more of the type checking ourselves. (Judgement)

**First step: a small trial.** Write the GERD and UTI examples in the hybrid, and convert them to what PPL's compiler accepts today. **Done when:** every example gives exactly the same results as its JSON version, and there is a list of which CQL features were reused, left out or rejected. Decide on adoption after that.

**Review of the resulting spec and plan.** See [foundation-review-2026-12-24.md](foundation-review-2026-12-24.md): 15 findings, and what the revision did with each.

## 6. Roadmap: get good, then expand

### Milestone 0: point the plan at UTI
Replace the conflicting decisions, pause the custom text syntax, run the CQL trial (section 5c) and name reviewers.
**Done when:** P01–P09 are each resolved or accepted in writing.

### Milestone 1: UTI treatment, end to end
1. **Settle the English.** Take the six questions in section 4 to a doctor. **Done when:** each has an answer, or is deliberately left undecided.
2. **Add the vocabulary** (G03–G08, G11, G12, G15). **Done when:** all 45 results match with gestational age and medications as data, and none of the 21 planted mistakes is silent.
3. **Show the behavior** (G02, G09, G10, G13, G14). **Done when:** a doctor can see every rule, the undecided points and patients on both sides of 38 weeks, and can approve that version.
4. **Add the agent** (G01). **Done when:** two independent runs on the same English give the same results for every example patient, or mark the differences as undecided.
5. **Trial it with doctors.** **Done when:** at least two have reviewed a version with planted mistakes, and you know what they missed.

### Milestone 2: the rest of the UTI plan
Take one section at a time, using the same five steps.

| Order | Section | Requirements | New needs |
|---|---|---|---|
| 1 | Screening and diagnosis (lines 28–112) | 24 | Lab numbers with units, coded results, test orders |
| 2 | Follow-up (283–346) | 34 | Timing after treatment, counting episodes, repeating cultures, stopping at 38 weeks |
| 3 | Pyelonephritis (214–282) | 27 | Admission, intravenous-to-oral change |
| 4 | Risk factors, complications and referral (113–157, 347–429) | 13 | Referral |
| 5 | Decision support summary (483–537) | 27 | Little new; check it agrees with the sections above |

**Done when:** every UTI requirement is working, deliberately left as advice text, or recorded as out of scope with a reason.

### Milestone 3: a second plan
GBS is my suggestion. It shares UTI's needs for medications, gestational age, timing and allergies, and overlaps with UTI clinically. **Done when:** the second plan works, *and* you have counted how many new language features it needed. A small number means the approach generalises. A large number means pausing before a third plan.

**Main risk.** PPL could become shaped around UTI. Before adding each feature, check it against two other care plans using the existing records. That costs little and does not mean building for them.

I have not estimated calendar time; I have no sound basis for one.

## 7. Decisions for the owner

| # | Decision | Recommended answer |
|---|---|---|
| 1 | First target? | UTI treatment, lines 161–210 |
| 2 | Replace decisions P01–P03? | Yes. Answered by the primary objective, 2026-12-26; the new wording is still to be written |
| 3 | Pause the custom text syntax and lexer? | Paused by the owner, 2026-12-27, until the CQL trial in section 5c shows how much can be reused. The lexer is sound, but is built for the custom syntax |
| 4 | Keep the Composition study running? | Pause new extraction. Use the records that exist |
| 5 | Who reviews clinically? | Two named people |
| 6 | May the agent choose when the English is unclear? | No. It asks, and approval waits for the answer |
| 7 | Who confirms expected results? | The doctor. The agent may only suggest patients |

## 8. What was reviewed, and limits

| Work | Branch | Commit |
|---|---|---|
| PPL engine | `main` | `6a7be52c` |
| Authoring-validation plan | `feat/ppl-authoring-validation-workstream` | `1e56f1fb` |
| Lexer | `feat/ppl-av-b1a` | `1212758c` |
| Composition study | `feat/ppl-composition-workstream` | `19c0f5b8` |

- The authoring-validation branch has since gained one commit, `04483487`, a repair to slice AV-A4. I saw which files it changed but did not review it.
- I wrote both the UTI draft and its expected results. No doctor has checked them, and this draft was not written by an independent agent.
- Two earlier agent translations of this section disagreed on weeks 28–37: one had no rule, the other offered nitrofurantoin (Reported). Two is too few to measure agreement.
- "None found" means I searched the slices and prompts in the authoring-validation, Composition and provider-assessment trackers. "None active" means a design or story exists but no slice is scheduled.

## 9. Evidence

Code paths are under `libs/pathway-language/src` on `main`.

| Finding | Evidence |
|---|---|
| G03, G07 | `compile/compile.ts:605`, `:658` |
| G04, G23 | `compile/compile.ts:39`, `:384`; no backend service imports the library |
| G05, G13 | Rerun of an earlier 40-mistake study: 7 rejected, 21 changed a result, 12 silent; plus runs with every record dated 1999 |
| G06 | "And" changed to "any" in the UTI draft was rejected |
| G08 | `try/try-ppl.ts:67` uses standard JSON parsing, which keeps the last repeated field |
| G09, G10, G12 | Planted mistakes 04, 06, 18 and 19 |
| G11 | Patients P01 and P16 |
| G16–G21 | Stage A specification, lines 645–700: planned and deferred features |
| I01 | Small CQL programs compiled and run on 2026-12-24 with synthetic values. The test scripts are not in this folder. File count: `*.ppl.json` on `main` |
| Lexer | Read in full, tests passed, and 40,000 random inputs gave no crash or wrong position |

**Files in `uti-treatment/`**

- `expected.json`: the 16 patients and expected results, unchanged since before the first run.
- `uti.ppl.json`: the PPL draft.
- `run.js`: runs the draft against the patients. Build `libs/pathway-language` first, then run `node run.js` in that folder.
- `planted-mistakes-results.json`: the result of each mistake. Numbers 22–24 cannot be written in PPL.
