# Testing a plan with made-up patients: implementation plan (slice 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. The constraints of the [first plan](2027-01-01-ppl-submit-and-test.md) hold here too.

**Goal:** An author gives case files (`.pplcase`) with a plan or adds them to a saved one, sees which pass, what each difference is, and what no test shows.

**Spec:** [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md) 5.5: R-SUB-12, the "came with a file" mark of R-SUB-13, and R-SUB-14. Carrying tests over to a new version is slice 4. Patients made on a form, and the other two marks, are slice 5.

**Branches:** `feat/ppl-test-patients` (prism-graphql), from `feat/ppl-service` with `feat/ppl-review-fixes` 45788645. `feat/care-plan-tests` (prism-admin-dashboard), from `feat/care-plan-submit`.

## Decisions made here

1. **Cases are checked with the plan, in the same worker and the same request.** `check` takes the case files among the files and returns their results. So every limit of R-SUB-19 holds for them: together with the plan and its documents, 64 files, 20,000 lines, 2 MB, 10 seconds, and a result of 2 MB.
2. **At most 100 patients** in one check. *(A judgement.)*
3. **A case file with a reading error is not saved**, like a plan with errors. A case that can be read and does not run (written for another version, or naming a rule the plan lacks) is saved and shown as "not run", with the reason. It is never counted as passed.
4. **A failed test does not prevent saving the plan.** It is what the author wants to see.
5. **A submission never changes, so tests are in a table of their own.** The same file is kept once for a submission. Adding tests runs all tests together first, so a saved set can always be run.
6. **No removal of tests yet.** *(Changed on 2027-01-01: it comes back as slice 5b.)* Anyone can submit, so anyone could remove another author's tests. A new submission starts a new set. An operator can remove a text as before.
7. The results use the words of the engine, because the words of REVIEW section 4 are not in the library yet.

## Task 1: The library gives the outcome of each rule

`src/case/run.ts`: `caseOutcomes(pkg, result): readonly CaseOutcome[]`, in the order of the package, with `{ name, kind, value, causes, supportedBy }`. `expectLines` uses it. `src/index.ts` exports `parseCases`, `runCase`, `runPatient`, `caseOutcomes`, `CaseRunError` and the types. One commit of its own.

**Tests:** each outcome reads like the `expect` line of the same rule, for evidence, define, finding, recommendation and marker; the functions come from `index`.

## Task 2: The service runs the cases of a check

`CheckResult` gains:

```ts
cases: { file; name; line; status: 'passed' | 'failed' | 'notRun'; differences: { line; rule; expected; actual }[]; notChecked: string[]; reasons: string[]; outcomes: { rule; kind; value; causes }[] }[]
/** What no patient that ran shows: a recommendation never Proposed or never Withheld, another rule never True or never False. */
notShown: { rule; kind; values: string[] }[]
```

**Tests**, with the library's own example plan and cases: what the service gives equals what `runCase` gives; a changed expectation fails, and names the line, the expected and the actual; a case with a reading error stops the saving, and its message has the line of the case file; a case for another version is `notRun` with the reason; a plan with errors runs no case; `notShown` shrinks when a patient is added; 101 patients are refused.

## Task 3: The service keeps tests

`db/002_tests.sql`: `test (id, submission_id, name, sha256, origin, created_at, UNIQUE (submission_id, sha256))`. `origin` is one of the three marks of R-SUB-13, set by the service. New requests: `TryTests(id, files)` and `AddTests(id, files)`. `Content` gives the tests too.

**Tests:** cases sent with a plan are kept as tests, not as files of the submission; adding the same file twice keeps one; `TryTests` keeps nothing; only case files can be added; a set that is too much together is refused and nothing of it is kept; names and texts of tests count towards the storage limit; two people adding at once.

## Task 4: The pages

`/care-plans/[id]/tests`: how many passed, failed and were not run; each patient with its differences, what it does not check, and all results; "What no test shows"; choosing files, **Run** (saves nothing) and **Save**. The Submit page accepts case files and shows the same report. The plan page links to the tests.

**Browser tests:** submit a plan with a case and see it pass; add a case that fails and see the line, the expected and the actual; run without saving, reload, and it is gone; a case with a reading error cannot be saved; keyboard use; no sideways scroll at 375 px.

## Review focus

1. A test that did not run must never look like a pass.
2. A plan with no tests must say "No test patients yet", and not "0 failed".
3. Two cases with one name in different files must both be listed.
4. A removed text of one test must not hide the others.
5. A case file named like a document the plan cites.
