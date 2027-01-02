# Putting slices 5, 5a, 5b and 5c on goprism.net

**Status: live since 2027-01-02, 09:59 UTC, with Wyeth's yes of 09:49 UTC for these four screens.** See [On the live server](#on-the-live-server). Design: [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md). The [update before this one](2027-01-02-ppl-update-go-live.md) is live.

What goes live, all reviewed:

| Slice | What an author gets |
|---|---|
| 5 | Try a made-up patient on a form, without writing a file, and keep it as a test |
| 5b | Remove a test patient, with a name. The page says who removed it |
| 5a | Mark a version finished. Another text is then refused under that version |
| 5c | The test patients of the version before come along with a new one, unless the author says no |

That is `feat/ppl-tests-carried` at `4c7de20d` (prism-graphql) and `feat/care-plan-tests-carried` at `7e455ad` (prism-admin-dashboard). All of it is reviewed, with the two corrections to 5c in `4c7de20d`. Drafts are not part of this.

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
| `service` | Copies `ppl_db`, adds the new columns, starts the new service on a private port, and then puts it in the place of the running one. Saves the pm2 list, so that a reboot starts the new service | The care plan pages do not answer for about a second. For some seconds before, a plan with test patients could not be saved. The rest of the site goes on |
| `swap` | The new pages take the place of the present ones, and `admin-dashboard` restarts. Then it opens the new page "Try a patient" of a saved plan, and saves the list again | The whole site is away for about half a second |
| *by hand* | On goprism.net, with the made-up knee plan: try a patient, add and remove a test, submit a new version and see its tests come along, mark it finished | |

**The service goes first.** The new submit page asks for something that the present service does not answer. The present pages work with the new service.

**The database has no step of its own any more.** `004_removed_tests.sql` replaces a rule on the table `test`, and the present service cannot save tests without the old one. So both change in one step.

**Saving the pm2 list has no step of its own any more.** Every step that changes what runs saves it at once. Otherwise a reboot would start the earlier service on the changed database, and removed tests would run again.

**Not touched:** `pathway-service`, `gateway`, `prism_db`, Redis, nginx, the firewall, and the source and packages of both main checkouts.

## Undo

If `service` fails and it cannot be put right at once, run `undo-service`. If `swap` fails, run `undo-swap`. Then report.

| To undo | Step |
|---|---|
| The pages | `undo-swap`. Seconds |
| The service and the database | After `undo-swap`: `undo-service`. It keeps another copy first. Only then it stops the new service, puts the old rule back and starts the present one. Seconds |

Going back loses two things, which are then in the copy only: the tests that somebody removed, and the marks of finished versions. Plans, documents and all other tests stay.

If [drafts](2027-01-02-ppl-drafts-go-live.md) were live as well, the earlier service counts them together with submissions: if both hold more than 1 GB, it takes no new submissions and no new tests until drafts are live again.

## If a step stops half way

| Step | What is left | What to do |
|---|---|---|
| `code`, `build` | A folder named after the commit in `/home/claude/live` | `git -C <main checkout> worktree remove --force <the folder>`, and the step again |
| `service`, before "the database is changed" | Nothing has changed | The step again |
| `service`, after "the database is changed" | The earlier service runs on the changed database. It shows everything, but saving a plan with tests or adding a test fails | The step again: it sees that the database is changed already and goes on. Or `undo-service` |
| `service`, after the earlier service was stopped | No service, so the care plan pages do not answer | `undo-service` at once, which starts the earlier one, and then the step again. The step alone refuses, because it finds no service to stop |
| `service` or `build`, killed hard | The trial may still run on its private port. The step refuses to start until it is gone, or it would check that old one | `ss -ltnp 'sport = :4019'` (`:3018` for `build`) names it. Stop it, and then the step again |
| `swap`, between its two moves | The dashboard has no build, so the site answers with errors until this is done | `undo-swap` at once |
| `undo-service`, at its copy, as on a full disk | Nothing has changed, and the new service runs | Make room, and the step again |
| `undo-service`, later | Perhaps no service | The step again |

## What was tried

On 2027-01-02, on a test copy with its own PostgreSQL, its own pm2, private ports, and the service, dashboard build and kind of data that run now:

- All steps forward, back, and forward again. All passed.
- After going live: a test added to the old plan and removed again, a new version submitted with its tests carried along, its form opened, and the version marked finished.
- After the undo: the old plan was there with its tests, and the earlier service could save a test again.
- Ten requests a second: the site missed 3 or 4 in `swap` and `undo-swap`, and the service 6 or 7 in `service` and `undo-service`. Nothing else was missed.

A second person's rehearsal found three faults in the script: a failed check on the private port did not stop `service`, a reboot before `save` started the earlier service on the changed database, and `undo-service` stopped the service before it had its copy. They are corrected, and each was caused on the test copy:

| Caused | What happened |
|---|---|
| The new service gives a wrong answer on the private port | `service` stopped, and the earlier service went on. Run again, it passed on the database that was changed already |
| pm2 stopped and started from its list, as after a reboot, right after `service`, after `swap` and after `undo-service` | Each time the service that belongs to the database started |
| The copy fails at `undo-service` and at `service` | Both stopped, and the new service went on |
| `service` killed hard during its trial | The next `service` refused and named the port. It passed once the leftover was stopped |
| `swap` cut off between its moves | `swap` refused, `undo-swap` brought the earlier pages back, and `swap` passed |

Plans and tests stayed the same in number through all of these. **Not tried:** a real reboot, and a disk that is really full.

## On the live server

All four steps ended without an error, and nothing had to be undone. Afterwards, on goprism.net in a browser, with the made-up knee plan: a patient tried and kept as a test, a test added and removed with a name, version 0.5 submitted and its test carried along from 0.4, 0.5 marked finished, and another text under 0.5 refused. No page error and no failed request. The other pages and `/graphql` answer, and `pathway-service` and `gateway` were not restarted.

- The copy of the database from before is `ppl_db-before-4c7de20d-1798883911.sql`, and the earlier pages are `dashboard-build-before-7e455ad`, both in `/home/claude/live`.
- The plan "Knee pain after a fall" by "Prism go-live check" stays in the list, versions 0.3 to 0.5.
- **Found:** the page "Try a patient" says "A kept test cannot be removed here." A test can now be removed, on the page with the test patients. The sentence is the same in the drafts and the outline. Correct it with the next change of the pages after those two, so that their tried commits stay as they are.

## Afterwards

`feat/care-plan-tests-carried` holds all earlier page branches, so it is then the one to merge into `master` before the next ordinary update of the dashboard.
