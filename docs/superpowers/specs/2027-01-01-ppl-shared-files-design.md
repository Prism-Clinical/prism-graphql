# A care plan in several files, and files shared by several care plans

Date: 2027-01-01. Status: **the owner approved the two choices in section 2 on 2027-01-01 and the direction R-PACK-1 to R-PACK-4 on 2026-12-30. The other details are this document's and are marked Judgement where they matter. Nothing is built.** Branch `docs/ppl-shared-files`, on top of `docs/ppl-plan-defaults`. Short name: FILES. Rules: R-FILE and R-GROW.

**Verified** means read in the code for this design, on `feat/ppl-library-readme` (a90482bc). **Judgement** means my view. Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md). All examples are invented. Nothing here is clinical advice.

## 1. Summary

- **One plan, several files.** A plan can be split into parts. Each part can hold anything. The main file lists its parts, and together they are one plan.
- **Shared files.** A plan names a shared file and its exact version, and uses what is in it by name, such as `Obstetrics."At term"`. Shared files hold definitions only to begin with.
- **Nothing changes silently.** A new version of a shared file changes no plan until the plan names it. Then the plan needs approval again.
- **It can grow.** Section 8 says what can be shared next, recommendations first, and what the first version must do so that growing never changes an existing plan.
- Five cards, P6.26 to P6.30.

## 2. What the owner decided

| Date | Decision |
|---|---|
| 2026-12-30 | Shared definitions for a field of medicine are PPL files named with a required version (R-PACK-1 to R-PACK-4, [IMPROVE](2026-12-30-ppl-language-improvements-design.md) section 8.2) |
| 2027-01-01 | No "one massive file": an author can "build out several files that could be shared across care plans if it makes sense" |
| 2027-01-01 | Shared files start with definitions only, with "a scaling plan. To grow the types of shared files that exist, or the types of shared elements within files, rather." |

## 3. Goals and limits

**Goals.** An author can keep a large plan in files of a readable size. Two plans can use one definition without copying it. A reader of the main file can see every file the plan is made of.

**Not in the first version:** sharing recommendations, findings, routes or settings; a shared file that uses another shared file; a place to store and find shared files; any screen. Sections 8 and 9 say when.

**Must never happen:** a part that is missing goes unnoticed, because it may hold a safety exclusion; a plan changes because someone edited a shared file; something in a shared file acts on a patient although the plan never named it.

## 4. Approaches considered

| | What it is | For | Against |
|---|---|---|---|
| A. Paste files together before compiling | The text of each file is joined into one | Least to build | Names clash, error lines are wrong, and everything in a shared file acts on the plan |
| B. Copy a shared definition into the plan with a tool | The plan stays one file | No language change | Copies drift apart. This is what plans do today |
| **C. Parts joined as one plan, shared files used by name** | Two forms, each with its own rule | A split changes no result. A shared file adds only what is named | Two things to learn |

**C**, because the two needs differ. A part belongs to one plan and is read as if it stood in the main file. A shared file belongs to nobody in particular, so it must not add anything by itself.

## 5. One plan in several files

The main file:

```
ppl 2
library UTI_Pregnancy version '4'
nonclinical
parts "Facts", "Drug choices"
include Obstetrics version '3'

definitions { … }
applicability "Pregnant adult": …
```

A part:

```
ppl 2
part "Drug choices" of UTI_Pregnancy

recommendation "Nitrofurantoin" …
```

- **R-FILE-1** `parts` lists every part of the plan by name. It stands after the `library` line, `nonclinical` and the library's `rationale`, and before every other statement, at most once. Left out, the plan is one file, as today.
- **R-FILE-2** A part begins with `ppl 2` and `part "<name>" of <library>`. It has no version: a plan's parts have the plan's version. It may hold every statement that a plan may hold, except `parts` and `include`. So the main file shows everything the plan is made of.
- **R-FILE-3** All parts and the main file share one set of names, and a name is defined once in all of them. A plan gives the same result however its statements are divided among its files. Order has no meaning across files either (R-DL-4).
- **R-FILE-4** The plan still has at most one `definitions` section, in any one of its files. The owner decided that "all the definitions should be in one place" (R-LANG-18). A long list of codes can go into a shared file instead.
- **R-FILE-5** **Both sides are checked.** A part that is listed and not supplied is an error at its name in `parts`. A supplied part of this plan that is not listed is an error as well, because it may hold an exclusion that somebody forgot to list. So is the same part supplied twice with different text.
- **R-FILE-6** The caller supplies the files as text. What a file is comes from its first lines and never from its file name or folder. The library opens no file (as for citations, P6.15).
- **R-FILE-7** Every message names the file as well as the line, and a message about two places names both files. Errors are listed by file, in the order main file, parts as listed, shared files as included.
- **R-FILE-8** The limits of R-LANG-7 hold for each file. In addition a plan has at most 64 files and 1,048,576 bytes in all. *(Judgement: eight full files is far more than any plan so far. The UTI trial text has 303 lines.)*

## 6. Shared files

The shared file. It is an ordinary library with a name and a version:

```
ppl 2
library Obstetrics version '3'
nonclinical

definitions {
  codesystem …
  valueset "Gestational age codes": …
}

evidence "Term reached (records)"
  …
define "At term": "Term reached (records)".value
```

The plan:

```
include Obstetrics version '3'

recommendation "Nitrofurantoin"
  …
  excluded when Obstetrics."At term"
```

- **R-FILE-9** `include <library> version '<version>'`, with an optional `called <name>`. It is CQL's own statement and means the same. Without `called`, the short name is the last part of the library's name, as in CQL. The version is required, although CQL lets it be left out. There is no "latest" and no range. `include` stands where `parts` does, before every other statement.
- **R-FILE-10** What a shared file defines is used as `<short name>."<name>"`, in every place where a name of that kind may stand: a condition, a code system, a value set, a citation, an event, a period, an enum. `.value` and an enum's value come after it: `Obstetrics."Term reached (records)".value`, `Obstetrics."GBS result"."Found"`.
- **R-FILE-11** The short name is one of the plan's names, so it cannot also name something else in the plan. The names inside a shared file cannot clash with the plan's or with those of another shared file. Two includes of one library are an error, even with different versions.
- **R-FILE-12** Names inside a shared file are looked up in that file only. It cannot see the plan, so it cannot read something the plan forgot to supply, and there can be no loop between them.
- **R-FILE-13 What may be in a shared file:** `codesystem`, `valueset`, `expansion`, `citation`, `evidence`, `define`, and, as their cards make them work, `enum`, `period`, `reading`, `event` and `known` (R-PACK-2). Anything else is the error `NOT_SHAREABLE`, at the statement, and it says what to do instead. It is refused even if the plan does not use it. It is never skipped.
- **R-FILE-14** **Only what the plan names takes part.** The plan gets each shared definition it names and whatever that one reads. Everything else in the file is checked for errors and then left out: it asks no question, needs no record, and does not appear in the result. An include of which nothing is used is a warning.
- **R-FILE-15** A plan cannot change a shared definition. To differ, it writes its own, with its own name (R-PACK-3). A shared file never changes how the plan's own facts are worked out.
- **R-FILE-16** A shared file is supplied as text, like a part. One that is missing is an error at the `include`. So are two supplied texts with the same library and version that differ. Supplied shared files that the plan does not include are ignored, so a caller may pass a whole folder.
- **R-FILE-17** A plan that is not `nonclinical` cannot include a shared file that is.
- **R-FILE-18** A shared file cites its own documents. They are supplied with it, so two files may each have a document called `source.txt`. Its citations are checked as the plan's are. `covers` is not allowed in it: which source lines a plan must account for is the plan's business.
- **R-FILE-19** A shared file can be checked alone, without a plan, by the same rules.

## 7. Versions, fingerprints, review and tests

**How a version is pinned.** Naming a version is not enough by itself, because someone could edit version 3 and still call it 3. Two things prevent that:

- **R-FILE-20** The compile result lists every file the plan is made of: its role (`plan`, `part` or `shared`), its name, its version if it has one, and the SHA-256 of its exact text. The list holds shared files that the plan includes, and no others.
- **R-FILE-21** One fingerprint covers that list, made with the encoding of R-ID-1 and a scheme name of its own. The order in which a caller supplies the files does not change it. A plan in one file also has its plain SHA-256, as R-APP-4 says.
- **R-FILE-22** The service that stores files refuses a different text under a name and version it already holds. The approval record holds the list of R-FILE-20 (its field "Packs" is already there for it). A plan whose list does not match its approval is not approved. *(The service does not exist yet. REVIEW section 12 lists what must be built.)*

**What a change does:**

| Change | Plans that are affected | What happens |
|---|---|---|
| Shared file version 4 is added | None | Every plan still uses the version it names |
| A plan changes `version '3'` to `'4'` | That plan | Its approval is void. Parts of the review whose fingerprint is the same are not confirmed again |
| A plan is split into parts, with no other change | That plan | Every result is the same. Its approval is void, because what was approved is the exact text (R-APP-4). No part of the review changes |

- **R-FILE-23** **A review part's fingerprint covers every definition that the outcome reads,** in the plan or in a shared file, as the program means it and not as it is spaced. R-APP-5 did not list them. Without this, a changed definition that moves none of the example patients would leave the part "unchanged", and nobody would be asked to look. In the translation trial, results alone missed 10 of 16 planted mistakes in one plan. This is a correction to REVIEW and holds for plans in one file too.
- **R-FILE-24** In the review, "why?" shows a shared rule in the same fixed English, with "from Obstetrics, version 3" beside it, and its source lines come from that file's documents. The items of REVIEW sections 8.1 and 8.2 include those from shared files, and each plan confirms them for itself.

**Names in results and answers.**

- **R-FILE-25** Outside the plan's text a shared definition is named with the library's full name, such as `Obstetrics."At term"` or `Prism.Obstetrics."At term"`, and never with a `called` name. So changing the short name changes no result, no question and no answer on file. The value set's name inside an evidence rule's identity is written the same way, so that two files may both have a value set "Codes". If a plan has a name of its own that reads exactly the same, that is `DUPLICATE_NAME`.
- **R-FILE-26** The version is not part of a question's identity. If version 4 leaves an evidence rule as it was, an answer given under version 3 still counts. If it changes the rule, the identity changes with it, as it does inside one plan (R-ID-5, R-ID-6).

**Test cases.**

- **R-FILE-27** A case names only the plan and its version, as today. The plan's version fixes its parts and its shared files. A case may expect a shared definition by its full name: `expect define Obstetrics."At term" True`. One that the plan does not reach is an error, as for any rule the program lacks (R-CASE-3).
- **R-FILE-28** When a plan names a new version of a shared file it gets a new version of its own, so its cases are changed to that version and run again. That is how the author sees what the new file does.

## 8. Growth plan

### 8.1 What comes next

Each step is taken when two plans hold a copy of the same thing. Until then one plan cannot show what is truly shared (IMPROVE 8.2). The order after step 1 is a recommendation. *(Judgement)*

| Step | What can be shared | Example | What it needs |
|---|---|---|---|
| 0. First version | Definitions (R-FILE-13) | What counts as a penicillin allergy | P6.26 to P6.30 |
| **1. Recommendations** | A recommendation, with its conditions and citations | "Check for a penicillin allergy" in the UTI and strep plans | **A line in the plan that names each one it takes**, such as `use recommendation Allergies."Check for a penicillin allergy"`. An include alone never adds one. Rules for `overrides` and `only one` between files. Each becomes an outcome part in every plan's review. **For the owner:** may a plan add its own stop to a shared recommendation, or must it write its own? |
| 2. Findings | A finding, with its label | "High risk pregnancy" | The same line as step 1. Small, and may go with it |
| 3. Shared files that use shared files | `include` inside a shared file | Obstetrics uses Allergies | The plan must still show every file. Two shared files that name different versions of a third must be an error that the plan settles |
| 4. Test patients | Cases that come with a shared file | Six patients for "At term" | A way to run a case against a shared file with no plan. Then every plan that includes the file can run them |
| 5. Review once, use often | A clinician's confirmation of a shared definition | "At term" confirmed once for five plans | A review of a file that has no outcomes of its own. **For the owner:** whether a plan's approver may rely on somebody else's confirmation |
| 6. Routes | A group of steps | "Work-up for a positive culture" | Care-plan shapes that compile (SHAPE), and how a plan enters and leaves a shared group |
| 7. Defaults for a field of medicine | A set of choices, such as how long an answer holds | Obstetrics clinics let an answer hold for the pregnancy | The plan names the set, and the result shows that it applied. R-PACK-3 forbids a setting that changes a plan quietly, so this needs the owner again |

`applicability` is never shared: it says who a plan is for. `undecided` is not shared either, because a shared file that plans rely on should be finished.

### 8.2 What the first version must do so that growth never changes a plan

- **R-GROW-1** **Exact version, exact text.** R-FILE-9 and R-FILE-20 to R-FILE-22. A plan never picks up anything new by itself.
- **R-GROW-2** **Nothing acts by being present.** Each new kind that could act on a patient needs a line in the plan that names it (R-FILE-14). Adding a kind to the language therefore adds nothing to a plan that lacks the line.
- **R-GROW-3** **Refused, never skipped.** What cannot be shared yet is an error (R-FILE-13). If it were skipped, allowing it later would bring it to life in plans that already include the file.
- **R-GROW-4** **One table of what can be shared.** One place in the code says for every kind of statement whether it may be shared, and a new kind that is not in the table does not compile. So each step is a deliberate change of one row, and nobody can forget to decide.
- **R-GROW-5** **Names stay apart.** A new name in a shared file can never clash with a plan (R-FILE-11).
- **R-GROW-6** **Old plans are the test.** P6.30 keeps one plan in parts that uses two shared files, with its cases, its results and its fingerprint. Every later step must leave all of them as they are. A step that cannot is a new number after `ppl`.

## 9. What this needs outside the library

None of it is built, and the services stay as they are until the rebuild.

- A store for files that refuses a changed text under an old version (R-FILE-22).
- Submitting a plan as a set of files, and showing which shared files it used. This waits for the owner's answer on the submit and test screens.
- "Which plans use this file?", so that an author of a shared file can tell others that there is a new version.

## 10. Effect on other documents

| Document | Change |
|---|---|
| SPEC 6.2 | `include` is no longer left out |
| SPEC 5.2, R-LANG-18 | "one section" means one for the whole plan, and one in each shared file |
| IMPROVE 8.2 | The details of R-PACK-1 to R-PACK-4 are here. It said to wait for a second field of medicine; the owner asked for it now |
| REVIEW 11.1, 11.2 | The program is a list of files. R-APP-5 gains the definitions that the outcome reads (R-FILE-23) |
| PREG, the paragraph "Sharing" | A named timeframe can be shared once P6.28 and the cards for `period` are built |

## 11. Calls made by the writer

1. The main file lists its parts, and both sides are checked (R-FILE-1, R-FILE-5).
2. `parts` and `include` only in the main file, before everything else (R-FILE-2, R-FILE-9).
3. One `definitions` section for the whole plan, to keep the owner's decision. Allowing one in each part later would change no plan.
4. Names in results use the library's full name (R-FILE-25).
5. 64 files and 1,048,576 bytes (R-FILE-8).
6. Undecided items are refused in a shared file (section 8.1).
