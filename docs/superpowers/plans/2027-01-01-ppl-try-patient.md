# Trying a patient on a form: implementation plan (slice 5)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. The constraints of the [first plan](2027-01-01-ppl-submit-and-test.md) hold here too.

**Goal:** An author describes a made-up patient by answering the facts that the plan asks records for, says what they expect, sees what the plan does and why, and can keep the patient as a test.

**Spec:** [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md) 5.4 (R-SUB-8 to R-SUB-11) and R-SUB-13.

**Allowed by the coordinator on 2027-01-01:** task 1 adds one file to the language library. The grammar and the engine do not change, and `index.ts` gains one export line.

**Why `asksOf` (P3.11d, `feat/ppl-asks`) is not used.** It lists source, record type and value set, each once, for a service that fetches records. The form needs the name of each fact and what makes it yes or no. `asksOf` does not give these, and two facts with the same records become one entry. It also refuses a plan with an undecided item, and such a plan can be tested here (R-SUB-3). Both read the same compiled package, so neither keeps a list of its own.

**Branches:** `feat/ppl-try-patient` (prism-graphql), from `feat/ppl-compare`. `feat/care-plan-try` (prism-admin-dashboard), from `feat/care-plan-changes`.

## What was found first

"The source could not be read" cannot be a choice for one fact. Tried on 2027-01-01 with the knee plan: the clinic chart answers three facts, and a failure is stated for the intake form, where no record was. All four facts become Unknown because Unavailable. Limiting the failure to one fact's value set changes nothing, because the engine never takes a value set as proof that a gap is harmless. So this is a choice for a **source**, and R-SUB-8 is corrected.

Two records that disagree, one in each source, do stay with their own fact: that fact is Unknown because Conflicting, and the others keep their value.

## Decisions made here

1. **For each fact:** a record says yes; a record says no; nothing on file; two records disagree. Nothing is chosen in advance. A fact left open counts as "nothing on file", and the page says so before the run.
2. **For each source of a record type:** read, or could not be read. The page says that this affects every fact that uses the source.
3. **The library proves each answer before offering it.** It makes a patient with only that record, runs the plan, and offers the fact only if "yes" gives True and "no" gives False. So no list of supported forms can go out of date. Any other fact is shown with its PPL text as "not available on this form".
4. **Answers can affect each other**, for example when two facts read the same codes. After the run, the page names every fact whose value is not the one chosen. It does not hide or correct it.
5. **The patient is kept as case text** and shown, so that the author can copy it and write a case file for what the form cannot say.
6. **The service sets the mark, and the page cannot.** `before` only when the service remembers that these very expected results came with the first run of this patient. Everything else is `after`, also when it does not know. It remembers digests in memory, of 100,000 patients at most, and forgets none to make room. So for a submission that is older than the running service, or when there is no room, the order is not known and no test says `before`. The words of `after` say that too. A table would let it know across restarts.
7. A patient kept from the form is a test that was added later. The limits of R-SUB-12 apply to it.

## Interfaces

Library, `src/case/make.ts`, exported from `index.ts`:

```ts
export type FactAnswer = 'yes' | 'no' | 'nothing' | 'disagree';
export interface FormFact {
  readonly name: string;              // the evidence rule
  readonly recordType: string;
  readonly sources: readonly string[];
  readonly available: boolean;        // decision 3
}
export interface FormPatient {
  readonly name: string;
  readonly answers: ReadonlyMap<string, FactAnswer>;
  readonly unread: readonly { readonly recordType: string; readonly source: string }[];
  readonly expects: readonly { readonly rule: string; readonly value: string }[];
}
export function formFacts(pkg: CompiledPackage | PreviewPackage): readonly FormFact[];
/** Case text that `parseCases` reads without an error. Throws on an answer for a fact that is not available. */
export function writePatient(pkg: CompiledPackage | PreviewPackage, patient: FormPatient): string;
```

Service: `Form(id)`, `TryPatient(id, patient)` and `KeepPatient(id, patient, authorName, fromResult)`. `patient` holds names and answers, never case text.

## Tasks

All three are built (2027-01-01), on the branches above, and wait for review.

1. **Library: `formFacts` and `writePatient`.** Tests, over every example program of the library: each available fact gives True for yes, False for no, and Unknown for nothing and for disagree; the text reads back without an error; the same answers give the same text. Also: a fact with an undecided item is listed and not available; names and codes with quotes; a plan with one source; an unread source gives Unavailable; two facts that read the same codes.
2. **Service: the three operations**, in the worker, and the marks. Tests: `before`, then `after` once the same patient was tried; `after` for expectations written from the result; the page cannot send a mark; an unknown fact, answer or rule is refused; a name that is taken; a removed plan; too many facts for one request.
3. **Page `/care-plans/[id]/try`**, linked from the plan and the Tests page: facts, sources, expectations (may be skipped), then the result with the rules that led there. Browser tests: a patient who gets a recommendation; an unread source; an expectation that does not match; keeping the patient; phone width; keyboard only.

## Review focus

1. Unknown must never read as "no", above all for a fact that was left open.
2. A fact that is not available must be seen before the run, not only after it.
3. A name from the plan that holds quotes, line breaks or hidden characters must not be able to write another line into the case.
4. Two answers that affect each other must be named.
5. "Before" must not be claimed for a patient whose result the form has shown on this submission, also not after a restart.
