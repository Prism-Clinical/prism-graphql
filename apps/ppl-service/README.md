# ppl-service

**Experimental and nonclinical.** It checks submitted PPL care plans with the library in `libs/pathway-language` and keeps them, for the care plan pages of the admin dashboard. Made-up patients only. Nothing it returns says that a plan is right.

Design: [SUBMIT](../../docs/superpowers/specs/2027-01-01-ppl-submit-and-test-design.md). It is not part of the federated graph, it does not use `prism_db`, and it changes nothing about `pathway-service`.

| File | What it does |
|---|---|
| `schema.graphql` | What the dashboard can ask |
| `src/operations.ts` | The requests it answers, by name. It takes no query from outside |
| `src/files.ts` | What a file is, and how much one request may hold: 64 files, 20,000 lines, 2 MB |
| `src/check.ts` | Compiles a plan with its documents, and runs its test patients, at most 100. Messages are the compiler's own, and the result is at most 2 MB |
| `db/002_tests.sql` | The test patients of a submission. They are kept beside it, because a submission never changes. Those that came with the plan and those added later run apart, at most 100 and 5 seconds each, so that nobody can use up the author's own |
| `db/004_removed_tests.sql` | A test that somebody removed no longer runs. Its row stays, with who removed it and when |
| `db/005_finished.sql` | The mark that a version is finished. Another text is then refused under that version |
| `src/drafts.ts`, `db/006_drafts.sql` | Plans that an author is still writing, with their earlier texts: the newest 200 and the last of each hour. Unlike a submission they change and can be removed. Design: [BUILD](../../docs/superpowers/specs/2027-01-02-ppl-builder-design.md) |
| `src/compare.ts` | Compares two submissions of a plan by lines, by what the rules say, and by results with the records behind them, and writes tests for another version |
| `src/form.ts` | The facts of a plan as a form, and a made-up patient from the answers |
| `src/first-seen.ts` | Remembers, in memory and as digests, which expected results came before Prism showed the result of a patient |
| `src/run-check.ts`, `src/worker.ts`, `src/jobs.ts` | Runs each check in a worker: 2 at once, 10 seconds, 256 MB. A comparison of results takes up to 25 seconds, and only one runs at a time. Whoever would wait too long to be answered within 28 seconds is told that the service is busy, because the dashboard gives up after 30 |
| `src/store.ts`, `db/001_submissions.sql` | Keeps every text once, under its SHA-256. 1 GiB in texts and names, 10,000 submissions. Drafts have as much room of their own |
| `src/server.ts`, `src/index.ts` | HTTP on `127.0.0.1` |

## Run it

The library is built first, because the service uses its `dist/`:

```bash
npm --prefix libs/pathway-language ci
npm --prefix libs/pathway-language run build
npm --prefix apps/ppl-service ci
npm --prefix apps/ppl-service run build
# once, on an empty database:
psql "$PPL_DATABASE_URL" -v ON_ERROR_STOP=1 -f apps/ppl-service/db/001_submissions.sql -f apps/ppl-service/db/002_tests.sql -f apps/ppl-service/db/003_taken_tests.sql -f apps/ppl-service/db/004_removed_tests.sql -f apps/ppl-service/db/005_finished.sql -f apps/ppl-service/db/006_drafts.sql
PPL_DATABASE_URL=postgres://… npm --prefix apps/ppl-service start
```

`PORT` is 4018 unless it is set. `GET /health` answers `{"status":"pass"}`.

## Test it

```bash
PPL_TEST_DATABASE_URL=postgres://…/verify_something npm --prefix apps/ppl-service test
```

The tests drop and make tables, so they refuse a database whose name does not begin with `verify_`.

## Remove a text

If somebody submitted a real patient's data or anything else that must go:

```sql
UPDATE file_text SET text = NULL WHERE sha256 = '…';
```

Removing a test patient on the page is something else: it no longer runs, and its text stays readable there.

A draft that holds the text says so, and so do its earlier texts. The submission stays in the list and says that its text was removed. Submitting the same text again is refused, for a plan, a document or a test.
