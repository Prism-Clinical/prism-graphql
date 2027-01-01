## 11. Effect on existing decisions and plans

This specification replaces what the table names. The rows marked *2027-01-01* carry the decisions that were open after the trial (findings C1 to C9 of `proposed-spec-corrections.md`); who decided each is in 11.1.

| Existing | Change |
|---|---|
| RFC line 50, JSON as the initial canonical source | Text is the only source. The RFC anticipated text only as another view of the same model |
| First-program contract line 14 ("written as a typed JSON source model"), and line 173 on undecided items | Replaced by sections 5 and R-FIX-5 |
| Evidence contract section 4, `explicit-assertion-v0`: no precedence, and Denied with Indeterminate is "no" | Policy version `1` replaces it in step 6 (R-FIX-1, R-FIX-4) |
| First-program contract lines 175–176, undecided evidence | Unchanged (R-UND-6) |
| D-AV-01 (proposed): convert text to the JSON compiler input | Rejected |
| D-AV-02 (proposed): custom syntax | Replaced by section 5 |
| D-AV-03 (proposed): case formats | Physical formats replaced by 4.4; the rules that keep expected results independent stay |
| AV-A2a, AV-A2b (accepted) | Kept as history; error-handling and equivalence ideas can be reused |
| OD-3, R-PROD-3, D-AV-09: JSON is phased out slowly, or stays as the internal form | Replaced by 4.1. JSON is removed. *2027-01-01 (C2)* |
| OD-5: cases and results may stay structured files | Replaced by 4.4. *2027-01-01 (C2)* |
| R-SEM-1 (from OD-6): identities and digests are preserved | Replaced by R-ID-4 and R-ID-5: digests change, and what shares an identity does not. *2027-01-01 (C2)* |
| OD-1, OD-2, OD-9 and R-PROD-1, R-PROD-2: people write PPL and no AI decides meaning | Replaced by 11.2. *2027-01-01 (C3)* |
| AV-B1a, the reader for the old syntax | Retired. The unmerged lexer is not reused; its 131,072-byte limit is kept (R-LANG-7). *2027-01-01 (C5)* |
| AV-B1b, AV-B1c, AV-B2, AV-B3, AV-B4a, AV-B4b, AV-B10 | Retired. Each is replaced by the foundation cards named in `records/pathway-language/foundation/effect-on-other-plans.md`, section 3.1. Their records stay as history. *2027-01-01 (C4)* |
| Every other unfinished AV slice (AV-A4 to AV-D6) | Slice by slice in the same section 3.1: keep, change or pause. AV-A4 and AV-B1a were paused by the owner on 2026-12-27. *2027-01-01 (C4)* |
| Composition study, K1b to K3, K8, K9 | Its extraction and research records are unaffected |
| Composition study, K4 to K7 | Re-planned: their example plans are written in text, after step 3, on a new baseline. They are not run on the old JSON engine. *2027-01-01 (C1)* |
| Composition rule that engine changes wait for OG-K9 | Foundation cards are excepted. The study records which engine commit each of its results used. *2027-01-01 (C7)* |

I read the slice lists and decisions, not every slice in full. Step 7 must search all plan documents for remaining JSON assumptions: the list of places is section 4 of `effect-on-other-plans.md` (C9).

### 11.1 Who decided what

| Point | Decision | By |
|---|---|---|
| C1, and Composition K4 to K7 | Example plans in text, after step 3 | The coordinator's pick on 2027-01-01, with the owner told. The owner can change it |
| C2 | Text replaces the earlier approvals that keep JSON | The owner, by 2027-01-01 |
| C3 | 11.2 | The owner. No AI drafting: 2027-01-01. The separate check stays a goal: "For phase 7, yes", 2027-01-01 |
| C4 | The seven slices are retired and kept in history | The coordinator's pick on 2027-01-01, with the owner told. The owner can change it |
| C5 | The lexer of AV-B1a is not reused | The trial report (P0.8), which found that no trial slice used it and the generated parser did the work |
| C6 | One case file; the engine never receives `expect` lines (R-CASE-11, written into 4.4 with this change) | The owner, 2027-01-01, when cards P3.5 and P3.6 were built |
| C7 | The engine may change while the Composition study runs | The owner, by 2027-01-01 |
| C8 | Not decided. R-EDGE-4 stands as written: it speaks of historical JSON under `docs/`, and whether new research JSON may be added there is still the owner's to say. The check of P5.11 does not search `docs/` either way | Open |
| C9 | P7.2 covers every place in section 4 of `effect-on-other-plans.md` | Already in card P7.2 |

### 11.2 Who writes a care plan, and who checks what it means

This replaces OD-1, OD-2, OD-9, R-PROD-1 and R-PROD-2, and it is how the primary objective of section 2 is read from 2027-01-01.

- A care plan arrives as a submitted PPL file. The product starts there.
- How the file was drafted is the author's own business. A person may write it, and an author may use any tool, an AI tool included. We build no AI drafting.
- The language is equally strict whoever or whatever wrote the file (section 2). Nothing is trusted because of how it was written.
- A separate check that a care plan means the same as its source document stays a goal. It is built later, after the screens for testing plans. No card for it exists now, and none is to be written until the owner asks.
- Until that check exists, what a submitted plan means is checked by the people who test it against patients whose right answers are known, and by a clinician's review (the REVIEW spec).

