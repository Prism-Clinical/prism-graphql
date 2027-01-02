# The care plan builder: design

**Status: approved by the owner on 2027-01-02, on the condition of a review by somebody new to it.** [That review](https://claude.ai/artifact/NRmsj8ZBNS1FasxFi2aefE) says: safe to build after thirteen fixes. All thirteen are in this text, and section 12 says where. The reviewer checked the first seven again on the same day: the first step can start. Short name: BUILD. Rules: R-BLD-1 to R-BLD-45.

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

- **R-BLD-1 The outline holds everything.** Every statement of the file is a line of the outline, in one of these parts: who the plan is for; facts; rules; routes; recommendations; findings; open questions; source documents; other. Nothing in the file is without a line. Something the builder does not know goes under "other", with its PPL text. Inside a line, R-BLD-25 holds.
- **R-BLD-2** The steps of a route are indented in their real order. A recommendation that several routes reach is written once. Each route shows a link to it, and the recommendation lists the routes that lead to it.
- **R-BLD-3** Each line says when something is open, has a mistake or has no source. Choosing it opens its form.
- **R-BLD-4** Comments stand in the outline, at the statement they come before, and can be edited there.
- **R-BLD-5** The PPL text of a line is one click away, and so is the whole file. Text typed there and a form have the same effect, within R-BLD-24 and R-BLD-29.
- **R-BLD-6** The outline and the forms work with the keyboard alone, and on a phone.
- **R-BLD-25 A form holds everything too.** A form shows each clause of its statement. A clause that it has no field for, and a comment inside the statement, stand in the form as PPL text, and can be edited or removed there. The line of the outline then says "has a part without a form". *(Tried: with `overrides "Same-day review"` in the walking aid sheet, a patient who cannot put weight on the knee and uses an aid no longer gets the same-day review. A form that left the clause out would hide that.)*
  **A form also names what other parts do to it**, such as "Withheld when the walking aid sheet is offered", with a link to the part that does it.
- **R-BLD-26 A finding** says in its line that it is shown to every patient, also to those the plan is not for. *(Tried: "who it is for" limits recommendations only.)*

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

**Shown as PPL text at first:** everything else that PPL can do today, such as findings and `overrides`. Each gets a form in a later slice.

- **R-BLD-27 Not available yet.** Some parts can be written in PPL, but have no effect yet, and one of them stops the whole plan from being tested and submitted. *(Tried for `settles`.)* Today these are timeframes, readings and their limits, `one of` and others. What an answer settles (`settles`) works only under version `'1'` of the policy *(tried)*, so the form offers it only there. The library keeps the list. Such a line says "not available in the language yet, and stops the plan from being tested". Nothing offers to add one.

### 5.2 Rules for the forms

- **R-BLD-7 Conditions** are built from facts and rules with "all of these", "any of these" and "not". A group may stand in a group. A condition that the form cannot show is shown as PPL text in the same place.
- **R-BLD-8 A new plan has no silent answers.** It starts with who it is for as an open question. So do what a recommendation needs and what rules it out (`requires undecided list`, `excluded when undecided list`). "Nothing" is an answer that the author chooses with one click. While what rules a recommendation out is open, PPL refuses a plan in which another one overrides it *(read in `lower-routes.ts`)*, and the page shows that message at both. An empty field is an open question or a visible mistake, never an assumed "none" or "everyone".
- **R-BLD-9 Flexibility first.** Every setting that is written in the file is seen in the form, in plain words, and can be changed wherever the language allows. Section 5.4 lists them. Where the language has one choice so far, the form shows it and says so.
- **R-BLD-30 Filled in by Prism.** A setting that the builder fills in is marked until the author changes it or presses "These are right". The marks are kept with the draft, also for another day and another author. "Check and submit" lists what is still marked. It does not stop the author. What came with a submitted plan is not marked.
- **R-BLD-10** No form knows a condition, a drug or a question by name. Lists, such as the types of record, come from the library.
- **R-BLD-11 A fact without codes** is written as evidence that is undecided. Its explanation holds what the fact means and the question for the provider, so both are in the file. *(Tried: PPL accepts it, and the item blocks publication.)* It is never written as `codes none`, because that would count every patient as having no such record. PPL has no place for the other settings until the codes are there. The form shows them all the same, and the draft keeps them. Taking the codes off a finished fact keeps its question and settings in the same way. Only the draft has them: a submitted file with an open fact has its meaning and question, and the page says so before submitting.
- **R-BLD-31 What an open fact stops.** The page names each recommendation, finding and rule that has no result yet, and the open item that is the reason. A result that was not compared is never counted under "no result changed". *(Tried: with the wound's codes open, the same-day review and the advice sheet have no result for any patient, not even for one who cannot put weight on the knee. A better answer is built in the language and stays off until P6.8. The page shows what the library says, so it follows by itself.)*
- **R-BLD-12** Codes are typed or pasted. The code system is chosen from a list with its exact address, such as `http://snomed.info/sct` for SNOMED CT. The list comes from the library. Another one can be typed. It then carries a visible note: "Not on the list. Records match only if they carry exactly this address." Beside the codes and beside the test results stands: "Test patients use the codes of this plan, so a passing test does not show that real records will match." *(Tried: with another name for the system, every fact stays Unknown.)* The builder does not say whether a code is the right one. Looking codes up in a terminology server comes later.
- **R-BLD-32 When it is one fact.** A fact on the screen is a code list, an `evidence` and a `define`. They are one line only if the `define` is exactly the value of that evidence and nothing more. Otherwise each is a line of its own, and a `define` with `not` is shown as the rule that it is. The form always says which answer counts as yes and which as no, because a plan can turn them round. *(Tried: with `not`, a patient whose wound was denied gets a same-day review.)*
- **R-BLD-33 Shared code lists.** If other facts use the same code list, the form names them. A change of the codes then asks: for all of them, or for this fact only, which makes a copy. *(Tried: with a shared list, one "yes" made both facts yes.)* The copy gets an identifier of its own, because PPL refuses two lists with one identifier *(tried)*. Two names can also share one `evidence` *(tried: it compiles)*. That is treated in the same way: the form names the others, and asks whether a change is for all of them. In the outline, a part that is in several facts is a line of its own, marked "shared by 3 facts", and each of these facts links to it. So every statement is in the outline once.
- **R-BLD-34 Several codes and a question.** PPL refuses a question about a fact with two codes or more. *(Tried.)* The [language card](../plans/2027-01-02-ppl-builder-language-card.md) changes that, and should be ready before B5. If it is not, the form says so beside the field, and the author chooses: leave the question out, or keep one code. A question also needs "a clinician's record counts", and the form says that when it is taken off.
- **R-BLD-13 Renaming** changes the name everywhere in the plan at once. Test patients that name it are listed, because they must be changed too.
- **R-BLD-14 Removing** something that is in use is warned about, and not refused. The page names the lines that use it, with links, and says that they will have a mistake. The author can still remove it. Removing a fact removes its codes, its evidence and its rule together, if nothing else uses them. While any part of the plan has a mistake, the page never says "nothing uses this". It says: "It cannot be told whether something uses this until the mistakes are put right." The author can still remove it after that notice. It can't be told either when the plan is in several files, or when two lines have one name, also without any mistake. The page then gives that reason, in the words of card B3b.3. The reason for the first notice is that not only an unreadable part can hide a use: a part that can be read leaves out some names too, such as those of a clause that is there twice.
- **R-BLD-15** Names that the builder makes, such as "Has an open wound (records)", are visible and can be changed.

- **R-BLD-35 Wording of the conditions.** A word that hides "not known" is never used. Groups are always written with brackets.

| PPL | The form says |
|---|---|
| `indicated when` | Offered when … is yes |
| `requires A, B` | Needed first, all of these: … If one is no, it is not offered. If one is not known, the result stays open |
| `excluded when A, B` | Ruled out by any of these: … If one is yes, it is withheld. If none is yes and one is not known, the result stays open |

### 5.3 From the source document

- **R-BLD-16** An author may start from the document: mark lines, then choose "make a fact", "make a recommendation" or "add to the chosen rule". The source fills itself in. Starting from an empty form is always possible as well.
- **R-BLD-17** Lines that nothing uses stay marked, as on the plan page. An author can say that lines hold no rule, with a reason, once PPL can use that (`covers`).
- **R-BLD-36 A new version of a document.** With a changed document, every source from it is a mistake. *(Tried: five of five in the knee plan.)* So the author can choose "new version of this document". The builder looks for each quote in it. A quote that stands there exactly once gets its new lines and the new fingerprint. A quote that is gone, changed or stands there more than once is listed, and the author marks its lines again or removes the source. Until then that source stays a visible mistake. The rules that rest on a listed quote are named, because they may need to change too.

### 5.4 Every setting of a fact and a recommendation

"Filled in" is what a new one starts with, marked as R-BLD-30 says.

| Setting | The form says | Filled in | Other choices today |
|---|---|---|---|
| `direction` | This is advised | yes | none: advising against is not available yet |
| `strength` | The source does not state a strength | yes | none: the source's own words are not available yet |
| `requires` | What is needed first | open question | nothing, or conditions |
| `excluded when` | What rules it out | open question | nothing, or conditions |
| `safety` | **This plan makes no safety checks for this.** | yes | an open question |
| `review` | A clinician reviews it | yes | none: together with the patient is not available yet |
| `records` | The type of record that counts | yes | one type so far |
| `sources` | Where a record may come from, and whether the provider's answer counts | no | what the library lists |
| `admit` | From this episode; from this visit or any; written by a clinician, reported by the patient | yes | this visit or any, and who it comes from. Another episode is not available yet |
| `established`, `refuted` | This answer counts as yes, this one as no | yes | turned round, or the answer "Indeterminate" for one of them |
| `corrections` | How a corrected record is treated | yes | one so far |
| `policy` | How records become yes, no or not known | yes | two versions. Under the second, a question must say what its answer settles (`settles`), and `use agreed` can be written |

The table is what the library says today. The form takes the choices from the library (section 7), so a choice appears when the language gains it. **If the plan does not list the source for answers, the provider's answer does not count, and the form says so beside the question.** *(Tried by the reviewer: without `s-assess` the answer is accepted and recorded, the fact stays not known, and the same question stays open.)*

## 6. Drafts, mistakes and tests

- **R-BLD-18** A draft has a name, a list of files and the submission it came from, if any. Each file is a PPL text, a source document or test patients, and each change names its file. Beside the files it keeps only the marks of R-BLD-30 and the waiting settings of R-BLD-11. Both are kept with each earlier text too, so that going back brings back the ones that belong to it. Every change is saved on the server at once. The page says "saved", or that saving failed. Text that is not saved stays in the author's browser, and is offered when the draft is opened there again. It is never put back by itself.
- **R-BLD-19** If a draft was changed in another window or by somebody else, the later save is refused. The page shows that text and offers to keep the author's own text as another draft. Nothing is overwritten in silence.
- **R-BLD-37 Several PPL files** in one plan work when P6.26 to P6.30 are finished. Until then a draft holds one, and opening a plan with more says: "This plan has several PPL files. The builder can't open it yet." Nothing is opened in part.
- **R-BLD-20** Undo and redo work for as long as the page is open. The server also keeps the earlier texts of a draft: the newest 200, and the last one of each hour. An author can look at them and go back to one, which is a change like any other. Removing a draft removes them too.
- **R-BLD-21** A draft may have mistakes. A statement with a mistake in its writing is shown as PPL text with the message, and the rest of the outline stays usable.
- **R-BLD-39 Every mistake is shown, once.** The page takes the mistakes from each part and from the whole text, because neither list is complete. When one part cannot be read, the list of the whole text leaves out a missing clause in another part. Each part has all of its own. The same mistake (code, place and message) is shown once. A part whose words can be read keeps its kind and its form, also with a mistake, so the form shows that mistake. Only a part whose words cannot be read is shown as broken text.
- **R-BLD-40 Mistakes that are in no line** stand at the top of the page, each with a link to its place in the whole text: those of the definitions section itself, and a closing brace that is left over. A mistake of the whole text that stands in the text of a line is shown at that line. The number of mistakes at the top counts these and those of the lines, each once. A mistake that two lines share is shown in both and counted once.
- **R-BLD-41 The text of a broken line** reaches from its first word to its last, and further to the end of each mistake of its own that stands after it with only white space between, and before the next line's first word. One that stands behind a comment is shown below the field, as in R-BLD-48. So a stray character after the last word is in the text field and goes when the author deletes it. *(Tried: the library counts that character among the mistakes of the part, and leaves it out of its span. Replacing only the span leaves it behind, and the part stays broken.)* This goes for the line of the plan too, where a stray character before the first rule is found.
- **R-BLD-42 Lines that disappear.** When a line that was in the last readable outline is gone, the page names it: "Not a line of its own: Same-day review. If it should be one, look at the line that cannot be read." It says the same when a line that cannot be read holds a first word that is no word of the language, followed by a name that no line has. So an author who opens the draft later sees it too. *(Tried: with `recomendation` for `recommendation`, the recommendation becomes a part of the rule before it, and only that rule looks wrong.)* This can happen only in the whole text. In the text of one line it is refused by R-BLD-24.
- **R-BLD-43 Comments stay.** Removing or moving a line never takes a comment with it in silence. The page shows the comments that stand before the line and asks for each: with it, or left. A comment at the end of the definitions stands, in the outline, before the next line outside them, because nothing in the text says what it belongs to.
- **R-BLD-44 A line in the wrong place.** An `include` or `parts` line that stands below a statement is a line of its own under "other", with its text and the message that says where it belongs. It has no form. The page doesn't call it unreadable.
- **R-BLD-45 A text without any line**, such as an empty one or one that holds only a comment, says "There is no line of a plan in this text yet", with its mistakes, and shows the whole text. A text without its first lines keeps its outline. It gets a line of the plan, which says that they are missing.
- **R-BLD-46 What was not checked is said.** While a line has a mistake in its writing, the library looks at names, sources and parts that are not available yet in no line at all. *(Tried: a wrong name in one line is not reported while another line cannot be read.)* The page then says: "Not everything is checked yet."
  With more than 100 mistakes, one that is in no line can be missing, and the page says that too.
- **R-BLD-47 An outline older than the text.** As soon as the text differs from the saved one, the page says that the outline is that of the text before. A line then leads to the place where its words stand in the newer text. If they are not there exactly once, the page says so and goes nowhere. After going to a line, the caret is in sight.
- **R-BLD-48 A stray character after the definitions.** One that stands behind the closing brace of the definitions belongs to the last definition, so the text of that line reaches over the brace. Replacing that text would take the brace out, and R-BLD-24 would refuse it. So the text field of such a line ends before the brace. The stray character is shown below it, with a button that takes out only that character. The same goes for words behind the brace, and for a second brace.
- **R-BLD-28 When no outline can be made**, as after a comment that is never closed, the page says where the mistake is and shows the whole text with that line marked, and the last good outline, marked as old and not to be edited.
- **R-BLD-29 Typed and pasted text.** In a form, a line break is written as `\n` in a text and becomes a space in a name. An unusual space becomes a plain space. Any other character that a reader cannot see is written as its escape and shown. In a name it is taken out, because PPL refuses such an escape there. A quote from a source is never changed: such characters in it are written as escapes, so it still matches the document. *(Tried: PPL refuses the bare character, accepts the escape, and the quote matches.)* In the PPL text, such a character is a mistake with its line, and the page offers to clean the text. An unusual space then becomes a plain one, any other such character between words or in a name is taken out, and in a text it becomes its escape. A space in its place could cut a word in two. In a quote every one becomes its escape.
- **R-BLD-22** "Check and submit" is the submit page of stage 1 with the files filled in. A draft becomes a submission by the same checks, and it stays as a draft.
- **R-BLD-23 What a change does.** After each change that leaves a readable plan, the test patients of the draft are run on it. They are those of the submission it came from, and those the author has kept with the draft. Made-up patients are described in the form of stage 1. The page says for how many the result differs and which results could not be compared (R-BLD-31), and opens the comparison of stage 1. A new plan compares with the text before the change.
- **R-BLD-38** A draft without test patients says "no test patients, so nothing shows what a change does", and not "no result changed".
- The page repeats the sentence about made-up patients wherever a patient is entered.

## 7. What the language library must gain

| Needed | Today (Verified on 2027-01-02) |
|---|---|
| **Changes to a text**: set a clause, add, remove, move and rename a statement. Everything else stays as it was, to the character | Every part has its place in the text. 931 changes of quoted text worked in a trial. Adding, removing, moving and renaming were not tried |
| **Comments** with the statement that they come before | The reader keeps them apart and gives them to nobody |
| **A tree for the sound statements** when another has a mistake | The parser reads each statement by itself, but gives no tree when one fails |
| **The parts of each statement for a form**, conditions included | In the tree, which is not exported |
| **A list of every choice** in section 5.4, of the common code systems with their addresses, and of what is not available yet | The refused forms are one list, not exported. The rest is in several places, and the code systems are missing |
| **Quotes found again** in a new version of a document (R-BLD-36) | Missing |
| **Several codes and a question** (R-BLD-34) | Refused. A card of its own, for the language thread |
| **A check that fails** when the language has a statement or clause that is neither in a form nor listed as shown in text | Missing |

- **R-BLD-24** After each change the library reads the new text and compares: the changed part is what was asked, and every other statement **and every other comment** is the same as before, to the character. If not, the change is refused and the draft stays as it was.
  - Every other part must also still be read as before: in the same place, and without a new mistake. *(Tried: one stray `}` in a definition leaves the text of every other part as it was, and breaks all definitions after it.)*
  - It holds for a form and for PPL text typed into one part. The refusal names the parts that the typed text reaches, and the author's text stays in the field. *(Tried: a note that starts with `/*` and is closed by a later comment made a whole recommendation disappear, and the plan still compiled.)*
  - Typed text with a mistake inside its own part is saved (R-BLD-21), if all the rest is the same.
  - Text typed into one part stays one part. To add another, "Add" is used. **A part that could not be read** may become several, because it often is several: a mistyped first word joins a statement to the one before it. Every other part and comment must still be the same, and the page says how many lines there are now.
  - When the whole file is edited, any change may be meant. So it is saved, and the page lists which parts are gone, new and changed, with undo beside it.

The grammar does not change. Where a form would be better with a new word in the language, such as keeping the question of a fact whose codes are open, that is proposed to the thread that owns the language.

## 8. The service

`ppl-service` gains three tables: `draft` (its name and the submission it came from), `draft_change` (each text that is kept, with a running number for R-BLD-19 and its time) and `draft_file` (the draft, the running number from which it holds, the file's name, its kind and its text). The marks and waiting settings are kept in the same way, as one more file that is never submitted. So each earlier text is kept once, and a document of a megabyte is not copied with each change. The operations are `drafts`, `draft`, `newDraft`, `changeDraft`, `earlierDrafts` and `removeDraft`. `changeDraft` takes the name of a file and its whole text. A change of one line is first made by a query of its own, which reads the saved text in the same worker, with the same limits as a check, and gives back the whole new text. The page then saves that like any other text. So undo, unsaved text and the conflict of two windows work in one way for both. Drafts and their earlier texts have as much room as R-SUB-25 gives submissions, and apart from it, so that full drafts never keep a plan from being submitted.

## 9. Build order

Each slice can be used by itself and is reviewed before the next one builds on it.

| # | Slice | Result |
|---|---|---|
| B1 | Library: comments, a tree for the sound statements, the parts of a statement with every clause (R-BLD-25), when it is one fact (R-BLD-32), the lists of choices | Nothing visible |
| B2 | Library: changes to a text in a named file, with R-BLD-24 and R-BLD-29 | Nothing visible |
| B3a | Drafts as a list of files, with their earlier texts, edited as whole PPL text (R-BLD-18 to R-BLD-20, 22, 37). Needs nothing of B1 or B2. **Built and reviewed on 2027-01-02, live since 12:21 UTC that day** ([plan](../plans/2027-01-02-ppl-builder-b3a-drafts.md)) | An author can write and keep a draft on the site |
| B3b | The outline, with each part edited as PPL text (R-BLD-1 to R-BLD-6, 21, 25, 26 to 28, 39 to 45). **Partly built**, as far as B1.1 allows: the outline is shown and leads to the place in the whole text, where the editing still is (`feat/ppl-outline`, `feat/care-plan-outline`, reviewed, live since 2027-01-02, [go-live steps](../plans/2027-01-02-ppl-outline-go-live.md)). One line for one fact waits for B1.4. What uses a line waits for B1.3, and the text of one line can be edited after B2 | The plan can be read and changed part by part |
| B4 | Forms: the plan, source documents and their new versions (R-BLD-36), sources, open questions | |
| B5 | Forms: facts, rules with names, conditions (R-BLD-11, 12, 30 to 35). The language card comes first | |
| B6 | Forms: recommendations, who it is for (section 5.4) | **A plan without routes can be built with forms only** |
| B7 | Routes | |
| B8 | What a change does to the test patients, and test patients kept with a draft | |
| later | Forms for timeframes, readings, findings, disagreement and the rest, as each works in the language | |

**For whoever writes the cards of B4 to B6.** Some forms that are not available yet are on no list of B1.5, such as `strength 'strong'`, a limit in a condition, and a name from a shared file. Only the compiler reports them, and only while every part of the plan can be read. So a form does not take "not on the list" for "available". It shows what the compiler says about the line, and while another line cannot be read it says that this one is not fully checked yet.

They follow the review findings on stage 1 and slices 5a to 5c of SUBMIT.

**What limits it.** The builder can only offer what PPL can do. Today the only action is education, and limits on numbers and dates are refused. So a first plan made with it is a plan of yes-or-no facts and advice. The language work on numbers, gestational age and medications brings the rest, and the forms follow it.

## 10. Tests

- For every example plan of the library: open it and save it without a change gives the same text, to the character. Every statement is in the outline once.
- For every kind of change, on every example plan: the changed part is right, everything else is the same, comments included, and the plan still compiles if it did before.
- A plan for each of these, opened and read: a clause without a field, a comment inside a statement, a `define` with `not`, answers turned round, a shared code list, a finding, a part that is not available yet. The screen says for each what the plan does.
- Typed into one part, each of these leaves all the rest as it was: an open comment that a later one closes, one that nothing closes, a second statement, an unusual space, a line break.
- For the knee plan with one fact open: the page names both results that it stops, and never says "no result changed".
- Two browser tests: build the knee plan from its source document with forms only, and get the same results for all its test patients as the submitted knee plan; open a plan that has parts without a form, change something else, and find those parts unchanged.
- After B6, two or three authors try it. What they cannot do decides which form comes next.

## 11. Choices made by the writer

Each can be changed.

1. Plain words on the forms, with the PPL text one click away.
2. Every change is saved at once. There is no save button for a draft.
3. Undo ends when the page closes. The newest 200 earlier texts and the last of each day stay on the server. Submissions are the history for good.
4. Removing something that is in use is warned about, and not refused. The builder does not offer to remove what uses it too.
5. Conditions are made from pick lists. Typing one as text is always possible.
6. Starting from the source document and starting from an empty form are both there.
7. Codes are typed or pasted at first. There is no search.
8. Settings that Prism fills in are marked until somebody says that they are right, and a mark does not stop a submission.
9. What a new recommendation needs and what rules it out start as open questions. One click answers "nothing".

## 12. The review of 2027-01-02

Each finding was tried again on `feat/ppl-try-patient` (0dbcad29) before it was written in. All thirteen hold, and there is none that this design disagrees with.

| # | Finding | Where |
|---|---|---|
| 1 | A form can leave out a line that changes the result | R-BLD-25 |
| 2 | A fact is several parts, which do not always belong together | R-BLD-32, R-BLD-33 |
| 3 | Typed text can swallow the next part | R-BLD-24, 28, 29 |
| 4 | Several codes and a question | R-BLD-34 and the language card |
| 5 | A wrongly named code system passes every test | R-BLD-12 |
| 6 | An open fact stops more than the page says, and loses its question | R-BLD-11, 31 |
| 7 | Settings that the author does not see | R-BLD-8, 9, 30 and section 5.4 |
| 8 | A draft holds one file | R-BLD-18, 37 |
| 9 | Older texts are lost | R-BLD-20 |
| 10 | A new version of the document | R-BLD-36 |
| 11 | Wording hides "not known" | R-BLD-35 |
| 12 | Findings are shown outside "who it is for" | R-BLD-26 |
| 13 | Parts that stop the plan from being tested | R-BLD-27 |
| – | Test patients of a new plan | R-BLD-23, 38 |

Three details differ from what the review proposes, each to keep its aim:

- **Spaces in a quote** (3) stay as they are, as escapes. A replaced space would make the quote differ from the document.
- **Editing the whole file** (3) is saved with a list of what disappeared, and is not refused, because there any change may be meant.
- **What is needed and what rules it out** (7) start as open questions and not as a marked default "none". A "none" that nobody chose is a clinical answer.

Found while checking: a comment can stand inside a statement (R-BLD-25), a plan can turn yes and no round without `not` (R-BLD-32), and a question's answer counts only if the plan lists the source for answers (section 5.4).

The second check, on the same day, closed the three details, and added a sentence each to R-BLD-18, 24, 25 and 33. It also tried what was only read before: an answer does not count without its source.

## 13. The cards of B1

B1 is cut into small cards of one behavior each, for the language side.

| Card | One behavior | Needs |
|---|---|---|
| [B1.1](../plans/2027-01-02-ppl-builder-b1-parts.md) | A plan's text is cut into its parts with their comments, also when one part is broken. **Built and reviewed** (`feat/ppl-builder-parts`, dca742c4) | nothing |
| [B1.2](../plans/2027-01-02-ppl-builder-b1-2-clauses.md) | A sound part says which clauses it has and where, so that a form can show what it has no field for (R-BLD-25). The header gets its name | B1.1 |
| [B1.3](../plans/2027-01-02-ppl-builder-b1-3-uses.md) | Every place where one part names another (R-BLD-2, 14, 25) | B1.1 |
| [B1.4](../plans/2027-01-02-ppl-builder-b1-4-facts.md) | Which parts are one fact, which answer counts as yes, and what is shared (R-BLD-32, 33) | B1.3 |
| [B1.5](../plans/2027-01-02-ppl-builder-b1-5-choices.md) | The choices for each setting, the common code systems with their addresses, and what is not available yet (section 5.4, R-BLD-12, 27) | nothing |
| [B1.6](../plans/2027-01-02-ppl-builder-b1-6-shown-as.md) | The check that fails when the language has a statement or clause that is neither in a form nor listed as shown in text | B1.2, B1.5 |

B1.2, B1.3 and B1.5 can be built at the same time, and B1.4 as soon as B1.3 is there. They share one file, `src/index.ts`, where each adds its exports.

**The name of the header** is the library's name (decided here on 2027-01-02). The line of the plan is then named like every other line, and it has its name also when the first lines can't be read.

**What the first card showed.** Each case was tried against the built library, and each has a rule:

| What an author could meet | Where | Answer |
|---|---|---|
| A stray character after a part's last word stays when the part's text is replaced | The text of one line | R-BLD-41 |
| A mistyped first word joins a statement to the one before | The whole text only | R-BLD-42, and R-BLD-24 for the text of one line |
| A mistake in the definitions section itself, or a brace that is left over, is in no part | Everywhere | R-BLD-40 |
| An `include` line that runs into the definitions: the header part looks sound, and only the whole text has the mistake | The plan | A mistake of the whole text is shown at the line in whose text it stands. Here that is the line of the plan |
| One mistake is in two parts | Everywhere | R-BLD-40 |
| A comment at the end of the definitions belongs to the next statement or to nothing | Removing, moving | R-BLD-43 |
| An `include` or `parts` line in the wrong place has no kind, like a broken part | Everywhere | R-BLD-44 |
| No words, or no header | New or cleared text | R-BLD-45 |

## 14. The cards of B2, and the next two of the outline

Each makes one kind of change in a text and leaves all the rest to the character. Each was tried against the real code of B1.

| Card | One behavior | Needs |
|---|---|---|
| [B2.1](../plans/2027-01-02-ppl-builder-b2-1-line-text.md) | What the text of a line is, and its strays (R-BLD-41, 48) | B1.1 |
| [B2.2](../plans/2027-01-02-ppl-builder-b2-2-change-text.md) | Change the text of one line, and refuse what reaches another (R-BLD-24) | B2.1 |
| [B2.3](../plans/2027-01-02-ppl-builder-b2-3-typed-text.md) | What an author types into a field, written as PPL (R-BLD-29) | nothing |
| [B2.4](../plans/2027-01-02-ppl-builder-b2-4-change-clause.md) | Change, add or remove one clause | B1.2, B2.2 |
| [B2.5](../plans/2027-01-02-ppl-builder-b2-5-add-line.md) | Add a line at the place for its kind | B2.2 |
| [B2.6](../plans/2027-01-02-ppl-builder-b2-6-remove-lines.md) | Remove lines, and keep their comments (R-BLD-43) | B2.2 |
| [B2.7](../plans/2027-01-02-ppl-builder-b2-7-what-goes.md) | What goes with a line, and what still uses it (R-BLD-14) | B1.3, B1.4 |
| [B2.8](../plans/2027-01-02-ppl-builder-b2-8-rename.md) | Rename a line everywhere (R-BLD-13) | B1.3 |
| [B2.9](../plans/2027-01-02-ppl-builder-b2-9-move-line.md) | Move a line | B2.6 |
| [B3b.2](../plans/2027-01-02-ppl-builder-b3b-2-change-line.md) | The page: change the text of one line | B2.1, B2.2, B2.3, and B2.5 for a plan without first lines |
| [B3b.3](../plans/2027-01-02-ppl-builder-b3b-3-facts.md) | The page: one line for one fact, and what uses a line | B1.2, B1.3, B1.4, B1.6, B3b.2 |

B2.1, B2.3, B2.7 and B2.8 can be built at the same time. B2.2 follows B2.1. Then B2.4, B2.5, B2.6 and B3b.2 can be built at the same time. B2.9 and B3b.3 come last. Each card of B2 has a file of its own, and they share only `src/index.ts`, where each adds one line.
