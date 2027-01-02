import { createHash } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import type { FileRole } from './files';

export interface StoredFile {
  readonly name: string;
  readonly role: FileRole;
  readonly sha256: string;
  /** Null once an operator has removed it. */
  readonly text: string | null;
}

export interface SubmissionSummary {
  readonly id: string;
  readonly library: string;
  readonly version: string;
  /** 1 for the first save of this version, then 2, 3 … (SUBMIT R-SUB-5). */
  readonly number: number;
  /** As typed. Nobody checked it. */
  readonly authorName: string;
  /** The build of the PPL library that checked it. */
  readonly libraryBuild: string;
  readonly createdAt: Date;
  /** Who marked its version finished with this text, as typed, and when. */
  readonly finishedBy: string | null;
  readonly finishedAt: Date | null;
}

/** How the expected results of a test came about (SUBMIT R-SUB-13): it came with a file, or was written before or after seeing the result. */
export type Origin = 'file' | 'before' | 'after';

export interface StoredTest {
  readonly id: string;
  readonly name: string;
  readonly origin: Origin;
  readonly text: string | null;
  /** As typed by whoever added it later. Null when it came with the plan. */
  readonly authorName: string | null;
  readonly createdAt: Date;
  /** The submission it was taken over from, if any. */
  readonly takenFrom: { readonly version: string; readonly number: number } | null;
}

/** It no longer runs, and the page says who removed it. */
export interface RemovedTest extends StoredTest {
  /** As typed. */
  readonly removedBy: string;
  readonly removedAt: Date;
}

export interface Submission extends SubmissionSummary {
  readonly files: readonly StoredFile[];
  /** Added at any time, in the order they came. */
  readonly tests: readonly StoredTest[];
  readonly removedTests: readonly RemovedTest[];
  /** Goes up with every test that is added or removed. */
  readonly testChanges: number;
}

export interface NewSubmission {
  readonly library: string;
  readonly version: string;
  readonly authorName: string;
  readonly libraryBuild: string;
  readonly files: readonly { readonly name: string; readonly role: FileRole; readonly text: string }[];
}

export class StoreFull extends Error {
  constructor(of: 'submissions' | 'drafts') {
    super(of === 'drafts' ? 'There is no room for more drafts. Remove one that nobody needs, or ask an operator.' : 'There is no room for new submissions. Ask an operator.');
  }
}

/** An operator removed this very text. Keeping it again would bring back what had to go, and saying "saved" would be untrue. */
export class TextRemoved extends Error {
  constructor(name: string) {
    super(`An operator removed the text of "${name}", so it cannot be saved again. Nothing was saved.`);
  }
}

/** Somebody else added or removed tests between the check and the save. */
export class TestsChanged extends Error {
  constructor() {
    super('Somebody added or removed test patients at the same moment. Nothing was saved. Try again.');
  }
}

/** The version means the text of another submission (SUBMIT R-SUB-5). */
export class VersionFinished extends Error {
  constructor({ version, number }: SubmissionSummary) {
    super(`Version ${version} of this plan is finished, with submission ${number}, so its text cannot change any more. Raise the version in the plan.`);
  }
}

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const SUMMARY = 'id, library, version, number, author_name AS "authorName", library_build AS "libraryBuild", created_at AS "createdAt", finished_by AS "finishedBy", finished_at AS "finishedAt"';

/** Submissions, kept as text. Nothing here changes the text of one or deletes it. */
export class Store {
  private readonly maxBytes: number;
  private readonly maxSubmissions: number;

  constructor(
    private readonly pool: Pool,
    options: { readonly maxBytes?: number; readonly maxSubmissions?: number } = {},
  ) {
    this.maxBytes = options.maxBytes ?? 1_073_741_824;
    this.maxSubmissions = options.maxSubmissions ?? 10_000;
  }

  save(input: NewSubmission): Promise<Submission> {
    return this.change((client) => this.insert(client, input));
  }

  /** Adds tests to a submission. `known` is its `testChanges` when they were checked together. */
  addTests(id: string, known: number, files: readonly { readonly name: string; readonly text: string }[], origin: Origin, authorName: string, takenFrom: string | null = null): Promise<void> {
    return this.change(async (client) => {
      if (await testChanges(client, id) !== known) throw new TestsChanged();
      await this.insertTests(client, id, files, origin, authorName, takenFrom);
      await this.checkRoom(client);
    });
  }

  /** Marks the version of a submission finished. Null when there is no such submission with all of its texts. */
  finish(id: string, finishedBy: string): Promise<SubmissionSummary | null> {
    return this.change(async (client) => {
      const found = await this.get(id, client);
      if (found === null || found.files.some((file) => file.text === null)) return null;
      const already = await this.finished(found.library, found.version, client);
      if (already !== null) throw new VersionFinished(already);
      const { rows } = await client.query<SubmissionSummary>(`UPDATE submission SET finished_at = now(), finished_by = $2 WHERE id = $1 RETURNING ${SUMMARY}`, [id, finishedBy]);
      return rows[0]!;
    });
  }

  /** The submission with which a version was finished, if it was. */
  async finished(library: string, version: string, from: Pool | PoolClient = this.pool): Promise<SubmissionSummary | null> {
    const { rows } = await from.query<SubmissionSummary>(`SELECT ${SUMMARY} FROM submission WHERE library = $1 AND version = $2 AND finished_at IS NOT NULL`, [library, version]);
    return rows[0] ?? null;
  }

  /** Throws when the version is finished with a plan or documents that are not these. Test patients and the name of the plan's file do not count. */
  async checkVersion(library: string, version: string, files: NewSubmission['files'], from: Pool | PoolClient = this.pool): Promise<void> {
    const finished = await this.finished(library, version, from);
    if (finished === null) return;
    const { rows } = await from.query<StoredFile>('SELECT role, name, sha256 FROM submission_file WHERE submission_id = $1', [finished.id]);
    const keys = (all: readonly Omit<StoredFile, 'text'>[]) => JSON.stringify(all.map((f) => [f.role, f.role === 'document' ? f.name : '', f.sha256]).sort());
    const given = files.filter((f) => f.role !== 'case').map((f) => ({ ...f, sha256: sha256Of(f.text) }));
    if (keys(rows) !== keys(given)) throw new VersionFinished(finished);
  }

  /** False when the submission has no such test, or has it no longer. */
  async removeTest(id: string, test: string, removedBy: string): Promise<boolean> {
    if (!UUID.test(id) || !UUID.test(test)) return false;
    const { rowCount } = await this.change((client) => client.query('UPDATE test SET removed_at = now(), removed_by = $3 WHERE submission_id = $1 AND id = $2 AND removed_at IS NULL', [id, test, removedBy]));
    return rowCount === 1;
  }

  /** One change at a time, all of it or none of it. */
  async change<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      // ponytail: one lock for every save. It guards the total and the next number; a lock for each library is enough if saves ever wait.
      await client.query('SELECT pg_advisory_xact_lock(4018)');
      const done = await work(client);
      await client.query('COMMIT');
      return done;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async keepText(client: PoolClient, { name, text }: { readonly name: string; readonly text: string }): Promise<string> {
    const sha256 = sha256Of(text);
    await client.query('INSERT INTO file_text (sha256, text, bytes) VALUES ($1, $2, $3) ON CONFLICT (sha256) DO NOTHING', [sha256, text, Buffer.byteLength(text, 'utf8')]);
    const { rows } = await client.query('SELECT 1 FROM file_text WHERE sha256 = $1 AND text IS NULL', [sha256]);
    if (rows.length > 0) throw new TextRemoved(name);
    return sha256;
  }

  private async insertTests(client: PoolClient, id: string, files: readonly { readonly name: string; readonly text: string }[], origin: Origin, authorName: string | null, takenFrom: string | null = null): Promise<void> {
    for (const file of files) {
      const sha256 = await this.keepText(client, file);
      // clock_timestamp, because now() is the same for the whole transaction and the order would be lost.
      await client.query('INSERT INTO test (submission_id, name, sha256, origin, author_name, taken_from, created_at) VALUES ($1, $2, $3, $4, $5, $6, clock_timestamp()) ON CONFLICT (submission_id, sha256) WHERE removed_at IS NULL DO NOTHING', [id, file.name, sha256, origin, authorName, takenFrom]);
    }
  }

  /** Submissions and drafts have as much room each, so that drafts nobody finishes never keep a plan from being submitted. */
  async checkRoom(client: PoolClient, of: 'submissions' | 'drafts' = 'submissions'): Promise<void> {
    // After the rows, so that this save is counted too. 200 bytes stand for what a row takes besides its name.
    // A text that a submission has as well counts there only.
    // ponytail: adds up every row at each save. Keep a running total if a save ever gets slow.
    const submitted = '(EXISTS (SELECT 1 FROM submission_file WHERE sha256 = t.sha256) OR EXISTS (SELECT 1 FROM test WHERE sha256 = t.sha256))';
    const { rows: held } = await client.query<{ bytes: string; count: string }>(of === 'submissions'
      ? `SELECT (SELECT coalesce(sum(bytes), 0) FROM file_text t WHERE text IS NOT NULL AND ${submitted})
              + (SELECT coalesce(sum(octet_length(name) + 200), 0) FROM (SELECT name FROM submission_file UNION ALL SELECT name FROM test) named) AS bytes,
                (SELECT count(*) FROM submission) AS count`
      : `SELECT (SELECT coalesce(sum(bytes), 0) FROM file_text t WHERE text IS NOT NULL AND NOT ${submitted})
              + (SELECT coalesce(sum(octet_length(name) + 200), 0) FROM draft_file) AS bytes,
                (SELECT count(*) FROM draft) AS count`);
    if (Number(held[0]!.bytes) > this.maxBytes || Number(held[0]!.count) > this.maxSubmissions) throw new StoreFull(of);
  }

  private async insert(client: PoolClient, input: NewSubmission): Promise<Submission> {
    await this.checkVersion(input.library, input.version, input.files, client);
    const { rows } = await client.query<SubmissionSummary>(
      `INSERT INTO submission (library, version, number, author_name, library_build)
       SELECT $1::text, $2::text, coalesce(max(number), 0) + 1, $3, $4 FROM submission WHERE library = $1::text AND version = $2::text
       RETURNING ${SUMMARY}`,
      [input.library, input.version, input.authorName, input.libraryBuild],
    );
    const submission = rows[0]!;
    for (const [position, file] of input.files.filter((f) => f.role !== 'case').entries()) {
      await client.query('INSERT INTO submission_file (submission_id, position, role, name, sha256) VALUES ($1, $2, $3, $4, $5)', [submission.id, position, file.role, file.name, await this.keepText(client, file)]);
    }
    await this.insertTests(client, submission.id, input.files.filter((f) => f.role === 'case'), 'file', null);
    await this.checkRoom(client);
    return { ...submission, ...(await contentOf(client, submission.id)) };
  }

  /** The newest 200 submissions, of every library or of one. */
  async list(library?: string): Promise<SubmissionSummary[]> {
    // ponytail: no paging, so older ones are reached by their address only. Add a search when 200 are not enough.
    const { rows } = await this.pool.query<SubmissionSummary>(
      `SELECT ${SUMMARY} FROM submission WHERE $1::text IS NULL OR library = $1 ORDER BY created_at DESC, number DESC LIMIT 200`, [library ?? null],
    );
    return rows;
  }

  /**
   * The newest submission of a library that has or had tests, or null. One whose tests somebody removed hides those
   * before it: an older one would bring back what was taken out.
   */
  async newestWithTests(library: string): Promise<Submission | null> {
    const { rows } = await this.pool.query<{ id: string }>('SELECT id FROM submission s WHERE library = $1 AND EXISTS (SELECT 1 FROM test WHERE submission_id = s.id) ORDER BY created_at DESC, number DESC LIMIT 1', [library]);
    return rows[0] ? this.get(rows[0].id) : null;
  }

  async get(id: string, from: Pool | PoolClient = this.pool): Promise<Submission | null> {
    if (!UUID.test(id)) return null;
    const { rows } = await from.query<SubmissionSummary>(`SELECT ${SUMMARY} FROM submission WHERE id = $1`, [id]);
    return rows[0] === undefined ? null : { ...rows[0], ...(await contentOf(from, id)) };
  }
}

export const sha256Of = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex');

async function testChanges(from: Pool | PoolClient, id: string): Promise<number> {
  const { rows } = await from.query<{ changes: string }>('SELECT count(*) + count(removed_at) AS changes FROM test WHERE submission_id = $1', [id]);
  return Number(rows[0]!.changes);
}

async function contentOf(from: Pool | PoolClient, id: string): Promise<Pick<Submission, 'files' | 'tests' | 'removedTests' | 'testChanges'>> {
  // Counted first: a test that comes in between then makes a later save fail, and is never overlooked.
  const changes = await testChanges(from, id);
  const files = await from.query<StoredFile>('SELECT f.name, f.role, f.sha256, t.text FROM submission_file f JOIN file_text t USING (sha256) WHERE f.submission_id = $1 ORDER BY f.position', [id]);
  const { rows: tests } = await from.query<StoredTest & { readonly removedBy: string | null; readonly removedAt: Date | null }>(`SELECT c.id, c.name, c.origin, t.text, c.author_name AS "authorName", c.created_at AS "createdAt",
            c.removed_by AS "removedBy", c.removed_at AS "removedAt",
            CASE WHEN s.id IS NULL THEN NULL ELSE json_build_object('version', s.version, 'number', s.number) END AS "takenFrom"
       FROM test c JOIN file_text t USING (sha256) LEFT JOIN submission s ON s.id = c.taken_from WHERE c.submission_id = $1 ORDER BY c.created_at, c.id`, [id]);
  return {
    files: files.rows, testChanges: changes,
    tests: tests.flatMap(({ removedBy, removedAt, ...test }) => (removedAt === null ? [test] : [])),
    removedTests: tests.filter((test): test is RemovedTest => test.removedAt !== null),
  };
}
