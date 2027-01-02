# Putting the outline on goprism.net

**Status: live since 2027-01-02, 13:01 UTC, with Wyeth's yes of 12:48 UTC for the outline.** See [On the live server](#on-the-live-server). Design: [BUILD](../specs/2027-01-02-ppl-builder-design.md), sections 4 and 6.

It starts from the state after [drafts](2027-01-02-ppl-drafts-go-live.md) are live, and not before.

An author who writes a care plan then sees its parts as a list beside the text: whom it is for, facts, rules, routes, recommendations and sources. Each line shows its mistakes and what is open, and leads to its place in the text. Nothing is changed through the outline yet.

That is `feat/ppl-outline` at `bad58cdf` (prism-graphql) and `feat/care-plan-outline` at `d9069aec` (prism-admin-dashboard). Both were reviewed, and the small fix after the review has its own tests.

**There is no second script, and the database does not change.** The reviewed [update.sh](2027-01-01-ppl-submit-and-test/update.sh) does every step unchanged. Only its [settings](2027-01-01-ppl-submit-and-test/update-outline.settings) are new. Run a step with `bash update.sh update-outline.settings <step>`.

## Before

1. Wyeth has said yes to the outline in the thread.
2. `pm2 describe ppl-service` names the folder `prism-graphql-211284f5`. Otherwise drafts are not live.
3. `code` and `build` run under the lock that all builds on this server share.
4. Both commits are in the repositories of the main checkouts. This changes none of their files.

## The steps, in this order

| Step | What it does | What a visitor notices |
|---|---|---|
| `code` | The service at its new commit, in a folder of its own in `/home/claude/live` | Nothing |
| `build` | The dashboard at its new commit, built in a folder of its own and opened there on a private port | Nothing |
| `service` | Copies `ppl_db`, starts the new service on a private port, and then puts it in the place of the running one. Saves the pm2 list. It says "the database is changed already", because there is nothing to change | The care plan pages do not answer for less than a second. The rest of the site goes on |
| `swap` | The new pages take the place of the present ones, and `admin-dashboard` restarts. Saves the list again | The whole site is away for about a third of a second |
| *by hand* | On goprism.net, with the made-up knee plan: start a draft, see its 28 lines, go from a line to the text, write a mistake and see it at its line, and remove the draft again | |

Run `swap` only after `service` has ended without an error. **`swap` cannot tell that the outline is there**, because the page it opens existed before. Only the look by hand shows it.

**Not touched:** `pathway-service`, `gateway`, `prism_db`, Redis, nginx, the firewall, and the source and packages of both main checkouts.

## Undo

| To undo | Step |
|---|---|
| The pages | `undo-swap`. Seconds |
| The service | After `undo-swap`: `undo-service`. Seconds |

No draft and no submission is touched by it. An author who is writing at that moment reads that the outline could not be made, and goes on writing. The text is saved as before.

## If a step stops half way

The table on [the page of drafts](2027-01-02-ppl-drafts-go-live.md) holds here too, without what it says about tables. One thing more: `build` fails now and then because the site's fonts cannot be fetched at that moment ("next/font/google"). Take the folder away as the table says, and run the step again.

## What was tried

On 2027-01-02, on a test copy with its own PostgreSQL, its own pm2 and private ports, starting from drafts as they will be live:

- All steps forward, back, and forward again. All passed. The plans, tests and drafts were the same after every step, by number, and the files of the drafts by checksum.
- A browser with a draft open while everything went back: its text was still saved, and the page said that the outline could not be made. The earlier pages then opened that text, and after going forward again the outline had its 28 lines.
- Ten requests a second: the site missed 3 in `swap` and in `undo-swap`, and the service 5 in `service` and 7 in `undo-service`. Nothing else was missed.

| Caused | What happened |
|---|---|
| The new service gives a wrong answer on the private port | `service` stopped, and the earlier service went on |
| `service` cut off after it had stopped the present service | `undo-service` started the present one, and then `service` and `swap` passed |
| pm2 stopped and started from its list, as after a reboot, after `swap` and after `undo-service` | Each time the right service started |
| The fonts could not be fetched during `build` | `build` stopped. It passed when it was run again |

**Not tried:** a real reboot, a full disk, and the folder check in "Before", because the test copy has its own folders.

## On the live server

All four steps ended without an error, and nothing had to be undone. Afterwards, on goprism.net in a browser, with the made-up knee plan: a draft started from files, its 28 lines without a mistake, from a line to line 94 of the text, a mistake shown at its line and gone after correcting it, and the draft removed. No page error and no failed request. The numbers of plans and tests were the same as before. `pathway-service` and `gateway` were not restarted.

The copy of the database from before is `ppl_db-before-bad58cdf-1798894875.sql`, and the earlier pages are `dashboard-build-before-d9069aec`, both in `/home/claude/live`.

### The sentence about kept tests

Live since 2027-01-02, 13:21 UTC: the try page said that a kept test cannot be removed there, and now names the page where it can. Pages only, `fix/care-plan-kept-test-sentence` at `623a413`, with `build` and `swap` and its own [settings](2027-01-01-ppl-submit-and-test/update-kept-test-sentence.settings). In a browser on goprism.net: the new sentence, the Remove button on the page it names, and "Start a draft" still opens. No errors.

To go back further than this, run `undo-swap` with these settings first, and then the steps under [Undo](#undo).

## Afterwards

`fix/care-plan-kept-test-sentence` holds `feat/care-plan-outline` and all earlier page branches, so it is the one to merge into `master` before the next ordinary update of the dashboard.
