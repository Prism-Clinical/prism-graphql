---
name: verify
description: Verify Prism work before a commit, a push or a claim that it is done. Finds which repositories of the feature folder changed, follows each one's own verify skill, then checks the repositories against each other. Use for code changes in any Prism repository; a change to documents only needs the document checks named here.
---

# Verify Prism work

This skill routes. The real steps are in each repository's own `verify` skill, kept in git with the code.

## 1. Find what changed and which skill covers it

```bash
bash /home/claude/workspace/.claude/skills/verify/route.sh <feature folder or repository>
```

Each line names a repository, how many files changed, and the `SKILL.md` that covers them. A library with its own skill (the pathway language, in `prism-graphql/libs/pathway-language` or in `prism-pathway-language`) is listed separately from its repository.

## 2. Follow each skill listed

Read each `SKILL.md` and do all of it, one repository at a time.

- `none` means the repository or branch has no verify skill. Say so in the report, run the checks the workspace `CLAUDE.md` lists for that repository, and for a front end also open each changed screen (Playwright with Chromium is in `~/.local/prism-verify`). The verdict is then INCOMPLETE.
- Documents under `docs/superpowers/` in prism-graphql: run the pathway language skill's script too, for the split-document and whitespace checks.
- A change to documents or tests only, elsewhere: the fixed checks of the skill are enough; skip its probing steps and say so.

## 3. Across repositories

Only when more than one repository changed, or a GraphQL schema changed:

- Every GraphQL operation in a front end that touches a changed type is valid against the back end's schema from the same feature folder, and handles each field that became nullable, was renamed or was removed.
- State the deploy order and what happens when only half is deployed.

## Rules on this server

- Work in the feature folder. Never pull, build, test, migrate or restart in the main checkouts (`workspace/<repository>/`), and never use ports 3001, 4000 or 4016. Use ports 14000 to 14099 and stop what you start.
- The server has 15 GB of memory and other sessions run on it. One test run at a time, Jest with `--maxWorkers=2`, nothing left in the background.
- Databases: only `verify_…` databases made by `testdb.sh`. Never `prism_db`.

## 4. Report

One report for the whole feature:

```
Verdict: PASS | FAIL | INCOMPLETE
Repositories: <each one, the skill followed or "none", and its own verdict>
Across repositories: <operations against the schema; deploy order>
Findings: <each with the input, what happened, what should happen>
Not run: <each check skipped, and why>
```

INCOMPLETE is the verdict whenever anything is under "Not run" or a repository had no skill. A check that did not run is never reported as passed.
