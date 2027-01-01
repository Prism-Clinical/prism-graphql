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
}

export interface Submission extends SubmissionSummary {
  readonly files: readonly StoredFile[];
}

export interface NewSubmission {
  readonly library: string;
  readonly version: string;
  readonly authorName: string;
  readonly libraryBuild: string;
  readonly files: readonly { readonly name: string; readonly role: FileRole; readonly text: string }[];
}

export class StoreFull extends Error {
  constructor() {
    super('There is no room for new submissions. Ask an operator.');
  }
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const SUMMARY = 'id, library, version, number, author_name AS "authorName", library_build AS "libraryBuild", created_at AS "createdAt"';

/** Submissions, kept as text. Nothing here changes or deletes one. */
export class Store {
  private readonly maxBytes: number;

  constructor(
    private readonly pool: Pool,
    options: { readonly maxBytes?: number } = {},
  ) {
    this.maxBytes = options.maxBytes ?? 1_073_741_824;
  }

  async save(input: NewSubmission): Promise<Submission> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const saved = await this.insert(client, input);
      await client.query('COMMIT');
      return saved;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async insert(client: PoolClient, input: NewSubmission): Promise<Submission> {
    // ponytail: one lock for every save. It guards the total and the next number; a lock for each library is enough if saves ever wait.
    await client.query('SELECT pg_advisory_xact_lock(4018)');
    const files = input.files.map((file) => ({ ...file, sha256: createHash('sha256').update(file.text, 'utf8').digest('hex') }));
    for (const file of files) {
      await client.query('INSERT INTO file_text (sha256, text, bytes) VALUES ($1, $2, $3) ON CONFLICT (sha256) DO NOTHING', [file.sha256, file.text, Buffer.byteLength(file.text, 'utf8')]);
    }
    const total = await client.query<{ bytes: string }>('SELECT coalesce(sum(bytes), 0) AS bytes FROM file_text WHERE text IS NOT NULL');
    if (Number(total.rows[0]!.bytes) > this.maxBytes) throw new StoreFull();

    const { rows } = await client.query<SubmissionSummary>(
      `INSERT INTO submission (library, version, number, author_name, library_build)
       SELECT $1::text, $2::text, coalesce(max(number), 0) + 1, $3, $4 FROM submission WHERE library = $1::text AND version = $2::text
       RETURNING ${SUMMARY}`,
      [input.library, input.version, input.authorName, input.libraryBuild],
    );
    const submission = rows[0]!;
    for (const [position, file] of files.entries()) {
      await client.query('INSERT INTO submission_file (submission_id, position, role, name, sha256) VALUES ($1, $2, $3, $4, $5)', [submission.id, position, file.role, file.name, file.sha256]);
    }
    return { ...submission, files: await filesOf(client, submission.id) };
  }

  /** The latest submission of each library, newest first. */
  async listPlans(): Promise<SubmissionSummary[]> {
    // ponytail: no paging. Add it when a list is too long to read.
    const { rows } = await this.pool.query<SubmissionSummary>(
      `SELECT * FROM (SELECT DISTINCT ON (library) ${SUMMARY} FROM submission ORDER BY library, created_at DESC, number DESC) latest ORDER BY "createdAt" DESC`,
    );
    return rows;
  }

  /** Every submission of one library, newest first. */
  async listSubmissions(library: string): Promise<SubmissionSummary[]> {
    const { rows } = await this.pool.query<SubmissionSummary>(`SELECT ${SUMMARY} FROM submission WHERE library = $1 ORDER BY created_at DESC, number DESC`, [library]);
    return rows;
  }

  async get(id: string): Promise<Submission | null> {
    if (!UUID.test(id)) return null;
    const { rows } = await this.pool.query<SubmissionSummary>(`SELECT ${SUMMARY} FROM submission WHERE id = $1`, [id]);
    return rows[0] === undefined ? null : { ...rows[0], files: await filesOf(this.pool, id) };
  }
}

async function filesOf(from: Pool | PoolClient, id: string): Promise<StoredFile[]> {
  const { rows } = await from.query<StoredFile>('SELECT f.name, f.role, f.sha256, t.text FROM submission_file f JOIN file_text t USING (sha256) WHERE f.submission_id = $1 ORDER BY f.position', [id]);
  return rows;
}
