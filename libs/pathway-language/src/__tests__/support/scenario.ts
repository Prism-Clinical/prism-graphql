/**
 * Test support. A scenario in the shape the JSON scenario files of `try/` had, as engine input, for the tests that
 * build their inputs from one. The files went with card P5.10; `caseScenario` reads the case file in their place.
 * `scenarioInput` was the try command's own until its JSON path was removed (card P5.8).
 */
import { readFileSync } from 'node:fs';
import { parseCases } from '../../case/parse';
import type { RawExecutionInput } from '../../index';
import { oldForm } from '../../s1/payload';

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

/** As the tests read a parsed JSON file: untyped. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Scenario = { [k: string]: any };

/**
 * Card P5.10: a scenario of `try/` is a case file. This gives the patient of one case file in the shape the JSON
 * scenario files had (`records`, `retractions`, `coverage`, `failures`, `rejectedItems`, each value in its old
 * form), for the tests that build their inputs from it. `description` is the comment on the file's first line.
 */
export function caseScenario(path: string): Scenario {
  const text = readFileSync(path, 'utf8');
  const parsed = parseCases(text, path);
  const [node, ...others] = parsed.tree?.cases ?? [];
  if (parsed.diagnostics.length > 0 || node === undefined || others.length > 0) throw new InputError(`${path} is not one case with no error: ${JSON.stringify(parsed.diagnostics)}`);
  const old = (statements: readonly { readonly built: unknown }[]) => statements.map((s) => oldForm(s.built));
  const first = text.split('\n')[0]!;
  return {
    ...(first.startsWith('// ') ? { description: first.slice(3) } : {}),
    snapshot: node.snapshot!.value,
    context: { subject: node.context!.subject, episode: node.context!.episode, encounter: node.context!.encounter },
    records: old(node.records),
    retractions: old(node.retractions),
    coverage: old(node.coverage),
    failures: old(node.failures),
    rejectedItems: old(node.rejected),
  };
}

/** Card P5.10: the actor and the chart statements of the assessment trial, which were JSON files in `try/assess/`. Each call gives a new value. */
export const assessActor = (): Scenario => ({ actorId: 'synthetic-provider-1', grants: [{ action: 'respond-assessment', subject: 'P1' }] });
export const assessChart = (): Scenario => ({
  coverage: [{ id: 'cov-chart-snap-2', appliesTo: { snapshot: 'snap-2' }, recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s1', 's2'], status: 'Complete', attestedBy: 'demo-adapter@1' }],
  failures: [],
  rejectedItems: [],
});
