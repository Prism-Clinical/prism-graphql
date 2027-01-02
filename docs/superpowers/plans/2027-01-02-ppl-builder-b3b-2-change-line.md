# B3b.2 Change the text of one line on the page

Lane: the screens. Needs: B2.1 and B2.2, joined into `feat/ppl-outline` and `feat/care-plan-outline`, and B2.3 for one button. Frees: every form. Not beside B3b.3, because both change `Outline.tsx`.

**The behavior.** An author chooses a line in the outline and changes its text right there. The rest of the plan stays. If the typed text would reach another line, the page says which, keeps what was typed in the field, and leaves the draft as it was.

**Rules to read, and no others:** R-BLD-5, 18, 19, 20, 24, 29, 41, 47 and 48 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Service, `apps/ppl-service/src/`: create `change-line.ts`; change `jobs.ts`, `server.ts`, `operations.ts`, `outline.ts`, `run-check.ts`. Dashboard: create `src/components/care-plans/LineText.tsx`; change `Outline.tsx`, `DraftPage.tsx` and `types.ts`.

**The service**

- One new query, `changedLine(id, number, part, text, stray)`. It makes the change on the text with that number, in a worker, and gives back the whole new text or the refusal. With `stray` it takes that one out. **It saves nothing.** The page puts the new text into the draft as it does with typed text, so saving, undo, unsaved text and the conflict of two windows all work as they do today.
- A refusal comes back with the names and first lines of the parts, the words of the comments, and the messages.
- Each line of the outline gets `part`, its index in the library's list. A text without its first lines has one line more than it has parts, and `part` is null there. It also gets `strays`, with their words, and its `text` is now that of B2.1. The service's own code for the end of a broken line goes.
- A worker that needs too much memory ends with its own sentence: "This plan needs too much memory to be read, so this was stopped. Nothing was changed." Today it says "The check failed. The file was not saved."

**The page**

- The text of the chosen line is a field. It can be used only while the draft is saved and the outline is that of this text. Otherwise it waits, and says so when that takes longer than a second. So text that was changed elsewhere can't be overwritten, and a line is found by its place and not by its words.
- A change is made when the author stops typing, as in the whole text. While the answer is on its way, the author can go on. If the whole text was changed in the meantime, the answer is thrown away and the change is asked for again with the new number.
- After a change the page stays at the same place in the list, also when the name of the line changed. The caret stays where it was, and what was typed since is kept.
- After a refusal the field keeps the typed text, and below it stand the reason and a button "Back to the text as it is". Choosing another line with such text asks first. That text is kept in the browser like other unsaved text, with the words that the line had.
- A stray character stands below the field, with "Take it out".
- With a hidden character in the field, "Clean this text" puts the result of `withoutHidden` into it.
- On a finished refusal the focus doesn't move, and the message is read out.

**Examples the tests must hold**

| Case | Result |
|---|---|
| Change a condition | Saved. In the whole text only these words differ, line breaks too in a `\r\n` file |
| Undo | The text before, and the field shows it |
| A second statement, and `/*` | Refused, with what it reaches. The draft is as before, the field is not |
| Change the name | The line stays chosen |
| The second of two lines with the same words | Only that one changes |
| The draft is changed in another window, then the line here | The page says so, as today, and overwrites nothing |
| The whole text is changed, and the line at once after it | The line waits for the new outline, and then changes the newer text |
| The last definition with `#` behind the brace | The field ends before the brace, and "Take it out" works |
| A plan without its first lines | The right line changes |
| Keyboard alone, and 390 pixels wide | All of it works |
| A worker without memory | The sentence above, and the next question is answered |

**Planted mistake.** Find the line by its words. The row with two equal lines must fail.

**Not in this card.** Adding, removing and renaming. Forms. One line for one fact (B3b.3).

*Read on `feat/ppl-outline` (bad58cdf) and `feat/care-plan-outline` (d9069aec) on 2027-01-02. Nothing of the page was tried. Tried: a worker with 256 MB ends with `ERR_WORKER_OUT_OF_MEMORY`, and the program that started it goes on.*
