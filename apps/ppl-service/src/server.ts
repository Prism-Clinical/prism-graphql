import { createServer as createHttpServer, type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import { GraphQLError } from 'graphql';
import type { CheckResult } from './check';
import type { PatientInput } from './form';
import { DraftRefused, type Drafts, type DraftSummary, type FileEdit } from './drafts';
import { roleOf, TOO_LARGE, tooMuch, type SubmittedFile } from './files';
import { FirstSeen } from './first-seen';
import { OPERATIONS } from './operations';
import type { runJob } from './run-check';
import { ANSWER_MS, CheckCrashed, CheckTimeout, TooBusy, type RunOptions } from './run-check';
import { StoreFull, TestsChanged, TextRemoved, VersionFinished, type Store, type StoredTest, type Submission, type SubmissionSummary } from './store';

/** A quotation mark or a line ending takes two bytes in JSON, so MAX_BYTES of any real text fit. The dashboard's page knows this number too (lib/ppl/limits.ts). */
const MAX_REQUEST = 4_500_000;
/** Each request above LARGE holds megabytes until it is answered, so only so many are worked on at a time. */
const LARGE = 262_144;
const MAX_LARGE = 8;
/** Tests run at every opening of their page, so a set that is kept may take half of what a check may take. */
const KEEP_MS = 5_000;
/** Two sets of tests, each on two plans: four times what one set may take, and the texts. */
const COMPARE_MS = 25_000;

/** A refusal whose words are for the author. */
class Refused extends Error {}
const SHOWN = [Refused, DraftRefused, CheckTimeout, CheckCrashed, TooBusy, StoreFull, TestsChanged, TextRemoved, VersionFinished];

export interface ServiceParts {
  readonly store: Pick<Store, 'save' | 'list' | 'get' | 'newestWithTests' | 'addTests' | 'removeTest' | 'finish' | 'finished' | 'checkVersion'>;
  readonly drafts: Pick<Drafts, 'create' | 'list' | 'get' | 'earlier' | 'change' | 'rename' | 'remove'>;
  readonly runCheck: (files: readonly SubmittedFile[], options?: { readonly timeoutMs?: number }) => Promise<CheckResult>;
  readonly runJob: typeof runJob;
  readonly libraryBuild: string;
}

/** The name only: a message could hold text of a file. */
const logFailure = (error: unknown): void => console.error(`request failed: ${error instanceof Error ? ((error as NodeJS.ErrnoException).code ?? error.name) : 'unknown'}`);

/** Puts the query of a known name in place, and refuses everything else. */
const onlyOurs: RequestHandler = (req, res, next) => {
  const { operationName, variables, ...rest } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof operationName !== 'string' || !Object.hasOwn(OPERATIONS, operationName) || Object.keys(rest).length > 0) {
    res.status(400).json({ errors: [{ message: 'The care plan pages make no such request.' }] });
    return;
  }
  req.body = { operationName, variables: variables ?? {}, query: OPERATIONS[operationName] };
  next();
};

function fewLarge(): RequestHandler {
  let now = 0;
  return (req, res, next) => {
    // Without a length it could be any size.
    if (Number(req.headers['content-length'] ?? Infinity) <= LARGE) { next(); return; }
    if (now >= MAX_LARGE) {
      // Read to the end and thrown away first: the dashboard makes its own error of an answer that comes before.
      req.once('end', () => { res.status(503).json({ errors: [{ message: 'Too many large files are being worked on. Try again in a moment.' }] }); });
      req.resume();
      return;
    }
    now += 1;
    res.once('close', () => { now -= 1; });
    next();
  };
}

/** The HTTP server, not yet listening. It answers POST /graphql and GET /health. */
export async function createServer({ store, drafts, runCheck, runJob, libraryBuild }: ServiceParts): Promise<Server> {
  const check = (files: readonly SubmittedFile[], options?: { readonly timeoutMs: number }): Promise<CheckResult> => {
    const refusal = tooMuch(files);
    if (refusal !== null) throw new Refused(refusal);
    return runCheck(files, options);
  };
  /** A check before tests are kept. */
  const checkToKeep = (files: readonly SubmittedFile[]): Promise<CheckResult> => tooSlowToKeep(check(files, { timeoutMs: KEEP_MS }));
  const tooSlowToKeep = <T>(running: Promise<T>): Promise<T> => running.catch((error) => {
    throw error instanceof CheckTimeout ? new Refused(`The plan with these test patients took longer than ${KEEP_MS / 1000} seconds. They run again each time their page opens, so they were not saved. Use fewer test patients.`) : error;
  });
  const nameOf = (typed: string, missing = 'Enter your name.'): string => {
    const name = typed.trim();
    if (name === '') throw new Refused(missing);
    if (name.length > 200) throw new Refused('The name is longer than 200 characters.');
    return name;
  };
  /** Tests that came with the plan, or those added later. They never run together, so that nobody can use up or slow down the author's own. */
  const group = ({ tests }: Submission, later: boolean) => tests.filter((test) => (test.authorName !== null) === later);
  /** The texts of a submission with some of its tests, or null when the plan or a document was removed. A removed test hides no other. */
  const textsOf = ({ files }: Submission, tests: Submission['tests']): SubmittedFile[] | null => {
    if (files.some((file) => file.text === null)) return null;
    return [...files, ...tests].flatMap(({ name, text }) => (text === null ? [] : [{ name, text }]));
  };
  const withTests = async (id: string, files: readonly SubmittedFile[], run: typeof check) => {
    if (files.length === 0 || files.some((file) => roleOf(file.text) !== 'case')) throw new Refused('Only test patients can be added here. Such a file starts with the word case.');
    const submission = await store.get(id);
    const texts = submission && textsOf(submission, group(submission, true));
    if (!submission || !texts) throw new Refused('This plan cannot be tested, because it or one of its documents is not there.');
    // The same file again is no new test.
    const added = files.filter((file) => !submission.tests.some((test) => test.text === file.text));
    return { known: submission.testChanges, added, result: await run([...texts, ...added]) };
  };
  /** Two submissions of one plan. Another plan's would only look like a change. */
  const two = async (before: string, after: string): Promise<[Submission, Submission]> => {
    const [a, b] = [await store.get(before), await store.get(after)];
    if (!a || !b) throw new Refused('There is no such submission.');
    if (a.library !== b.library) throw new Refused('These are two different plans. Only submissions of one plan can be compared.');
    return [a, b];
  };
  const plainTexts = (submission: Submission, tests: Submission['tests'] = []): SubmittedFile[] => {
    const texts = textsOf(submission, tests);
    if (!texts) throw new Refused('An operator removed a text of one of these submissions, so they cannot be compared.');
    return texts;
  };
  const textsOfTests = (submission: Submission, later: boolean): SubmittedFile[] =>
    group(submission, later).flatMap(({ name, text }) => (text === null ? [] : [{ name, text }]));
  const removedTests = (submission: Submission, later: boolean) => group(submission, later).filter((test) => test.text === null).length;
  /** Tests of another submission of the plan, written for the version of this one, with what this one has of its own. */
  const taken = async (id: string, from: string, withLater: boolean, options: RunOptions, except: readonly string[] = []) => {
    const [source, target] = await two(from, id);
    const tests = [...textsOfTests(source, false), ...(withLater ? textsOfTests(source, true) : [])].filter((test) => !except.includes(test.name));
    if (tests.length === 0) throw new Refused('That submission has no such test patients.');
    const existing = [...plainTexts(target), ...textsOfTests(target, true)];
    const refusal = tooMuch([...existing, ...tests]);
    if (refusal !== null) throw new Refused(refusal);
    const { files, check: result } = await runJob('takeTests', [existing, tests, source.version, target.version], options);
    if (files.length === 0 && result.canSave) throw new Refused('This submission has all of these test patients already, so nothing was added.');
    const gone = removedTests(source, false) + (withLater ? removedTests(source, true) : 0);
    const leftOut = gone === 0 ? [] : [`${gone} test ${gone === 1 ? 'patient was' : 'patients were'} left out, because an operator removed the text.`];
    return { known: target.testChanges, files, leftOut, check: { ...result, hints: [...leftOut, ...result.hints] } };
  };
  /** The newest submission of a plan that has tests, for the next one to take them along. A file that the author gives under the same name takes its place. */
  const alongWith = async (library: string, files: readonly SubmittedFile[]) => {
    const from = await store.newestWithTests(library);
    const given = files.map((file) => file.name);
    const count = from ? from.tests.filter((test) => test.text !== null && !given.includes(test.name)).length : 0;
    return from && count > 0 ? { from, given, count } : null;
  };
  /** Takes the tests of the submission before along into one that is saved already (SUBMIT R-SUB-15). What goes wrong is said, and the submission stays. */
  const takeAlong = async (id: string, { from, given }: NonNullable<Awaited<ReturnType<typeof alongWith>>>, author: string, answerMs: number): Promise<string[]> => {
    const not = (why: string) => [`The test patients of version ${from.version}, submission ${from.number}, were not taken along. ${why}`];
    try {
      const { known, files, leftOut, check: result } = await tooSlowToKeep(taken(id, from.id, true, { timeoutMs: KEEP_MS, answerMs }, given));
      if (!result.canSave) return not(result.problems[0] ?? result.messages[0]?.message ?? 'They cannot be read.');
      await store.addTests(id, known, files, 'file', author, from.id);
      return leftOut;
    } catch (error) {
      if (SHOWN.some((kind) => error instanceof kind)) return not((error as Error).message);
      // Said as a note too. As an error, it would look as if the plan was not saved.
      logFailure(error);
      return not('Something went wrong. You can take them over on the page of its test patients.');
    }
  };
  const planOf = async (id: string): Promise<{ readonly submission: Submission; readonly texts: readonly SubmittedFile[] }> => {
    const submission = await store.get(id);
    const texts = submission && textsOf(submission, []);
    if (!submission || !texts) throw new Refused('This plan cannot be tested, because it or one of its documents is not there.');
    return { submission, texts };
  };
  const shown = <T extends SubmissionSummary>(submission: T) => ({ ...submission, createdAt: submission.createdAt.toISOString(), finishedAt: submission.finishedAt?.toISOString() ?? null });
  const dated = <T extends { readonly changedAt: Date }>(draft: T) => ({ ...draft, changedAt: draft.changedAt.toISOString() });
  const draftName = (typed: string) => nameOf(typed, 'Give the draft a name.');
  const NO_DRAFT = 'This draft is not there any more.';
  const withRoles = (files: readonly SubmittedFile[], result: CheckResult) => files.map((file, i) => ({ ...file, role: result.files[i]!.role }));

  const shownTest = ({ authorName: addedBy }: { authorName: string }, { authorName, createdAt, ...test }: StoredTest) => ({
    ...test, withPlan: authorName === null, authorName: authorName ?? addedBy, createdAt: createdAt.toISOString(),
  });

  const firstSeen = new FirstSeen();

  const apollo = new ApolloServer({
    typeDefs: readFileSync(join(__dirname, '../schema.graphql'), 'utf8'),
    resolvers: {
      Query: {
        check: async (_: unknown, { files }: { files: SubmittedFile[] }) => {
          const result = await check(files);
          if (!result.canSave || result.library === null || result.version === null) return result;
          // Said here already, and not first when the author saves.
          try {
            await store.checkVersion(result.library, result.version, withRoles(files, result));
          } catch (error) {
            if (!(error instanceof VersionFinished)) throw error;
            return { ...result, problems: [...result.problems, error.message], canSave: false };
          }
          const along = await alongWith(result.library, files);
          return { ...result, takenAlong: along && { version: along.from.version, number: along.from.number, files: along.count } };
        },
        submissions: async (_: unknown, { library }: { library?: string | null }) => (await store.list(library ?? undefined)).map(shown),
        submission: async (_: unknown, { id }: { id: string }) => {
          const found = await store.get(id);
          return found && shown(found);
        },
        tryTests: async (_: unknown, { id, files }: { id: string; files: SubmittedFile[] }) => (await withTests(id, files, check)).result,
        compareTexts: async (_: unknown, { before, after }: { before: string; after: string }) => {
          const [a, b] = await two(before, after);
          return runJob('compareTexts', [plainTexts(a), plainTexts(b)]);
        },
        compareResults: async (_: unknown, { before, after, later }: { before: string; after: string; later: boolean }) => {
          const [a, b] = await two(before, after);
          const changes = await runJob('compareResults', [{ files: plainTexts(a), tests: textsOfTests(a, later) }, { files: plainTexts(b), tests: textsOfTests(b, later) }], { timeoutMs: COMPARE_MS, oneAtATime: true });
          return { ...changes, removed: removedTests(a, later) + removedTests(b, later) };
        },
        tryTaken: async (_: unknown, { id, from, withLater }: { id: string; from: string; withLater: boolean }) => (await taken(id, from, withLater, {})).check,
        form: async (_: unknown, { id }: { id: string }) => runJob('formOf', [(await planOf(id)).texts]),
        drafts: async () => (await drafts.list()).map(dated),
        draft: async (_: unknown, { id, number }: { id: string; number?: number | null }) => {
          const found = await drafts.get(id, number ?? null);
          return found && dated(found);
        },
        outline: async (_: unknown, { id, number }: { id: string; number: number }) => {
          const found = await drafts.get(id, number);
          // An operator can have removed the plan's text.
          if (!found || found.files[0]?.text == null) return null;
          return runJob('outlineOf', [found.files.flatMap(({ name, text }) => (text === null ? [] : [{ name, text }]))]);
        },
        earlierDrafts: async (_: unknown, { id }: { id: string }) => (await drafts.earlier(id)).map(dated),
        libraryBuild: () => libraryBuild,
      },
      // What is saved is checked whatever its size: the limits are for what comes in, and have been others before.
      Submission: {
        check: (submission: Submission) => {
          const texts = textsOf(submission, []);
          return texts && runCheck(texts);
        },
        versionFinished: async ({ library, version }: Submission) => {
          const found = await store.finished(library, version);
          return found && shown(found);
        },
        tests: (submission: Submission) => submission.tests.map((test) => shownTest(submission, test)),
        removedTests: (submission: Submission) => submission.removedTests.map((test) => ({ ...shownTest(submission, test), removedAt: test.removedAt.toISOString() })),
        tested: (submission: Submission, { later }: { later: boolean }) => {
          const tests = group(submission, later);
          const texts = tests.length === 0 ? null : textsOf(submission, tests);
          return texts && runCheck(texts);
        },
      },
      Mutation: {
        submit: async (_: unknown, { files, authorName, takeTests }: { files: SubmittedFile[]; authorName: string; takeTests: boolean }) => {
          const started = Date.now();
          const author = nameOf(authorName);
          const result = await (files.some((file) => roleOf(file.text) === 'case') ? checkToKeep : check)(files);
          if (!result.canSave || result.library === null || result.version === null) return { check: result, submission: null, notes: [] };
          const along = takeTests ? await alongWith(result.library, files) : null;
          const saved = await store.save({
            library: result.library, version: result.version, authorName: author, libraryBuild,
            files: withRoles(files, result),
          });
          const notes = along === null ? [] : await takeAlong(saved.id, along, author, ANSWER_MS - (Date.now() - started));
          return { check: result, submission: shown(saved), notes };
        },
        addTests: async (_: unknown, { id, files, authorName }: { id: string; files: SubmittedFile[]; authorName: string }) => {
          const author = nameOf(authorName);
          const { known, added, result } = await withTests(id, files, checkToKeep);
          // The mark is set here: what comes through this request came with a file (SUBMIT R-SUB-13).
          if (result.canSave) await store.addTests(id, known, added, 'file', author);
          return { check: result, saved: result.canSave };
        },
        finish: async (_: unknown, { id, authorName }: { id: string; authorName: string }) => {
          const done = await store.finish(id, nameOf(authorName));
          if (done === null) throw new Refused('This version cannot be finished, because the plan or one of its documents is not there.');
          return shown(done);
        },
        removeTest: async (_: unknown, { id, test, authorName }: { id: string; test: string; authorName: string }) => {
          if (!(await store.removeTest(id, test, nameOf(authorName)))) throw new Refused('This test patient is not there any more. Load the page again.');
          return true;
        },
        takeTests: async (_: unknown, { id, from, withLater, authorName }: { id: string; from: string; withLater: boolean; authorName: string }) => {
          const author = nameOf(authorName);
          const { known, files, check: result } = await tooSlowToKeep(taken(id, from, withLater, { timeoutMs: KEEP_MS }));
          if (result.canSave) await store.addTests(id, known, files, 'file', author, from);
          return { check: result, saved: result.canSave };
        },
        newDraft: async (_: unknown, { name, files, submission }: { name: string; files?: SubmittedFile[] | null; submission?: string | null }) => {
          const named = draftName(name);
          const from = submission ? await store.get(submission) : null;
          if (submission && !from) throw new Refused('There is no such submission.');
          // Its test patients stay with it: submitting takes them along, written for the new version (SUBMIT R-SUB-15).
          const texts = files ?? (from && textsOf(from, []));
          if (!texts) throw new Refused('A draft needs files, or a submission with all of its texts.');
          return dated<DraftSummary>(await drafts.create(named, texts, from?.id ?? null));
        },
        changeDraft: async (_: unknown, { id, known, files }: { id: string; known: number; files: { name: string; text?: string | null }[] }) => {
          const done = await drafts.change(id, known, files.map(({ name, text }): FileEdit => ({ name, text: text ?? null })));
          if (done === null) throw new Refused(NO_DRAFT);
          return dated(done);
        },
        renameDraft: async (_: unknown, { id, name }: { id: string; name: string }) => {
          if (!(await drafts.rename(id, draftName(name)))) throw new Refused(NO_DRAFT);
          return true;
        },
        removeDraft: async (_: unknown, { id }: { id: string }) => {
          if (!(await drafts.remove(id))) throw new Refused(NO_DRAFT);
          return true;
        },
        tryPatient: async (_: unknown, { id, patient }: { id: string; patient: PatientInput }) => {
          const tried = await runJob('tryPatient', [(await planOf(id)).texts, patient]);
          if (tried.problem === null) firstSeen.remember(id, patient);
          return tried;
        },
        keepPatient: async (_: unknown, { id, patient, fromResult, authorName }: { id: string; patient: PatientInput; fromResult: boolean; authorName: string }) => {
          const author = nameOf(authorName);
          if (patient.name.trim().length > 100) throw new Refused('The name of the patient is longer than 100 characters.');
          const { submission, texts } = await planOf(id);
          if (submission.tests.some((test) => test.name === `${patient.name.trim()}.pplcase`)) throw new Refused('This plan has a test patient of that name already. Choose another name.');
          const { problem, file } = await tooSlowToKeep(runJob('patientFile', [[...texts, ...textsOfTests(submission, true)], patient, fromResult], { timeoutMs: KEEP_MS }));
          if (problem !== null || file === null) return { problem, origin: null };
          const refusal = tooMuch([...texts, ...textsOfTests(submission, true), file]);
          if (refusal !== null) throw new Refused(refusal);
          if (submission.tests.some((test) => test.text === file.text)) throw new Refused('This patient is a test already.');
          // The mark is set here, and the page cannot choose it (SUBMIT R-SUB-13).
          const origin = !fromResult && firstSeen.cameFirst(submission, patient) ? 'before' : 'after';
          await store.addTests(id, submission.testChanges, [file], origin, author);
          return { problem: null, origin };
        },
      },
    },
    includeStacktraceInErrorResponses: false,
    // ApolloServer's own logger writes a query's text; ours is told only what failed.
    formatError: (formatted, error) => {
      const original = error instanceof GraphQLError ? (error.originalError ?? error) : error;
      if (SHOWN.some((kind) => original instanceof kind)) return { message: (original as Error).message, extensions: { code: 'REFUSED' } };
      // A mistake in the query itself, before any resolver ran.
      if (formatted.extensions?.code !== 'INTERNAL_SERVER_ERROR') return { message: formatted.message, extensions: { code: formatted.extensions?.code } };
      logFailure(original);
      return { message: 'Something went wrong.', extensions: { code: 'INTERNAL_SERVER_ERROR' } };
    },
  });
  await apollo.start();

  const app = express();
  app.disable('x-powered-by');
  app.get('/health', (_req, res) => { res.json({ status: 'pass' }); });
  app.post('/graphql', fewLarge(), express.json({ limit: MAX_REQUEST, inflate: false }), onlyOurs, expressMiddleware(apollo));
  const refuse: ErrorRequestHandler = (error, _req, res, _next) => {
    const message = error.type === 'entity.too.large' ? TOO_LARGE : 'The request could not be read.';
    res.status(error.status ?? 500).json({ errors: [{ message }] });
  };
  app.use(refuse);
  return createHttpServer(app);
}
