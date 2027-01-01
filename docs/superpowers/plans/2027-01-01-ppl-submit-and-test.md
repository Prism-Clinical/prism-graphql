# Submitting a care plan: implementation plan (slices 1 and 2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (the project's preference in CLAUDE.md). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An author submits a PPL file with its source documents in the admin dashboard, sees every problem by line, saves it, and reads the plan beside its source.

**Architecture:** A new service, `apps/ppl-service`, runs the PPL library in a worker and keeps submissions as text in a database of its own. The dashboard gets pages under `/care-plans`, and its server passes `/care-plans/api/graphql` on to the service. nginx, the gateway and `pathway-service` are not touched.

**Tech stack:** TypeScript 5, Apollo Server 4 with Express, `pg`, Node worker threads, Jest. Next.js 16, React 19, Tailwind 4, Playwright.

**Spec:** [SUBMIT](../specs/2027-01-01-ppl-submit-and-test-design.md). Slices 3 to 5 (test cases, changes and versions, trying a patient) each get a plan when the one before is built, because each depends on what this one settles.

## Global constraints

- `nonclinical`: no output may call a plan correct, safe or approved.
- Every page shows: "Made-up patients only. Never enter a real patient's data." and "Anyone can see what you submit here."
- No screen or service knows a condition, drug or question by name.
- The dashboard computes nothing about a plan. It shows the service's messages word for word and writes none about the language.
- File text is stored as text under its SHA-256, never in a JSON column. No file text is written to a log.
- Limits: 64 files and 2,097,152 bytes in one request; 10 seconds for one check; 1,073,741,824 bytes stored in all. The library refuses a program over 131,072 bytes itself.
- The service listens on `127.0.0.1`, port 4018. Its database is `prism_ppl`. Neither `prism_db` nor its migrations change.
- The grammar (`Ppl.g4`) does not change. Library changes are additions only, because other branches are editing it.
- Do not deploy, start pm2 processes or touch the main checkouts. Use worktrees. Run one dashboard build or browser at a time and stop it afterwards.
- Never put `cd` in a chain with another command.

**Branches.** Tasks 1 to 5: `feat/ppl-service` in `prism-graphql`, from `feat/ppl-library-readme` (a90482bc) or the newest branch that contains it. Tasks 6 to 9: `feat/care-plan-submit` in `prism-admin-dashboard`, from `origin/master`.

**Example files.** [`knee.ppl`](2027-01-01-ppl-submit-and-test/knee.ppl) and [`knee.txt`](2027-01-01-ppl-submit-and-test/knee.txt), both made up. Copied to `apps/ppl-service/src/__tests__/fixtures/` in task 2. Facts about them, run on a90482bc: with `knee.txt` supplied there is no message; without it, five `CITATION_NOT_CHECKED` warnings (lines 16, 21, 26, 31, 36); with a changed `knee.txt`, or one with Windows line endings, five `CITATION_HASH` errors (lines 17, 22, 27, 32, 37). The program has 27 statements.

## Review focus

1. **Windows line endings or a byte order mark** in an uploaded document. Its SHA-256 must be that of the file the author has, so the text must pass through unchanged (tasks 2 and 7).
2. **A document whose name differs** from the name in the citation (`docs/knee.txt` or `Knee.txt`). The author must see that no rule cites it and be able to correct the name (tasks 2 and 7).
3. **A file that is not text**, such as a PDF or a Word document. It must be refused by name, not shown as rubbish (task 7).
4. **Two people saving the same version at the same moment.** Both are kept, with different numbers (task 4).
5. **Text that looks like HTML** in a rule or a document. It must be shown as written (task 9).

---

### Task 1: The library lists a program's statements

**Files:**
- Create: `libs/pathway-language/src/text/outline.ts`
- Modify: `libs/pathway-language/src/index.ts` (one export line beside `compileText`)
- Test: `libs/pathway-language/src/__tests__/text/outline.test.ts`

**Produces:**

```ts
export interface StatementOutline {
  /** The word of the language, such as 'evidence'. Never translated. */
  readonly kind: StatementNode['kind'];
  /** Null for a statement without a name, such as `covers`. An expansion has the name of its value set. */
  readonly name: string | null;
  readonly span: Span;
  /** The names after `cites`, in the order written, including those inside routes. No name twice. */
  readonly cites: readonly string[];
}
export interface CitedLines { readonly name: string; readonly file: string; readonly from: number; readonly to: number }
export interface ProgramOutline {
  readonly library: string;
  readonly version: string | null;
  readonly statements: readonly StatementOutline[];
  /** Citations with a file and lines. */
  readonly citations: readonly CitedLines[];
  /** Lines that `covers` declares to be no rule, with the author's reason. */
  readonly notRules: readonly { readonly file: string; readonly from: number; readonly to: number; readonly reason: string }[];
}
/** Null when the file cannot be read, as with `parseProgram`. Reports no message: compile for those. */
export function outlineProgram(sourceText: string, fileName: string): ProgramOutline | null;
```

- [ ] **Step 1: Write the failing tests** `outline.test.ts`

```ts
// SCHEMATIC = try/programs/schematic.ppl
it('lists every statement in written order', () => {
  const o = outlineProgram(SCHEMATIC, 's.ppl')!;
  expect(o.library).toBe('schematic.demo-finding');
  expect(o.version).toBe('0');
  expect(o.statements.map((s) => s.kind)).toEqual(['codesystem', 'valueset', 'expansion', 'applicability', 'evidence', 'define', 'finding']);
  expect(o.statements[2]!.name).toBe('demo-vs/item-x');
});
it('leaves no statement out', () => {
  // For every .ppl file under try/ and src/__tests__/programs/:
  // outline.statements.length equals parseProgram(...).tree.statements.length
});
it('finds a citation that only a step inside a route names', () => { /* expects that name in cites of the root */ });
it('gives the lines of a citation and of "not a rule"', () => {
  // citation "A" file 'x.txt' … lines 4 to 6   → citations [{ name:'A', file:'x.txt', from:4, to:6 }]
  // covers 'x.txt' lines 1 to 9 … not a rule lines 9 to 9 'Background' → notRules [{ file:'x.txt', from:9, to:9, reason:'Background' }]
});
it('is null for a syntax error and throws nothing', () => expect(outlineProgram('ppl 2\nlibrary', 'x')).toBeNull());
```

- [ ] **Step 2:** Run `npm --prefix libs/pathway-language test -- outline`. Expected: FAIL, `outlineProgram` not found.
- [ ] **Step 3:** Implement with `parseProgram`. For nested cites, walk a statement's own members recursively and take each `cites` array; do not list the route kinds by hand, so that a new kind is not missed.
- [ ] **Step 4:** Run the same command, then `npm --prefix libs/pathway-language run typecheck`. Expected: PASS, no type error.
- [ ] **Step 5:** Commit `feat(ppl): outline of a program's statements for screens`.

### Task 2: Checking a set of files

**Files:**
- Create: `apps/ppl-service/package.json`, `tsconfig.json` (copy `pathway-service`'s, without `paths`), `src/files.ts`, `src/check.ts`, `src/__tests__/fixtures/knee.ppl`, `knee.txt`
- Test: `apps/ppl-service/src/__tests__/files.test.ts`, `check.test.ts`

`package.json`: dependencies `@apollo/server` ^4.3.3, `express` ^4, `graphql` ^16, `pg` ^8.16.3, and `"@prism/pathway-language": "file:../../libs/pathway-language"`. Scripts: `build` (`tsc`, then write `git rev-parse HEAD:libs/pathway-language` to `dist/library-build.txt`), `start`, `test` (`npm run build && jest`). The library is built first: `npm --prefix libs/pathway-language run build`.

**Consumes:** `outlineProgram`, `compileTextPreview`, `publicationBlockers`.

**Produces:**

```ts
// files.ts
export interface SubmittedFile { readonly name: string; readonly text: string }
export type FileRole = 'plan' | 'part' | 'case' | 'document';
export function roleOf(text: string): FileRole;

// check.ts
export interface Message { code: string; severity: 'error' | 'warning'; file: string; line: number; column: number; rule: string | null; message: string; lineText: string }
export interface Rule { kind: string; name: string | null; file: string; fromLine: number; toLine: number; cites: { name: string; file: string; fromLine: number; toLine: number }[]; reads: string[] }
export interface DocumentLines { file: string; citedByNone: number[]; notRules: { fromLine: number; toLine: number; reason: string }[]; cited: boolean }
export interface CheckResult {
  files: { name: string; role: FileRole }[];
  library: string | null; version: string | null;
  problems: string[];      // about the set of files, never about the language
  messages: Message[];     // the compiler's, in its order
  blockers: Message[];     // publicationBlockers
  rules: Rule[];
  documents: DocumentLines[];
  canSave: boolean;        // no problem, and no message of severity 'error'
}
export function checkFiles(files: readonly SubmittedFile[]): CheckResult;
```

- [ ] **Step 1: Write the failing tests.**

`files.test.ts`: `roleOf` reads the first word after blanks, `//` lines and `/* */` comments.

```ts
expect(roleOf('ppl 2\nlibrary X')).toBe('plan');
expect(roleOf('// note\n\nppl 2\npart "A" of X')).toBe('part');
expect(roleOf('// Fictional\ncase "refuted"\n')).toBe('case');
expect(roleOf('ppl is a language.')).toBe('document');
expect(roleOf('')).toBe('document');
```

`check.test.ts`, with `KNEE` and `DOC` read from the fixtures:

```ts
const ok = checkFiles([{ name: 'knee.ppl', text: KNEE }, { name: 'knee.txt', text: DOC }]);
// clean
expect(ok).toMatchObject({ library: 'Knee pain after a fall', version: '0.3', problems: [], messages: [], blockers: [], canSave: true });
expect(ok.rules).toHaveLength(27);
expect(ok.rules.find((r) => r.name === 'Same-day review' && r.kind === 'recommendation')).toMatchObject({
  fromLine: 97, toLine: 106, reads: ['Everyone in the demo', 'Needs a same-day review'],
  cites: [{ name: 'Source 4', file: 'knee.txt', fromLine: 4, toLine: 4 }, { name: 'Source 5', file: 'knee.txt', fromLine: 5, toLine: 5 }] });
// lines that no citation covers; line 2 is empty and is not listed
expect(ok.documents).toEqual([{ file: 'knee.txt', citedByNone: [1, 3, 9], notRules: [], cited: true }]);
```

| Test | Input | Expect |
|---|---|---|
| no document | `knee.ppl` only | `canSave` true; five `CITATION_NOT_CHECKED` in `messages` and in `blockers` |
| changed line endings are not repaired | `DOC` with `\r\n` | five `CITATION_HASH`, `canSave` false |
| other name | document named `docs/knee.txt` | its `cited` is false; five `CITATION_NOT_CHECKED` |
| misspelt name | `"Has an open wound" or` → `"Has an open wnd" or` | `UNDEFINED_REFERENCE` at line 95, column 32, `lineText` the whole line; `rules` still has 27; `canSave` false |
| syntax error | last character removed from line 2 | at least one error; `rules` is `[]`; `library` null |
| undecided | `try/programs/schematic-preview.ppl` | `canSave` true; one blocker `UNDECIDED_ITEM`, rule `H-ALT-EST`, line 13 |
| no plan | `knee.txt` only | `problems` is `['There is no PPL plan among these files. A plan starts with "ppl 2".']` |
| two plans, or a part | `knee.ppl` twice under two names; a file with `part` | `problems` says "A plan in several files cannot be submitted yet." |
| a case | `refuted.pplcase` beside the plan | `problems` says "Test cases cannot be submitted yet." |
| same name twice | two files named `a.txt` | `problems` names `a.txt` |

- [ ] **Step 2:** Run `npm --prefix apps/ppl-service test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Always pass `documents` as a Map, even when empty, so that unchecked citations are named. `reads` comes from the package's `dependencyEdges` and is `[]` when there is no package. A document line counts only if it holds something other than blanks.
- [ ] **Step 4:** Run again. Expected: PASS.
- [ ] **Step 5:** Commit `feat(ppl-service): check a submitted plan and its documents`.

### Task 3: One bad file cannot stop the service

**Files:**
- Create: `apps/ppl-service/src/worker.ts`, `src/run-check.ts`
- Test: `src/__tests__/run-check.test.ts`

**Produces:**

```ts
export class CheckTimeout extends Error {}   // message: 'The check took longer than 10 seconds and was stopped.'
export class CheckCrashed extends Error {}   // message: 'The check failed. The file was not saved.'
export class TooBusy extends Error {}        // message: 'Too many checks are running. Try again in a moment.'
export function runCheck(files: readonly SubmittedFile[], options?: { timeoutMs?: number; workerFile?: string }): Promise<CheckResult>;
```

A new worker for each check, at most 2 at once, at most 20 waiting, `resourceLimits: { maxOldGenerationSizeMb: 256 }`.

- [ ] **Step 1: Write the failing tests:** the knee plan gives the same result as `checkFiles`; a worker file that loops for ever rejects with `CheckTimeout` within `timeoutMs` 200 and the next real check succeeds; one that throws, and one that fills its memory, reject with `CheckCrashed`; the 23rd of 23 checks started together rejects with `TooBusy` and the others settle. The bad workers are small `.js` files in `src/__tests__/fixtures/workers/`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with `node:worker_threads`, default `workerFile` `dist/worker.js`. End the worker in every case. A crash logs the error's name only, never the text.
- [ ] **Step 4:** Run. Expected: PASS, and Jest exits by itself (no worker is left).
- [ ] **Step 5:** Commit `feat(ppl-service): run each check in a worker with a time limit`.

### Task 4: Keeping submissions

**Files:**
- Create: `apps/ppl-service/db/001_submissions.sql`, `src/store.ts`
- Test: `src/__tests__/store.test.ts`

`001_submissions.sql`:

```sql
CREATE TABLE file_text (
  sha256 char(64) PRIMARY KEY,
  text   text,                       -- NULL once an operator removed it
  bytes  integer NOT NULL
);
CREATE TABLE submission (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  library       text NOT NULL,
  version       text NOT NULL,
  number        integer NOT NULL,
  author_name   text NOT NULL CHECK (length(btrim(author_name)) BETWEEN 1 AND 200),
  library_build text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (library, version, number)
);
CREATE TABLE submission_file (
  submission_id uuid NOT NULL REFERENCES submission(id),
  position      integer NOT NULL,
  role          text NOT NULL CHECK (role IN ('plan','part','document')),
  name          text NOT NULL,
  sha256        char(64) NOT NULL REFERENCES file_text(sha256),
  PRIMARY KEY (submission_id, position)
);
```

**Produces:**

```ts
export interface StoredFile { name: string; role: FileRole; sha256: string; text: string | null }
export interface Submission { id: string; library: string; version: string; number: number; authorName: string; libraryBuild: string; createdAt: Date; files: StoredFile[] }
export type SubmissionSummary = Omit<Submission, 'files'>;
export class StoreFull extends Error {}      // message: 'There is no room for new submissions. Ask an operator.'
export class Store {
  constructor(pool: Pool, options?: { maxBytes?: number });
  save(input: { library: string; version: string; authorName: string; libraryBuild: string; files: { name: string; role: FileRole; text: string }[] }): Promise<Submission>;
  /** The latest submission of each library, newest first. */
  listPlans(): Promise<SubmissionSummary[]>;
  /** All submissions of one library, newest first. */
  listSubmissions(library: string): Promise<SubmissionSummary[]>;
  get(id: string): Promise<Submission | null>;   // null also for text that is no uuid
}
```

- [ ] **Step 1: Write the failing tests** against a real database named by `PPL_TEST_DATABASE_URL`. Without it the suite **fails** with "Set PPL_TEST_DATABASE_URL to an empty test database"; it is never skipped. Make the database with `testdb.sh empty` of `chore/graphql-verify-skill`, which uses the approved test login, and drop it afterwards. Never use `prism_db`.
  - What is saved comes back exactly, including `\r\n`, a leading U+FEFF and a final line without an ending.
  - Two saves of version `'0.3'` get numbers 1 and 2. Ten saves started together get 1 to 10.
  - The same document in two submissions is one row of `file_text`.
  - With `maxBytes: 100`, a save that passes it rejects with `StoreFull` and leaves no row in any table.
  - `get('nonsense')` is null. A removed text (`UPDATE file_text SET text = NULL`) comes back as `text: null`, and saving that same text again does not bring it back.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement in one transaction. `pg_advisory_xact_lock(4018)` before reading the total and the next number: one lock for the whole service is enough here. `SELECT coalesce(sum(bytes),0)` is the total. `ON CONFLICT (sha256) DO NOTHING` for texts.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat(ppl-service): keep submissions as text in a database of their own`.

### Task 5: The service

**Files:**
- Create: `apps/ppl-service/schema.graphql`, `src/server.ts`, `src/index.ts`, `README.md`
- Test: `src/__tests__/server.test.ts`

**Produces** the schema that the dashboard uses. Object types have the fields of the interfaces of tasks 2 and 4, with the same names.

```graphql
input FileInput { name: String!  text: String! }
type Query {
  check(files: [FileInput!]!): CheckResult!
  plans: [SubmissionSummary!]!
  submissions(library: String!): [SubmissionSummary!]!
  submission(id: ID!): Submission
  libraryBuild: String!              # the build that runs now
}
type Mutation { submit(files: [FileInput!]!, authorName: String!): SubmitResult! }
type SubmitResult { check: CheckResult!  submission: SubmissionSummary }   # null when canSave is false
type Submission { id: ID! … files: [StoredFile!]!  check: CheckResult }    # null when a text was removed
```

`check` and `submission.check` are queries sent as POST. `export function createServer(deps: { store: Store; runCheck: typeof runCheck; libraryBuild: string }): Promise<http.Server>`. `index.ts` reads `PPL_DATABASE_URL` (required; it stops with a clear message without it) and `PORT` (4018), and listens on `127.0.0.1`.

- [ ] **Step 1: Write the failing tests** through HTTP:
  - `submit` of the knee files returns number 1; `submission(id)` returns both texts unchanged and the same check.
  - `submit` of a plan with an error returns the messages, `submission: null`, and saves nothing.
  - `submit` with a blank author name is refused with "Enter your name."
  - 65 files, or a body over 2,097,152 bytes, is refused before any check runs.
  - `CheckTimeout`, `CheckCrashed`, `TooBusy` and `StoreFull` reach the caller with their message. Any other error is "Something went wrong." with no stack.
  - Nothing written to the console during these tests contains text from `knee.txt`.
  - A request without `Content-Type: application/json` is refused (Apollo's CSRF protection stays on).
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with `expressMiddleware`, as `gateway/index.js` does, and `express.json({ limit: 2097152 })`. Introspection only when `NODE_ENV` is not `production`. No CORS headers: the browser never calls it directly.
- [ ] **Step 4:** Run the whole suite and `npx tsc --noEmit -p apps/ppl-service`. Expected: PASS.
- [ ] **Step 5:** Write `README.md`: what it is, how to run it, how to make its database, and how an operator removes a text (`UPDATE file_text SET text = NULL WHERE sha256 = …`). Commit `feat(ppl-service): GraphQL service for submitted plans`.

### Task 6: The dashboard reaches the service, only when told to

**Files:**
- Modify: `next.config.ts`, `src/app/layout.tsx`, `src/components/layout/Sidebar.tsx`
- Create: `src/app/care-plans/layout.tsx`, `src/components/care-plans/MadeUpNotice.tsx`, `src/lib/ppl/client.ts`, `src/lib/ppl/types.ts`, `playwright.config.ts`, `e2e/care-plans.spec.ts`
- Modify: `package.json` (dev dependency `@playwright/test`, script `e2e`)

**Produces:** `pplRequest<T>(query: string, variables?: object): Promise<T>`, which throws `Error` with the service's message, or "The care plan service cannot be reached." `types.ts` mirrors the schema of task 5.

`PPL_SERVICE_URL` is read when the dashboard is **built** (Next fixes rewrites then). Set: `/care-plans/api/graphql` goes to `${PPL_SERVICE_URL}/graphql`, and the menu has "Care plans". Not set: no rewrite, no menu entry, and `care-plans/layout.tsx` calls `notFound()`. The layout sets `robots: { index: false }` and shows `MadeUpNotice`. `Sidebar` is a client component, so the root layout passes it `showCarePlans: boolean`.

- [ ] **Step 1: Write the failing browser tests:** built without `PPL_SERVICE_URL`, `/care-plans` answers 404 and the menu lacks "Care plans"; the start page still opens. Built with it, `/care-plans` shows both sentences of the global constraints. Use the Chromium that is installed in `~/.local/prism-verify`, through `PLAYWRIGHT_CHROMIUM` as `executablePath`.
- [ ] **Step 2:** Run `npm run e2e`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `npm run e2e` and `npm run lint`. Expected: PASS, and no new lint error beside those on `origin/master`.
- [ ] **Step 5:** Commit `feat: care plans area, off unless a service is given`.

### Task 7: The Submit page

**Files:**
- Create: `src/app/care-plans/submit/page.tsx`, `src/lib/ppl/read-file.ts`, `src/components/care-plans/FileList.tsx`, `src/components/care-plans/CheckReport.tsx`
- Test: `e2e/care-plans.spec.ts`

**Produces:** `readFileText(file: File): Promise<string>`, which uses `new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })` and rejects with `"<name>" is not a text file, so it cannot be read.` `CheckReport({ result }: { result: CheckResult })`.

What the page does:
- Choose several files, or paste text and give it a name. Each file shows its name in an editable field, its kind and a remove button. Under the field: "A citation finds its document by this exact name."
- "Check" sends `check`. Changing any file clears the report, so that it never describes other text.
- The report, in this order: problems; errors; warnings; what blocks publication, under "This is not an approval"; for each document, "No citation covers these lines" with the lines themselves, and "A cited line is not proof that the rule says the same." A document with `cited: false` shows "No rule cites this document. Is its name right?"
- With no error: "This file can be read. That does not show that the plan does what you mean."
- "Save" needs a name for the author and `canSave`. It sends `submit` and opens the plan.

- [ ] **Step 1: Write the failing browser tests** against a running service with an empty test database:
  - Knee files: the sentence above, and lines 1, 3 and 9 of `knee.txt` listed. Save opens the plan page.
  - The misspelt name of task 2: the message, "line 95" and the text of that line are shown; Save is disabled.
  - `knee.txt` renamed to `docs/knee.txt`: "Is its name right?" is shown. Correcting the name and checking again clears it.
  - A `knee.txt` with a byte order mark and `\r\n`, whose own SHA-256 is written into the plan, checks without `CITATION_HASH`.
  - Bytes `25 50 44 46 ff fe` named `plan.pdf`: the refusal names `plan.pdf`, and the other files stay.
  - Every control can be reached and used with the keyboard.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with the existing `Button` and `Spinner`. No new dependency.
- [ ] **Step 4:** Run `npm run e2e` and `npm run lint`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: submit and check a care plan`.

### Task 8: The list of plans

**Files:** Create `src/app/care-plans/page.tsx`. Test: `e2e/care-plans.spec.ts`.

- [ ] **Step 1: Write the failing browser tests:** with no plan, "No care plans yet" and a link to Submit; after two saves of version 0.3, one row "Knee pain after a fall", "version 0.3, submission 2", the author's name with "identity not verified", and the date; with the service stopped, "The care plan service cannot be reached."
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5:** Commit `feat: list of submitted care plans`.

### Task 9: The plan beside its source

**Files:**
- Create: `src/app/care-plans/[id]/page.tsx`, `src/components/care-plans/PlanBesideSource.tsx`
- Test: `e2e/care-plans.spec.ts`

**Consumes:** `submission(id)` with `files` and `check`.

What the page does:
- Left the source documents, right the PPL text, both complete and with line numbers. On a narrow screen one above the other.
- Each statement of `check.rules` can be chosen. Its cited lines are marked and scrolled to. Choosing a source line marks every rule that cites it. With none: "No rule cites this line." With a reason from `notRules`, that reason.
- "Reads" lists the names of `reads` as links to their statements.
- The chosen rule is in the address (`?rule=`), so that it can be sent to someone.
- A list of the other submissions of the same library.
- When the submission's `libraryBuild` is not the one that runs now: "This plan was submitted under an earlier build of the language. Results may differ from what was seen then."
- A removed text shows "This text was removed by an operator." An id that does not exist answers 404.

- [ ] **Step 1: Write the failing browser tests:** choosing recommendation "Same-day review" marks lines 4 and 5 of `knee.txt`; choosing line 7 marks "Rest and movement advice" only; choosing line 9 says "No rule cites this line."; **all 128 lines** of `knee.ppl` are on the page; a plan whose rationale is `<img src=x onerror=alert(1)>` shows that text and opens no dialog; a submission whose `library_build` was changed in the test database shows the sentence about an earlier build; no sideways scroll at 375 pixels wide.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Text goes into the page as React children only, never as HTML. Marking uses colour and a sign, not colour alone.
- [ ] **Step 4:** Run `npm run e2e`, `npm run lint` and `npm run build`. Expected: PASS. Look at the three pages once, in light and at 375 pixels.
- [ ] **Step 5:** Commit `feat: read a care plan beside its source`.

---

## Going live (not part of this plan)

Only after the PPL branches and these two are merged, and after Wyeth says yes to that step: make the `prism_ppl` database and its login, run `001_submissions.sql`, start `ppl-service` in pm2, set `PPL_SERVICE_URL=http://127.0.0.1:4018`, then build and restart the dashboard. To undo: build the dashboard without `PPL_SERVICE_URL` and stop `ppl-service`.

## Where each rule of the design is built

| Rule | Task |
|---|---|
| R-SUB-1, 2, 3, 4 | 2, 7 |
| R-SUB-5 (numbered submissions) | 4. "Finished" and R-SUB-6 come with slice 4 |
| R-SUB-7 | 9 |
| R-SUB-17, 25 | 4, 5 |
| R-SUB-18 | 4, 5, 9 |
| R-SUB-19 | 3, 5 |
| R-SUB-20, 24, 26 | 6, 9 |
| R-SUB-8 to 16 | Slices 3, 4, 5 and 8, in later plans |
| R-SUB-21 to 23 | The builder |

Case files (part of R-SUB-1) are refused with a clear sentence until slice 3.
