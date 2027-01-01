import { createServer as createHttpServer, type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import express, { type ErrorRequestHandler } from 'express';
import { GraphQLError } from 'graphql';
import type { CheckResult } from './check';
import type { SubmittedFile } from './files';
import { CheckCrashed, CheckTimeout, TooBusy } from './run-check';
import { StoreFull, type Store, type Submission, type SubmissionSummary } from './store';

const MAX_FILES = 64;
const MAX_BYTES = 2_097_152;

/** A refusal whose words are for the author. */
class Refused extends Error {}
const SHOWN = [Refused, CheckTimeout, CheckCrashed, TooBusy, StoreFull];

export interface ServiceParts {
  readonly store: Pick<Store, 'save' | 'listPlans' | 'listSubmissions' | 'get'>;
  readonly runCheck: (files: readonly SubmittedFile[]) => Promise<CheckResult>;
  readonly libraryBuild: string;
}

/** The HTTP server, not yet listening. It answers POST /graphql and GET /health. */
export async function createServer({ store, runCheck, libraryBuild }: ServiceParts): Promise<Server> {
  const check = (files: readonly SubmittedFile[]): Promise<CheckResult> => {
    if (files.length > MAX_FILES) throw new Refused(`There are ${files.length} files. At most ${MAX_FILES} can be submitted together.`);
    return runCheck(files);
  };
  const shown = <T extends SubmissionSummary>(submission: T) => ({ ...submission, createdAt: submission.createdAt.toISOString() });

  const apollo = new ApolloServer({
    typeDefs: readFileSync(join(__dirname, '../schema.graphql'), 'utf8'),
    resolvers: {
      Query: {
        check: (_: unknown, { files }: { files: SubmittedFile[] }) => check(files),
        plans: async () => (await store.listPlans()).map(shown),
        submissions: async (_: unknown, { library }: { library: string }) => (await store.listSubmissions(library)).map(shown),
        submission: async (_: unknown, { id }: { id: string }) => {
          const found = await store.get(id);
          return found && shown(found);
        },
        libraryBuild: () => libraryBuild,
      },
      Submission: {
        check: ({ files }: Submission) => {
          const texts = files.flatMap(({ name, text }) => (text === null ? [] : [{ name, text }]));
          return texts.length < files.length ? null : check(texts);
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
      },
    },
    introspection: process.env.NODE_ENV !== 'production',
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
  app.use('/graphql', express.json({ limit: MAX_BYTES }), expressMiddleware(apollo));
  const refuse: ErrorRequestHandler = (error, _req, res, _next) => {
    const message = error.type === 'entity.too.large' ? 'These files are larger than 2 MB together.' : 'The request could not be read.';
    res.status(error.status ?? 500).json({ errors: [{ message }] });
  };
  app.use(refuse);
  return createHttpServer(app);
}
