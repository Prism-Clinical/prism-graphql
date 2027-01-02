# Submitting a care plan and testing it, then a structured builder

Date: 2027-01-01. Status: **the owner decided the direction, the order, the site and the separate service on 2027-01-01 (section 2). Nothing is built.** Branch `docs/ppl-submit-and-test`, on top of `docs/ppl-shared-files`. Short name: SUBMIT. Rules: R-SUB.

**Verified** means read or run for this design: the library on `feat/ppl-library-readme` (a90482bc), the services on `origin/main`, the dashboard on `origin/master` (bc6ba48). **Judgement** means my view. REVIEW is the [clinician review design](2026-12-27-ppl-clinician-review-design.md), FILES the [shared files design](2027-01-01-ppl-shared-files-design.md). Every plan and patient named here is invented. Nothing here is clinical advice.

Mock screens: <https://claude.ai/artifact/ABM7mvEt2JEoC2gkR9nx9F>

## 1. Summary

- An author submits a finished PPL file. Prism checks it, shows it beside its source, runs made-up patients through it, and compares it with the version before.
- **Stage 1** is submitting and testing. **Stage 2** is a structured builder that opens and saves the same file. Stage 2 gets a design of its own.
- The screens go in the admin dashboard, beside the pathway pages. They compute nothing.
- A small new service runs the PPL library and keeps the files. The services that run today are not changed.
- It goes on `goprism.net`, at `/care-plans`, and is open to anyone for now, as the rest of the site is (section 9).

## 2. What the owner decided

| Date | Decision |
|---|---|
| 2027-01-01 | The goal: authors can make sure "that what they're writing with PPL or generating is matching" |
| 2027-01-01 | No AI drafting. "The assumption is that a PPL file, gets submitted, however that is drafted or built is the author's prerogative" |
| 2027-01-01 | "definitely do the testing and submitting first, and then yeah, and then the structured builder" |
| 2027-01-01 | "I still want it on goprism.net. But obviously different route" |
| 2027-01-01 | The route may be open for now: "That's fine. It's not a live production site". "Sometime soon" the site should have "at the very least, a block to specific IP addresses". That is a plan of its own, for the whole site |
| 2027-01-01 | The library runs in a small service of its own (section 4): "Yes." |
| 2026-12-31 | The review screens are in the admin dashboard, typed names are marked "identity not verified", and the service that hosts them is chosen when the building slices are written (REVIEW 12, 13) |

## 3. Goals and limits

**Goals.** An author finds out, without help from a developer:

1. whether the file can be read, and where it goes wrong if not;
2. which source lines no rule cites;
3. what the plan does for a patient they describe, and which rules led there;
4. whether it does what they expected for all their patients;
5. what changed since the last version, in the text and in the results.

**Not in stage 1:** approval by a clinician (REVIEW), publication, real patients, Epic data, editing PPL in the browser, AI of any kind, the builder.

**Must never happen:** a screen hides a part of the plan that it has no form for; "cannot tell" is shown as "no"; a test that was written by copying the result looks the same as one written first; a plan that compiles is called correct; a real patient's data is entered.

**Flexible.** No screen knows a condition, a drug or a question by name. Everything shown comes from the file. What the language gains later must appear at least as its own PPL text on the day it works.

## 4. Approaches considered

The direction was chosen by the owner. This is about **where the library runs**. No service uses it today (Verified).

| | For | Against |
|---|---|---|
| A. In `pathway-service` | Exists, and the dashboard already talks to it | It serves the public site. Every change means restarting it. It runs another engine, so two meanings of "pathway" would share one schema |
| **B. In a new small service, `ppl-service`** | Touches nothing that runs. Can be stopped without effect on the site. REVIEW can use it later | One more program to run |
| C. Inside the dashboard's own server | No new program | The library is in another repository and is not published as a package. The rebuilt services will need it too, and then it runs in two places |

**B.** The owner said yes to it on 2027-01-01.

## 5. Stage 1: what the author sees

**The plans page.** A list of submitted plans: name, latest version, number of tests and how many match.

### 5.1 Submit

- **R-SUB-1** The author gives the PPL file, and if they have them the source documents it cites and case files. They choose files or paste text. What a file is comes from its first lines, never from its name (R-FILE-6). A file that is none of these is listed as a source document, and the author sees that before saving.
- **R-SUB-2** Checking saves nothing. The page shows every message of the compiler with its file, line and the line's text. It adds no message of its own about the language. It shows the first 100 errors and the first 100 warnings with the count of all, and shortens a very long line around the mistake.
- **R-SUB-3** A file with errors cannot be saved. One with undecided items can: it can be tested as a preview, and the page lists what is undecided. It also lists what blocks publication (`publicationBlockers`), under the words "This is not an approval".
- **R-SUB-4** The page lists the lines of each source document that no citation covers. A cited line is not proof that the rule says the same thing, and the page says so.

### 5.2 Versions while the author is still working

FILES says that a version's text never changes (R-FILE-22). An author who corrects a typing error ten times should not need ten versions. So:

- **R-SUB-5** Each save is a **submission**: version '2', submission 1, 2, 3. A submission is never changed. Until the author marks the version **finished**, the next submission may have a different text under the same version. After that, a different text is refused and the page says to raise the version.
- **R-SUB-27** The list shows every submission under its plan's name, the newest 200 in all, and says when a name has several. Anyone can submit under any name, so the newest never stands for the others.
- **R-SUB-6** A plan that uses a shared file which is not finished can be tested. It cannot be marked finished. So a finished plan always means one exact text. This makes R-FILE-22 precise: it holds from the moment a version is finished.

### 5.3 The plan

- **R-SUB-7** The PPL text is shown beside the source documents. Choosing a rule shows the lines it cites; choosing a line shows the rules that cite it. Several files appear in the order of R-FILE-7.
- The view **in words** comes with the review model of REVIEW 12.1, which is not built. Until then there is only the text. The dashboard never makes up sentences for a rule.

### 5.4 Try a patient

- **R-SUB-8** The page lists the facts that the plan asks records for. For each, the author chooses one of: a record says yes; a record says no; nothing on file; two records disagree. "The source could not be read" is chosen for a source, not for a fact, because the engine then treats every fact that uses the source as not known. *(Verified on 2027-01-01.)* The service makes records that meet what the plan asks for, and keeps the patient as an ordinary case file.
- **R-SUB-9** A fact for which the service cannot make such records is shown as "not available on this form", with its PPL text, and is never left out. Such patients are written as a case file. Readings with numbers, dates and named results get their own fields as the language's cards for them are finished.
- **R-SUB-10** The result shows each recommendation and finding with the engine's own outcome, and below it the named rules that led there, each with its value and, if it is unknown, its causes. Opening a rule goes to its text. Each result also names the records it rests on, as the engine gives them, or else the rules it reads. When UTC stood in for the clinic's time zone, the page says so.
- **R-SUB-11** Before the run, the author is asked what they expect for each recommendation. They may skip this.

The words for outcomes are those of REVIEW section 4, so an author and a clinician read the same thing.

### 5.5 Tests

- **R-SUB-12** Every saved patient is run again on opening the page. Results are not stored, because the same file and patient always give the same result. A run takes about 4 thousandths of a second. *(Verified on a small plan: 512 runs in 2.2 seconds, loading included.)* Tests that came with the plan and tests added later run apart, each group with its own limit of 100 patients, so that nobody can use up or slow down the author's own. Tests are kept only if their run takes less than 5 seconds. The page shows for each who added it, as typed, when, and whether it came with the plan.
- **R-SUB-13** Each test carries how its expected result came about: "written before seeing the result", "saved after seeing the result", or "came with a file", where Prism cannot know. Changing an expected result after a run makes it "saved after seeing the result".
- **R-SUB-14** Results that a test does not mention are listed as not checked. The page also lists what no test shows: a recommendation that was never given or never held back, and a named rule that was never yes or never no.
- **R-SUB-15** When the version is raised, the tests are carried over and marked "carried over from version 2". Only the version in the case's `program` line is replaced, in place. The library's case writer is not used for this, because it drops comments. *(Verified)*

### 5.6 Changes

- **R-SUB-16** Two submissions are compared in two ways, always both: the lines of text that differ, and the tests whose results differ. Tests alone missed 10 of 16 planted mistakes in one plan of the translation trial.
- If no result moved, the page says "No test shows a difference", and not "nothing changed".
- Trying all combinations of a plan's facts, as the mock screen does, comes last (slice 8). It is offered only when they are few enough to run in a few seconds. Otherwise the page says that it was not done.

### 5.7 On every page

"Made-up patients only. Never enter a real patient's data." No screen can detect such data. If some is entered, an operator removes that text by hand, and the submission stays in the list as removed.

## 6. The service

`apps/ppl-service` in `prism-graphql`, built as the others are: TypeScript, Apollo Server, PostgreSQL. No Redis.

| Operation | Does |
|---|---|
| `check(files)` | Compiles. Returns messages, undecided items, blockers, uncited lines. Saves nothing |
| `submit(files, authorName)` | Checks again and saves a submission |
| `finish(submission)` | R-SUB-5, R-SUB-6 |
| `plans`, `plan(id)`, `submission(id)` | What is stored, with the rules, their places and citations |
| `tryPatient(submission, facts or case text)` | Runs one patient. Saves nothing |
| `saveTest(…)`, `removeTest(…)` | Keeps a case, with its mark from R-SUB-13. The service sets the mark, and the dashboard cannot |
| `runTests(submission)` | R-SUB-12, R-SUB-14 |
| `compare(a, b)` | R-SUB-16 |

- **R-SUB-17** Files are kept as text under their SHA-256, never in a JSON column (R-EDGE-2). Four tables: file text; submission; the files of a submission, with their roles; test. They are in a **database of their own**, so no migration of `prism_db` is needed.
- **R-SUB-18** Each submission records which build of the library checked it. When the service runs a newer build, the page says that results may differ from earlier ones.
- **R-SUB-19** Files come from outside, so each request has limits on size and time. The library's limits apply (131,072 bytes for a file; 64 files and 1,048,576 bytes for a plan, once P6.26 is built). Compiling and running happen in a worker that is stopped after 10 seconds, so one file cannot block the service. One request holds at most 64 files, 20,000 lines and 2 MB of text. What is saved already is checked whatever its size. A request of more than 4.5 MB is not read, and of those above 256 KB eight are worked on at a time. The service answers a fixed list of requests by name and takes no query from outside. The browser draws the texts, never the dashboard's server. *(The time is a judgement.)*
- No file text and no case text is written to a log.
- It listens on 127.0.0.1 only. The dashboard's server passes `/care-plans/api/graphql` on to it, so neither nginx nor the gateway changes. Joining the gateway would mean restarting it for the whole site.

## 7. What the library must gain for stage 1

| Needed | State today (Verified) |
|---|---|
| The case functions as part of the public interface | Built (`parseCases`, `runCase`, `runPatient`, `expectLines`), not exported from `index.ts` |
| The rules of a program with their places, citations and what each reads | In the package and the tree. Needs one typed list |
| Records that meet a fact of the plan (R-SUB-8) | Missing. REVIEW 12.1, item 2, needs the same, so it is built once, in the library |
| The words for outcomes (REVIEW R-WORD-4 keeps them in the library) | Missing. The engine's own four values exist |
| Several files | P6.26 to P6.30 |
| The plan in words | REVIEW 12.1, item 1. No card yet |

Nothing here changes the grammar.

## 8. Build order

Each slice is usable by itself. Build steps: [the plan](../plans/2027-01-01-ppl-submit-and-test.md).

| # | Slice | Needs |
|---|---|---|
| 1 | The service: check and submit one file with its source documents; its database | The text compiler on one branch, with P6.16 |
| 2 | Dashboard: plans page, Submit, the plan beside its source | 1 |
| 3 | Case files: run, Tests page | 1, 2, the exports |
| 4 | Changes page; versions; carrying tests over | 3 |
| 5 | Try a patient on a form | 3, records that meet a fact |
| 5a | Marking a version finished (R-SUB-5; R-SUB-6 once slice 6 exists). Built and reviewed on 2027-01-02, live since 2027-01-02, 09:59 UTC. The plan and its documents count as the text, test patients do not. The mark cannot be undone and is not an approval | 4 |
| 5b | Removing a test patient (`removeTest`), also one that came with the plan. Built and reviewed on 2027-01-02, live since 2027-01-02, 09:59 UTC. The page keeps showing who removed it, when, and its text | 3 |
| 5c | Carrying tests over by itself when the version is raised (R-SUB-15). Slice 4 makes the author choose. Built and reviewed on 2027-01-02, live since 2027-01-02, 09:59 UTC | 4 |
| 6 | Plans in several files, shared files | 2, P6.26 to P6.30 |
| 7 | The plan in words | The review model |
| 8 | All combinations | 5 |
| | **Stage 2: the builder** | 1 to 5, and section 10 |

Slices 5a to 5c were left out of slices 3 and 4 only because nobody signs in. The owner said on 2027-01-01 that this is no reason, so they are back. They come after the review findings on slices 4 and 5.

Slices 1 and 2 already replace the command line for an author. After slice 5, two or three real authors should try it before the builder is designed. No study was found that says which way of testing works best for clinicians.

**Tests.** The service is tested with the library's own example plans and cases: what the page reports must equal what the library gives. The dashboard has no test setup today. One browser test walks through submitting a plan, trying a patient and seeing a failed test.

## 9. On goprism.net, at its own address

The screens are on `goprism.net`, at a route of their own: **`/care-plans`**. Every page and the service's own address are under it, so that one rule can protect all of it later.

**Open for now** (section 2). The site has no sign-in and answers anyone. *(Verified on 2027-01-01: the start page and `/graphql` both answered a request with no credentials.)* Automated scanners visit it every day and some send requests to `/graphql`. *(Verified in the web server's log.)* So until the site is limited, strangers can read what is submitted and can submit files themselves. What the design does about it:

- **R-SUB-20** The pages say "Anyone can see what you submit here", beside the sentence of section 5.7. They ask search engines not to list them.
- **R-SUB-24** Submitted text is always shown as text and never run as part of a page.
- **R-SUB-25** The service stops accepting new submissions and tests when it holds 1 GB of texts and file names, or 10,000 submissions, and says so. So a stranger cannot fill the disk that the live site uses. *(The size is a judgement.)* R-SUB-19 limits each request.
- **R-SUB-26** The pages exist only where the dashboard is given the address of `ppl-service`. Without it they are not in the menu, and their addresses answer "not found". So updating the site before the service is ready shows nothing.
- The author types a name. It is stored as "identity not verified" (R-WHO-1).

**Later:** limiting the whole site to chosen IP addresses. If people are to be told apart as well, Cloudflare can ask for a code by email at `/care-plans` only, free for up to 50 people ([paths](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/app-paths/), [codes](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/), [prices](https://www.cloudflare.com/plans/zero-trust-services/), read on 2027-01-01). Both work without a change to the screens.

**To go live:** the steps are in [the go-live page](../plans/2027-01-01-ppl-submit-and-test-go-live.md). In short: limit the addresses at Cloudflare; make the database; start `ppl-service` in pm2; give the dashboard the service's address; build and restart the dashboard. The owner is asked before it is done.

## 10. Stage 2: the structured builder

Fixed now, so that stage 1 does not stand in its way:

- **R-SUB-21** The builder opens a submission and saves a submission. The PPL file is the only thing stored. There is no second format, so an author can go back and forth between the builder and their own editor.
- **R-SUB-22** What the builder has no form for is shown in place as PPL text and can be edited there.
- **R-SUB-23** An edit in the builder leaves the rest of the file exactly as it was, comments included. *(For quoted text this was tried: 931 of 931 edits. Adding, removing and moving rules was not tried.)*
- **R-SUB-28** An unfinished plan is a **draft**, saved on the server and open from any computer. It is PPL text like any other, and it may still have errors, which R-SUB-3 does not allow for a submission. Submitting it makes an ordinary submission.

**Choices put to the owner, one at a time.** The full design is written when they are answered, and nothing is built before.

| # | Choice | Answer |
|---|---|---|
| 1 | Outline or drawn diagram | **Outline**, 2027-01-01. It follows the routes of the plan. Choosing a line opens a short form beside its source text. A diagram may come later, for viewing only |
| 2 | Must a new fact have its codes at once, or may they be left undecided | **May be left**, 2027-01-01, as `undecided` with a reason. Saving and testing the rest works, publication does not |
| 3 | Where an unfinished plan is kept before it is submitted | **On the server**, 2027-01-01. The owner added that a missing sign-in is no reason to shape a feature. See R-SUB-28 |
| 4 | Forms for every part of the language at once, or for the common parts first | **The common parts first**, 2027-01-01. The rest is shown and edited in place as PPL text (R-SUB-22) |

The builder's own design is [BUILD](2027-01-02-ppl-builder-design.md), approved on 2027-01-02 on the condition of a fresh review, whose findings are written in.

## 11. Effect on other documents

| Document | Change |
|---|---|
| REVIEW 12.2 | The host is `ppl-service` |
| FILES R-FILE-22, section 9 | Holds from the moment a version is finished (R-SUB-5). Submitting a set of files is slice 6 |

## 12. Calls made by the writer

1. Submissions within a version, and "finished" (R-SUB-5, R-SUB-6).
2. Expected results can be skipped, and the mark says so (R-SUB-11, R-SUB-13).
3. Results are worked out again and not stored (R-SUB-12).
4. A separate database, and no place in the gateway (section 6).
5. No view in words until the review model exists, in place of sentences written by the dashboard (section 5.3).
6. Trying a patient on a form comes after case files, because it needs something new in the library (section 8).
