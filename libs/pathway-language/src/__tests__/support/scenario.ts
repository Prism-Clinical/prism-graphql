/**
 * Test support. The JSON scenario files of `try/` as engine input, for the tests that still read them (the files
 * go with card P5.10). This was `scenarioInput` of the try command until its JSON path was removed (card P5.8).
 */
import type { RawExecutionInput } from '../../index';

export class InputError extends Error {}

const SCENARIO_FIELDS = ['description', 'snapshot', 'context', 'records', 'retractions', 'coverage', 'failures', 'rejectedItems'];
const REQUIRED = SCENARIO_FIELDS.filter((f) => f !== 'description');
const CONTEXT_FIELDS = ['subject', 'episode', 'encounter'];
type Json = { [k: string]: unknown };
const isObject = (v: unknown): v is Json => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Exact mapping (nothing defaulted, nothing ignored):
 * context.subject → subject; context.episode → contextEpisode; context.encounter → contextEncounter;
 * records → revisions; retractions → retractions;
 * {snapshot, coverage, failures, rejectedItems} → snapshot {id, coverage, failures, rejectedItems}.
 * `description` is display text only. Values are passed through unchanged for the engine to validate.
 */
export function scenarioInput(s: unknown): { input: RawExecutionInput; description: string | null } {
  if (!isObject(s)) throw new InputError('scenario must be a JSON object');
  const unknown = Object.keys(s).filter((k) => !SCENARIO_FIELDS.includes(k));
  if (unknown.length > 0) throw new InputError(`scenario has unsupported field(s) ${unknown.join(', ')}; supported: ${SCENARIO_FIELDS.join(', ')} (clock, mode and supersedesSnapshot are not read by the executor)`);
  const missing = REQUIRED.filter((k) => !(k in s));
  if (missing.length > 0) throw new InputError(`scenario is missing field(s) ${missing.join(', ')} (write [] for none; nothing is defaulted)`);
  if ('description' in s && typeof s.description !== 'string') throw new InputError('scenario description must be a string');
  const c = s.context;
  if (!isObject(c)) throw new InputError('scenario context must be an object {subject, episode, encounter}');
  const cu = Object.keys(c).filter((k) => !CONTEXT_FIELDS.includes(k));
  if (cu.length > 0) throw new InputError(`scenario context has unsupported field(s) ${cu.join(', ')}; supported: ${CONTEXT_FIELDS.join(', ')}`);
  const cm = CONTEXT_FIELDS.filter((k) => !(k in c));
  if (cm.length > 0) throw new InputError(`scenario context is missing field(s) ${cm.join(', ')}`);
  const input = {
    subject: c.subject,
    revisions: s.records,
    retractions: s.retractions,
    contextEncounter: c.encounter,
    contextEpisode: c.episode,
    snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems },
  } as unknown as RawExecutionInput;
  return { input, description: (s.description as string | undefined) ?? null };
}
