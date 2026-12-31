---
name: verify
description: Verify a change to the pathway language library (libs/pathway-language) before a commit, a push or a claim that it works. Runs every check PPL CI runs, on Node 22 and 24, then tries to break the change with real input. Use for any change under libs/pathway-language, its records, specs or CI scripts.
---

# Verify a pathway language change

A pass means three things: every CI check passes locally, each behaviour the change adds is pinned by a test, and the change survived a deliberate attempt to break it. Tests passing is the first of the three, not the result.

## 1. Run the CI checks

From anywhere in the repository:

```bash
PPL_NODE_BINS="<bin folder of Node 22> <bin folder of Node 24>" \
  bash libs/pathway-language/.claude/skills/verify/verify.sh
```

- The script runs the steps of `.github/workflows/ppl-ci.yml` in order and prints PASS, FAIL or NOT RUN for each. Exit code 0 means all passed, 1 a failure, 2 something not run.
- CI tests Node 22 and 24. On the Prism server they are in `~/.local/node/v22/bin` and `~/.local/node/v24/bin`; the default `node` there is 20. If a machine has neither, report those checks as NOT RUN. Do not report a Node 20 run as the result.
- On a machine short of memory, add `PPL_JEST_ARGS="--maxWorkers=2"` and never run two test runs at once.
- The whitespace check reads committed files only. Commit, then run it again.
- Never edit `src/text/grammar/generated/` by hand. If the grammar check fails, run `npm run gen:grammar` and keep its output.
- If `ppl-ci.yml` gained a step the script lacks, add it to the script in the same change.

## 2. Check that each behaviour is pinned

For each behaviour the change adds or repairs, undo that one piece of code and run the tests that cover it. A test must fail. If none fails, the behaviour is not tested: add the test, see it fail, restore the code. Restore every undo before going on, and confirm with `git diff`.

## 3. Try to break it

Write a short throwaway script against the built package (`npm run build`, then `require` from `dist/`) and feed it real program text. Keep the script out of the repository. Read the card or rule the change implements first, and take its words literally.

- **Where the rule must not apply.** A change that acts on a word, a symbol or a pattern is tried with that same word in every other place the language allows it: as a field name, inside a condition, inside quoted text, after `when`, `and`, `in`, a comma. The usual defect here is a rule that fires too widely.
- **Every member of a list.** If the change handles a list of words or cases, try each one, not the first.
- **Empty, missing, repeated.** Empty text, a missing word, the same name twice, a statement with no body, a file with only a comment, no final newline.
- **Limits.** Zero, a negative number, a very large number, a very long name, a date at midnight UTC, a date with no time.
- **One mistake, one message.** Input with one mistake gives exactly one diagnostic, at the right place, naming the right rule. Count them.
- **Nothing thrown, nothing silent.** No input makes the parser throw, and no rejected program comes back without a diagnostic.
- **Unchanged behaviour.** A program that was valid before the change gives the same result after it.

Each surprise is a finding, even when every test passes. Check it against the card or rule before calling it a defect.

## 4. Report

End with this, and nothing softer:

```
Verdict: PASS | FAIL | INCOMPLETE
CI checks: <the script's table>
Pinned: <each behaviour, and the test that fails when it is undone>
Probes: <how many inputs, and what kinds>
Findings: <each with the input, what happened, what the rule says>
Not run: <each check or probe skipped, and why>
```

INCOMPLETE is the verdict whenever anything is listed under "Not run". A check that did not run is never reported as passed.
