# PPL library: where to look

Experimental and nonclinical. Open the smallest file that answers the question. Do not read a whole spec or the whole plan.

## Before you add a rule to the language or the engine

Ask first: **could a care plan say this instead?** If it could, do not build one answer into the language for every plan. Give authors the words to say it, such as what to look for and in what timeframe, and let each care plan say it at the item it concerns. This holds for designs, build cards, code, and the services that feed the engine.

- **Example.** Some conditions have a part that concerns pregnancy. The care plan writes that part and gives it a timeframe. The language has no rule that ties conditions or records to a pregnancy.
- **Signs that a choice belongs in a care plan:** a clinical number, a list of clinical words, a named condition, or "this always counts" in a rule of the language.
- **What stays the same for every plan:** rules that keep any plan honest, such as never inventing a date and never treating unknown as "no". A design that builds in anything else says in one line why a care plan could not state it.

## Find the right file

| You need | Open |
|---|---|
| What the package is, commands, source map | [`README.md`](README.md) (short) |
| One subject of the JSON engine (a stage, the compiler, tests) | The list in [`docs/guide.md`](docs/guide.md), then one file in `docs/guide/` |
| The status of every build card, and the shared rules for cards | [`plans/2026-12-24-ppl-foundation/README.md`](../../docs/superpowers/plans/2026-12-24-ppl-foundation/README.md) |
| One build card, such as P1.4 | `docs/superpowers/plans/2026-12-24-ppl-foundation/phases-1-7/P1.4.md`. Read `0-intro.md` and the card's `phase-N-….md` in the same folder with it. Phase 0 cards are in `phase-0-trial/` |
| One rule, such as R-LANG-7 | Search for `\*\*R-LANG-7\*\*` under `docs/superpowers/specs/`. The match is the part that defines it. R-FIX rules are headings in SPEC, one part each. R-READ and R-CASE numbers are used by more than one spec, so check which spec the match is in |
| One section of a spec | The spec's own file in `docs/superpowers/specs/` is now a list of its parts. Open the part |

The current specs, each a list of parts:

| Short name | File in `docs/superpowers/specs/` | Rules |
|---|---|---|
| SPEC | `2026-12-24-ppl-text-cql-foundation-design.md` | R-REC, R-ID, R-CASE, R-EDGE, R-GUARD, R-LANG, R-UND, R-CQL, R-DL, R-FIX |
| VOCAB | `2026-12-27-ppl-clinical-vocabulary-design.md` | R-READ, R-LIM, R-TIME, R-EVT, R-MED, R-ALG, R-ADV, R-ANA, and three R-CASE |
| REVIEW | `2026-12-27-ppl-clinician-review-design.md` | R-WORD, R-PART, R-PAT, R-WHY, R-SRC, R-READ, R-LIST, R-CONF, R-NK, R-DATE, R-HOLE, R-Q, R-APP, R-CHG, R-WHO |
| SHAPE | `2026-12-30-ppl-care-plan-shape-design.md` | R-SHAPE |
| IMPROVE | `2026-12-30-ppl-language-improvements-design.md` | R-DIR, R-STR, R-DEC, R-OVR, R-KNOWN, R-ONE, R-CHK, R-PACK, R-SEQ, R-VIEW |
| TIME | `2026-12-30-ppl-time-addendum-design.md` | R-AGE, R-HIST, R-DUE, R-AT, R-EARLY, R-ANS, R-CAUSE |

## Split documents

The specs, `phases-1-7.md`, `phase-0-trial.md` and `docs/guide.md` are split into parts by `docs/superpowers/tools/split_doc.py`. Rule numbers, card numbers and the text are unchanged.

- Edit the part, never the list. Then run, from the repository root, `python3 docs/superpowers/tools/split_doc.py split <path of the list>`. CI fails if a list is out of date.
- For the whole document as one text: `python3 docs/superpowers/tools/split_doc.py join <path of the list>`.
- A branch that changed one of these documents before the split: see [`docs/superpowers/tools/README.md`](../../docs/superpowers/tools/README.md).

## Generated parser

`src/text/grammar/generated/` is 476 KB made from `src/text/grammar/Ppl.g4` by `npm run gen:grammar`. Never open or edit it. To learn what the parser accepts, read `Ppl.g4`. Searches skip the folder and `package-lock.json` (see `.ignore`), and `git diff` shows the generated files only as changed. CI regenerates them and fails if they differ.

## Checks

From this folder: `npm ci`, `npm run typecheck`, `npm run build`, `npm test`. The other checks that CI runs are in [`docs/guide/testing-and-ci.md`](docs/guide/testing-and-ci.md).
