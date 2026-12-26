/** Trial, throwaway, nonclinical: typed records (spec 4.2) and a small reader for case files (4.4). */
import { isDeepStrictEqual } from 'node:util';

export type MalformedKind = 'null' | 'number' | 'boolean' | 'text' | 'structure';
export interface Malformed { readonly state: 'malformed'; readonly kind: MalformedKind; readonly text: string }
export type Field<T> = { readonly state: 'present'; readonly value: T } | { readonly state: 'absent' } | Malformed;

/** What a field may hold: any text, a list of texts, one of some choices, or named parts. */
type Spec = 'text' | 'texts' | readonly string[] | { readonly [name: string]: Spec };
type Parts = { readonly [name: string]: Spec };
export const RECORD = {
  source: 'text', localId: 'text', revision: 'text', recordType: 'text', subject: 'text', episode: 'text', encounter: 'text',
  concept: { system: 'text', code: 'text' },
  assertion: ['Affirmed', 'Denied', 'Indeterminate'],
  assertionKind: ['ClinicianDocumented', 'PatientReport'],
  author: { actor: 'text', permissions: 'texts' },
  supersedes: { source: 'text', localId: 'text', revision: 'text' },
  provenance: { acquisition: 'text', sourceRecordRef: 'text' },
} as const;
const COVERAGE = { id: 'text', snapshot: 'text', recordType: 'text', subject: 'text', sources: 'texts', status: 'text', attestedBy: 'text' } as const;

type ValueOf<S> = S extends 'text' ? string : S extends 'texts' ? readonly string[] : S extends readonly (infer C)[] ? C : S extends Parts ? Built<S> : never;
export interface Built<S extends Parts> {
  readonly fields: { readonly [K in keyof S]: Field<ValueOf<S[K]>> };
  /** Fields the model does not have. Reported, never part of identity (R-REC-3). */
  readonly unrecognized: readonly { readonly name: string; readonly text: string }[];
}
export type TrialRecord = Built<typeof RECORD>;
export type TrialCoverage = Built<typeof COVERAGE>;

/** A supplied value before it is checked against a Spec. */
export type Given = string | readonly string[] | Malformed | ReadonlyMap<string, Given>;

const isMalformed = (g: Given): g is Malformed => typeof g === 'object' && 'state' in g;
const isParts = (s: Spec): s is Parts => typeof s === 'object' && !Array.isArray(s);

/** Exact decimal value, written one way: digits without outer zeros, then an exponent unless it is 0 (R-REC-2). */
function decimal(text: string): string {
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(text);
  if (!m) throw new Error(`'${text}' is not a number`);
  const [, sign, whole, fraction = '', exponent = '0'] = m;
  const digits = (whole! + fraction).replace(/^0+/, '');
  const short = digits.replace(/0+$/, '');
  if (short === '') return '0';
  const e = BigInt(exponent) - BigInt(fraction.length) + BigInt(digits.length - short.length);
  return `${sign}${short}${e === 0n ? '' : `e${e}`}`;
}
export function malformed(kind: MalformedKind, text = ''): Malformed {
  if (kind === 'boolean' && text !== 'true' && text !== 'false') throw new Error(`'${text}' is not true or false`);
  return { state: 'malformed', kind, text: kind === 'number' ? decimal(text) : text };
}

/** The one builder (R-REC-5). Every field of the model gets a state, so none is left out by accident. */
export function build<S extends Parts>(parts: S, given: ReadonlyMap<string, Given>): Built<S> {
  const unrecognized: { name: string; text: string }[] = [];
  for (const [name, g] of given) if (!Object.hasOwn(parts, name)) unrecognized.push({ name, text: typeof g === 'string' ? g : isMalformed(g) ? g.text : 'structure' });
  const field = (name: string, spec: Spec): Field<unknown> => {
    const g = given.get(name);
    if (g === undefined) return { state: 'absent' };
    if (isMalformed(g)) {
      if (g.kind === 'text' && (spec === 'text' || (Array.isArray(spec) && spec.includes(g.text)))) throw new Error(`'${g.text}' is a good value for ${name}`);
      return g;
    }
    if (typeof g === 'string') return spec === 'text' || (Array.isArray(spec) && spec.includes(g)) ? { state: 'present', value: g } : malformed('text', g);
    if (g instanceof Map && isParts(spec)) {
      const inner = build(spec, g);
      unrecognized.push(...inner.unrecognized.map((u) => ({ name: `${name}.${u.name}`, text: u.text })));
      return { state: 'present', value: { fields: inner.fields, unrecognized: [] } };
    }
    if (Array.isArray(g) && spec === 'texts') return { state: 'present', value: g };
    throw new Error(`a structure in ${name}: not tried in this trial`);
  };
  const fields = Object.fromEntries(Object.entries(parts).map(([name, spec]) => [name, field(name, spec)])) as unknown as Built<S>['fields'];
  return { fields, unrecognized: unrecognized.sort((a, b) => (a.name < b.name ? -1 : 1)) };
}

/** Same identity and same content. Where a record came from and unrecognized fields do not count, as today. */
export function sameRecord(a: TrialRecord, b: TrialRecord): boolean {
  const content = ({ fields: { provenance: _provenance, author, ...rest } }: TrialRecord) => {
    if (author.state !== 'present' || author.value.fields.permissions.state !== 'present') return { ...rest, author };
    const { actor, permissions } = author.value.fields;
    return { ...rest, actor, permissions: [...new Set(permissions.value)].sort() }; // a set (CANONICALIZATION.md section 5)
  };
  return isDeepStrictEqual(content(a), content(b));
}

// ---------- case files

export interface TrialCase {
  readonly name: string;
  readonly program: { readonly library: string; readonly version: string };
  readonly subject: string;
  readonly episode: string;
  readonly encounter: string;
  readonly snapshot: string;
  readonly records: readonly TrialRecord[];
  readonly coverage: readonly TrialCoverage[];
  readonly expect: readonly { readonly kind: string; readonly name: string; readonly result: string; readonly causes: readonly string[] }[];
}

const TOKEN = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|[A-Za-z_]\w*|[{}:,])/gy;
const ESCAPES: Record<string, string> = { f: '\f', n: '\n', r: '\r', t: '\t' };

/** Reads one case. Throws one error, with its line, at the first problem. */
export function readCase(text: string): TrialCase {
  const tokens: { text: string; line: number }[] = [];
  let line = 1;
  let end = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m[1]) tokens.push({ text: m[1], line });
    line += m[0].split('\n').length - 1;
    end = m.index + m[0].length;
  }
  if (end !== text.length) throw new Error(`line ${line}: cannot read ${text.slice(end, end + 10)}`);

  let i = 0;
  const peek = () => tokens[i]?.text ?? '';
  const fail = (message: string, at = i): never => {
    throw new Error(`line ${tokens[Math.min(at, tokens.length - 1)]?.line ?? 1}: ${message}`);
  };
  const located = <T>(at: number, f: () => T): T => {
    try {
      return f();
    } catch (e) {
      return fail((e as Error).message, at);
    }
  };
  const take = (expected: string) => (peek() === expected ? void i++ : fail(`expected ${expected}, found ${peek() || 'the end'}`));
  const accept = (word: string) => peek() === word && !!++i;
  const word = () => (/^\w+$/.test(peek()) ? tokens[i++]!.text : fail(`expected a word, found ${peek() || 'the end'}`));
  const quoted = (mark: string) => {
    if (peek()[0] !== mark) fail(`expected text in ${mark}, found ${peek() || 'the end'}`);
    return tokens[i++]!.text.slice(1, -1).replace(/\\(?:u([0-9a-fA-F]{4})|(.))/gs, (_all, hex, c) => (hex ? String.fromCharCode(parseInt(hex, 16)) : ESCAPES[c] ?? c));
  };
  const items = <T>(read: () => T): T[] => {
    const out: T[] = [];
    take('{');
    while (peek() !== '}') {
      out.push(read());
      if (peek() !== '}') take(',');
    }
    take('}');
    return out;
  };
  const value = (name: string, spec: Spec): Given => {
    const at = i;
    if (accept('malformed')) {
      const kind = word() as MalformedKind;
      if (!['null', 'number', 'boolean', 'text', 'structure'].includes(kind)) fail(`unknown kind ${kind}`, at + 1);
      return located(at, () => {
        const m = malformed(kind, kind === 'null' ? '' : quoted("'"));
        build({ [name]: spec }, new Map([[name, m]])); // refuses a good value marked as bad
        return m;
      });
    }
    if (peek() === 'Tuple') return tuple(isParts(spec) ? spec : fail(`${name} has no parts`));
    if (peek() === '{') return spec === 'texts' ? items(() => quoted("'")) : fail(`${name} is not a list`);
    const text = quoted("'");
    if (Array.isArray(spec) && !spec.includes(text)) fail(`'${text}' is not one of ${spec.join(', ')}; write malformed text '…' to mean it`, at);
    return spec === 'text' || Array.isArray(spec) ? text : fail(`${name} is not text`, at);
  };
  const tuple = (parts: Parts): Map<string, Given> => {
    const out = new Map<string, Given>();
    take('Tuple');
    items(() => {
      const at = i;
      const name = word();
      if (out.has(name)) fail(`repeated field ${name}`, at);
      take(':');
      if (accept('unrecognized')) {
        if (Object.hasOwn(parts, name)) fail(`${name} is a known field`, at);
        out.set(name, quoted("'"));
      } else out.set(name, value(name, Object.hasOwn(parts, name) ? parts[name]! : fail(`unknown field ${name}; write ${name}: unrecognized '…' to mean it`, at)));
    });
    return out;
  };

  take('case');
  const name = quoted('"');
  const once = new Map<string, string>();
  const set = (clause: string, text: string, at: number) => (once.has(clause) ? fail(`repeated ${clause}`, at) : void once.set(clause, text));
  const records: TrialRecord[] = [];
  const coverage: TrialCoverage[] = [];
  const expect: { kind: string; name: string; result: string; causes: string[] }[] = [];
  while (i < tokens.length) {
    const at = i;
    const clause = word();
    if (clause === 'record') records.push(build(RECORD, tuple(RECORD)));
    else if (clause === 'coverage') coverage.push(build(COVERAGE, tuple(COVERAGE)));
    else if (clause === 'expect') {
      const e = { kind: word(), name: quoted('"'), result: word(), causes: [] as string[] };
      if (accept('because')) do e.causes.push(word()); while (accept(','));
      expect.push(e);
    } else if (clause === 'program') {
      set('program', peek()[0] === '"' ? quoted('"') : word(), at);
      take('version');
      set('version', quoted("'"), at);
    } else if (['subject', 'episode', 'encounter', 'snapshot'].includes(clause)) set(clause, quoted("'"), at);
    else fail(`unknown clause ${clause}`, at);
  }
  const need = (clause: string) => once.get(clause) ?? fail(`missing ${clause}`);
  return {
    name, program: { library: need('program'), version: need('version') }, subject: need('subject'), episode: need('episode'),
    encounter: need('encounter'), snapshot: need('snapshot'), records, coverage, expect,
  };
}
