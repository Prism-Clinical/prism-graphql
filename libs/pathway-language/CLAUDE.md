# PPL library: where to look

Experimental and nonclinical. Open the smallest file that answers the question. Do not read a whole spec or the whole plan.

## The first rule: every clinical choice belongs to the care plan

Flexibility is the most important point of this language (owner, 2027-01-01). Studies and patient data change, so an author must be able to write any care plan at any time. **The language and the engine only give defaults, and a care plan can change every one of them.** This holds for designs, build cards, code, and the services that feed the engine.

Before you add a rule, ask: **could a care plan say this instead?** If it could:

1. Give authors the words to say it, at the item it concerns. Words that several items share go in the plan's `definitions` section.
2. Say what happens when the plan says nothing. Choose the safe side, such as asking the provider.
3. Write both in the design and in the build card. A default that a plan cannot change is not finished.

- **Example.** Some conditions have a part that concerns pregnancy. The care plan writes that part and gives it a timeframe. The language has no rule that ties conditions or records to a pregnancy.
- **Signs of a clinical choice:** a clinical number, a closed list of clinical words, a named condition, or "always", "never" or "compulsory" in a rule of the language.
- **What stays fixed** is only what keeps any plan honest about its data. The owner approved these seven rules on 2027-01-01. A design that fixes anything else says in one line why a care plan could not state it, and asks the owner.
  1. A date, a number or a unit is never made up.
  2. "Not known" never turns into "no" by itself.
  3. A failed or incomplete read is never shown as "nothing on file", and no provider's answer covers it.
  4. A result or an answer to which the plan gives no meaning is never a yes or a no.
  5. A plan cannot contradict itself.
  6. The patient's record is never changed, and an entry that its source withdrew does not count.
  7. Every result shows what it rests on, including any check that the plan skipped.

## Sign-in comes later

The product is not in real use yet, so people cannot sign in, and that does not matter now (owner, 2027-01-01). Do not leave out, limit or reshape a feature because nobody signs in, and do not bring the owner a question that rests on it. Design the feature as it should work.

- **Example.** An unfinished care plan is saved on the server, not only in the author's browser.
- **What stays:** the checks that stop a submitted file from crashing or filling up the service, and the rule that only made-up patients are used.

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
