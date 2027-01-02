# Putting test patients and comparing versions on goprism.net

**Status: live since 2027-01-02 04:05 UTC, with Wyeth's yes, and checked by hand at 04:12 UTC.** Every step ended well at the first try, and neither undo was needed. The copy of the database is `/home/claude/live/ppl_db-before-9a2299b0.sql`. Design: [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md). The pages went live the first time by [another page](2027-01-01-ppl-submit-and-test-go-live.md), whose limits still hold.

What goes live: slice 3, test patients, and slice 4, comparing versions. That is `feat/ppl-compare` at `9a2299b0` (prism-graphql) and `feat/care-plan-changes` at `971c5d4` (prism-admin-dashboard). Both passed their reviews. Trying a patient on a form, removing a test patient and the finished mark come later.

The steps are one script, [update.sh](2027-01-01-ppl-submit-and-test/update.sh), with its [settings](2027-01-01-ppl-submit-and-test/update-tests-and-compare.settings). Each step checks itself and stops at the first failure.

## Before

1. Wyeth has said yes in the thread.
2. No other build or browser test runs on the server (15 GB of memory, no swap).
3. `git fetch` has brought both commits into the main checkouts. This changes none of their files.

## The steps, in this order

| Step | What it does | What a visitor notices |
|---|---|---|
| `code` | The service at its new commit, in a folder of its own in `/home/claude/live`, with its packages and its build | Nothing |
| `build` | The dashboard at its new commit, built in a folder of its own and opened there on a private port | Nothing |
| `database` | Keeps a copy of `ppl_db` in `/home/claude/live`, then adds the table for test patients, all or nothing. Nothing that is stored changes | Nothing |
| `service` | Starts the new service on a private port first. If it answers, it takes the place of the running one | The care plan pages do not answer for about a second. The rest of the site does |
| `swap` | Puts the new dashboard build in the place of the present one and restarts `admin-dashboard`. Then it opens the test patients page of a plan that was saved before | The whole site is away for about half a second |
| *by hand* | On goprism.net: the start page and the pathways open as before. The made-up knee plan: add a test patient, submit a second version, compare the two | |
| `save` | Saves the pm2 list, so that the new service starts after a reboot | Nothing |

Run as `update.sh update-tests-and-compare.settings code`, and so on.

**Not touched:** `pathway-service`, `gateway`, `prism_db`, Redis, nginx, the firewall, and the source and packages of both main checkouts.

## Undo

If a check of `service` fails, run `undo-service`. If a check of `swap` fails, run `undo-swap`. Then report.

| To undo | Step |
|---|---|
| The pages | `undo-swap`: puts the present build back and restarts `admin-dashboard`. Seconds |
| The service | After `undo-swap`: `undo-service`, which starts the present one from its folder, then `save`. Seconds |
| The table | Stays. The present service does not use it |

## If a step stops half way

| Step | What is left | Before running it again |
|---|---|---|
| `code`, `build` | A folder named after the commit in `/home/claude/live` | `git -C <main checkout> worktree remove --force <the folder>` |
| `database` | `ppl_db-before-9a2299b0.sql`. The table is there completely or not at all | Look whether the table `test` is there. If it is, go on to `service`. If not, move the copy away and run the step again |
| `service` | Perhaps no process `ppl-service` | `undo-service` |
| `swap` | `.next.new` in the main checkout, or `dashboard-build-before-971c5d4` in `/home/claude/live` | As on the first page, with this name |

## What was tried

On 2027-01-02, on a test copy with its own PostgreSQL, its own pm2, private ports, a copy of the service and the dashboard build that run now, and a plan saved by that version:

- All steps, then `undo-swap` and `undo-service`, then `service` and `swap` again, and `save`. All passed. `database` and `swap` refuse to run a second time.
- Requests were sent every tenth of a second. The site missed 4 of 90 in `swap` and 3 in `undo-swap`, and none in the other steps. The service missed 6 to 9 in `service`.
- On the copy, the plan saved before still opened, took two test patients, and was compared with a new version of it.

**Not tried:** a failure in the middle of a step, and a reboot.

## Still open from the first time

`feat/care-plan-changes` holds `feat/care-plan-submit`, so after this it is the branch to merge into `master` before the next ordinary update of the dashboard. The address limit and the server's own certificate are open as before.

## For the next update

`db/004_removed_tests.sql` replaces a rule on the table `test`, and the service at `9a2299b0` cannot save tests on the changed database. So in that update `database` and `service` are run in one go, one right after the other, and the same holds for the way back: the undo of the service has to put the old rule back first. `update.sh` does not do this yet. Write both into the script and try them on a test copy before that go-live.
