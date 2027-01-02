# PPL Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans for the one slice you were given. Do that slice only, then stop.

**Goal:** Replace JSON in PPL with a text language that uses CQL for medical logic and Datalog's ideas for rule structure, then fix the known behavior weaknesses.

**Architecture:** A new text front end is built beside the old one and produces the same compiled program, so the engine and its tests stay green throughout. Record types, cases and identities are then replaced one at a time. The JSON entry points are deleted only when nothing uses them. Behavior changes come last.

**Tech stack:** TypeScript 5, Jest 29, `antlr-ng` 1.0.11 (development), `antlr4ng` 3.1.0 (runtime).

**Spec:** [`2026-12-24-ppl-text-cql-foundation-design.md`](../../specs/2026-12-24-ppl-text-cql-foundation-design.md), approved 2026-12-24. Read the sections your slice names.

| File | Holds |
|---|---|
| This file | Rules, order, interfaces, status |
| [`phase-0-trial.md`](phase-0-trial.md) | Trial slices, step by step. **Ready to hand out** |
| [`phases-1-7.md`](phases-1-7.md) | A card for every later slice. **Locked until the owner accepts the trial** |

## How to hand out a slice

Give a fresh agent this message, changing only the slice ID:

> Execute slice **P0.1** of `docs/superpowers/plans/2026-12-24-ppl-foundation/README.md` on branch `docs/ppl-gap-analysis` of prism-graphql. Read that file, then your slice, then the spec sections it names. Do only that slice. Stop when it is pushed, and report what you ran, the results, and anything that did not fit.

Give a fresh reviewer this message:

> Review slice **P0.1** of `docs/superpowers/plans/2026-12-24-ppl-foundation/README.md` on its branch. Check it against its card and the spec. In an isolated copy, rerun its tests, undo the change and confirm the tests fail. Report blocking problems first. Do not edit the branch.

Slices marked **R** get their own reviewer. The rest are reviewed together at the end of the phase. A slice is `done` only when its review has passed and it is merged into the integration branch.

## Global constraints

**Product rules, from the spec**

- No JSON in the parts spec section 4.1 lists. No replacement type may mean "any value".
- Anything that looks like CQL means what it means in CQL. Other CQL is rejected, never reinterpreted.
- Unknown never becomes "no". Unknown always keeps its causes.
- Any undecided item blocks publication.
- Phases 1–5 change no result of a program that compiles today. Only phase 6 does.
- Numbers, units and dates are read by the parser from P1.5 and carried by records from P3.1. No program that uses them compiles until its phase 6 slice. No medications or doses before then.
- Source limits: UTF-8, at most 131,072 bytes, nesting at most 64.
- Synthetic patients only. Nothing is clinical advice.

**Working rules**

- The library is `libs/pathway-language`. Paths in the cards are relative to it unless they start with `docs/` or `.github/`.
- This host serves live traffic. Never touch pm2, nginx, databases, running services or the main checkouts.
- Never edit another PPL branch or its worktree. Only the coordinator changes `docs/ppl-gap-analysis`.
- Work in your own worktree under `/home/claude/workspace/features/`, created with the `new-feature` skill but with the base branch given here instead of `main`. Use branch `feat/ppl-foundation-<slice>` (such as `feat/ppl-foundation-p1-2`), based on the latest `origin/feat/ppl-foundation`. Trial slices use `spike/ppl-foundation-trial` instead.
- Run each shell command on its own, with absolute paths, `git -C` and `npm --prefix`. Do not join a directory change to another command.
- Never force-push, discard work you did not create, or delete folders recursively.
- Pin exact dependency versions. Add only those named in this plan.
- Test first: write the listed tests, see them fail for the expected reason, write the least code that passes.
- The host is often busy. Run only your own test file while working. Run the full suite once at the end: `npm test --prefix libs/pathway-language -- --maxWorkers=2`, then `npm run typecheck --prefix libs/pathway-language`.
- Any slice may add its codes to `src/text/diagnostic.ts` and its exports to `src/index.ts`, even if the card does not list them. Those files, `Ppl.g4` and its generated output are the usual places for merge conflicts: regenerate, never merge generated files by hand.
- Do not assert short time limits; this host is busy. Use a 30-second limit only to catch hangs.
- Existing tests must keep passing. Change one only if your card says so.
- One commit per slice, prefixed `feat:`, `test:`, `refactor:`, `docs:` or `chore:`. The message states the outcome, checks and results, open points and the next slice. Follow the attribution rules in the workspace `CLAUDE.md`.
- If the card is wrong or unclear, stop and report. Do not choose a different design.

## Phases

| Phase | Result | Gate at the end |
|---|---|---|
| 0. Trial | Evidence that the design fits GERD and UTI, and that an agent's translation can be made and checked | **Owner decides whether to continue** |
| 1. Parser | Text becomes a typed tree with exact positions | Phase review |
| 2. Compiler | Text programs give the same results as JSON ones | Phase review |
| 3. Records and cases | Typed records; patients and expectations as text | Phase review |
| 4. Identity | Fingerprints no longer use JSON | Phase review |
| 5. Remove JSON | Old code and files gone; a check keeps them out | **Owner accepts the "no JSON" result** |
| 6. Behavior fixes | The known weaknesses closed | **Clinician confirms P6.3–P6.8 before any clinical use** |
| 7. Documents | No current document calls JSON the source | Final review |

If the trial passes, the coordinator updates the cards from the trial report, creates `feat/ppl-foundation` from `docs/ppl-gap-analysis`, and unlocks phase 1. From phase 1 on, each finished phase gets one pull request to `main`, and the owner approves each merge. Trial code is never merged.

**If a phase fails:** nothing has reached `main`, so its branch can be dropped. Before P5.9 the coordinator tags the commit `ppl-last-json`, because the JSON version is the reference for "same results" and is gone afterwards.

## The primary objective, and what no slice covers

The owner's primary objective is in section 2 of the spec. This table shows how far the slices reach.

| Part of the objective | Covered by | Not covered by any slice |
|---|---|---|
| An author writes the plan in English | P6.15 checks that quoted English exists | Taking unclear points back to the author, and recording the answers |
| An agent translates it | P0.9, once, as a trial | **A translation agent for real use** |
| The result is executable PPL | P1.1 to P2.11 | Medications, doses, gestational age and other numbers. The plan rules them out, so an agent must turn each one into a yes/no question or text |
| The meaning is checked independently | P0.9, once, as a trial. P6.12 to P6.14 check logic and P6.15 checks quotes, not meaning | **A meaning check for real use**, and a plain-English view of the rules that a clinician can read |
| Behavior is evaluated on known patients | P3.3 to P3.7, P3.17 | Example patients on each side of every limit, and expected results confirmed by a clinician |
| The three are tied together | P6.16 lists what blocks publication | A record of which English, which program, which check and which patients were approved together |

**Planned work with no slice yet.** The trial (P0.9) showed that none of these works yet, and no slice in this plan builds them (trial report sections 4 to 6 and 11; findings E11, E12). Section 2 of the spec says the translation agent and the meaning check need their own specification if the trial passes; the trial did not show that they work. The other three have no specification either. Each needs one before it gets slices here or a named separate plan. Until then nobody states that agent translation or the meaning check is proven.

| Missing work | What the trial showed | State |
|---|---|---|
| A translation agent for real use, and its guide | Two translations, by one model from one prompt, matched 17 and 20 of 45. The guide has no owner, and it does not say that false and undecided is undecided, how to keep "no" apart from "not known", or what to do with a condition found only in a heading (E11) | No slice. No specification |
| A meaning check for real use | It found 3 of 4 planted mistakes and none of translation 1's three silent decisions. A finding depended on which agent checked | No slice. No specification |
| A plain-English view of the rules that a clinician can read | Not tried. Without it a clinician cannot confirm what a program says | No slice. Specified in the [clinician review design](../../specs/2026-12-27-ppl-clinician-review-design.md), approved by the owner 2026-12-31 |
| A guard on question wording | One word, "a" or "the", changed three results, and nothing in PPL or this plan checks wording. A question must keep "no" apart from "not known" (E12) | No slice. A new requirement, still to be designed |
| Patients confirmed by a clinician | The 45 expected results were confirmed by no clinician. No patient sat on each side of every limit, and a wrong patient answer almost never changed the score | No slice. Specified in the [clinician review design](../../specs/2026-12-27-ppl-clinician-review-design.md), approved by the owner 2026-12-31. Needs a clinician |

The second translation trial will be a trial slice, with its card in [`phase-0-trial.md`](phase-0-trial.md). It tests these again; it does not build them.

## Paused work in the other PPL plans

The owner paused these on 2026-12-27. Do not review, repair or continue them until the owner lifts the pause. Their branches and trackers were not edited, so the authoring-validation plan's own tool may still offer the first two as next work.

| Work | Decide again at |
|---|---|
| AV-A4, test execution and comparison rules | **Still paused: owner, 2026-12-29.** Re-plan it against text after P3.5 |
| AV-B1a, reader for the old syntax | **Retired by the owner on 2026-12-29.** Do not merge, repair or build on it. Branch `feat/ppl-av-b1a` is kept, unmerged, for reference. Its 131,072-byte limit is already in this plan |
| C3, human review session that edits JSON by hand | P3.18 |

The reasons are in slice P0.7's page, `docs/superpowers/records/pathway-language/foundation/effect-on-other-plans.md` on branch `docs/ppl-foundation-effect`.

## Slices and status

Only the coordinator edits this table. States: `ready`, `locked`, `working`, `review`, `done`, `blocked`. Slices whose needs are all `done` can run at the same time if they change different files. Two at once is a sensible limit on this machine.

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P0.1 | Grammar that reads the spec's example | — | | done |
| P0.2 | Text converted to today's compiler input | P0.1 | | done |
| P0.3 | GERD drafts give the same results | P0.2 | | done |
| P0.4 | UTI draft gives the same results | P0.2 | | done |
| P0.5 | Comparison with official CQL | P0.2 | | done |
| P0.6 | Hard records and one case written as text | P0.1 | | done |
| P0.7 | Effect on the other PPL plans | — | | done |
| P0.9 | English translated by an agent, checked for meaning, and scored on 16 patients. Runs before P0.8 | P0.2, P0.4 | R | done |
| P0.8 | Trial report; owner decides. Owner, 2026-12-29: go forward, on the report's "continue with changes" | P0.3, P0.4, P0.5, P0.6, P0.7, P0.9 | R | done |
| P0.10 | Second translation trial with a pass mark: two sections, independent translators and checker, clinician-confirmed patients. Card approved by the owner 2026-12-29; runs beside phases 1 and 2. Blocked until the owner names the clinical author, the clinician and three models | P0.8 | R | blocked |
| P0.11 | Early trial of two untested rules: what "matters" (R-FIX-5, T15) and what `settles` covers (R-FIX-1, T10). Throwaway code, GERD and UTI drafts, existing patients, plus a rewrite of four UTI findings with `or`. Approved by the owner 2026-12-29. Runs beside phase 1 and blocks nothing. The coordinator starts its expectations agent | P0.8 | R | done |
| P1.1 | Grammar and generated parser in the library | P0.8 | | review |
| P1.2 | Size, encoding, hidden-character and nesting checks | P1.1 | | review |
| P1.3 | Clear syntax errors; keeps going after one | P1.2 | | review |
| P1.4 | Tree: library, codes, citations. The hold on P1.4 to P1.8 ended on 2026-12-30, when the owner approved the designs in spec section 15 | P1.3 | | review |
| P1.5 | Tree: conditions | P1.4 | R | done |
| P1.6 | Named rejection of other CQL | P1.5 | | review |
| P1.7 | Tree: evidence and provider questions, with `use`, `episode any` and `earlier`, hours, and the "too early" clauses | P1.6 | | review |
| P1.8 | Tree: rules, findings, recommendations, undecided | P1.7 | | review |
| P1.8a | Tree: routes. `rationale` and `cites` on nodes, approved 2026-12-30, are not built yet | P1.8 | R | done |
| P1.8b | Tree: readings, events, `known`, `only one`. Waits for the Epic sandbox check, which may change `reaches` | P1.8a | | locked |
| P1.9 | Parser survives hostile and random input | P1.8b | | locked |
| P2.1 | Move the "made by the compiler" registry to its own file | P1.9 | | locked |
| P2.2 | Names and references checked | P2.1 | | locked |
| P2.3 | Engine evaluates `or` and `not` | P2.1 | R | locked |
| P2.4 | Conditions compiled | P2.2, P2.3 | | locked |
| P2.5 | Evidence compiled with equal digests | P2.4 | R | locked |
| P2.6 | Codes, citations, findings, recommendations compiled | P2.5 | | locked |
| P2.7 | Undecided items and preview | P2.6 | R | locked |
| P2.7a | Routes and overrides become flat rules | P2.3, P2.7 | R | locked |
| P2.8 | `compileText` complete; loops; order never matters | P2.7a | | locked |
| P2.9 | Temporary converter and comparison tool | P2.8 | | locked |
| P2.10 | All 15 programs and the UTI draft converted and proven equal | P2.9 | R | locked |
| P2.11 | Cross-checks against official CQL, kept as a separate package | P2.10 | | locked |
| P3.1 | Typed record types. It no longer waits for the P0.10 report: the owner lifted that hold on 2027-01-01 ("Um, let's lift the hold."). See the note under this table | P2.11 | R | locked |
| P3.2 | Typed engine entry point over the old internals | P3.1 | | locked |
| P3.2a | A readable value cannot be stated as malformed | P3.2, P3.11b | R | built 2027-01-01 on `feat/ppl-review-fixes` (9f69bb14) |
| P3.2b | A field that was read and is not trusted | P3.2a | R | not built; its design needs the owner's approval first |
| P3.3 | Case files: context and records | P3.1 | | locked |
| P3.4 | Case files: coverage, failures, rejections, retractions | P3.3 | | locked |
| P3.5 | Case files: expected results and runner | P3.2, P3.4 | | locked |
| P3.6 | 13 trial scenarios and 16 UTI patients converted | P3.5 | | locked |
| P3.7 | 16 program examples converted | P3.5 | | locked |
| P3.8 | Generator for the 169 evidence fixtures | P3.5 | | locked |
| P3.9 | Fixture tests run from typed data | P3.8 | R | locked |
| P3.10 | Stage S1 uses typed records | P3.9 | R | locked |
| P3.11 | Stages S2 and S3 use typed records | P3.10 | | locked |
| P3.12 | Stages S4 and S5 use typed records | P3.11 | | locked |
| P3.13 | Stage S6 uses typed records | P3.12 | R | locked |
| P3.14 | Assessment requests and answers typed | P3.13 | R | locked |
| P3.15 | Assessment snapshots and re-evaluation typed | P3.14 | | locked |
| P3.16 | Assessment statements in text, with a writer | P3.15 | | locked |
| P3.16a | A case can hold a negative number | P3.16, P3.11b, P6.26 | | built 2027-01-01 on `feat/ppl-negative-case-numbers` |
| P3.17 | `try:ppl` reads text programs and cases | P3.5, P3.13 | | locked |
| P3.18 | Assessment commands use text files | P3.16, P3.17 | | locked |
| P4.1 | CBOR encoder | P3.18 | R | locked |
| P4.2 | Table of what must and must not share an identity | P4.1 | | locked |
| P4.3 | Contract and question identities | P4.2 | R | locked |
| P4.4 | Record identities | P4.3 | | locked |
| P4.5 | Assessment identities | P4.4 | | locked |
| P4.6 | Remaining comparisons; language version `ppl-2` | P4.5 | | locked |
| P5.1 | `quote()` for messages | P4.6 | | locked |
| P5.2 | Compiler tests moved to text | P4.6 | | locked |
| P5.3 | Recommendation and question compiler tests moved | P5.2 | | locked |
| P5.4 | Stage tests S1 to S3 moved | P4.6 | | locked |
| P5.5 | Stage tests S4 to S7 and identity tests moved | P5.4 | | locked |
| P5.6 | Execution and preview tests moved | P5.5 | | locked |
| P5.7 | Assessment tests moved | P5.5 | | locked |
| P5.8 | Old record entry points and bridge removed | P5.3, P5.6, P5.7 | | built 2027-01-01 on `feat/ppl-remove-json` (03b8f694) |
| P5.8b | Stage tests on typed records, then the stages stop reading JSON | P5.8 | | built: first half on `feat/ppl-stage-tests-typed-records` (98d31b36), second half on `feat/ppl-stages-typed-only` |
| P5.9 | JSON compiler deleted | P5.1, P5.2, P5.8 | R | locked |
| P5.10 | JSON files, dependency and CI steps removed | P5.9 | | built 2027-01-01 on `feat/ppl-remove-json-files`; `--json` is kept as printed output only |
| P5.11 | Check that keeps JSON out; owner accepts | P5.10 | R | built 2027-01-01 on `feat/ppl-remove-json-files`, three gaps closed on `fix/ppl-no-json-check`. **Accepted by the owner 2027-01-01 ("Yes.", 23:50Z): phase 5, the JSON removal, is finished.** Tests may still use JSON in memory; the stricter form can be asked for |
| P6.1 | Every record accounted for | P5.11 | R | built 2027-01-01 on `feat/ppl-record-accounting` (87d83dc0, with later review fixes on that branch) |
| P6.2 | Set-aside records printed | P6.1 | | built 2027-01-01 on `feat/ppl-accounting-shown` (59a08e7c); rejected items printed too on `feat/ppl-text-only` |
| P6.2a | What the result leaves out: withdrawals, rejected items, records of an undecided item | P6.2 | | built 2027-01-01 on `feat/ppl-accounting-gaps` (df0fb5b1) |
| P6.3 | Policy version 1: records that disagree | P6.1 | R | built 2027-01-01 on `feat/ppl-disagree-v1` (94f34ec1); off until P6.8 |
| P6.4 | `settles` clause compiled | P6.3 | | built 2027-01-01 on `feat/ppl-settles` (6a9d3585); off until P6.8 |
| P6.5 | Ask when an answer can settle it; always ask when records disagree | P6.4 | R | locked |
| P6.6 | Answer carries the records it settles | P6.5 | | locked |
| P6.6a | Record selection in one place | P6.1, P6.2a (built before P6.6: it needs none of P6.4 to P6.6) | R | built 2027-01-01 on `feat/ppl-record-selection`; every step passes every record through |
| P6.7 | Settled records stop counting | P6.6 | R | locked |
| P6.7a | Approved by the owner 2026-12-30. Per-item disagreement handling: how a care plan writes it, designed and approved by the owner. No code. Added 2026-12-29 from the trial report. Runs beside phase 1 (owner, 2026-12-29), because it shapes the language | P0.8 | R | done |
| P6.7b | `use latest` and `use first` on evidence | P6.7, P3.1 | R | part 1 of two built 2027-01-01 on `feat/ppl-every-date` (the "every possible date" function; nothing calls it yet); part 2 not started |
| P6.7c | `use latest only when … follows …` | P6.7b | R | locked |
| P6.8 | Programs moved to version 1; version 0 removed | P6.7a, P6.7c | | locked |
| P6.9 | One function decides what matters | P6.8 | R | locked |
| P6.10 | Undecided shown only where it matters | P6.9 | R | locked |
| P6.11 | Questions asked only where they matter | P6.9 | | built 2027-01-01 on `feat/ppl-questions-where-they-matter` (c9c81f2a), off until P6.8; the disagreement tests by kind wait for P6.7 |
| P6.12 | Recommendations that can never be proposed | P6.8 | R | locked |
| P6.13 | Evidence that can never match | P6.12 | | locked |
| P6.14 | Warnings: constant, no effect, unused, limit | P6.13 | | locked |
| P6.15 | Citations checked against the documents | P6.14 | | locked |
| P6.16 | One list of what blocks publication | P6.10, P6.15 | | locked |
| P7.1 | Library README | P6.16 | | locked |
| P7.2 | RFC and contracts | P6.16 | | locked |
| P7.3 | Final check of every requirement | P7.1, P7.2 | R | locked |

**The hold on phase 3 is lifted (owner, 2027-01-01, on a call).** P3.1 and the cards after it used to wait until the owner accepted the report of the second trial, P0.10. Asked "our plan holds the rest of phase 3, starting with how patient records are stored, until that trial is done. Shall I lift that hold and keep building?", with the risk named as rework if the trial later changes the language, the owner said: "Um, let's lift the hold." On the same call: "we shouldn't be prioritizing work that is being essentially blocked by a clinical author. We should be building out the architecture and stuff that doesn't need that." So phase 3 is built in plan order without the report. A card is skipped only when it truly needs a clinician's answer or the storage of real patient records. P0.10 stays blocked until its people and models are named, and its verdict can still change built slices.

## Shared interfaces

These names are fixed. Later slices rely on them.

```ts
// src/text/span.ts            lines and columns start at 1; columns count Unicode characters
interface Position { readonly line: number; readonly column: number }
interface Span { readonly file: string; readonly start: Position; readonly end: Position }

// src/text/diagnostic.ts
interface PplDiagnostic {
  readonly code: PplCode;                 // closed union, grown by each slice
  readonly severity: 'error' | 'warning';
  readonly span: Span;
  readonly rule: string | null;           // name of the enclosing declaration
  readonly message: string;               // plain sentence
  readonly related?: Span;                // second position, when two lines conflict
}

// src/text/parse.ts           never throws on source text
function parseProgram(sourceText: string, fileName: string):
  { readonly tree: ProgramNode | null; readonly diagnostics: readonly PplDiagnostic[] }

// src/text/compile.ts         the only public compiler after phase 5
type TextCompileResult =
  | { readonly outcome: 'Compiled'; readonly diagnostics: readonly PplDiagnostic[]; readonly package: CompiledPackage }
  | { readonly outcome: 'CompileFailure'; readonly diagnostics: readonly PplDiagnostic[] }
type TextPreviewResult =
  | { readonly outcome: 'PreviewPackage'; readonly diagnostics: readonly PplDiagnostic[]; readonly package: PreviewPackage }
  | { readonly outcome: 'CompileFailure'; readonly diagnostics: readonly PplDiagnostic[] }
function compileText(sourceText: string, fileName: string): TextCompileResult
function compileTextPreview(sourceText: string, fileName: string): TextPreviewResult

// src/record/types.ts
type Field<T> =
  | { readonly state: 'present'; readonly value: T }
  | { readonly state: 'absent' }
  | { readonly state: 'malformed'; readonly kind: 'null' | 'number' | 'boolean' | 'text' | 'structure'; readonly text: string }
  // kind and text as in spec R-REC-2 (trial finding PSC B3; the old `reason` member did not match the spec)
type Quantity = { readonly value: string; readonly places: number; readonly unit: string }
  // value: exact decimal text in the normal form of R-REC-2, within its ceiling; places: decimal places as sent,
  // display only, in no identity (owner, 2026-12-31)

// src/case/parse.ts
function parseCases(sourceText: string, fileName: string):
  { readonly cases: readonly CaseNode[]; readonly diagnostics: readonly PplDiagnostic[] }

// src/identity/encode.ts
type IdValue = string | boolean | null | readonly IdValue[] | { readonly [key: string]: IdValue }
function encodeId(value: IdValue): Uint8Array    // deterministic CBOR, RFC 8949 section 4.2.1
```

**The conversion rule.** A converted program keeps every old ID as its quoted name, such as `define "p.demo"`. Until P4.6 the text compiler reports `languageVersion: 'ppl-1'`. Contract digests must therefore be **equal** to the JSON version's, which is the strongest test that nothing changed.

## Review focus

Inputs the spec implies but does not spell out, most likely first. Each has a test in the named slice.

1. A chain such as `"a" and "b" and …` thousands of terms long: a normal result, never a crash (P1.9).
2. Thousands of `not not not …` or `((((`: `NESTING_TOO_DEEP`, never a stack overflow (P1.2).
3. Names that look alike but differ in Unicode form or trailing space: different names, and a clear error when a reference misses (P2.2).
4. Windows line endings or a leading byte-order mark: the same result, with correct line numbers (P1.2).
5. The chart changes after a question is asked but before the answer is processed: the changed record is not settled (P6.7).

## Checked while planning

- `antlr-ng` 1.0.11 generated a parser without Java. The output compiled under this library's strict TypeScript settings and reported three separate syntax errors in one run (small test grammar, 2026-12-24).
- The CQL grammar to pin is `grammar/cql.g4`, with `grammar/fhirpath.g4`, in `cqframework/clinical_quality_language`: tag `v5.9.0`, commit `c2b72cf83c7754e0efe124e8733df02bd7408fd2`. SHA-256 of `cql.g4`: `517d9fa780de80f49a2a3f234e56e4b6dda5f04cb22fe31c89e7ee31811dbba1`. Its header says CQL 1.5, not 1.5.3. P0.5 looks for differences.
- JSON data to convert: 15 programs, 17 other files in `try/` (13 scenarios, 4 assessment files), 16 program examples, and 181 conformance fixtures (169 evidence, 12 canonicalization). The program examples are patches applied to JSON, so each becomes a full text program or case.
