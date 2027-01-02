# @prism/pathway-language (experimental, nonclinical)

> **Experimental and nonclinical.** This package is an engineering baseline for the Prism Pathway Language (PPL). It is not clinically validated, not approved for patient care, and not used by any Prism service. Every program and record in this package and its examples is fictional or a labelled synthetic exercise. A result is never a clinical recommendation.

This page is short on purpose. It says what the package is and where each subject is written down. The full guide that used to be on this page is in [`docs/guide/`](docs/guide.md), one file for each section, with the text unchanged. The headings below are the guide's own, so older links to this page still arrive at the right subject.

The package holds two things:

- **The engine that runs today** (`src/compile/`, `src/s1/` to `src/s7/`, `src/execute/` and the files beside them). The guide describes this engine. The commands run text programs (`*.ppl`) on cases (`*.pplcase`) only.
- **The text language** (`src/text/`, `src/case/`): programs written as PPL text (`*.ppl`) and cases written as text (`*.pplcase`), compiled for the same engine. It is described in [The text language](#the-text-language) below. Its rules are in the [foundation spec](../../docs/superpowers/specs/2026-12-24-ppl-text-cql-foundation-design.md) and its build cards are in the [plan](../../docs/superpowers/plans/2026-12-24-ppl-foundation/README.md).

Sessions working here: read [`CLAUDE.md`](CLAUDE.md) first.

## The text language

Experimental and nonclinical, like the rest of the package: **not for patient care**. A program that compiles is not a program that is clinically right.

**A program** is a text file, or several (see below). It starts with `ppl 2`, names its library, and then holds statements in any order; order never changes the meaning. What gives a name its meaning (code systems, value sets, expansions, citations) stands in one `definitions { … }` section. The shortest complete example is [`try/programs/schematic.ppl`](try/programs/schematic.ppl):

```text
ppl 2
library "schematic.demo-finding" version '0'
nonclinical

definitions {
  codesystem "demo-cs": 'demo-cs'
  valueset "demo-vs/item-x": 'demo-vs/item-x' version '1'
  expansion "demo-vs/item-x" covers "demo-cs" codes { 'item-x' from "demo-cs" }
}

applicability "applicability": true

evidence "q.demo"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "demo-vs/item-x"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter same, kind 'ClinicianDocumented', 'PatientReport'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'

define "p.demo": "q.demo".value

finding "f.demo": "applicability" and "p.demo"
  label 'Schematic finding: demonstration item affirmed (nonclinical)'
```

Names are in double quotes and text values in single quotes. `evidence` says which records count and what they establish or refute; `define` names a condition; `finding` and `recommendation` are what a run reports. An `undecided` item marks a decision the author has not made: the program then compiles only as a preview and cannot be published. The grammar, [`src/text/grammar/Ppl.g4`](src/text/grammar/Ppl.g4), is the authority for what is read. It reads more than the compiler accepts today; a statement that is read and not yet built is refused with `NOT_AVAILABLE_YET`. A larger synthetic example is [`try/gerd/synthetic.ppl`](try/gerd/synthetic.ppl).

**A plan in several files.** The main file lists its parts after its `library` lines, as `parts "Facts", "Drug choices"`. Each part is a file that begins with `ppl 2` and `part "Facts" of <library>`, and holds any statement. Together they are one plan: names are shared, there is one `definitions` section in all, and it makes no difference which file a statement is in. The caller supplies the parts as text, `compileText(main, 'main.ppl', { files: [{ name: 'facts.ppl', text }] })`, in any order. A part that is listed and not supplied is an error, and so is one that is supplied and not listed. `try:ppl` does not take several files yet (card P6.30).

**Definitions shared by several plans.** A shared file is an ordinary library: `library Obstetrics version '3'`, and then definitions. A plan names it after its own `library` lines, `include Obstetrics version '3' called OB`, and uses what it defines as `OB."At term"`. Without `called`, the short name is the last part of the library's name. The version must match exactly, and there is no "latest". A shared file may hold code systems, value sets, expansions, citations, evidence, conditions (`define`), periods, readings, events and `known` rules. Everything else belongs to one plan and is refused there, never skipped; `src/text/shareable.ts` is the one list. The plan gets what it names and what that reads, and nothing else of the file: the rest is checked for errors and asks no question. The package names a shared definition with the library's full name, such as `Obstetrics."At term"`. The caller supplies the file in `files` as well, with the documents that it cites: `{ name, text, documents }`. `checkSharedFile(text, 'ob.ppl', documents)` checks one with no plan.

**A file that was supplied and not used.** It may be a file of this plan with a mistake in its first lines, and it may hold an exclusion. So it is the warning `FILE_NOT_USED`, and it blocks publication, when it is a part of another plan, has this plan's own library name, holds anything that only a plan may have (the list in `src/text/shareable.ts`, such as a recommendation, a finding or an undecided item), or has a library name that begins with the plan's (`KNEE.exclusions` beside the plan `KNEE`, in capital letters or not). Any other library that the plan does not include is ignored, so a caller may supply a whole folder of shared files. A part with nothing in it may be a file that was cut off: that is `PART_EMPTY`, which also blocks publication.

**A case** (`*.pplcase`) states one patient's records, what the sources covered, and the results the author expects, for example [`try/scenarios/refuted.pplcase`](try/scenarios/refuted.pplcase). Expected results are compared after the run and never change it.

**Running it.** From the library: `compileText(sourceText, fileName, options?)` gives a package or diagnostics, `compileTextPreview` accepts undecided items, and `publicationBlockers(result)` lists what blocks publication. The library opens no file. From the command line, in `libs/pathway-language`:

```bash
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/established.pplcase
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/conflicting.pplcase --full
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/refuted.pplcase --json
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/refuted.pplcase --documents try/programs
```

`--documents <folder>` checks the program's citations against the files in that folder. More commands, the assessment commands and the exit codes: [`try/README.md`](try/README.md).

**Citations.** A citation names a document, its SHA-256, a line range and quotes on stated lines. These are checked only when the documents are supplied (`options.documents`, or `--documents`). The check shows that the quoted text exists, not that it supports the rule. Line numbers written inside prose (`explains`, `rationale`) are not checked; a reference that must be checked belongs in `cites`.

**Stored programs are kept as text.** If programs are stored later, the source text is stored as text, not in a JSON column (R-EDGE-2). The text is the only source; everything else is made from it.

### Diagnostic codes

Every diagnostic has a code, a place in the source (`file:line:column`), and a plain sentence. An error refuses the program. A warning does not.

| Code | Kind | Meaning |
|---|---|---|
| `SOURCE_TOO_LARGE` | error | The file is larger than 131,072 bytes, or the plan has more than 64 files or 1,048,576 bytes in all |
| `PART_NOT_SUPPLIED` | error | The main file lists a part, and its file was not supplied |
| `PART_NOT_LISTED` | error | A part of this plan was supplied, and the main file does not list it |
| `FILE_CONFLICT` | error | One part, or one version of a shared file, was supplied with two texts, or two files of the plan have one name |
| `FILE_NOT_USED` | warning | A supplied file that may belong to this plan, and nothing in it was used. It blocks publication |
| `PART_EMPTY` | warning | The file of a part has nothing after its first lines. It blocks publication |
| `SHARED_FILE_NOT_SUPPLIED` | error | The plan includes a shared file, and no file of that library and exact version was supplied |
| `NOT_SHAREABLE` | error | A shared file holds something that belongs to one plan, a plan changes a shared definition, or a plan that is not `nonclinical` includes a file that is |
| `INCLUDE_NOT_USED` | warning | Nothing in the plan uses the shared file that it includes |
| `SOURCE_ENCODING` | error | The file is not valid Unicode text |
| `HIDDEN_CHARACTER` | error | A character that cannot be seen, or that changes how the text is shown, is in the file |
| `NESTING_TOO_DEEP` | error | Parentheses, brackets, braces and `not` are nested more than 64 deep |
| `SYNTAX_ERROR` | error | The text cannot be read as PPL at this place |
| `UNSUPPORTED_LANGUAGE_VERSION` | error | The first line names a language version other than `ppl 2` |
| `REPEATED_CLAUSE` | error | A clause or section that may appear once appears again |
| `MISSING_CLAUSE` | error | A clause that the statement needs is not written |
| `LIMIT_NOT_ALONE` | error | A limit is not the whole condition of a `define` of its own |
| `CQL_NOT_SUPPORTED` | error | A CQL feature that PPL has decided not to take |
| `CQL_RESERVED` | error | A CQL feature that PPL keeps for later and no rule needs yet |
| `NOT_AVAILABLE_YET` | error | Part of the language that is read and not yet built |
| `CHOICE_TOO_FEW_OPTIONS` | error | A choice has fewer than two options |
| `DUPLICATE_NAME` | error | Two statements have the same name |
| `UNDEFINED_REFERENCE` | error | A name is used and nothing defines it |
| `TYPE_MISMATCH` | error | A value or name of one type stands where another type is needed |
| `EXCLUSIVE_BRANCH_OVERLAP` | error | One record would be both established and refuted |
| `UNDECIDED_ITEM` | error | An undecided item, in a normal compilation. A preview accepts it, and it still blocks publication |
| `ROUTE_REACHES_NOTHING` | error | A root, step or choice leads to no recommendation |
| `RECOMMENDATION_NOT_REACHED` | error | A recommendation is indicated by routes and no route leads to it |
| `RECOMMENDATION_FLAT_AND_ROUTED` | error | A recommendation has a condition of its own and a route also leads to it |
| `MERGE_NOT_AT_RECOMMENDATION` | error | `recommend` names something that is not a recommendation |
| `DUPLICATE_ACTION` | error | Two recommendations have the same action, word for word |
| `SIMILAR_ACTION` | warning | Two actions differ only in capital letters or spacing |
| `OVERRIDE_LOOP` | error | Overrides lead back to where they start |
| `CYCLIC_EXECUTION_DEPENDENCY` | error | Statements depend on each other in a loop |
| `RECOMMENDATION_NEVER_PROPOSED` | error | No patient could ever be proposed this recommendation |
| `EVIDENCE_NEVER_MATCHES` | error | No record could ever count for this evidence |
| `CONDITION_CONSTANT` | warning | A condition is always true or always false |
| `CLAUSE_NO_EFFECT` | warning | A clause never changes the result |
| `UNUSED_DECLARATION` | warning | A statement that no finding and no recommendation depends on |
| `ANALYSIS_LIMIT` | warning | A recommendation depends on more than 20 items, so whether it can be proposed was not checked |
| `CITATION_HASH` | error | The supplied document does not have the SHA-256 the citation states |
| `CITATION_LINES` | error | The citation's lines are not in the document |
| `CITATION_QUOTE` | error | A quote is not on its stated line, or the line is outside the cited range |
| `CITATION_NOT_CHECKED` | warning | The cited document was not supplied. It blocks publication |
| `CITATION_MISSING` | warning | A recommendation cites no source |
| `LABEL_NOT_QUOTED` | warning | A finding's label or heading is not in the lines it cites |

A case file reports its own errors with the same codes, mostly `SYNTAX_ERROR`, `MISSING_CLAUSE` and `REPEATED_CLAUSE`.

### Current limits of the text language

- **Six checks are built and not yet switched on.** `RECOMMENDATION_NEVER_PROPOSED`, `EVIDENCE_NEVER_MATCHES`, `ANALYSIS_LIMIT`, `CONDITION_CONSTANT`, `CLAUSE_NO_EFFECT` and `UNUSED_DECLARATION` come from `analyzeProgram` and `analyzeWarnings` in `src/text/analyze.ts`. `compileText` does not call them until card P6.8.
- **Citations are checked only when documents are supplied.** Without them a compile result does not say whether a citation was checked.
- **One evidence policy.** `explicit-assertion` version `0`; the newer policy and the choices about disagreeing records are later cards (P6.2 to P6.7).
- **One action kind** for a recommendation, `education`.
- **Programs are text only.** The JSON compiler is gone (card P5.9); its last version is at the tag `ppl-last-json`. The `*.ppl.json` files left in `try/` are not read and go away with card P5.10.
- **Named timeframes (card P6.7n)** are read and checked (`period`, `during`), but no program that uses `during` runs yet. The cards that make them work are not built.
- **The publication list is not an approval.** It holds errors, undecided items and unchecked citations. Clinical review is separate and is not built.

## Overview

What PPL is, the engineering problem it answers, and what it is not: [docs/guide/overview.md](docs/guide/overview.md).

## Current status

What is implemented experimentally and what is not, as of 2026-12-14: [docs/guide/current-status.md](docs/guide/current-status.md).

## Quick start

Run these from `libs/pathway-language`. They need Node (22 or 24 in CI) and npm, and nothing else.

```bash
npm ci
npm run typecheck
npm run build
npm test
npm run -s try:ppl -- --program try/programs/schematic.ppl --scenario try/scenarios/established.pplcase
```

Expected output, versions and the other commands: [docs/guide/quick-start.md](docs/guide/quick-start.md).

## How PPL works

[docs/guide/how-ppl-works.md](docs/guide/how-ppl-works.md)

## Reading a program

[docs/guide/reading-a-program.md](docs/guide/reading-a-program.md)

## The evaluation pipeline (S1–S7)

The stage table: [docs/guide/the-evaluation-pipeline-s1-s7.md](docs/guide/the-evaluation-pipeline-s1-s7.md). The detailed notes for each stage are separate files, listed in [docs/guide.md](docs/guide.md).

## Evidence and uncertainty

[docs/guide/evidence-and-uncertainty.md](docs/guide/evidence-and-uncertainty.md)

## Provider assessment (experimental harness)

[docs/guide/provider-assessment-experimental-harness.md](docs/guide/provider-assessment-experimental-harness.md)

## Recommendations

[docs/guide/recommendations.md](docs/guide/recommendations.md)

## Capability matrix

The single detailed status table: [docs/guide/capability-matrix.md](docs/guide/capability-matrix.md).

## Changing PPL safely

How to find the source of a behavior and which kind of change needs what: [docs/guide/changing-ppl-safely.md](docs/guide/changing-ppl-safely.md).

## Testing and CI

The local commands and what each CI job runs: [docs/guide/testing-and-ci.md](docs/guide/testing-and-ci.md).

## Source map

| Path | Contents |
|---|---|
| `src/index.ts` | The public API of the engine |
| `src/compile/`, `src/s1/` to `src/s7/`, `src/execute/` | What a compiled package holds, the evidence pipeline and execution |
| `src/text/` | The text parser: source checks, syntax errors and the tree |
| `src/text/analyze.ts` | Finds recommendations that can never be proposed (card P6.12) evidence that no record can match (card P6.13) and, as warnings, what is written and changes nothing (card P6.14), before any patient is seen. Not connected to the compiler until phase 6 |
| `src/text/files.ts` | Puts the files of one plan together (card P6.27): tells them apart by their first lines, checks that every listed part is there and no other, and gives the rest of the compiler one tree |
| `src/text/shareable.ts` | What a shared file may hold, one row for each kind of statement, and how a shared definition is named outside the plan's text (card P6.28) |
| `src/text/citations.ts` | Checks each citation against the document it names: hash, lines and quotes (card P6.15). The caller supplies the documents as text; the library opens no file. Runs only when `compileText` is given `documents` |
| `src/publication.ts` | `publicationBlockers`: one list of what blocks the publication of a text program: errors, undecided items and unchecked citations (card P6.16). `try:ppl` prints it above the result for a `.ppl` program. An empty list is no approval |
| `src/text/grammar/Ppl.g4` | The grammar. Edit this file, then run `npm run gen:grammar` |
| `src/text/grammar/generated/` | The parser generated from the grammar. Never edit or read it by hand |
| `src/time/` | The time module, part A: dates and moments as text, day and hour counts, order, and the table of length words. Imports nothing (card P3.0a) |
| `src/clinic-time/` | The time module, part B: the clinic's clock. The only place where a UTC time becomes a clinic date. Nothing else in `src/` imports it |
| `src/number/` | The number module: exact decimal numbers read from text, compared and written in one normal form, with CQL's ceiling. Imports nothing (card P3.0b) |
| `src/case/` | Case files (cards P3.3 to P3.5): `parse.ts` reads a case's program line, context, records, retractions, snapshot statements and `expect` lines into the tree of `tree.ts`, as typed records made by the builder. Its grammar is the `caseFile` rule of `Ppl.g4`; an `expect` line is read from its tokens. `run.ts` runs a case against a package and compares: the engine gets the patient part only, and the `expect` lines are read after the run. The 13 trial scenarios are also case files beside their JSON (`try/scenarios/*.pplcase`, `try/gerd/scenarios/*.pplcase`), and the 16 UTI patients are `src/__tests__/programs/uti.pplcase` (card P3.6) |
| `src/record/` | Typed records (card P3.1): `types.ts` holds the types, and `build.ts` is the only way to make a value of one. `models.ts` is the one table of record types (card P3.11b): the demo type and five Epic types, each with its own fields, its kinds and its status words. The builder, the digest input, the case reader and both compilers read a record by its row. No program can use an Epic type yet. Temporary, until the demo model goes: a record whose type is absent, unreadable or in no row is read by the demo row (`modelOf` in `build.ts`, the only place), and keeps its type as it arrived; an Epic record must not rely on that, and a service that cannot name a type of the table passes a rejected item. Every field is stated as present, absent or malformed. `bridge.ts` is temporary (until card P5.8): it checks that every value was made by the builder and passes it on (stage S6 reads the typed statements of a snapshot itself, card P3.13), for the typed entry points in `src/execute/from-records.ts` (card P3.2). Stage S1 reads typed records itself (card P3.10): it carries their dates, a run uses one time zone, and a run in the fallback zone `UTC` says so with `zoneFallbackUsed` |
| `src/identity/` | The byte form of an identity (card P4.1): `encode.ts` gives the deterministic CBOR of a value and its SHA-256. `src/identity.ts` uses it for evidence rules (card P4.3) and `src/s1/payload.ts` for records and retractions (card P4.4); requests and answers still use the older form until P4.5 |
| `src/__tests__/time/no-date-logic.test.ts` | Fails when date or time code appears anywhere outside those two folders |
| `src/__tests__/` | Tests. The text parser's tests are in `src/__tests__/text/` |
| `try/` | Editable programs and scenarios for `npm run try:ppl` |
| `docs/guide/` | The guide, one file for each section |

The full table for the engine: [docs/guide/source-map.md](docs/guide/source-map.md).

## Known limitations

[docs/guide/known-limitations.md](docs/guide/known-limitations.md). The sentence that rule R-FIX-9 of the foundation spec names as `README.md:495` is in that file, and is corrected there: episode-only admissibility is implemented.

## Documentation map

Which document governs which subject, with its status: [docs/guide/documentation-map.md](docs/guide/documentation-map.md).

## Reference: detailed implementation notes

The stage-by-stage notes, the per-file test coverage and the recorded interpretations are the remaining files listed in [docs/guide.md](docs/guide.md). The largest is [tests-and-fixture-coverage.md](docs/guide/tests-and-fixture-coverage.md) (66 KB). Open it only for a question about one test file, and search it instead of reading it whole.
