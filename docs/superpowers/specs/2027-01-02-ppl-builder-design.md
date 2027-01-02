# The care plan builder: design

**Status: waits for the owner's approval.** Nothing is built before. Short name: BUILD. Rules: R-BLD-1 to R-BLD-24.

It continues section 10 of [SUBMIT](2027-01-01-ppl-submit-and-test-design.md): stage 2, after submitting and testing.

## 1. What it is for

A care plan author who does not know PPL, or does not want to type it, makes and changes a care plan with forms. Prism writes the PPL file in the background. The author ends with the same file that anyone else submits, and the same pages read, test and compare it.

**It works if** an author can take a source document of a page or two, make a plan from it, try made-up patients and submit it, without writing PPL and without asking a developer.

**Goals**

- Build a plan from an empty page, or open a submitted plan and change it.
- Show at every moment what is missing, what is undecided and what each part rests on.
- Show what a change does to the test patients, soon after it is made.

**Not goals:** AI drafting (owner, 2027-01-01). A second file format. Forms for the whole language at once. Plans in several files, until P6.26 to P6.30 are finished. Approval and publication.

**It fails if** it hides a part of a plan, changes something the author did not touch, or makes a clinical choice for the author without showing it.

## 2. Decided by the owner

| Question | Answer |
|---|---|
| Who writes the plan | The author. No AI drafting |
| Outline or drawn diagram | Outline. A diagram may come later, for viewing only |
| Codes of a new fact | May be left open. The plan can be saved and the rest tested. It cannot be published |
| An unfinished plan | Is a draft, saved on the server |
| How much has a form at first | The common parts. The rest is edited in the outline as PPL text |
| Sign-in | Comes later and shapes nothing here |

## 3. Ways to build it

| | Good | Weak |
|---|---|---|
| A. The page keeps its own model of the plan and writes the whole file each time | Simple forms | Loses comments and layout. What the model does not know disappears. CDS Connect and Home Assistant had these faults (SUBMIT, findings) |
| B. The page changes the text by itself | No work for the service | The page needs to know the grammar, so there would be two readers of PPL |
| **C. The text is the plan. The language library makes each change in it, and reads it again** | Nothing is lost. One reader of PPL. The editor and the forms can be used in turn | The library needs the additions of section 7 |

**C is chosen.** It follows from R-SUB-21 to R-SUB-23, which the owner has accepted.

## 4. The screen

Left, the outline. Right, the form of the chosen line beside its source text. On a phone one is above the other.

```
Knee pain after a fall   version 0.4, draft, saved 14:02          [Check and submit]
3 things are open · 2 source lines are used by nothing · tests: 1 result changed
-----------------------------------------------------------------------------------
 Who it is for                       |  Fact: Has an open wound
   Everyone                          |  What it means   The skin over the knee is broken
 Facts                               |  Codes           (open: not chosen yet)  [Add codes]
   Cannot put weight on it           |  Question        Is there an open wound at the knee?
 > Has an open wound        open     |  Source          lines 4 to 4  [Change]
   Swelling came within hours        |
 Routes                              |  4  If the patient cannot put weight on the
   After a fall                      |     knee, or the wound is open, arrange a
     Needs a same-day review         |     same-day review.
       > Same-day review             |
 Recommendations                     |  Used by: Needs a same-day review
   Same-day review                   |  [Show the PPL text]   [Remove]
```

- **R-BLD-1 The outline holds everything.** Every statement of the file is a line of the outline, in one of these parts: who the plan is for; facts; rules; routes; recommendations; findings; open questions; source documents; other. Nothing in the file is without a line. Something the builder does not know goes under "other", with its PPL text.
- **R-BLD-2** The steps of a route are indented in their real order. A recommendation that several routes reach is written once. Each route shows a link to it, and the recommendation lists the routes that lead to it.
- **R-BLD-3** Each line says when something is open, has a mistake or has no source. Choosing it opens its form.
- **R-BLD-4** Comments stand in the outline, at the statement they come before, and can be edited there.
- **R-BLD-5** The PPL text of a line is one click away, and so is the whole file. Text typed there and a form have the same effect.
- **R-BLD-6** The outline and the forms work with the keyboard alone, and on a phone.

## 5. Forms

### 5.1 In the first version

| Form | The author gives | The builder writes |
|---|---|---|
| The plan | Name, version, a note | The first lines |
| Source document | A text file | Nothing yet. It is kept with the draft |
| Source of a rule | Marks lines in the document | A `citation` with the file, its fingerprint, the lines and the quotes, and `cites` at the rule |
| Who it is for | A condition, or everyone | `applicability` |
| Fact | A name, what it means, its codes, the question for the provider, where it may come from | Its codes, `evidence` and `define` |
| Rule with a name | A condition | `define` |
| Recommendation | What is advised, when, what it needs, when it must not be given, strength if PPL can hold it, who reviews it | `recommendation` |
| Route | A start, steps with their conditions, stops, and the recommendations at their ends | `root`, `step`, `stop when`, `recommend`, `group` |
| Open question | What is not decided, in words | `undecided` |

**Shown as PPL text at first:** everything else, such as timeframes, readings, findings, choices of `one of`, and what happens when records disagree. Each gets a form in a later slice. What the compiler itself refuses today has no form before it works there, and the library's own list says which that is.

### 5.2 Rules for the forms

- **R-BLD-7 Conditions** are built from facts and rules with "all of these", "any of these" and "not". A group may stand in a group. A condition that the form cannot show is shown as PPL text in the same place.
- **R-BLD-8 A new plan has no silent answers.** It starts with who it is for as an open question. An empty field is an open question or a visible mistake, never an assumed "none" or "everyone".
- **R-BLD-9 Flexibility first.** Every setting that the language leaves to the plan can be seen and changed in the form: which kinds of record count, this visit or any visit, which answers exist. A setting that the builder fills in is written in the file in full, and is marked "filled in by Prism" until the author has looked at it in this session.
- **R-BLD-10** No form knows a condition, a drug or a question by name. Lists, such as the types of record, come from the library.
- **R-BLD-11 A fact without codes** is written as evidence that is undecided, with its meaning as the explanation. *(Verified on 2027-01-02: such a plan can be previewed, and the item blocks publication.)* It is never written as `codes none`, because that would count every patient as having no such record. PPL has no place for the question and the other settings until the codes are there, so the form asks for them together with the codes.
- **R-BLD-12** Codes are typed or pasted, with the name of their code system. The builder does not say whether a code is the right one. Looking codes up in a terminology server comes later.
- **R-BLD-13 Renaming** changes the name everywhere in the plan at once. Test patients that name it are listed, because they must be changed too.
- **R-BLD-14 Removing** something that is in use is refused, with links to what uses it. Removing a fact removes its codes, its evidence and its rule together, if nothing else uses them.
- **R-BLD-15** Names that the builder makes, such as "Has an open wound (records)", are visible and can be changed.

### 5.3 From the source document

- **R-BLD-16** An author may start from the document: mark lines, then choose "make a fact", "make a recommendation" or "add to the chosen rule". The source fills itself in. Starting from an empty form is always possible as well.
- **R-BLD-17** Lines that nothing uses stay marked, as on the plan page. An author can say that lines hold no rule, with a reason, once PPL can use that (`covers`).

## 6. Drafts, mistakes and tests

- **R-BLD-18** A draft has a name, one PPL text, its source documents and the submission it came from, if any. Every change is saved on the server at once. The page says "saved", or that saving failed and that the change is not kept.
- **R-BLD-19** If a draft was changed in another window or by somebody else, the later save is refused. The page shows that text and offers to keep the author's own text as another draft. Nothing is overwritten in silence.
- **R-BLD-20** Undo and redo work for as long as the page is open. Submissions are the lasting history.
- **R-BLD-21** A draft may have mistakes. A statement with a mistake in its writing is shown as PPL text with the message, and the rest of the outline stays usable.
- **R-BLD-22** "Check and submit" is the submit page of stage 1 with the files filled in. A draft becomes a submission by the same checks, and it stays as a draft.
- **R-BLD-23 What a change does.** After each change that leaves a readable plan, the test patients of the submission it came from are run on the draft. The page says for how many the result differs, and opens the comparison of stage 1. For a new plan, patients can be tried on the draft in the form of stage 1.
- The page repeats the sentence about made-up patients wherever a patient is entered.

## 7. What the language library must gain

| Needed | Today (Verified on 2027-01-02) |
|---|---|
| **Changes to a text**: set a clause, add, remove, move and rename a statement. Everything else stays as it was, to the character | Every part has its place in the text. 931 changes of quoted text worked in a trial. Adding, removing, moving and renaming were not tried |
| **Comments** with the statement that they come before | The reader keeps them apart and gives them to nobody |
| **A tree for the sound statements** when another has a mistake | The parser reads each statement by itself, but gives no tree when one fails |
| **The parts of each statement for a form**, conditions included | In the tree, which is not exported |
| **A list of record types, sources and policies** to choose from | In the library, not exported as one list |
| **A check that fails** when the language has a statement or clause that is neither in a form nor listed as shown in text | Missing |

- **R-BLD-24** After each change the library reads the new text and compares: the changed part is what was asked, and every other statement is the same as before. If not, the change is refused and the draft stays as it was.

The grammar does not change. Where a form would be better with a new word in the language, such as keeping the question of a fact whose codes are open, that is proposed to the thread that owns the language.

## 8. The service

`ppl-service` gains one table, `draft` (the texts, a running number for R-BLD-19, the submission it came from, times), and the operations `drafts`, `draft`, `newDraft`, `changeDraft` and `removeDraft`. `changeDraft` takes one change, or a whole text from the PPL view. It runs in the same worker, with the same limits as a check. Drafts count toward the limits of R-SUB-25. Only the newest text of a draft is kept.

## 9. Build order

Each slice can be used by itself and is reviewed before the next one builds on it.

| # | Slice | Result |
|---|---|---|
| B1 | Library: comments, a tree for the sound statements, the parts of a statement | Nothing visible |
| B2 | Library: changes to a text, with R-BLD-24 | Nothing visible |
| B3 | Drafts, and the outline with editing as PPL text | An author can write and keep a draft on the site |
| B4 | Forms: the plan, source documents, sources, open questions | |
| B5 | Forms: facts, rules with names, conditions | |
| B6 | Forms: recommendations, who it is for | **A plan without routes can be built with forms only** |
| B7 | Routes | |
| B8 | What a change does to the test patients | |
| later | Forms for timeframes, readings, findings, disagreement and the rest, as each works in the language | |

They follow the review findings on stage 1 and slices 5a to 5c of SUBMIT.

**What limits it.** The builder can only offer what PPL can do. Today the only action is education, and limits on numbers and dates are refused. So a first plan made with it is a plan of yes-or-no facts and advice. The language work on numbers, gestational age and medications brings the rest, and the forms follow it.

## 10. Tests

- For every example plan of the library: open it and save it without a change gives the same text, to the character. Every statement is in the outline once.
- For every kind of change, on every example plan: the changed part is right, everything else is the same, comments included, and the plan still compiles if it did before.
- Two browser tests: build the knee plan from its source document with forms only, and get the same results for all its test patients as the submitted knee plan; open a plan that has parts without a form, change something else, and find those parts unchanged.
- After B6, two or three authors try it. What they cannot do decides which form comes next.

## 11. Choices made by the writer

Each can be changed.

1. Plain words on the forms, with the PPL text one click away.
2. Every change is saved at once. There is no save button for a draft.
3. A draft keeps one text, and undo ends when the page closes. Submissions are the history.
4. Removing something that is in use is refused. The builder does not offer to remove what uses it too.
5. Conditions are made from pick lists. Typing one as text is always possible.
6. Starting from the source document and starting from an empty form are both there.
7. Codes are typed or pasted at first. There is no search.
8. Settings that Prism fills in are marked until the author has looked at them.
