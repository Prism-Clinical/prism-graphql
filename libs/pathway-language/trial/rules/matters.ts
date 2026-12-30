/**
 * Trial, throwaway, nonclinical (P0.11): the "matters" rule, written from the text of R-FIX-5.
 *
 * "An item is open if it is unknown or undecided. A condition is open if its result is not settled yet."
 * "An open item matters to a condition if there is a path from the item up to that condition on which every
 * condition is open."
 */
import type { Cond, Program, Recommendation } from './read';

/** The state of one item for one patient. */
export type State = 'T' | 'F' | 'unknown' | 'undecided';
/** Items by name. A name found here is an item; any other name is followed through its `define`. */
export type Env = ReadonlyMap<string, State>;
export type Value = 'T' | 'F' | 'open';
export interface Item { name: string; kind: 'unknown' | 'undecided' }
type Defines = Pick<Program, 'defines'>;

/** The item at this place, or the condition a name stands for, or neither. */
function resolve(c: Cond, env: Env, p: Defines): { item: string; state: State } | { define: Cond } | null {
  if (c.op === 'undecided') return { item: c.name, state: 'undecided' };
  if (c.op === 'value') {
    const state = env.get(c.evidence);
    if (state === undefined) throw new Error(`no value for evidence "${c.evidence}"`);
    return { item: c.evidence, state };
  }
  if (c.op !== 'name') return null;
  const state = env.get(c.name);
  if (state !== undefined) return { item: c.name, state };
  const define = p.defines.get(c.name);
  if (!define) throw new Error(`no define and no value for "${c.name}"`);
  return { define };
}

/** Three-valued logic: false wins in `and`, true wins in `or`, otherwise an open part leaves the result open. */
export function evaluate(c: Cond, env: Env, p: Defines): Value {
  if (c.op === 'const') return c.value ? 'T' : 'F';
  if (c.op === 'not') {
    const v = evaluate(c.arg, env, p);
    return v === 'T' ? 'F' : v === 'F' ? 'T' : 'open';
  }
  if (c.op === 'and' || c.op === 'or') {
    const [a, b] = [evaluate(c.args[0], env, p), evaluate(c.args[1], env, p)];
    const wins = c.op === 'and' ? 'F' : 'T';
    if (a === wins || b === wins) return wins;
    return a === 'open' || b === 'open' ? 'open' : a;
  }
  const r = resolve(c, env, p)!;
  if ('define' in r) return evaluate(r.define, env, p);
  return r.state === 'T' || r.state === 'F' ? r.state : 'open';
}

/** The path rule: go down from the condition only through open conditions, and list the open items reached. */
export function matters(c: Cond, env: Env, p: Defines): Item[] {
  const found = new Map<string, Item>();
  const walk = (at: Cond): void => {
    if (evaluate(at, env, p) !== 'open') return;
    if (at.op === 'not') return walk(at.arg);
    if (at.op === 'and' || at.op === 'or') return at.args.forEach(walk);
    const r = resolve(at, env, p);
    if (!r) return;
    if ('define' in r) return walk(r.define);
    found.set(r.item, { name: r.item, kind: r.state as Item['kind'] });
  };
  walk(c);
  return [...found.values()];
}

/**
 * "For a recommendation, take the first row that fits": indication false, nothing; an exclusion true, open items in
 * the indication; otherwise open items in the indication, requirements and exclusions.
 * Reading taken here: "open items in" a condition are those that matter to it by the path rule. The table could also
 * be read as every open item written in it. The hand cases cannot tell the two readings apart.
 */
export function recommendationMatters(r: Recommendation, env: Env, p: Defines): Item[] {
  const all = (conditions: Cond[]) => [...new Map(conditions.flatMap((c) => matters(c, env, p)).map((i) => [i.name, i])).values()];
  if (evaluate(r.indicated, env, p) === 'F') return [];
  if (r.excluded.some((c) => evaluate(c, env, p) === 'T')) return all([r.indicated]);
  return all([r.indicated, ...r.requires, ...r.excluded]);
}

/** The four-row result table of R-FIX-5, from what matters for this patient. */
export function resultRow(items: Item[]): { row: 'Nothing' | 'Unknown only' | 'Undecided only' | 'Both'; unknown: string[]; undecided: string[] } {
  const unknown = items.filter((i) => i.kind === 'unknown').map((i) => i.name);
  const undecided = items.filter((i) => i.kind === 'undecided').map((i) => i.name);
  const row = undecided.length > 0 ? (unknown.length > 0 ? 'Both' : 'Undecided only') : unknown.length > 0 ? 'Unknown only' : 'Nothing';
  return { row, unknown, undecided };
}
