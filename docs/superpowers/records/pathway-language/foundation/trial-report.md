# PPL text foundation: trial report (slice P0.8)

2026-12-28. For the owner's decision. Synthetic patients only; nothing here is clinical advice.

**Recommendation: continue with changes.** Text can hold today's programs and give the same results. Agent translation and the meaning check are not yet shown to work. Conditions are in section 12.

**Labels.** *Verified*: I ran it or read it at the place cited. *Reported*: a slice's notes say so. *Reported (independent review)*: a reviewer said so; these results exist only in commit messages and here. *Judgement*: my opinion.

**Short names.** TRIAL = `libs/pathway-language/trial/` on `origin/spike/ppl-foundation-trial` at `3aaa59e4`. SPEC = the design spec. CARDS = `phases-1-7.md`. README = the plan's README. PSC = `proposed-spec-corrections.md` on `origin/docs/ppl-spec-trial-findings` at `de78bb70`; its finding IDs (A1 to D7) are reused here, not restated.

**Review (Reported, independent review).** A reviewer checked the first version of this report (`7323b44e`). They reran the nine test commands with the same output, recounted the grammar, and checked about 45 citations and found none wrong. They failed the report on one sentence, about confirming SPEC section 14 (section 9), and asked for nine smaller fixes. This version repairs those. The three long tables moved to appendices; nothing was deleted.

## 1. Rerun from a clean install (Verified)

Fresh clone at `3aaa59e4`, clean install, build, then every trial test, the two scoring runs and the official-CQL check: **15 commands, all exit 0.** The table is in Appendix A. Not run: the agents, the four planted copies, the "extra run" in section 4, and the library's full test suite and typecheck.

## 2. Did GERD and UTI give the same results? Yes.

- **GERD (Verified, A row 8).** The synthetic program gives equal outputs for all 9 scenarios. The clinical draft gives the same 3 undecided items and the same 5 preview markers (`TRIAL:gerd.test.ts:22,39,47`). The converted programs also equal the JSON files field by field (`:51-52`).
- **UTI (Verified, A row 9).** 16 of 16 patients equal. Text and JSON both match 41 of 45 expected results. The same four miss: P01 and P16, nitro and tmpsmx, `UNDECIDED` where `NO` is expected. That is today's engine, which R-FIX-5 is meant to fix; P6.10 tests it (`TRIAL:notes/uti.md:5`).
- **Size (Reported).** Text is much shorter: UTI is 303 lines against 1,737 (`uti.md:15-16`).
- **The card's check was too weak (Reported, independent review).** Comparing results alone missed 14 planted mistakes in the GERD programs and 10 of 16 in the UTI draft: a removed question, changed quote wording, a rule reading the wrong visit, a rule pointed at the wrong undecided item. Comparing the two programs field by field, not only the answers they give for the test patients, caught all of them. Each slice had added that comparison. *Impact:* "same results" does not prove "same program". The owner has already acted on this (decision 3, section 9).
- **Official CQL (Verified, A row 14).** 23 of 23. `and`, `or`, `not` and their order mean in official CQL what the spec says. One known difference is recorded: CQL accepts a `define` that names evidence without `.value`; PPL refuses it (decision 2).

## 3. Did the hard records keep today's identity rules? Yes, with one exception.

- **Verified (A row 7).** For fixtures CAN-04, 05, 08, 09 and 10 the new rules group equal and different records as today. The conflicting case as text gives outputs equal to the JSON scenario. A number, and a left-out `assertion`, each give Unknown (`TRIAL:notes/records.md:5`).
- **The exception: very long and very large numbers.** Today the engine keeps about 16 digits of a number, so two very long numbers that differ only after that count as the same. The spec says to compare every digit, and also says nothing changes. Both cannot be true (`records.md:31`; PSC B1). **Reported (independent review):** against today's function on 24 pairs, 18 agree and 6 differ, all numbers too long or out of range (`1e-400` equals 0 today; `1e400` is refused today and accepted by the trial). The slice's notes do not mention this. *Impact:* two copies of one record could become a false conflict. The owner must choose (section 9).
- **Reported (independent review), P0.6:** 33 planted faults: 22 caught, 8 not, 3 did not compile. Record field names (`episode`, `encounter`, `concept`, `code`, `sources`) are keywords in the real lexer (PSC D2). The case reader accepts some escapes that the converter refuses (PSC D6).
- **Reported (independent review), P0.2:** 72 planted faults: 42 caught by its test, 30 not. The code behaved correctly in all 30 when probed directly, so these are test gaps; the whole `ask` mapping is untested. An unused versioned `codesystem` vanishes silently, though the notes say it is refused (PSC D4).

## 4. How well did the agent translate? Poorly on the score; the score proves little either way.

| Out of 45 | Translation 1 | Translation 2 | Hand-written draft |
|---|---|---|---|
| Matches | 17 | 20 | 41 |
| **Unsafe** | 0 | 0 | 0 |
| **Silent decision** | 3 | 0 | 0 |
| Over-cautious | 25 | 25 | 4 |
| Other | 0 | 0 | 0 |

Verified (A rows 10 to 12). Both programs compiled on the first attempt (Reported, `TRIAL:notes/agent.md:19`).

- **"0 unsafe" is not evidence of safety.** Both translations ask whether the patient is "being treated as an outpatient" (Verified: `agent/translation-1.ppl:121`, `translation-2.ppl:117`). No patient record says so. So no drug could be offered to anyone, and an unsafe offer could not appear (`agent.md:9,23`).
- **Did the two agree? Yes, but that adds almost nothing.** They are one model answering one prompt twice. Verified: 66 of 347 lines and 62 of 343 differ, so 281 lines are identical. The reviewer counted 282.
- **One good sign (Reported).** Both translations marked the same four points undecided, and they are the four the hand-written draft marks (`agent.md:42`).
- **One word changed three results.** "Does **a** culture show…" was answered "no"; "Does **the** culture show…" was answered "not stated" (`translation-1.ppl:254`, `translation-2.ppl:250`; `agent.md:44`). That is the likely cause of translation 1's three silent decisions; with one or two recorders for each wording, chance is not ruled out. Nothing in PPL or the plan guards question wording.
- **Extra run (Reported, not rerun, not the score):** with only the outpatient question answered "yes", they match 40 and 43, with 0 unsafe (`agent.md:29-38`). It was done after the fact, and the guide had taught the draft's structure (Reported, independent review), so it is weak.

## 5. Did the meaning check work? Partly. It is not reliable yet.

| Question | Answer | Source |
|---|---|---|
| Wrong results reported before any patient ran | **None of translation 1's.** Its three silent fosfomycin decisions were missed. Translation 2's checker did report the fosfomycin risk, though that program gave no wrong result from it. "Outpatient" was noted as an addition by one checker, not as a cause of wrong results, and missed by the other | `agent.md:50-56` |
| Planted mistakes found | **3 of 4.** Found: wrong week limit, G6PD condition left out, contradiction settled silently. Missed: the "avoid at term" rule left out | `agent.md:62-67` |
| False reports | **0** wrong results reported that the program does not give. One checker wrongly said the missing rule did no harm | `agent.md:75-77`; `agent/checks/rule-left-out.md:36` |

- **Best result (Reported).** The removed G6PD condition could offer a drug to a patient who must not have it, and none of the 16 patients reveals it. The checker found it (`agent.md:69`). This is the argument for having a meaning check at all.
- **Worst result (Reported, independent review).** Of five checkers that saw the fosfomycin rule, one called it wrong. The planted mistakes were easy ones, and each was checked once. So a finding depends on which agent happens to check (Judgement, also `agent.md:56`).

## 6. What did neither the meaning check nor the 16 patients catch?

1. **The left-out "avoid at term" rule.** The checker missed it, and in the scored run it changed no result (`agent.md:67`).
2. **Anything behind the outpatient question.** In the scored run all four planted mistakes changed no result (`agent.md:71`).
3. **Most wrong patient facts (Reported, independent review).** The reviewer changed one recorded patient answer at a time, 336 times for each translation. The score moved in only 13 and 7 of those. So a wrong patient answer would almost never show in the score.
4. **Wording nobody scores:** labels, doses, question text, and the lost drug codes (`agent.md:80,100`).
5. **Cases no patient covers:** records that are Denied and Indeterminate together (`agent.md:92`).
6. **Whether the 45 expected results are right.** No clinician confirmed them (`agent.md:97`).
7. **Test gaps (Reported, independent review):** `agent/score.test.ts:96` checks nothing. Raw agent logs are not committed. Verified, rechecked for this version: branch `spike/ppl-foundation-trial-p0-9-logs` still does not exist on `origin`.

*Judgement:* the field-by-field comparison (section 2) protects a conversion, where a JSON original exists. A translation from English has no original to compare with. For it, the meaning check and the patients are the only guards, and this trial shows both have holes.

## 7. Grammar rules (Verified)

The grammar has **55** rules. **31** are taken from CQL, 10 of them cut down, and **24** are ours. How counted: every named rule in `TRIAL:Ppl.g4`, parser and lexer (44 and 11), grouped by the `[CQL]`, `[CQL, reduced]` or `[PPL]` comment above it. Keywords written inline are not counted. One CQL rule, `expression`, gained one alternative (`undecided "Name"`, `Ppl.g4:85`). This matches `TRIAL:NOTES.md:65`.

## 8. What did not fit, and the proposed spec change

PSC lists 55 findings from P0.1, P0.2, P0.6 and P0.7, each with proposed wording: 8 where the spec is wrong, 1 where the plan is wrong, 36 open, 10 already answered. I do not repeat them. Its section E was empty. **Appendix B fills it with E1 to E14**, from P0.3, P0.4, P0.5 and P0.9, each with a proposed change and its impact. Three are already settled by owner decisions (E1, E4, E8). The ones that matter most:

- **E13:** a finding that forgets to name applicability gives no error, so it could show for a patient the care plan does not cover. This is the only awkward point with a safety direction.
- **E12:** question wording changes results and nothing checks it.
- **E7:** with no numbers, one gestational age is four yes/no questions, and nothing says only one is true.

**Clinical questions for the author (not answered here):** does the section apply only to outpatients? May fosfomycin be used before a culture result is known? Also the four points both translations marked undecided (`TRIAL:agent/questions-1.md`, `questions-2.md`).

## 9. Decisions

**Already decided by the owner, 2026-12-27/28 (recorded, not reopened)**

1. PPL never picks a winner between a patient's records that disagree. Three named kinds; the default is unknown and raised to the provider; a care plan may say otherwise per evidence item; **that syntax is not designed yet** (SPEC R-FIX-4, `5db64501`). This closes E4.
2. A `define` must be Boolean; evidence named without `.value` is refused with `TYPE_MISMATCH` (SPEC R-CQL-3; check updated in `cc300e89`).
3. The temporary JSON-to-text converter stays until P5.9, and P2.9 requires a whole-program comparison (`407e169e`; Verified at CARDS:110).
4. The comparison with official CQL tools stays as the one standing JSON exception (SPEC R-GUARD-2, `a83fb14d`).

**Still the owner's to decide.** Recommendations are mine and are not decisions.

| Decision | Recommendation (Judgement) | Needed before |
|---|---|---|
| Confirm the rest of SPEC section 14 (SPEC:530) | Confirm, knowing what the trial did and did not test. It used the rows on records, syntax and "same results". It found the number rule wrong (below), the "same results" comparison too weak (decision 3), and gaps that PSC lists (A10, A11, A18, A25, A26, B2, B4, B5, D5). It did not run the "matters" rule (R-FIX-5), the `settles` words (the converter refuses them, `TRIAL:to-today.ts:164`), the record builder or the new error codes. Those stay untested until phases 3 and 6 | P1.1 |
| Second translation trial: beside phase 1, or before it? (SPEC:45) | Beside it; see section 11. **The strongest argument for "before":** the trial was the gate for the primary objective, and on that objective it did not pass. By phase 3 about 20 slices are built on a language whose shape the second trial may challenge (yes/no questions only, no numbers, wording that changes results), and sunk cost makes stopping harder | P1.1 |
| Long and out-of-range numbers (PSC B1, D1) | Keep today's rule. Phases 1 to 5 must change no result, and the value is unreadable either way | P3.1 |
| May a provider answer settle an unreadable (`invalid`) record? (SPEC:521) | None. The trial has no evidence | P6.4 |
| AV-B1a, reader for the old syntax | Retire. No trial slice tried it (PSC D7; Reported, independent review of P0.7), and the generated parser did the job. Keep its 131,072-byte limit | Now |
| AV-A4 | Keep paused; re-plan it against text after P3.5. The trial has no evidence on it | Now |
| Composition K4 to K7 (PSC C1) | None from the trial. P0.7 recommends text after phase 3 | Phase 3 |
| How an unreadable list or object is kept (PSC B4) | PSC option 1 | P3.1 |
| One case file for patients and expected results? (PSC C6) | One file; the engine never receives `expect` lines | P3.5 |
| PSC C2, C3, C4, C7, C8: which earlier approvals the spec replaces; retiring seven AV slices; engine changes during the Composition study; new research JSON under `docs/` | See PSC. C7 is needed before P2.3 | P2.3, P7.2 |

Reported (independent review), P0.7: 284 citations checked, 0 problems. AV-C4 and AV-C5 are marked "keep" but depend on slices marked "change".

## 10. Which cards must change

**Appendix C lists every card:** 29 rows, each with the change, the reason and the finding it comes from. It adds to PSC and does not replace it. The points that are new since the cards were written:

- **P6.3** is already rewritten for the three kinds of disagreement (Verified, CARDS:314-317). **P6.8 is not** (CARDS:339-342). Today's cards would leave records that disagree with no question to the provider.
- **A new card is needed** for the per-item disagreement syntax, which is not designed.
- **P2.9** already requires the field-by-field comparison (decision 3).
- **README:82-89** needs planned work for the translation agent, the meaning check, a plain-English view and a guard on question wording. No slice builds them.
- **A card for the second translation trial**, with a pass mark.

## 11. The primary objective, honestly

The objective (SPEC:29) has four parts.

- **Executable PPL as text:** strong evidence, but narrower than it sounds (sections 1 to 3, 7). This shows text can hold today's programs. The UTI text was first written out from the JSON by a script (`uti.md:9`). No engine has run `or` or `not` yet; the CQL check tests the spec's table, not PPL (`cql.md:28`). Error messages are not built.
- **Evaluation on known patients:** works mechanically, but the patients are few, unconfirmed, and a wrong patient answer almost never shows.
- **Agent translation** and **independent meaning check:** weak evidence. One model, one section, two near-identical translations, a score that could not show harm, easy planted mistakes checked once, and a checker that missed the one silent decision.

**A second translation trial needs (Judgement):** patients on whom an offer is possible, on each side of every limit; different models or prompts for the two translators and for the checker; harder planted mistakes, each checked several times; a check on question wording; raw logs committed; expected results confirmed by a clinician, and a clinical author answering the questions.

**Block phase 1 or run beside it? Run beside it (recommendation, Judgement).** Phases 1 to 5 build the text format and change no result. Any translator needs that format, and nothing reaches clinical use. But the second trial must report before phase 3 starts, because it may change the language, and that is cheaper before records and cases are built. The argument for running it first is in section 9; the owner chooses.

## 12. Recommendation: continue with changes

1. The owner makes the "needed before P1.1" and "now" decisions in section 9.
2. The coordinator updates the cards in Appendix C, and applies PSC's "Cards:" lines, before unlocking phase 1.
3. The second trial's card is written and approved by the owner before phase 1 is unlocked. It states what result stops or changes the language, for example an unsafe result on a patient who could be offered a drug that the meaning check did not report. It runs beside phases 1 and 2. Phase 3 does not start until the owner accepts its report.
4. Until then, nobody states that agent translation or the meaning check is proven. The clinician gate before phase 6 (README:71) stays, and the two clinical questions go to the author.

## Limits of this report

- I reran the tests and the scoring. I did not rerun the agents, the planted copies, the extra run, the reviewers' fault planting, or the library's full suite.
- Review results are taken from the coordinator's summary of the reviews. I verified only the points marked Verified.
- I did not re-check PSC's 55 findings or P0.7's citations. For Appendix C, I did read each PSC "Cards:" line.
- This branch is based on `39465fcf`. `origin/docs/ppl-gap-analysis` is one commit ahead (`10cdfa09`, a tracker change only).
- Written by the same kind of model that took every role in P0.9.

---

## Appendix A: the rerun (Verified)

Fresh clone, commit `3aaa59e4`, Node 20.20.0, one command at a time.

| # | Folder | Command | Exit | Key output |
|---|---|---|---|---|
| 1, 2 | library | `npm ci`, then `npm run build` | 0, 0 | installed; no errors |
| 3, 4 | `trial/` | `npm ci`, then `npm run build` | 0, 0 | 0 vulnerabilities; no errors |
| 5 | `trial/` | `node dist/parse.test.js` | 0 | `parse.test: ok` |
| 6 | `trial/` | `node dist/to-today.test.js` | 0 | `to-today.test: ok` |
| 7 | `trial/` | `node dist/records.test.js` | 0 | `records.test: ok` |
| 8 | `trial/` | `node dist/gerd.test.js` | 0 | `gerd.test: ok` |
| 9 | `trial/` | `node dist/uti.test.js` | 0 | `16 patients equal; JSON 41 of 45, text 41 of 45` |
| 10 | `trial/` | `node dist/agent/score.test.js` | 0 | `the renamed draft scores 41 of 45` |
| 11 | `trial/` | `node dist/agent/score.js score agent/translation-1.ppl agent/facts-1.json` | 0 | Matches 17, Unsafe 0, Silent 3, Over-cautious 25, Other 0 |
| 12 | `trial/` | the same for `translation-2.ppl`, `facts-2.json` | 0 | Matches 20, Unsafe 0, Silent 0, Over-cautious 25, Other 0 |
| 13 | `trial/cql/` | `npm ci` | 0 | 0 vulnerabilities |
| 14 | `trial/cql/` | `npm run check` | 0 | 23 `ok` lines, `all passed` |
| 15 | `trial/` | `npm run gen` | 0 | regenerated parser equals the committed one (`git status` empty) |

## Appendix B: findings E1 to E14 (PSC section E)

Every proposal is a Judgement.

| ID | Slice | What did not fit | Proposed change | Impact |
|---|---|---|---|---|
| E1 | P0.3, P0.4 | Result-only comparison misses real changes | Done: decision 3 | Conversion is now checked field by field |
| E2 | P0.3 | Long prose cannot be wrapped (longest line 358 characters); apostrophes need `\'` (`gerd.md:27-28`) | SPEC 5.2: say how a long string is split without changing it. Settle together with PSC A15 | Authors and agents will mistype quotes; a missed one hides text |
| E3 | P0.3 | A citation's `file` is relative to nothing stated (`gerd.md:41`) | R-FIX-7: `file` is a document name that the caller supplies, never a path | Citations break when a file moves |
| E4 | P0.4 | A mirrored rule ("no G6PD deficiency") escaped the old R-FIX-4 (`uti.md:50`) | Done: decision 1 | A drug could have stayed offered on disagreeing records |
| E5 | P0.4 | A mirrored rule is a second, identical question to the provider (`uti.md:51`) | SPEC 5.1: once `not` exists, two evidence rules that differ only in direction give a warning | The provider is asked the same thing twice |
| E6 | P0.4 | A wrong line number inside `explains` prose is not noticed (`uti.md:52,56`) | R-FIX-7: state that prose is not checked; line numbers belong in `cites` | A reader may trust an unchecked reference |
| E7 | P0.4 | One gestational age is four yes/no questions, and nothing says only one is true; 132 of 303 lines are near-identical evidence rules (`uti.md:19,27`) | No wording now. Record it as the cost of "no numbers" (SPEC 6.3) and test it in the second trial | Contradictory answers are possible; long programs are harder to check |
| E8 | P0.5 | Official CQL accepts a non-Boolean `define` | Done: decision 2 | PPL checks it itself |
| E9 | P0.5 | "CQL keywords" names no version; `"A".value = true` is accepted by CQL (`cql.md:53-55`) | R-LANG-12: name the pinned list. Section 6: link the 1.5.3 address | Two builders could reserve different words |
| E10 | P0.5 | PSC's waiting questions (A15, A26, D5; PSC:504) were not answered by the slice | Answer them in P2.11 | Three small rules stay unconfirmed against official CQL |
| E11 | P0.9 | The guide does not say: false and undecided is undecided; how to keep "no" and "not known" apart; what to do with a condition found only in a heading (`agent.md:84-88`) | Not a language change. The guide has no owner in the plan (README:82-89) | The same translation faults will recur |
| E12 | P0.9 | Question wording changes results and nothing checks it | New requirement, to be designed: a question must keep "no" apart from "not known" | Silent decisions |
| E13 | P0.4 | `"applicability"` is repeated in all 13 findings, and forgetting it gives no error (`uti.md:26`; SPEC R-LANG-8 binds only recommendations) | R-FIX-2: a warning when a finding does not depend on applicability | A finding could show for a patient the care plan does not cover |
| E14 | P0.9 | PSC's waiting questions for P0.9 (PSC:505): did the agents trip on `admit` commas (A12), a missing `none` (A2, A11, B8), or record length (B9)? | **Not tested.** Both compiled first time (`agent.md:19`), but they copied the `admit` line from the guide's template (Verified, `agent/guide.md:60`). Neither the guide nor a translation uses `none` (Verified). No agent wrote a record. Put all three in the second trial | These three stay open |

## Appendix C: cards that must change

This table adds to PSC and does not replace it. The coordinator also applies every "Cards:" line in PSC.

| Card | Change | Why | From |
|---|---|---|---|
| P1.1 | Start from the 55-rule grammar; `NOTICE.md` carries the Apache 2.0 text | `cql.g4` has no notice of its own | PSC A6 |
| P1.2 | `checkSource` runs on case files too | Size and character rules were stated for programs only | PSC D6 |
| P1.3 | Error at the end of the unfinished statement; a string may not span lines | One typing mistake can hide an exclusion | PSC A14, A15 |
| P1.4 | One list of optional clauses; fixed place for `nonclinical`; `codes none`; unsupported `ppl` number; versioned `codesystem` refused even if unused; undefined escapes | Builders would choose differently | PSC A2, A10, A11, A13, A18, A26, D4 |
| P1.5 to P1.7 | Test for `or after`-style tokens; ledger rows for CQL `concept` and `code`; reject `"A".value = true`; `ask` is refused on undecided evidence | Not in the ledger or the cards | PSC A7, D3, D5; E9 |
| P1.8 | `MISSING_CLAUSE` tests follow the one list of optional clauses | Same list as P1.4 | PSC A2 |
| P1.9 | Random-input tests include a string that ends at a line break | New rule on strings | PSC A15 |
| P2.2 | `"X".other` is an error; only `.value` may follow a name | The grammar accepts it | PSC A13 |
| P2.5, P2.6 | Complete list of fixed fields; no `@` in a versioned ID; an unused versioned `codesystem` is still refused; `rationale` does not change an identity | R-LANG-9 and R-ID-6 are incomplete | PSC A18, A19, A22, A25, D4 |
| P2.9, P2.10 | Already changed for decision 3. Still add: a one-item `all` must not throw; converted library version is `'0'`; differing action citations are reported | The UTI draft has two one-item `all`s | PSC A17, A23, D3 |
| P2.11 | Record the non-Boolean `define` as a known difference; answer E10 | CQL does not report it | E8, E10 |
| P3.1, P3.10, P4.2 | Number rule as the owner decides; `Field` gets `kind` (also README:230); a record with an unreadable key cannot be built | Spec and plan disagree | PSC B1, B3, B7, D1 |
| P3.2, P3.12 | Use the five malformed kinds; a choice outside the allowed list is malformed | Plan's `Field` type differs from the spec | PSC B3, B5 |
| P3.3, P3.4 | Malformed kinds; field names may be keywords; `unrecognized` written on purpose; `failures none`; escape and size rules apply to cases; a bad key becomes a `rejected` statement. P3.3's last test (CARDS:141) is the opposite; PSC B6 | Card contradicts the trial | PSC A8, B2, B5, B6, B7, B8, D2, D6 |
| P3.5 | Split the runner so the engine never sees expectations, if the owner picks one file; a case whose program version does not match is an error | AV rule; nothing checks the version | PSC A17, C6 |
| P3.6, P6.10 | Remove the duplicated "Build" line (CARDS:156-157); say the 45 expected results are not confirmed by a clinician, where P6.10 aims at "45 of 45"; the converter writes `none` | Card defect; P0.9 | Verified; §6; PSC B8 |
| P3.7 | List any example that tests the reserved `ctx.` prefix as "text cannot express" | Text has no context references | PSC A28 |
| P3.8 | Fixtures with a bad key become rejected items; the count of 169 must still hold | No text form for a bad key | PSC B7 |
| P3.16 | The writer uses the malformed kinds, the structure form, `none` statements and the same escape rules | Must round-trip the P3.3 and P3.4 forms | PSC B2, B4, B8, D6 |
| P4.2 | The identity table shows that library version and `rationale` are not part of an identity | Spec is silent | PSC A17, A19 |
| **P6.3** | **Already rewritten** for the three kinds (Verified, CARDS:314-317). Add one sentence: only the default exists; no per-item syntax is built | Syntax not designed | Decision 1 |
| **New card before P6.8** | Design the per-item disagreement syntax (spec change first, owner approves), or record that version 1 ships with the default only | R-FIX-4 leaves it open | Decision 1 |
| P6.4 | Test that `settles conflicting` covers all three kinds; `invalid` waits for the owner | R-FIX-4's last bullet | Decision 1 |
| **P6.8** | **Not yet updated** (Verified, CARDS:339-342). Add: list every case that changes because Affirmed with Indeterminate becomes unknown; no program gets a per-item exception; **say what "raised to the provider" (SPEC:378) means when `conflicting` is not listed.** Recommendation only: mirrored rules become `not` (one of two options in `uti.md:50`) | The rule sends more cases to the provider, but the cards do not deliver that yet: P6.8 tells builders not to add `conflicting` (CARDS:341), and P6.5 asks a question only if every cause is listed (CARDS:326). So after P6.8, records that disagree raise no question | Decision 1; E4, E5 |
| P6.13 | An empty expansion is written `codes none` | Two spellings for one thing | PSC A11 |
| P6.14, P6.15 | `UNUSED_DECLARATION` covers code declarations; a warning for a finding that does not depend on applicability; `file` is a name; prose line numbers are not checked | See E3, E6, E13 | PSC A27; E3, E6, E13 |
| P7.2 | Name every earlier approval the spec replaces | Other plans still say JSON stays | PSC C2 to C4, C9 |
| README:82-89 | Add planned work, or a named separate plan, for: a translation agent and its guide; a meaning check; a plain-English view; a guard on question wording; clinician-confirmed patients | P0.9 showed none of these works yet, and no slice builds them | §4 to §6; E11, E12 |
| New trial slice | The second translation trial (section 11), with its pass mark (section 12) | P0.9's evidence is weak | §4 to §6 |
