import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool } from 'pg';

/** A pool on the empty test database, with the tables made afresh. Fails without one: these tests are never skipped. */
export async function testPool(): Promise<Pool> {
  const connectionString = process.env.PPL_TEST_DATABASE_URL;
  if (!connectionString) throw new Error('Set PPL_TEST_DATABASE_URL to an empty test database. See README.md.');
  const pool = new Pool({ connectionString });
  const { rows } = await pool.query<{ name: string }>('SELECT current_database() AS name');
  if (!rows[0]!.name.startsWith('verify_')) throw new Error(`These tests drop tables, so they run only on a database named verify_…, and this is ${rows[0]!.name}.`);
  await pool.query('DROP TABLE IF EXISTS draft_file, draft_change, draft, test, submission_file, submission, file_text');
  for (const file of ['001_submissions', '002_tests', '003_taken_tests', '004_removed_tests', '005_finished', '006_drafts']) await pool.query(readFileSync(join(__dirname, `../../db/${file}.sql`), 'utf8'));
  return pool;
}
