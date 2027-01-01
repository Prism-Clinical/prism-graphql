# @prism/pathway-language (experimental, nonclinical)

> **Experimental and nonclinical.** This package is an engineering baseline for the Prism Pathway Language (PPL). It is not clinically validated, not approved for patient care, and not used by any Prism service. Every program and record in this package and its examples is fictional or a labelled synthetic exercise. A result is never a clinical recommendation.

This page is short on purpose. It says what the package is and where each subject is written down. The full guide that used to be on this page is in [`docs/guide/`](docs/guide.md), one file for each section, with the text unchanged. The headings below are the guide's own, so older links to this page still arrive at the right subject.

The package holds two things:

- **The engine that runs today** (`src/compile/`, `src/s1/` to `src/s7/`, `src/execute/` and the files beside them). The guide describes this engine, and in places still shows its older JSON program form (`*.ppl.json`). The commands run text programs (`*.ppl`) on cases (`*.pplcase`) only, since card P5.8.
- **The text parser** (`src/text/`), phase 1 of the plan that replaces JSON with PPL text. The guide does not describe it yet. Its rules are in the [foundation spec](../../docs/superpowers/specs/2026-12-24-ppl-text-cql-foundation-design.md) and its build cards are in the [plan](../../docs/superpowers/plans/2026-12-24-ppl-foundation/README.md), cards P1.1 to P1.10.

Sessions working here: read [`CLAUDE.md`](CLAUDE.md) first.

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
| `src/compile/`, `src/s1/` to `src/s7/`, `src/execute/` | Compiler, evidence pipeline and execution for JSON programs |
| `src/text/` | The text parser: source checks, syntax errors and the tree |
| `src/text/analyze.ts` | Finds recommendations that can never be proposed (card P6.12) evidence that no record can match (card P6.13) and, as warnings, what is written and changes nothing (card P6.14), before any patient is seen. Not connected to the compiler until phase 6 |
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

[docs/guide/known-limitations.md](docs/guide/known-limitations.md). The sentence that rule R-FIX-9 of the foundation spec names as `README.md:495` is now in that file.

## Documentation map

Which document governs which subject, with its status: [docs/guide/documentation-map.md](docs/guide/documentation-map.md).

## Reference: detailed implementation notes

The stage-by-stage notes, the per-file test coverage and the recorded interpretations are the remaining files listed in [docs/guide.md](docs/guide.md). The largest is [tests-and-fixture-coverage.md](docs/guide/tests-and-fixture-coverage.md) (66 KB). Open it only for a question about one test file, and search it instead of reading it whole.
