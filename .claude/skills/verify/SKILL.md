---
name: verify
description: Verify a back-end change in prism-graphql (a service under apps/, the gateway, shared code or a migration) before a commit, a push or a claim that it works. Runs the fixed checks from a fresh install, then checks the schema against the database and tries to break the change with real queries. Use before saying any prism-graphql work is done. For libs/pathway-language use that folder's own verify skill.
---

# Verify a prism-graphql change

"The tests pass" is the first step, not the result. Hosted CI cannot be relied on to catch a failure here, Jest runs with type checking off, and the service configurations leave test files out of `tsc`. The defects that reached review in this repository were all of one kind: the code was right for the data the author imagined, and wrong for data the database allows.

Work only in a feature worktree. Never pull, build, migrate or restart anything in the main checkout or on ports 3001, 4000 and 4016, which serve the live site. Use ports 14000 to 14099 for anything you start, and stop it when done.

## 1. Fixed checks

```bash
VERIFY_NODE_BINS="$HOME/.local/node/v24/bin" VERIFY_JEST_ARGS="--maxWorkers=2" \
  bash .claude/skills/verify/check.sh <service>            # once for each service the change touches
eval "$(bash .claude/skills/verify/testdb.sh create)"      # throwaway database, all migrations from zero
# ... steps 2 and 3 use it ...
bash .claude/skills/verify/testdb.sh drop "$TEST_DB_NAME"  # when everything below is done
```

- `check.sh` prints PASS, FAIL or NOT RUN for each check: install, build with generated types compared, typecheck and lint of the changed files with tests included, and the service's tests on each Node version. Suites that need a database get an empty one and their own Redis, both removed at the end.
- **This repository is not green on `main`.** Some suites fail there, some generated types are out of date, and there are old type errors. A failure counts against the change only if it is new: run the same check on a clean copy of the base, or show that the change does not touch what fails. Report old failures as old, never as passed.
- `testdb.sh create` runs every migration from zero and exports `VERIFY_FAILED_MIGRATIONS`. A migration the change adds must not be in it. It also lists migrations it cannot run because they load the graph extension, which needs a superuser; tables from those are missing in the throwaway database.
- If `testdb.sh` cannot run (no `prism_verify` role on this machine), say so under "Not run" and do step 2 by reading the migrations. Never point a test or a migration at `prism_db`, at the machine's Redis, or at any database you did not create. Do not set up a database server of your own.

## 2. The schema against the database

For every GraphQL field the change adds or alters, and every field of a type the change starts returning from a new place:

1. Find the column behind it and every migration that touches that column. A column is non-null only if a migration says `NOT NULL` and no later one drops it. A `DEFAULT` does not make a column non-null.
2. A field marked `!` over a column that can be null is a defect: one null row fails the whole object, and the whole list for `[Type!]!`.
3. Prove it with a row, not by reading. Insert a row with every nullable column of that table left null, then run the real query through the real schema and resolvers. With no database, run GraphQL execution on the real schema with the data layer returning that row.
4. After a schema change, `npm run codegen` twice gives the same file, and the generated file is committed.

## 3. Try to break it

Run the changed resolvers or functions for real, with data the database allows:

- **Missing.** Each optional value null. Never let a missing clinical time become the current time, the stored-at time, or 1970.
- **Empty and many.** No rows, one row, two rows with equal sort keys, a row with a null sort key. State where nulls sort and check it.
- **Repeated.** The same call twice (a second sync, a retried mutation). The second run must not duplicate or undo.
- **In place.** Nothing sorts, reverses or assigns into an array or object it was handed. Freeze the input (`Object.freeze`) and run again.
- **Unknown.** An id that does not exist, an id of the wrong type, another provider's or institution's row.
- **Old rows.** Rows stored before this change still read correctly. If they cannot be told apart from new ones, say so.
- **Each undo fails a test.** Undo each behaviour the change adds and see a test fail. If none fails, add the test.

## 4. Across repositories and deploy

- If the change alters a field's type or nullability, removes a field or renames one, search `prism-provider-front-end` and `prism-admin-dashboard` for every use and say what breaks.
- State the order the change must be deployed in: usually migration, then the reader that tolerates both shapes, then the writer. Say what happens if only half is deployed.
- A new migration takes the next free number on `origin/main`. Check other open branches for the same number.

## 5. Report

```
Verdict: PASS | FAIL | INCOMPLETE
Fixed checks: <the table from check.sh, per service>
Schema against database: <each field, its column, the migration that decides nullability, the null-row result>
Probes: <what was run, with what data>
Findings: <each with the input, what happened, what should happen>
Deploy order: <steps, and what half-deployed does>
Not run: <each check or probe skipped, and why>
```

INCOMPLETE is the verdict whenever anything is listed under "Not run". A check that did not run is never reported as passed.
