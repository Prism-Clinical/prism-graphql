# Putting slices 5, 5a, 5b and 5c on goprism.net

**Status: ready and tried on a test copy. Waiting for Wyeth's yes. Nothing of this is live.** Design: [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md). The [update before this one](2027-01-02-ppl-update-go-live.md) is live.

What goes live, all reviewed:

| Slice | What an author gets |
|---|---|
| 5 | Try a made-up patient on a form, without writing a file, and keep it as a test |
| 5b | Remove a test patient, with a name. The page says who removed it |
| 5a | Mark a version finished. Another text is then refused under that version |
| 5c | The test patients of the version before come along with a new one, unless the author says no |

That is `feat/ppl-tests-carried` at `4c7de20d` (prism-graphql) and `feat/care-plan-tests-carried` at `7e455ad` (prism-admin-dashboard). `4c7de20d` holds two corrections that the review of 5c asked for. They have tests, and nobody else has read them yet. Drafts are not part of this.

The steps are [update.sh](2027-01-01-ppl-submit-and-test/update.sh) with its [settings](2027-01-01-ppl-submit-and-test/update-try-and-finish.settings). Each step checks itself and stops at the first failure.

## Before

1. Wyeth has said yes in the thread.
2. `code` and `build` run under the lock that all builds on this server share.
3. Both commits are in the repositories of the main checkouts. This changes none of their files.

## The steps, in this order

| Step | What it does | What a visitor notices |
|---|---|---|
| `code` | The service at its new commit, in a folder of its own in `/home/claude/live` | Nothing |
| `build` | The dashboard at its new commit, built in a folder of its own and opened there on a private port | Nothing |
| `service` | Copies `ppl_db`, adds the new columns, starts the new service on a private port, and then puts it in the place of the running one | The care plan pages do not answer for about a second. For some seconds before, a plan with test patients could not be saved. The rest of the site goes on |
| `swap` | The new pages take the place of the present ones, and `admin-dashboard` restarts. Then it opens the new page "Try a patient" of a saved plan | The whole site is away for about half a second |
| *by hand* | On goprism.net, with the made-up knee plan: try a patient, add and remove a test, submit a new version and see its tests come along, mark it finished | |
| `save` | Saves the pm2 list, so that the new service starts after a reboot | Nothing |

**The service goes first.** The new submit page asks for something that the present service does not answer. The present pages work with the new service.

**The database has no step of its own any more.** `004_removed_tests.sql` replaces a rule on the table `test`, and the present service cannot save tests without the old one. So both change in one step.

**Not touched:** `pathway-service`, `gateway`, `prism_db`, Redis, nginx, the firewall, and the source and packages of both main checkouts.

## Undo

If `service` fails after the line `copy …ppl_db-before…`, run `undo-service` at once. If `swap` fails, run `undo-swap`. Then report.

| To undo | Step |
|---|---|
| The pages | `undo-swap`. Seconds |
| The service and the database | After `undo-swap`: `undo-service`, then `save`. It keeps another copy, puts the old rule back and starts the present service. Seconds |

Going back loses two things, which are then in the copy only: the tests that somebody removed, and the marks of finished versions. Plans, documents and all other tests stay.

If `service` stops with "constraint … does not exist", the database was changed already, and nothing has happened. `code`, `build` and `swap` that stop half way: as on [the page before](2027-01-02-ppl-update-go-live.md), with these commits.

## What was tried

On 2027-01-02, on a test copy with its own PostgreSQL, its own pm2, private ports, and the service, dashboard build and kind of data that run now:

- `code`, `build`, `service`, `swap`, `undo-swap`, `undo-service`, `service`, `swap` and `save`. All passed. A second `service` in a row stopped and changed nothing.
- After going live: a test added to the old plan and removed again, a new version submitted with its tests carried along, its form opened, and the version marked finished.
- After the undo: the old plan was there with its tests, and the earlier service could save a test again.
- Ten requests a second: the site missed 3 or 4 in `swap` and `undo-swap`, and the service 6 or 7 in `service` and `undo-service`. Nothing else was missed.

**Not tried:** a failure in the middle of a step, and a reboot.

## Afterwards

`feat/care-plan-tests-carried` holds all earlier page branches, so it is then the one to merge into `master` before the next ordinary update of the dashboard.
