# Putting drafts on goprism.net

**Status: live since 2027-01-02, 12:21 UTC, with Wyeth's yes of 12:12 UTC for drafts.** See [On the live server](#on-the-live-server). Design: [BUILD](../specs/2027-01-02-ppl-builder-design.md), plan: [drafts](2027-01-02-ppl-builder-b3a-drafts.md).

It starts from the state after [slices 5, 5a, 5b and 5c](2027-01-02-ppl-try-and-finish-go-live.md) are live, and not before.

An author can then write a care plan on the site, leave it and come back to it. The text is saved while they write, earlier texts can be looked at, and a submitted plan can be continued in a draft.

That is `feat/ppl-drafts` at `211284f5` (prism-graphql) and `feat/care-plan-drafts` at `b55d18e6` (prism-admin-dashboard), both reviewed.

**There is no second script.** The reviewed [update.sh](2027-01-01-ppl-submit-and-test/update.sh) does every step unchanged. Only its [settings](2027-01-01-ppl-submit-and-test/update-drafts.settings) are new, and [undo-006.sql](2027-01-01-ppl-submit-and-test/undo-006.sql), which changes nothing. Run a step with `bash update.sh update-drafts.settings <step>`.

## Before

1. Wyeth has said yes to drafts in the thread.
2. `pm2 describe ppl-service` names the folder `prism-graphql-4c7de20d`. Otherwise the update before this one is not live.
3. `code` and `build` run under the lock that all builds on this server share.
4. Both commits are in the repositories of the main checkouts. This changes none of their files.

## The steps, in this order

| Step | What it does | What a visitor notices |
|---|---|---|
| `code` | The service at its new commit, in a folder of its own in `/home/claude/live` | Nothing |
| `build` | The dashboard at its new commit, built in a folder of its own and opened there on a private port | Nothing |
| `service` | Copies `ppl_db`, adds the three tables of drafts, starts the new service on a private port, and then puts it in the place of the running one. Saves the pm2 list | The care plan pages do not answer for less than a second. The rest of the site goes on |
| `swap` | The new pages take the place of the present ones, and `admin-dashboard` restarts. Then it opens the new page "Start a draft", and saves the list again | The whole site is away for about a third of a second |
| *by hand* | On goprism.net, with the made-up knee plan: start a draft, write, reload, look at an earlier text, continue a submitted plan, submit it, and remove the drafts again | |

**Not touched:** `pathway-service`, `gateway`, `prism_db`, Redis, nginx, the firewall, and the source and packages of both main checkouts.

## Undo, and what happens to drafts

If `service` fails and it cannot be put right at once, run `undo-service`. If `swap` fails, run `undo-swap`. Then report.

| To undo | Step |
|---|---|
| The pages | `undo-swap`. Seconds |
| The service | After `undo-swap`: `undo-service`. It copies the database first, and only then stops the new service and starts the present one. Seconds |

**No draft is lost.** The three tables stay in the database, and the present service does not look at them. While it runs, nobody can open a draft. Once the new service and pages are live again, every draft is there with its earlier texts.

- **An author who is writing at that moment** reads "Not saved". The text stays in their browser, and the draft offers it there once drafts are live again.
- **A plan that was submitted from a draft** is a submission like any other and stays visible.
- **Room:** The earlier service counts drafts and submissions together. If both hold more than 1 GB, it takes no new submissions and no new tests until drafts are live again. To delete drafts for good is a decision of its own and no step here. This shows the present size:
  ```bash
  sudo -u postgres psql -d ppl_db -At -c "SELECT pg_size_pretty(sum(bytes)) FROM file_text WHERE text IS NOT NULL"
  ```
- **Going back one update further** works with the drafts still there, by the steps of [that page](2027-01-02-ppl-try-and-finish-go-live.md). What it loses is written there.

## If a step stops half way

| Step | What is left | What to do |
|---|---|---|
| `code`, `build` | A folder named after the commit in `/home/claude/live` | `git -C <main checkout> worktree remove --force <the folder>`, and the step again |
| `service`, before or after "the database is changed" | The present service goes on. The new tables do not disturb it | The step again: it sees whether the tables are there |
| `service` or `build`, killed hard | The trial may still run on its private port, and the step refuses to start until it is gone | `ss -ltnp 'sport = :4019'` (`:3018` for `build`) names it. Stop it, and then the step again |
| `service`, after the present service was stopped | No service, so the care plan pages do not answer | `undo-service` at once, which starts the present one, and then the step again. The step alone refuses, because it finds no service to stop |
| `swap`, between its two moves | The dashboard has no build, so the site answers with errors until this is done | `undo-swap` at once |
| `undo-service`, at its copy, as on a full disk | Nothing has changed, and the new service runs | Make room, and the step again |
| `undo-service`, later | Perhaps no service | The step again |

## What was tried

On 2027-01-02, on a test copy with its own PostgreSQL, its own pm2 and private ports, starting from the versions of the update before this one:

- All steps forward, back, and forward again. All passed.
- Two drafts, one from files and changed once, one from a submitted plan. Their rows were the same, by checksum, after every step and every failure below.
- With the drafts there, the service before them submitted a plan with tests, ran them and removed one.
- Back over two updates and forward again, with the drafts there.
- A browser with a draft open while everything went back: it said "Not saved", and after going forward again it offered the text, which was put back and saved.
- Ten requests a second: the site missed 3 in `swap` and in `undo-swap`, and the service 6 in `service` and in `undo-service`. Nothing else was missed.

| Caused | What happened |
|---|---|
| The new service gives a wrong answer on the private port | `service` stopped, and the earlier service went on |
| The copy fails at `service` and at `undo-service` | Both stopped, and the service that ran went on. `undo-service` passed when it was run again |
| `service` killed hard during its trial | The next `service` refused and named the port. It passed once the leftover was stopped |
| `service` cut off after it had stopped the present service | `service` alone refused. `undo-service` started the present one, and then `service` and `swap` passed |
| `service` run a second time after it had passed | It passed |
| pm2 stopped and started from its list, as after a reboot, after `service`, `swap` and `undo-service` | Each time the right service started |
| `swap` cut off between its moves | `swap` refused, `undo-swap` brought the earlier pages back, and `swap` passed |

A second person rehearsed the steps and lost no draft. They also filled the test copy: with 600 MB of drafts and 474 MB of submissions, the earlier service refused every new submission.

**Not tried:** a real reboot, a disk that is really full, and the folder check in "Before", because the test copy has its own folders.

## On the live server

All four steps ended without an error, and nothing had to be undone. Afterwards, on goprism.net in a browser, with the made-up knee plan: a draft started from files, unfinished text still there after a reload, the draft found in the list, an earlier text looked at and taken back, version 0.5 continued in a draft and submitted as 0.6 with its test carried along, and both drafts removed. No page error and no failed request. `pathway-service` and `gateway` were not restarted.

The copy of the database from before is `ppl_db-before-211284f5-1798892494.sql`, and the earlier pages are `dashboard-build-before-b55d18e6`, both in `/home/claude/live`. The knee plan by "Prism go-live check" now has versions 0.3 to 0.6.

## Afterwards

`feat/care-plan-drafts` holds all earlier page branches, so it is then the one to merge into `master` before the next ordinary update of the dashboard.

[The outline](2027-01-02-ppl-outline-go-live.md) is the go-live after this one, and uses `update.sh` as it is.

Two changes to `update.sh` were made after all three go-lives, on 2027-01-02, and tried on the test copy:

- `swap` first checks that the new service is running. With the earlier service it refused, and the pages and the service stayed as they were.
- `service` and `build` wait until their trial has ended, so the private port is free for the next step. `service` passed five times directly after each other, and it still fails when the new service gives a wrong answer.
