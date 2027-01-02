import type { Pool, PoolClient } from 'pg';
import { roleOf, tooMuch } from './files';
import { sha256Of, UUID, type Store } from './store';

/** Set when the file first comes in, so that a PPL file stays one while its first line is being typed. */
export type DraftKind = 'ppl' | 'document' | 'case';

export interface DraftSummary {
  readonly id: string;
  readonly name: string;
  /** Of the present text. It goes up with every change (BUILD R-BLD-19). */
  readonly number: number;
  readonly changedAt: Date;
  /** The submission it came from, if any. */
  readonly from: { readonly id: string; readonly library: string; readonly version: string; readonly number: number } | null;
}

export interface DraftFile {
  readonly name: string;
  readonly kind: DraftKind;
  /** Null once an operator has removed it. */
  readonly text: string | null;
}

export interface Draft extends DraftSummary {
  readonly files: readonly DraftFile[];
}

/** A text that is kept, with the names of the files that differ from the one before. */
export interface KeptText { readonly number: number; readonly changedAt: Date; readonly files: readonly string[] }

/** What a file holds from now on. Null takes it out of the draft. */
export interface FileEdit { readonly name: string; readonly text: string | null }

/** Why a draft cannot be kept like this, in words for the author. */
export class DraftRefused extends Error {}

const MAX_BYTES = 2_000_000;
const KEPT = 200;
const SUMMARY = `d.id, d.name, c.number, c.created_at AS "changedAt",
  CASE WHEN s.id IS NULL THEN NULL ELSE json_build_object('id', s.id, 'library', s.library, 'version', s.version, 'number', s.number) END AS "from"
  FROM draft d
  JOIN LATERAL (SELECT number, created_at FROM draft_change WHERE draft_id = d.id ORDER BY number DESC LIMIT 1) c ON true
  LEFT JOIN submission s ON s.id = d.from_submission`;

const kindOf = (text: string): DraftKind => {
  const role = roleOf(text);
  return role === 'case' || role === 'document' ? role : 'ppl';
};

/** Refuses what could not be kept or opened. `files` is the whole draft as it would be. */
function fit(files: readonly DraftFile[]): void {
  const plans = files.filter((file) => file.kind === 'ppl');
  // R-BLD-37. A part needs its plan, so a part alone is not a whole plan either.
  if (plans.length > 1 || plans.some((file) => roleOf(file.text ?? '') === 'part')) throw new DraftRefused("This plan has several PPL files. The builder can't open it yet.");
  if (plans.length === 0) throw new DraftRefused('A draft needs its PPL file. Such a file starts with ppl and a number.');
  const texts = files.map(({ name, text }) => ({ name, text: text ?? '' }));
  if (texts.some(({ name }) => name.trim() === '')) throw new DraftRefused('A file needs a name.');
  const bad = texts.find(({ name, text }) => `${name}${text}`.includes('\u0000') || !name.isWellFormed() || !text.isWellFormed());
  if (bad) throw new DraftRefused(`"${bad.name.replaceAll('\u0000', '')}" holds characters that are not text, so it cannot be kept.`);
  const refusal = tooMuch(texts);
  if (refusal !== null) throw new DraftRefused(refusal);
  if (texts.reduce((sum, { text }) => sum + Buffer.byteLength(text, 'utf8'), 0) > MAX_BYTES) throw new DraftRefused('These files are larger than 2 MB together.');
}

/** Drafts with their earlier texts (BUILD R-BLD-18 to 20). */
export class Drafts {
  constructor(private readonly pool: Pool, private readonly store: Store) {}

  /** The newest 200. */
  async list(): Promise<DraftSummary[]> {
    return (await this.pool.query<DraftSummary>(`SELECT ${SUMMARY} ORDER BY c.created_at DESC, d.id LIMIT 200`)).rows;
  }

  /** The present text, or an earlier one that is still kept. */
  async get(id: string, at: number | null = null, from: Pool | PoolClient = this.pool): Promise<Draft | null> {
    if (!UUID.test(id)) return null;
    // One query, so that a change or a removal in between cannot mix two texts.
    const { rows } = await from.query<Draft>(
      `SELECT x.id, x.name, k.number, k.created_at AS "changedAt", x."from", coalesce((
         SELECT json_agg(json_build_object('name', f.name, 'kind', f.kind, 'text', t.text) ORDER BY array_position(ARRAY['ppl', 'document', 'case'], f.kind), f.name)
           FROM (SELECT DISTINCT ON (name) name, kind, sha256 FROM draft_file WHERE draft_id = x.id AND number <= k.number ORDER BY name, number DESC) f
           JOIN file_text t USING (sha256)), '[]') AS files
         FROM (SELECT ${SUMMARY} WHERE d.id = $1) x JOIN draft_change k ON k.draft_id = x.id AND k.number = coalesce($2::integer, x.number)`, [id, at]);
    return rows[0] ?? null;
  }

  /** Every earlier text that is kept, the newest first. */
  async earlier(id: string): Promise<KeptText[]> {
    if (!UUID.test(id)) return [];
    const { rows } = await this.pool.query<KeptText>(
      `SELECT c.number, c.created_at AS "changedAt", ARRAY(SELECT name FROM draft_file WHERE draft_id = $1 AND number = c.number ORDER BY name) AS files
         FROM draft_change c WHERE c.draft_id = $1 AND c.number < (SELECT max(number) FROM draft_change WHERE draft_id = $1) ORDER BY c.number DESC`, [id]);
    return rows;
  }

  create(name: string, files: readonly { readonly name: string; readonly text: string }[], fromSubmission: string | null): Promise<Draft> {
    return this.store.change(async (client) => {
      if (new Set(files.map((file) => file.name)).size < files.length) throw new DraftRefused('Two files have the same name.');
      const all = files.map((file) => ({ ...file, kind: kindOf(file.text) }));
      fit(all);
      const { rows } = await client.query<{ id: string }>('INSERT INTO draft (name, from_submission) VALUES ($1, $2) RETURNING id', [name, fromSubmission]);
      const { id } = rows[0]!;
      await this.write(client, id, 1, all);
      await this.store.checkRoom(client);
      return (await this.get(id, null, client))!;
    });
  }

  /**
   * Saves what differs. `known` is the number of the text that it was made from. When somebody else has changed the
   * draft since, nothing is saved and `saved` is false (R-BLD-19). Null when there is no such draft.
   */
  change(id: string, known: number, edits: readonly FileEdit[]): Promise<{ readonly saved: boolean; readonly number: number; readonly changedAt: Date } | null> {
    return this.store.change(async (client) => {
      const now = await this.get(id, null, client);
      if (now === null) return null;
      if (now.number !== known) return { saved: false, number: now.number, changedAt: now.changedAt };
      if (new Set(edits.map((file) => file.name)).size < edits.length) throw new DraftRefused('Two files have the same name.');
      const old = new Map(now.files.map((file) => [file.name, file]));
      // Compared with what is there, so that the same text again makes no earlier text. A file that is not there cannot go.
      const differs = edits.flatMap(({ name, text }) => {
        const before = old.get(name);
        if (before ? before.text === text && text !== null : text === null) return [];
        return [{ name, text, kind: before?.kind ?? kindOf(text ?? '') }];
      });
      if (differs.length === 0) return { saved: true, number: now.number, changedAt: now.changedAt };
      const after = new Map(old);
      for (const file of differs) file.text === null ? after.delete(file.name) : after.set(file.name, file);
      fit([...after.values()]);
      await this.write(client, id, known + 1, differs);
      await this.forget(client, id);
      await this.store.checkRoom(client);
      const { changedAt } = (await client.query<{ changedAt: Date }>('SELECT created_at AS "changedAt" FROM draft_change WHERE draft_id = $1 AND number = $2', [id, known + 1])).rows[0]!;
      return { saved: true, number: known + 1, changedAt };
    });
  }

  /** False when there is no such draft. The name is no text, so it makes no earlier one. */
  async rename(id: string, name: string): Promise<boolean> {
    return UUID.test(id) && (await this.pool.query('UPDATE draft SET name = $2 WHERE id = $1', [id, name])).rowCount === 1;
  }

  /** Removes it with its earlier texts. False when there is no such draft. */
  async remove(id: string): Promise<boolean> {
    if (!UUID.test(id)) return false;
    return this.store.change(async (client) => {
      const texts = await client.query<{ sha256: string }>('SELECT DISTINCT sha256 FROM draft_file WHERE draft_id = $1 AND sha256 IS NOT NULL', [id]);
      const { rowCount } = await client.query('DELETE FROM draft WHERE id = $1', [id]);
      await dropUnused(client, texts.rows.map((row) => row.sha256));
      return rowCount === 1;
    });
  }

  private async write(client: PoolClient, id: string, number: number, files: readonly (FileEdit & { readonly kind: DraftKind })[]): Promise<void> {
    await client.query('INSERT INTO draft_change (draft_id, number) VALUES ($1, $2)', [id, number]);
    for (const { name, text, kind } of files) {
      const sha256 = text === null ? null : await this.store.keepText(client, { name, text });
      await client.query('INSERT INTO draft_file (draft_id, number, name, kind, sha256) VALUES ($1, $2, $3, $4, $5)', [id, number, name, kind, sha256]);
    }
  }

  /** Keeps the present text, the newest 200 earlier ones and the last of each day (UTC). */
  private async forget(client: PoolClient, id: string): Promise<void> {
    const { rowCount } = await client.query(
      `DELETE FROM draft_change WHERE draft_id = $1 AND number IN (
         SELECT number FROM (SELECT number, row_number() OVER (ORDER BY number DESC) AS nth,
                                    row_number() OVER (PARTITION BY (created_at AT TIME ZONE 'UTC')::date ORDER BY number DESC) AS nth_of_day
                               FROM draft_change WHERE draft_id = $1) all_of_them WHERE nth > ${KEPT + 1} AND nth_of_day > 1)`, [id]);
    if (rowCount === 0) return;
    // A file's text goes when no text that is kept has it.
    const { rows } = await client.query<{ sha256: string | null }>(
      `DELETE FROM draft_file f USING (
         SELECT name, number, lead(number) OVER (PARTITION BY name ORDER BY number) AS next FROM draft_file WHERE draft_id = $1) r
       WHERE f.draft_id = $1 AND f.name = r.name AND f.number = r.number
         AND NOT EXISTS (SELECT 1 FROM draft_change c WHERE c.draft_id = $1 AND c.number >= r.number AND (r.next IS NULL OR c.number < r.next))
       RETURNING f.sha256`, [id]);
    await dropUnused(client, rows.flatMap((row) => (row.sha256 === null ? [] : [row.sha256])));
  }
}

/** A text that an operator removed keeps its row, or the same text could come back. */
async function dropUnused(client: PoolClient, texts: readonly string[]): Promise<void> {
  await client.query(
    `DELETE FROM file_text t WHERE t.sha256 = ANY($1::char(64)[]) AND t.text IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM draft_file WHERE sha256 = t.sha256)
        AND NOT EXISTS (SELECT 1 FROM submission_file WHERE sha256 = t.sha256)
        AND NOT EXISTS (SELECT 1 FROM test WHERE sha256 = t.sha256)`, [texts]);
}
