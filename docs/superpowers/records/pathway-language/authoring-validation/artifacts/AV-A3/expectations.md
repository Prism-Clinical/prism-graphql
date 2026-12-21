# AV-A3 expectations before execution

Committed before `check-formats.py check`, any engine run on these cases, and before the fictional plan's PPL program was written. Claim base `4524c7cc2901bcb0ba9fcadd4e28c031847e5278`, claim `adb4f6083a49e7c4bed7d762232ef75a594471b6`.

What had run by then: `schemas.json`, the documents and their fingerprints were produced (the fingerprint function only). No example had been validated and no case executed.

## 1. Validation

- Every row under `valid` in [examples.json](examples.json) is accepted.
- Every row under `invalid` is refused with exactly the `expect` string recorded in its row (stage, code, location). 36 documents.
- `outcomes/cases.json` is accepted as a file, with exactly one case, `snapshot-incomplete`, classified `invalid-case`.

## 2. Outcome vocabulary (obtainability)

Every expected value in `outcomes/predictions.json` and `outcomes/authoring/predictions.json` can be read from an existing evaluator result and equals it:

- `outcomes/predictions.json`: against a complete program for the fictional plan, written later. The predictions follow from the plan and from the accepted cause definitions (fixtures EA-005, 006, 007, 009, 016, 032, 041, 103 and 131 are the analogues).
- `outcomes/authoring/predictions.json`: `unfinished-rule-*` against the tracked `libs/pathway-language/try/programs/schematic-preview.ppl.json`; `refused-program` against the tracked `../AV-A0/controls/nc-b-program.json`.

If a value cannot be read from an existing result, it is reported as a gap and the slice follows its stop condition. Nothing is added to the engine.

An engine defect (exit-70 class) is not expected and not provoked.

## 3. The worked submission

`worked/predictions.baseline.json` is the designated baseline. Fingerprint:

`{"scheme": "ppl-av-predictions/1", "sha256": "aa7a3b0dab53f7564babadddc7ea0e5eee6db480d00b3d485b1861b8bf0e4b64"}`

The commit that introduces this file is its lock. No program for `worked/veltry-plan.txt` exists in this repository at that commit. Which baseline items will agree with the first program is predicted in the commit that adds the program, before it runs.

**This is an agent dry run.** One agent invented the plan, the cases, the predictions and later the program, and planned the disagreements in advance to exercise the revision formats. It is evidence about the formats only, never of independence or author usability (E5).
