## 14. Changes after review

Made on 2026-12-24, after an outside review ([record](../../records/pathway-language/gap-analysis/foundation-review-2026-12-24.md)) and slice P0.1. The approved direction and the six calls are unchanged. The owner confirmed all nine changes on 2026-12-29, in these words: "yes confirm the nine changes, but we should test out the four that haven't been tested." Four of the nine were not exercised by the trial: the "matters" rule (R-FIX-5), what the `settles` words cover (R-FIX-1), the one record builder (R-REC-5), and the table of error codes (6.5). The owner wants them tested. How and when, in their own slices as planned or in an early trial slice, is open: owner.

| Change | Why |
|---|---|
| Unrecognized record fields leave the record's identity (R-REC-3) | The first version contradicted today's behavior (Verified) |
| Malformed values have a kind and one normal form (R-REC-2) | Plain text would have split values that are one today |
| One record builder; no silent dropping (R-REC-5) | Bad data must not vanish before it reaches PPL |
| Where `.value` may appear, free order, lists, optional versions, keywords, escapes (R-LANG-10 to 13) | Two builders could have chosen differently |
| Undecided lists, repeated use, urgency (R-UND-7 to 9) | One phrase had two meanings |
| Table of old and new error codes (6.5) | Conversion needed it |
| New rule for what "matters" (R-FIX-5) | The first version asked nothing for `(A or B) or (not A or not B)`, so the result stayed stuck |
| What `settles` words cover (R-FIX-1) | InsufficientEvidence has two different sources |
| What "same results" compares (T1) | Traces differ where text is simpler |

Decided by the owner on 2026-12-27, after the reviews of trial slices P0.3 to P0.5, and so already confirmed: R-FIX-4 is rewritten as "Records that disagree", with T13 and call 2 in section 13 to match; R-CQL-3 says a `define` must be Boolean. The temporary converter stays, and plan card P2.9 now requires a whole-program comparison. The syntax for a care plan to handle one kind of disagreement differently is still to be designed.

Added on 2026-12-27, at the owner's request and separate from the changes above: the primary objective and the new scope wording in section 2, and slice P0.9 in the trial. The example in 5.3 now cites line 199 instead of 200, which was a mistake.

Added on 2026-12-29 by the coordinator, after the owner accepted the trial report. None is clinical. Each comes from a finding in the trial's proposed corrections (`proposed-spec-corrections.md` on branch `docs/ppl-spec-trial-findings`), in Appendix B of the trial report, or in its Appendix C. They are in two groups. The first states what the spec already implied. The second makes choices: each could have gone another way, and each changes what a builder builds. The owner has not yet confirmed group (a). On 2026-12-29 the owner decided rows 1 and 2 of group (b) differently from what was first written here, and confirmed rows 3 to 15.

**(a) Clarifications**

| Change | Finding |
|---|---|
| A choice outside the record model's list is malformed `text` (R-REC-2) | B5; today's engine does this (Verified, `src/s5/criteria.ts:38-45`) |
| Text of an unrecognized field uses the same normal forms and keeps no kind (R-REC-3) | B6 |
| `rationale` never affects an identity, unless T9 shows it does today (R-ID-6) | A19 |
| A malformed value in a case is written with its kind (R-CASE-1) | B2 |
| A field name inside `Tuple { … }` may be a keyword (R-CASE-7) | A8, D2 |
| Source and escape rules apply to case files (R-CASE-12) | D6 |
| A clause may reuse a CQL word; `concept` and `code` definitions are left out (R-LANG-1, 6.2) | A7 |
| One list of optional clauses (R-LANG-5) | A2 |
| The full list of fixed-value fields conversion removes; a differing action citation is reported (R-LANG-9) | A22, D3, A23 |
| The CQL keywords are those of the pinned grammar (R-LANG-12) | E9 |
| No `@` in an ID written with a separate `version` (R-LANG-11) | A25 |
| Line numbers are whole, 1 or more, and in order; only `.value` follows a name; no `cites` on a citation (R-LANG-14) | A13 |
| Undecided evidence takes no `ask` (5.3) | D3 |
| Licence text beside the grammar (6.4) | A6 |
| `UNUSED_DECLARATION` covers code declarations (R-FIX-2) | A27, D4 |
| `file` is a name, and prose line numbers are not checked (R-FIX-7) | E3, E6 |
| Where an early-ending statement's error is placed (R-FIX-8) | A14 |
| The full list of new forms in steps 1–5 (section 9) | A21 |

**(b) Design choices, decided or confirmed by the owner on 2026-12-29**

| # | Choice | Finding | Impact | Owner |
|---|---|---|---|---|
| 1 | "Raised to the provider" means the provider is asked to decide. Every disagreement is a question the provider can answer, by default, with or without an `ask` and with or without `conflicting` in `settles`. Their answer settles it, and the care plan then evaluates as usual (R-FIX-4, T13). First written here as a notice, with a question only if the care plan listed `conflicting`; the owner rejected that | Trial report Appendix C, row P6.8 | Every disagreement reaches the provider as something they can resolve. Eight points stay open (R-FIX-4, a to h) | Decided 2026-12-29. Since 2027-01-01 a default that a plan can change (R-FLEX-20 to 22) |
| 2 | The disagreement question is asked whether or not the evidence matters to the patient's result: an exception to R-FIX-5 and R-FIX-6. Resolving it and what the care plan recommends are independent (R-FIX-4, R-FIX-6, T15) | Same | The provider may be asked about a disagreement that changes no recommendation | Decided 2026-12-29. Since 2027-01-01 a default that a plan can change (R-FLEX-21) |
| 3 | No raw line break in a string or quoted name (R-LANG-15) | A15 | Refuses text CQL accepts. Until a rule for splitting long strings exists (E2), a long quote must be one line | Confirmed 2026-12-29 |
| 4 | `failures none`, `retractions none` and `rejected none` are required (R-CASE-10) | B8 | Every case is three lines longer; a forgotten failure is an error, not a silent "none" | Confirmed 2026-12-29 |
| 5 | An unknown field must be written `unrecognized` (R-CASE-9) | B6 | A misspelled field name becomes an error. The plan card tested the opposite | Confirmed 2026-12-29 |
| 6 | A record with an unreadable key cannot be built; the service passes a rejected item (R-REC-5) | B7 | Today such a record is a gap with origin S1, kind `UnidentifiedOccurrence` and no dimensions (`src/s1/resolve.ts:174-175`, `src/s6/gaps.ts:422-426`). A rejected item is a different fact, so output facts will differ, and plan card P3.8's stop-and-report guard is expected to fire | Confirmed 2026-12-29 |
| 7 | A converted program gets library version `'0'` "unless its history gives a better one" (R-LANG-9) | A17 | "Better" is not defined, so two converters could choose differently | Confirmed 2026-12-29 |
| 8 | A case's `program` line must match the program's library and version (R-CASE-8) | A17 | Every case must be edited when a program's version changes | Confirmed 2026-12-29 |
| 9 | An empty expansion is `codes none` only; `codes { }` is an error (R-LANG-11) | A11 | The trial grammar's spelling is refused | Confirmed 2026-12-29 |
| 10 | `codesystem … version` is always refused for now, even if nothing uses it (R-LANG-11) | A18, D4 | A program that names a code system version cannot compile until a later specification | Confirmed 2026-12-29 |
| 11 | `nonclinical` and the library's `rationale` have a fixed place (R-LANG-11) | A10 | An exception to "order is free" | Confirmed 2026-12-29 |
| 12 | A wrong `ppl` number stops everything, with the new code `UNSUPPORTED_LANGUAGE_VERSION` (R-LANG-14, 6.5) | A13 | No other error in that file is reported in the same run | Confirmed 2026-12-29 |
| 13 | `"X".other` gives `TYPE_MISMATCH` (plan card P2.2) and `"A".value = true` gives `CQL_NOT_SUPPORTED` (plan card P1.6). The spec names neither code | A13, E9 | Two codes chosen by the planner | Confirmed 2026-12-29 |
| 14 | An escape CQL does not define, such as `'\q'`, is an error (R-LANG-13) | A26 | Not yet checked against official CQL (E10) | Confirmed 2026-12-29 |
| 15 | A quoted name may begin with `ctx.` (6.5) | A28 | Today's compiler reserves that prefix | Confirmed 2026-12-29 |

Decided by the owner on 2026-12-31 and written into R-REC-2, R-CASE-1 and R-EDGE-1 ([record](../../records/pathway-language/foundation/record-storage-options.md)): long and out-of-range numbers (B1, D1) are held exactly, up to CQL's ceiling, with the reported decimal places kept for display; an unreadable list or object (B4) is kept as what arrived, in one normal form. The owner's words: "We should emphasize precise numbers here", "yes keep what arrived and have provider settle", and "yes to both" for the ceiling and the reported decimal places.

Not applied, because each is the owner's choice or a new design: one case file for patients and expected results (C6, R-CASE-11); section 11 (C1 to C4, C7, C5, D7) and R-EDGE-4 (C8); CQL's two-word tokens such as `or after` (D5, waits for the official-CQL answer); how a long string is split (E2); a warning for two evidence rules that differ only in direction (E5); a warning for a finding that does not depend on applicability (E13); a rule on question wording (E12); the address of CQL 1.5.3 (E9); the per-item disagreement syntax (R-FIX-4).

Added on 2026-12-31, after the phase 1 review. The owner approved the rules below that day ("yes to all recommendations here"). They come from a review of the parser, not from a care plan, and none is clinical.

| Rule | Before | Now stricter than today's JSON compiler? |
|---|---|---|
| `admit` always states episode, encounter and kind (R-LANG-6) | R-LANG-4 did not say whether "every clause is required" covers the parts of `admit`. One approved example, the allergy one, left out the encounter; it is corrected | No. It refuses a missing part as well |
| No empty name or text (R-LANG-16), except chart text in case files (R-CASE-12) | No rule | Yes, for a label, a heading and a `rationale` |
| Nothing listed twice (R-LANG-17) | A rule for some lists only | Yes. It merges a repeated `kind` silently |
| Invisible characters refused by kind, and in names also as escapes (R-LANG-7) | Direction-changing characters only | Yes |
| No `current within` on an `event` (VOCAB R-TIME-5, R-EVT-1) | The approved documents disagreed. TIME R-EARLY-5, which refused it on some events, is no longer needed | Does not apply: JSON programs have no events |

A JSON program that breaks one of these rules cannot be converted as it stands; it is reported, not changed silently. None of the 18 JSON programs found in the library and the plan documents has a repeated list entry or a blank text, and none of the 16 program files on this branch has a character that R-LANG-7 refuses (Verified 2026-12-31).

Decided by the owner later on 2026-12-31, on dates: a provider may supply a date the chart lacks. It fills in only the date, and it is asked for only when it could change that patient's result (R-FIX-1, R-FIX-6; plan card P6.7d). One plan run uses one time zone (plan card P3.10). The rules that compared times "using their offsets from UTC" now say "UTC time", because a record keeps the UTC time and the clinic's zone (VOCAB R-TIME-2, R-TIME-3, R-EVT-5; TIME R-AGE-1; DIS R-DIS-2a). No result changes.

Confirmed by the owner on 2026-12-31, and already how the parser works: a field name that is also a word of the language needs double quotes (R-LANG-12), and the parser keeps reading after text that is not closed, even though extra errors can follow (R-LANG-15). The second corrects this specification, which promised one error. Allowing such field names without quotes later would break no program.

Added on 2026-12-31 at the owner's request, spoken and transcribed: records with no date of their own are kept that way, and every record also keeps when it was stored (R-REC-6). The owner's words: "we still have the data of when they were stored, and we can provide that if need be. But we don't just assume that the date we see it, or the timestamp that we see it, is the timestamp that actually happened." Keeping the source's own entry date apart from both, leaving the two out of a record's identity, and "first stored" for a version that is read again are the writer's calls (Judgement).

Decided by the owner on 2026-12-31, by voice: a missing date that could not change the outcome does not block. The engine uses the record and shows "no date", and records that disagree whatever the date go to the provider (VOCAB R-TIME-8). This changes R-READ-4, R-DIS-2 and R-DIS-10, under which any undated record made the item unknown. The question for a missing date also shows when the record was entered in the source and when Prism stored it, labelled as not the date it happened (R-REC-6, P6.7d).

Decided by the owner on 2026-12-31, by voice: when a provider supplies the date of a record, it counts for every fact of that plan that uses the record, and the provider is asked once (R-FIX-1, P6.7d). Putting facts that wait for the same record into one question is the writer's way of asking once (Judgement).

Decided by the owner on 2026-12-31, by voice: a provider can correct a date they supplied themselves (R-FIX-1, P6.7d). The owner's direction for two providers, as transcribed: "we should give more autonomy to the providers to handle that", and "we probably don't want doctors just kind of overwriting each other".

Decided by the owner later on 2026-12-31, by voice: a provider who doubts a date given by a different provider marks it as possibly wrong, and a provider can take back their own date without giving another. A provider who is sure can replace a different provider's date with a reason, and the first provider is told (R-FIX-1; plan cards P6.7d and P6.7e).

Repairs on 2026-12-31 after a fresh review of the date rules. An answer that settled a disagreement no longer stands once a supplied date it rested on has been changed or doubted, and does not come back; without this, a corrected date could leave a wrong answer in force (R-FIX-1, P6.7d). A date that is taken back leaves no date: neither an earlier date nor a doubter's date takes its place by itself (P6.7e). The date question lists only records whose own date matters. `recorded` cannot be named in a care plan either (R-REC-6). The question which of two supplied dates is right is a second exception to R-FIX-6. All are the writer's calls (Judgement). The owner decided that a provider's own date, taken back, leaves no date; that a doubter's date does not take over follows from it, and was not put to the owner.

