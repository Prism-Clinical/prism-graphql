# Comparing two submissions of a plan: implementation plan (slice 4)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. The constraints of the [first plan](2027-01-01-ppl-submit-and-test.md) hold here too.

**Goal:** An author compares two submissions of a plan: which lines differ, and for which test patients the results differ. They can take the tests of an earlier submission over to a new one.

**Spec:** [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md) 5.6 (R-SUB-16) and R-SUB-15.

**Not in this plan: marking a version finished (R-SUB-5, R-SUB-6).** It was left out because nobody signs in. Wyeth said on 2027-01-01 that this is no reason, so it comes back as slice 5a. Nothing below depends on it.

**Branches:** `feat/ppl-compare` (prism-graphql), from `feat/ppl-test-patients`. `feat/care-plan-changes` (prism-admin-dashboard), from `feat/care-plan-tests`.

## Decisions made here

1. **The author chooses what to compare with and whose tests to take.** R-SUB-15 says that tests are carried over when the version is raised. Anyone can submit under any name, so "the version before" may be a stranger's. Nothing is taken over by itself. *(Changed on 2027-01-01: slice 5c carries them over.)*
2. **Only submissions with the same plan name** are compared.
3. **The same patients run against both plans**: the tests of both submissions, each once. In memory, the version in the `program` line is replaced, in place, so that a test of 0.2 can run on 0.3. The stored file does not change.
4. **Results are compared, not expectations.** A rule whose result differs is listed with both results, also when no test checks it. A rule that only one plan has is listed as such.
5. **The text comparison** uses the package `diff` (BSD-3-Clause), in the worker. At most 1,000 lines are shown, with the count of the rest. Texts that differ in more than 4,000 lines are not compared line by line, and the page says so.
6. If only line endings or the byte order mark differ, the page says that, because it changes the SHA-256 that a citation holds.
7. A test that is taken over keeps its mark and also says where it came from.

## Tasks

1. **Service: `Compare(before, after)`.** `src/compare.ts`, in the worker. Tests: one changed line with its numbers; a changed rule whose result moves for one patient and not for another; a difference that no test shows; a rule that only one plan has; tests of both sides, each once; line endings; very long texts; another plan name refused; a removed text.
2. **Service: `TryTaken(id, from)` and `TakeTests(id, from)`**, `db/003_taken_tests.sql`. Tests: the version is replaced in place and comments stay; a name of a plan that holds `version '1'`; a version that cannot be written is refused; the same test is not added twice; a name that is taken already gets the version in front.
3. **Pages:** `/care-plans/[id]/changes?with=<id>`, linked from each other submission. "Take over tests" on the Tests page. Browser tests for both, and for "No test shows a difference".

## Review focus

1. "No test shows a difference" must never read as "nothing changed". With no tests at all, the page says that there are none.
2. A test that ran on one side only is not "the same".
3. The order: what is before and what is after must be plain on the page.
