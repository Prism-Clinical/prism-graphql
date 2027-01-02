# B3b.3 One line for one fact, and what uses a line

Lane: the screens. Needs: B1.2, B1.3, B1.4 and B1.6, and B3b.2 on the page. Frees: the forms of B5. Not beside B3b.2, because both change `Outline.tsx`.

**The behavior.** A fact is one line in the outline, not four. Each line says what uses it. What several facts share is seen as shared, so that nobody changes three facts and thinks it is one.

**Rules to read, and no others:** R-BLD-1, 2, 14, 25, 27, 32, 33 and 42 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Service, `apps/ppl-service/src/outline.ts` and the query in `operations.ts` and `server.ts`. Dashboard: `Outline.tsx`, `use-outline.ts`, `types.ts`.

**What the service adds**

- For each fact: the lines that it is made of, which answer counts as yes and which as no, and what else names one of them.
- For each line: the lines that use it, and the names of its clauses that `shownAs` calls 'text' or not yet available.
- No more than 20 names of each, and the count of all.
- **Before it asks for the facts,** it counts how many parts name each **evidence, code list and open item**, from `usesOf`. Only their users are in the list of `factsOf`. A rule or a source that hundreds of lines use costs nothing there. If the squares of these numbers add up to more than 300,000, it leaves the facts out, and the page says: "So many facts share one part that they are shown line by line." The list of `factsOf` grows with the square of that number. With 2,000 names for one evidence, a text of 47 KB, it needs more memory than the worker has, and the outline of a plan that works today would be lost.

**The page**

- **A part that is in one fact only** stands inside the line of that fact. The line has the name of the `define`, and under "Facts". It shows each of its parts with its own text field (B3b.2).
- **A part that is in several facts** is a line of its own under "Facts", with "shared by 3 facts", and their names as links. Each of these facts shows a link to it in its place, and not its text. So every statement stands in the outline once, and a shared one is never changed from inside one fact.
- The fact says which answer counts as yes. If it is not "Affirmed", it says so in the outline too: "yes means: Denied".
- A `define` with `not`, or with more than the value, is under "Rules", as today. If it names an evidence that is inside a fact, that fact says "Also used by".
- A mark or a mistake in any part of a fact is on its line. A mistake is counted once.
- Every chosen line says "Used by", with links. It never says "nothing uses this" when that can't be told, and it gives the reason, or each of them:
  - Any line has a mistake: "More may use it. That can be told when the mistakes are put right."
  - The plan is in several files, or this text is one of them (`parts` or `part` in the first lines): "Another file of this plan may use it. Only this file was looked at."
  - Another line has the same name: "Another line is also named Fever. What uses that name is listed at the first of them." This stands at each of these lines, with links to the others. An expansion and its code list have one name on purpose, and don't count.
- **Who it is for, a finding and a route** work without being named. For these, "Used by" is shown only when something names them, and "nothing uses this" never.
- A use of a name that no line has is not listed. The page doesn't call such a name missing by itself: it can be a name of a shared file, or a step. The compiler's message says it.
- `usesOf` can take a name to a broken first line or a broken expansion, which no name means. So a line that can't be read and begins with `expansion`, or is the line of the plan, shows no "Used by". The service sees this from the first word, as the outline does today.
- A recommendation says "Ruled out when … applies, also when that one is itself ruled out by another" for each one that overrides it. "Applies" means that its own rule and needs are met and nothing of its own rules it out.
- A line with a clause that no form will show says "has a part without a form" once there are forms. Until then nothing is marked, because every line is text.
- A fact that is broken in one part falls apart into lines. The page doesn't call a name gone that is now a line of its own.

**Examples the tests must hold**

| Case | Result |
|---|---|
| The knee plan | One line for each fact, and every statement once |
| Two facts with one code list | The code list and its codes are lines of their own, shared by 2. Each fact has a link |
| Two names for one evidence | The evidence, its code list and its codes are lines of their own |
| `established when assertion = 'Denied'` | "yes means: Denied" |
| `define "X": not "E".value` beside the fact | A rule, and the fact is also used by X |
| A fact with open codes | One line, marked as open |
| One clause of its evidence can't be read | Lines of their own, and no name is called gone |
| A line that nothing names, in a plan with `parts`, and in a part file | The sentence about other files, and not "nothing uses this" |
| A `define` and a finding with one name, and a rule that uses it | Each of the two says that the other has its name. The uses are at the first |
| A recommendation that another overrides | Named, with a link, in the words above |
| A rule that 2,000 lines use, and a source that 2,000 lines cite | The facts are shown as usual |
| A finding that nothing names | No sentence about uses |
| A broken `expansion "V"`, and an evidence that names "V", which has no code list | No "Used by" at the broken line |
| 5,000 names for one evidence, a file of 128 KB | As in the next row. `factsOf` is not called: alone it takes 5.6 seconds and 1.4 GB |
| 2,000 names for one evidence | The outline line by line, with the sentence, within the worker's memory and 10 seconds |
| A fact is chosen, and a change makes it two lines | The line of the `define` stays chosen |

**Planted mistake.** Show a shared code list inside the first fact that has it. A test must fail.

**Not in this card.** Changing codes for one fact only (B5), removing (after B2.6 and B2.7), and the forms.

*Read on `feat/ppl-builder-b1` (ecd2d6ed) and the two outline branches on 2027-01-02. Nothing of the page was tried. Tried in a worker with 256 MB: 500 names for one evidence give an answer of 5 MB, and 2,000 end it. The limit of 300,000 is a choice: 500 names stay under it, 600 don't. A `define` used 2,000 times adds nothing to the list. Run with three recommendations, A over B over C: B and C are both withheld. With B ruled out by a rule of its own, C is proposed.*
