# Review of the PPL text foundation spec and plan

For: product owner. Date of review: 2026-12-24. Recorded: 2026-12-26. Status: review only; the reviewer changed no code, spec or plan.

**Reviewed:** commit `3830f25e` on `docs/ppl-gap-analysis`:

- Spec: [`2026-12-24-ppl-text-cql-foundation-design.md`](../../../specs/2026-12-24-ppl-text-cql-foundation-design.md)
- Plan: [`2026-12-24-ppl-foundation`](../../../plans/2026-12-24-ppl-foundation/README.md)

**Checked against:** `libs/pathway-language` on `main` at `6a7be52c`, the RFC, the Stage A spec, the first-program contract and the evidence-query contract.

**This is the "outside review" named in spec section 14.** The spec and plan were revised in `bad480c9` in response. Section 2 below records the findings as they were made against `3830f25e`, so its line numbers and slice numbers are the old ones. The "After revision" line under each finding says what `bad480c9` did. Those lines come from reading the revision's diff and commit message; **the revision itself has not been reviewed again.**

Findings are labelled **Verified** (run, or read in the exact code), **Reported** (stated in a document, not confirmed) or **Judgement**. All patients are synthetic. Nothing here is clinical advice.

## 1. Verdict (against `3830f25e`)

- **Spec: ready with changes.** The approved direction holds up. Two rules about patient records contradicted today's behaviour, one definition ("matters") had a hole, and several points were open enough that two builders would differ.
- **Plan: the trial was ready with small changes; phases 3, 5 and 6 were not ready as written.** They are locked until the trial ends, so the fixes fit the planned card update.
- **Trial slices:** P0.2 to P0.5 were safe to run as written. The trial report slice needed one instruction fixed first (finding 12). Nothing in them touches live services. The four pinned npm packages exist and have no install scripts.

## 2. Findings, most serious first

Severity is one of: blocks the trial, blocks a later phase, minor.

### 1. An unrecognised record field would start changing results in phase 3

Blocks a later phase. Verified.

- Spec line 83 (R-REC-3) said two records that differ only in an unrecognised field "stay different, as today". Today they are the same record.
- Example: the same Affirmed record supplied twice, the second copy with an extra `note` field, gives Known(true) with one supporting record. A real payload difference on the same key gives Unknown(Conflicting). Fixture CAN-05 ("Undeclared field is not payload") pins this.
- P3.1's test (`phases-1-7.md:121`) baked in the new behaviour, while P3.9 and P3.10 required fixture results unchanged. Both could not pass.
- Smallest fix: keep and report unrecognised fields, but leave them out of the record's identity.
- **After revision:** taken. R-REC-3 now leaves unrecognised fields out of identity.

### 2. Malformed values could not keep today's identity rules as text

Blocks a later phase. Verified facts; the consequence is Judgement.

- Today the numbers `1`, `1.0` and `1E0` in a bad field are one identity (CAN-08 to CAN-10), and absent, null and a bad string are three (CAN-04). Evidence fixtures put numbers, nulls and booleans in `assertion`, `encounter` and `concept.code`.
- `Malformed(text, reason)` (spec line 82) makes `'1'` and `'1.0'` different unless something normalises the text, which breaks R-ID-5.
- P3.10 (`:168`) asked for unchanged digests "from the typed record", which needs the original JSON value back.
- Smallest fix: define malformed as a closed list of kinds with a stated normal form, and list which CAN guarantees are dropped on purpose.
- **After revision:** taken. R-REC-2 gives malformed values a kind and one normal form.

### 3. Two phase 3 slices broke tests that only move in phase 5

Blocks a later phase. Verified.

- P3.19 (`:209-212`) removed the raw-record functions from the public API. Six `raw-*.test.ts` files import them from `../index`, and P5.5 moved those tests later.
- P3.17 (`:199-202`) removed `--json` and rejected `.json` arguments. `gerd-trial.test.ts:13` uses both, and P5.3 moved it later.
- The comparison tool (P2.10) also needs JSON scenarios to run until the JSON compiler is deleted.
- Smallest fix: move P3.19 to just before the JSON compiler is deleted, and keep `--json` and `.json` input in the tool until the tests move.
- **After revision:** taken. The old entry points are removed in the new P5.8, after the tests move. `--json` and `.json` input stay until P5.10.

### 4. `matters()` could not describe a recommendation

Blocks a later phase. Verified against `execute.ts:344-425`.

- P6.9 (`:334`) took one `Expr`. A recommendation's result is a disposition built from applicability, indication, two groups and safety. Group and safety undecided items are not expressions, and references need the declaration table.
- P6.10 and P6.11 need it for recommendations.
- Smallest fix: take the package, the output name and the evidence values, and compare dispositions.
- **After revision:** taken. P6.9 now takes the package, the output name and the evaluated values.

### 5. The definition of "matters" missed some cases

Minor. Verified by script.

- With both items unknown, `(A or B) or (not A or not B)` is unknown, yet neither item "mattered" under spec line 345, so R-FIX-6 asked no question and the result stayed stuck. Answering either one would settle it.
- In `A or B or not B`, an undecided A was labelled "no effect" though deciding it true settles the result.
- Smallest fix: if a result is open and the test finds nothing that matters, treat every open item as mattering.
- Related cost: at the limit of 20 open items the method needed about 31 million evaluations per result per patient, and P6.9 had no time test.
- **After revision:** R-FIX-5 has a new rule. The commit reports it was compared with trying every combination on 20,000 random formulas: none missed, an extra item in 721. The cost of the new rule was not re-checked by this review.

### 6. Spec points where two builders would differ

Blocks a later phase unless settled before phase 2. Verified against today's compiler; the fixes are Judgement.

- **Where `.value` may appear.** Today it is accepted only in a `define`, not in applicability, findings or recommendations. The spec did not say.
- **Undecided inside a condition, or as a whole `define`** (the spec's own 5.3 example). Today both are rejected, so this is a new ability inside phases meant to change nothing. No test covered the nested case.
- **One undecided item used in two places.** Today this is an error; the spec was silent.
- **One namespace (R-DL-1).** Today an undecided ID may equal a declaration ID. No existing program does this.
- **`settles` words and engine causes.** `InsufficientEvidence` comes from both an indeterminate record (`s6/base.ts:37`) and a coverage gap (`s6/gaps.ts:398`). `indeterminate` has no cause of its own.
- **Escapes.** `'\uD800'` produces a lone surrogate after the source check has passed. Today's compiler accepts lone surrogates in IDs.
- **Old to new diagnostic codes.** There was no mapping, though P3.7 expected "the matching new code".
- The trial's `NOTES.md` had already raised list separators, `kind none`, optional `version`, and `cites` and `rationale` on any declaration.
- **After revision:** spec section 14 lists R-LANG-10 to 13, R-UND-7 to 9, a code table in 6.5 and the `settles` wording in R-FIX-1 as answers. Not checked point by point.

### 7. What "same results" compares was undefined

Blocks the conversion slice. Verified.

- The UTI draft has two findings written as a one-element `all` (`/nodes/22/status`, `/nodes/23/status`). Text has no way to write that, so outputs match but the trace differs.
- Spec T1 (line 394) and P2.10 (`:106`) said compare everything except positions and digests.
- Smallest fix: state that T1 compares outputs and markers, not the trace.
- **After revision:** taken. T1 now says what is compared, and the trial card names the two findings.

### 8. P6.8 did not say which `settles` each existing question gets

Blocks a later phase. Judgement.

- P6.4 makes the clause required.
- Suggested fix: use `settles missing`, on the belief that it keeps today's effect.
- **After revision:** the suggested fix was **not taken, and the reason given is sound on its face**: an answer already resolves inadmissible and indeterminate evidence today, so `settles missing` alone would change behaviour. P6.8 now uses `settles missing, inadmissible, indeterminate`. This review had not read the assessment code, so its suggestion was a Judgement and the correction stands.

### 9. Hidden dependencies and shared files

Minor, but they would cause rework.

- Every slice that adds a code edits the `PplCode` union in `src/text/diagnostic.ts`. No card listed it.
- Pairs that could run in parallel and edit the same file:
  - P1.5 and P1.6: grammar and tree builder.
  - P2.3 and P2.5: `compile/types.ts`.
  - P6.12 and P6.15: `text/compile.ts`.
  - P0.3 and P0.4: `to-today.ts`. P0.4 was not allowed to edit it at all.
- P2.9 tested "every condition in the converted programs", which did not exist until P2.11. P2.5 had the same problem.
- P1.3 said the tree is null "until P1.4", but P1.7 returned it. P1.4 to P1.6 named no entry function.
- **After revision:** the plan README now allows any slice to edit `diagnostic.ts` and `index.ts`; phase 1 slices run in sequence; P2.5 follows P2.4; the CQL cross-check follows the conversion; P6.15 follows P6.14; P0.4 may fix `to-today.ts`. The P1.3 wording was not checked.

### 10. Cards too large or vague for a fresh agent

Minor. Judgement.

- P1.5: the grammar must recognise about 25 rejected CQL features, and the grammar file was not in its file list.
- P3.11 to P3.13: "as P3.11", with no build notes.
- P5.2 to P5.6: file names only. P5.4 alone covered about 20 test files.
- The slice that deletes the JSON compiler: 25 files import from `compile.ts`, and `ENUMS` and `contractHoles` need a new home.
- **After revision:** P1.5 and P5.4 were each split in two. The other cards were not checked.

### 11. Tests that could pass while the behaviour is wrong

Minor. Judgement.

- P3.5 and P3.6: a converted case could leave results "not checked". Once the JSON is deleted, those expectations are gone. Require an empty not-checked list for converted cases.
- P4.2: identity is tested by sample pairs. Add one check that changing each contract field changes the digest.
- P5.9: the guard was a text search. The shared `IdValue` type is JSON without numbers, so an untyped tree could pass it.
- P2.8 shuffled declarations only; spec T7 also names records.
- P1.8 and P6.12 used 2-second limits, which would fail at random on this host.
- **After revision:** the not-checked list must be empty for converted cases; T7 shuffles records too; `IdValue` imports are restricted; short time limits are banned. The per-field digest check in P4.2 was not seen in the diff.

### 12. The trial report slice conflicted with the working rules

Blocks the end of the trial. Verified.

- It committed to `docs/ppl-gap-analysis`, which is checked out in another session's worktree. Plan README line 48 forbade editing it.
- Smallest fix: write the report on a new branch based on it.
- **After revision:** taken. The report goes on `docs/ppl-foundation-trial-report`.

### 13. Checks that exist today and would be lost

Minor. Verified in `programs/check.py` and `ppl-ci.yml`.

- CI checks cited hashes and quotes for the `docs/` programs, and that each finding label appears in its quoted lines. Converted programs got no citation check until P6.15, and the label check never returned.
- The slice that removes JSON also removes the independent canonicalization cross-check. The hand-written CBOR encoder got no independent check in its place.
- **After revision:** taken. The conversion slice checks hashes, quotes and labels; P6.15 adds `LABEL_NOT_QUOTED`; the CBOR encoder is compared with an independent one on 5,000 random values.

### 14. The trial did not test the riskiest part

Judgement.

- It tested syntax only. Records, case files and identity (phase 3, "probably the largest step") were untested, and findings 1 and 2 are exactly there.
- The equality checks are close to automatic, because the converter targets today's JSON. The useful output is the list of what did not fit.
- Smallest fix: add one small slice that writes three hard fixtures (CAN-04, CAN-05, CAN-08) as typed records and one scenario as a case file.
- **After revision:** taken. New slice P0.6 does this with five fixtures and two cases.

### 15. The effect on other PPL work came last and should come first

Judgement. The old P7.3 assessed the effect on the authoring-validation and composition work, which keeps building on JSON through phases 1 to 6.

- **After revision:** taken. It is now P0.7 and can run at any time.

## 3. Evidence against decisions already made

Kept separate, as asked. Neither is a reason to reopen a decision on preference.

- **JSON kept only outside the library (call 6, R-EDGE-1).** Today one tested place turns bad data into Unknown. After the change each receiving service decides, and no service exists yet. Example: an adapter drops a malformed alarm record and passes a Denied one, so the result is "no" instead of Unknown(Invalid). Judgement. A fix that keeps the decision: make the record builder the only way to construct a record. **After revision:** taken as R-REC-5 (one builder, no silent dropping).
- **Provider answers (call 3).** The approved wording says an answer can settle a conflict. The rule also lets it settle `invalid`, `inadmissible` and `indeterminate`. Example: an unreadable alarm record plus the answer "Denied" removes the exclusion. That may be intended. **After revision:** listed as an open decision for the owner, needed before phase 6.

No evidence was found against CBOR, the CQL subset, or the other calls.

## 4. Checked and found sound

- **Counts and references:** 15 programs, 21 `try/` files, 181 fixtures (169 + 12), 16 examples, 42 source files, library README line 495, and the cited RFC, contract and Stage A lines.
- **Trial inputs:** the API names and signatures P0.2 and P0.4 use exist, and the UTI draft runs in preview mode at 41 of 45.
- **"Today" claims reproduced:** Denied with Indeterminate gives "no"; `state: "Drfat"` compiles; an empty value set, no admitted kind, and the same condition as indication and exclusion all compile.
- **Expressibility:** every construct in the 15 programs and the UTI draft has a text form, apart from finding 7.
- **CQL:** operator order, the three-valued tables, strings, names and comments match the CQL grammar by reading. The trial had already found the one real divergence, keywords as unquoted names.
- **R-FIX-2:** the "true/false only" claim holds for settled results; a brute-force check on sample formulas found no violation.
- **Conversion rule:** the contract digest includes the language version, so the plan's "report `ppl-1` until P4.6" is right.
- **Rollback:** phases 1 and 2 only add files, and each phase reaches `main` as one pull request, so a failed phase can be abandoned. The one gap was a tag before the JSON compiler is deleted; the revision adds the tag `ppl-last-json`.
- **Slices that could be merged or postponed:** merge P6.2 into P6.1; merge P5.1 into the JSON-compiler deletion; postpone P6.14; run the CQL cross-check on demand, not in the required CI gate, because it depends on a beta toolchain.

## 5. Not checked

- The full test suite, ANTLR generation and the official CQL engine were not run.
- The evidence-query contract and the Stage A spec were read only at the cited passages.
- The assessment and need code (`assessment*.ts`, `need.ts`), so the R-FIX-1 and R-FIX-6 "today" claims are Reported. Finding 8 shows the cost of that gap.
- The P0.1 trial code beyond its grammar and notes.
- The other PPL plans named in spec section 11.
- The revision `bad480c9` as a whole.

## 6. How the checks were run

In a scratch copy of `main` at `6a7be52c` made with `git archive`; no branch or worktree was changed. The probe scripts were temporary and are not in the repository. What they did:

| Probe | What it showed |
|---|---|
| Compiler probe, 26 small programs | Which constructs today's compiler accepts or rejects (findings 6 and 7, section 4) |
| Program scan, 15 programs and the UTI draft | Where undecided items, citations and one-element `all` occur |
| Record probe on a schematic program | Duplicate records, undeclared fields, conflicting and malformed assertions (findings 1 and 2) |
| "Matters" probe, brute force over all settings | The two counterexamples in finding 5; no violation of R-FIX-2 |
