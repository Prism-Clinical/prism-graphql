import { createServer as createHttpServer, type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import { GraphQLError } from 'graphql';
import type { CheckResult } from './check';
import { roleOf, tooMuch, type SubmittedFile } from './files';
import { OPERATIONS } from './operations';
import { CheckCrashed, CheckTimeout, TooBusy } from './run-check';
import { StoreFull, TestsChanged, type Store, type Submission, type SubmissionSummary } from './store';

const MAX_BYTES = 2_097_152;

/** A refusal whose words are for the author. */
class Refused extends Error {}
const SHOWN = [Refused, CheckTimeout, CheckCrashed, TooBusy, StoreFull, TestsChanged];

export interface ServiceParts {
  readonly store: Pick<Store, 'save' | 'list' | 'get' | 'addTests'>;
  readonly runCheck: (files: readonly SubmittedFile[]) => Promise<CheckResult>;
  readonly libraryBuild: string;
}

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

/** The HTTP server, not yet listening. It answers POST /graphql and GET /health. */
export async function createServer({ store, runCheck, libraryBuild }: ServiceParts): Promise<Server> {
  const check = (files: readonly SubmittedFile[]): Promise<CheckResult> => {
    const refusal = tooMuch(files);
    if (refusal !== null) throw new Refused(refusal);
    return runCheck(files);
  };
  /** The texts of a submission with its tests, or null when the plan or a document was removed. A removed test hides no other. */
  const textsOf = ({ files, tests }: Submission): SubmittedFile[] | null => {
    if (files.some((file) => file.text === null)) return null;
    return [...files, ...tests].flatMap(({ name, text }) => (text === null ? [] : [{ name, text }]));
  };
  const withTests = async (id: string, files: readonly SubmittedFile[]) => {
    if (files.length === 0 || files.some((file) => roleOf(file.text) !== 'case')) throw new Refused('Only test patients can be added here. Such a file starts with the word case.');
    const submission = await store.get(id);
    const texts = submission && textsOf(submission);
    if (!submission || !texts) throw new Refused('This plan cannot be tested, because it or one of its documents is not there.');
    // The same file again is no new test.
    const added = files.filter((file) => !submission.tests.some((test) => test.text === file.text));
    return { known: submission.tests.length, added, result: await check([...texts, ...added]) };
  };
  const shown = <T extends SubmissionSummary>(submission: T) => ({ ...submission, createdAt: submission.createdAt.toISOString() });

  const apollo = new ApolloServer({
    typeDefs: readFileSync(join(__dirname, '../schema.graphql'), 'utf8'),
    resolvers: {
      Query: {
        check: (_: unknown, { files }: { files: SubmittedFile[] }) => check(files),
        submissions: async (_: unknown, { library }: { library?: string | null }) => (await store.list(library ?? undefined)).map(shown),
        submission: async (_: unknown, { id }: { id: string }) => {
          const found = await store.get(id);
          return found && shown(found);
        },
        tryTests: async (_: unknown, { id, files }: { id: string; files: SubmittedFile[] }) => (await withTests(id, files)).result,
        libraryBuild: () => libraryBuild,
      },
      Submission: {
        check: (submission: Submission) => {
          const texts = textsOf({ ...submission, tests: [] });
          return texts && check(texts);
        },
        tested: (submission: Submission) => {
          const texts = textsOf(submission);
          return texts && check(texts);
        },
      },
      Mutation: {
        submit: async (_: unknown, { files, authorName }: { files: SubmittedFile[]; authorName: string }) => {
          const author = authorName.trim();
          if (author === '') throw new Refused('Enter your name.');
          if (author.length > 200) throw new Refused('The name is longer than 200 characters.');
          const result = await check(files);
          if (!result.canSave || result.library === null || result.version === null) return { check: result, submission: null };
          const saved = await store.save({
            library: result.library, version: result.version, authorName: author, libraryBuild,
            files: files.map((file, i) => ({ ...file, role: result.files[i]!.role })),
          });
          return { check: result, submission: shown(saved) };
        },
        addTests: async (_: unknown, { id, files }: { id: string; files: SubmittedFile[] }) => {
          const { known, added, result } = await withTests(id, files);
          // The mark is set here: what comes through this request came with a file (SUBMIT R-SUB-13).
          if (result.canSave) await store.addTests(id, known, added, 'file');
          return { check: result, saved: result.canSave };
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
      console.error(`request failed: ${original instanceof Error ? ((original as NodeJS.ErrnoException).code ?? original.name) : 'unknown'}`);
      return { message: 'Something went wrong.', extensions: { code: 'INTERNAL_SERVER_ERROR' } };
    },
  });
  await apollo.start();

  const app = express();
  app.disable('x-powered-by');
  app.get('/health', (_req, res) => { res.json({ status: 'pass' }); });
  app.post('/graphql', express.json({ limit: MAX_BYTES }), onlyOurs, expressMiddleware(apollo));
  const refuse: ErrorRequestHandler = (error, _req, res, _next) => {
    const message = error.type === 'entity.too.large' ? 'These files are larger than 2 MB together.' : 'The request could not be read.';
    res.status(error.status ?? 500).json({ errors: [{ message }] });
  };
  app.use(refuse);
  return createHttpServer(app);
}
