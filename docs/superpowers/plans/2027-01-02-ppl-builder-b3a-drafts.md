# B3a: drafts

**Goal:** An author can write a care plan on the site over several days, as whole PPL text, and never lose a text without being told.

**Design:** [BUILD](../specs/2027-01-02-ppl-builder-design.md) R-BLD-18, 19, 20, 22 and 37, and section 8. On top of slice 5c. It needs nothing of B1 or B2.

**Not in it:** the outline, the list of parts that a whole-file edit removed (R-BLD-24, needs B1), marks and waiting settings (R-BLD-30 and 11, they come with the forms), and what a change does to test patients (B8).

## Service (`feat/ppl-drafts`)

- `db/006_drafts.sql`: `draft`, `draft_change` (one row for each kept text, with its time) and `draft_file` (from which change a file has this text; no text means that the file is gone from then on). Texts are in `file_text`, so each is kept once and an operator can remove one. `draft_change` is a third table beside the two of the design. Without it a text that is no longer kept could not be told from one that is.
- `src/drafts.ts`: `create`, `list`, `get(id, at?)`, `earlier`, `change(id, known, files)`, `rename`, `remove`.
- A change holds only the files that differ. `known` is the number that the page last saw. If it is not the newest, nothing is saved and the answer says so.
- Pruning at each change: the newest 200 earlier texts and the last of each hour stay.
- Removing a draft removes its texts, unless a submission, a test or another draft holds the same one.
- Drafts have 1 GB and 10,000 of their own, beside those of R-SUB-25.
- The limits of a check hold for the whole draft: 64 files, 20,000 lines, 2 MB.
- A file's kind is set when it first comes in: `ppl`, `document` or `case`. So a PPL file stays one while its first line is being typed. A draft holds exactly one PPL file.
- From a submission: its plan and documents. Its test patients are not copied. Submitting takes them along already (slice 5c), written for the new version.

## Pages (`feat/care-plan-drafts`)

- `/care-plans`: the list of drafts, and "Start a draft".
- `/care-plans/drafts/new`: a name, and a first PPL text or chosen files. The page of a submission has "Continue in a draft".
- `/care-plans/drafts/[id]`: the files. PPL and test patients are edited as text. A source document is only shown, because its citations rest on its exact text; another file of the same name replaces it.
- Saved one second after the last key. "Saved", "Saving…", "Not saved yet", or why it was not kept. Leaving with unsaved text asks first.
- Until a save is confirmed, the text is in the browser too, under the draft and the window. Opening the draft there offers it: put it back (only if neither this window nor another has changed the draft since), keep it as another draft, or throw it away. The list of plans names such drafts. If the browser has no room for the text, the page says so at once.
- On a conflict the page shows the other text and offers to keep the author's own as another draft. Nothing can be typed until that is done.
- Undo and redo over all files. Earlier texts can be looked at and gone back to.
- "Check and submit" saves first and opens the submit page with the files filled in. The draft stays.

## Tests

Service: each rule above against a real database, two windows at the same moment, pruning with times in the past, and a text shared with a submission.
Browser: write, reload, undo, two windows, a service that fails in the middle, a lost answer, go back, submit, remove, keyboard only, phone width, line endings of every kind, and the five ways to leave with text that is not saved.

## Known and left for later

- A file with old Mac line endings (a carriage return alone) can lose a line break when it is edited beside one.
- An undo after an answer that was lost on the way can leave the text from before the undo.
- Text that is made of control characters can be refused as too large below 2 MB, because each takes six bytes in a request.
