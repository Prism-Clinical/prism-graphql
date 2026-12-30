/**
 * Trial, throwaway, nonclinical (P0.11): tries every combination, for conditions only. This is the card's own
 * standard, not the spec's. It has its own evaluator (numbers, min and max), so it shares no logic with matters.ts.
 *
 * An open item is needed if giving it true or false changes the three-valued result, for some choice of true, false
 * or still open for the other open items (`strict`). A second list keeps the other open items open (`othersOpen`).
 */
import type { Cond, Program } from './read';
import type { Env } from './matters';

type Defines = Pick<Program, 'defines'>;
const NUMBER = { T: 1, F: 0, unknown: 0.5, undecided: 0.5 } as const;

/** Every item under the condition, through defines, with its value as a number: 1 true, 0 false, 0.5 open. */
function items(c: Cond, env: Env, p: Defines, into = new Map<string, number>()): Map<string, number> {
  if (c.op === 'not') items(c.arg, env, p, into);
  else if (c.op === 'and' || c.op === 'or') c.args.forEach((a) => items(a, env, p, into));
  else if (c.op === 'undecided') into.set(c.name, 0.5);
  else if (c.op === 'value') into.set(c.evidence, NUMBER[env.get(c.evidence)!]);
  else if (c.op === 'name') {
    const state = env.get(c.name);
    if (state !== undefined) into.set(c.name, NUMBER[state]);
    else items(p.defines.get(c.name)!, env, p, into);
  }
  return into;
}

function value(c: Cond, at: Map<string, number>, env: Env, p: Defines): number {
  switch (c.op) {
    case 'const': return c.value ? 1 : 0;
    case 'not': return 1 - value(c.arg, at, env, p);
    case 'and': return Math.min(value(c.args[0], at, env, p), value(c.args[1], at, env, p));
    case 'or': return Math.max(value(c.args[0], at, env, p), value(c.args[1], at, env, p));
    case 'undecided': return at.get(c.name)!;
    case 'value': return at.get(c.evidence)!;
    case 'name': return at.has(c.name) ? at.get(c.name)! : value(p.defines.get(c.name)!, at, env, p);
  }
}

export const openItems = (c: Cond, env: Env, p: Defines): string[] => [...items(c, env, p)].filter(([, v]) => v === 0.5).map(([n]) => n).sort();

export function needed(c: Cond, env: Env, p: Defines): { strict: string[]; othersOpen: string[] } {
  const start = items(c, env, p);
  const open = openItems(c, env, p);
  const changes = (item: string, at: Map<string, number>) => {
    const base = value(c, new Map(at).set(item, 0.5), env, p);
    return [0, 1].some((v) => value(c, new Map(at).set(item, v), env, p) !== base);
  };
  const strict = open.filter((item) => {
    const others = open.filter((o) => o !== item);
    // Every choice of false, open or true for the other open items.
    for (let n = 0; n < 3 ** others.length; n++) {
      const at = new Map(start);
      others.forEach((o, i) => at.set(o, (Math.floor(n / 3 ** i) % 3) / 2));
      if (changes(item, at)) return true;
    }
    return false;
  });
  return { strict, othersOpen: open.filter((item) => changes(item, start)) };
}
