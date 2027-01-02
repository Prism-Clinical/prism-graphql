import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool } from 'pg';
import { Drafts } from './drafts';
import { runCheck, runJob } from './run-check';
import { createServer } from './server';
import { Store } from './store';

async function main(): Promise<void> {
  const connectionString = process.env.PPL_DATABASE_URL;
  if (!connectionString) throw new Error('Set PPL_DATABASE_URL to the database of ppl-service. See README.md.');
  const port = Number(process.env.PORT ?? 4018);
  const pool = new Pool({ connectionString, max: 5 });
  // Without a listener, a lost connection would end the process.
  pool.on('error', (error) => console.error(`database connection lost: ${error.name}`));
  await pool.query('SELECT removed_at, finished_at, draft_file.number FROM submission, test, draft_file LIMIT 1');

  const libraryBuild = readFileSync(join(__dirname, 'library-build.txt'), 'utf8').trim();
  const store = new Store(pool);
  const server = await createServer({ store, drafts: new Drafts(pool, store), runCheck, runJob, libraryBuild });
  // 127.0.0.1 only: the dashboard's server is the one caller.
  server.listen(port, '127.0.0.1', () => console.log(`ppl-service listens on 127.0.0.1:${port}, PPL library ${libraryBuild.slice(0, 12)}`));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
