// TEMPORARY: deleted in P5.9
/**
 * Writes the 169 evidence fixtures of `docs/` as typed TypeScript data (card P3.8, R-CASE-6). It ran once, and its
 * output is now edited by hand like any other file. Anything it does not know throws, so nothing is dropped.
 *
 * From `libs/pathway-language`, with an empty folder for <out>:
 *   npx tsc -p tsconfig.json --outDir <out> && node <out>/__tests__/support/convert/fixtures-to-ts.js src/__tests__/conformance
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Obj = { [key: string]: Json };

/** The JSON fixtures, relative to `libs/pathway-language`. */
export const JSON_FIXTURES = '../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0';
/** Each of these has one record without a readable key. Such a record cannot be built, so it is a rejected item here (PSC B7). */
export const WITHOUT_KEY: readonly string[] = ['EA-139', 'EA-148'];
/** The gap label today's engine gives a second record without a key. The rejected item has it as its ID, so the expected facts are word for word the same. */
export const WITHOUT_KEY_ID = 'unidentified:revision#1';

const fail = (message: string): never => {
  throw new Error(`fixtures-to-ts: ${message}`);
};
const isObj = (v: Json | undefined): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const obj = (v: Json | undefined, where: string): Obj => (isObj(v) ? v : fail(`${where} must be an object`));
const list = (v: Json | undefined, where: string): Json[] => (Array.isArray(v) ? v : fail(`${where} must be a list`));
function only(o: Obj, where: string, known: readonly string[]): void {
  for (const key of Object.keys(o)) if (!known.includes(key)) fail(`${where} has the field '${key}'`);
}
const same = (a: Json | undefined, b: Json): boolean => JSON.stringify(a) === JSON.stringify(b);

// ---------- Printing

const WIDTH = 150;
/** Code already written, as opposed to a text to quote. */
class Code {
  constructor(readonly text: string) {}
}
type Printable = Json | Code | Printable[] | { [key: string]: Printable };
const quote = (s: string): string => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
function print(v: Printable, indent = 0): string {
  if (v instanceof Code) return v.text;
  if (typeof v === 'string') return quote(v);
  if (v === null || typeof v !== 'object') return String(v);
  const isList = Array.isArray(v);
  const parts = (deeper: number): string[] => (isList ? v.map((x) => print(x, deeper)) : Object.entries(v).map(([k, x]) => `${/^[A-Za-z_]\w*$/.test(k) ? k : quote(k)}: ${print(x, deeper)}`));
  if (isList && v.length === 0) return '[]';
  const [open, close] = isList ? ['[', ']'] : ['{', '}'];
  const flat = isList ? `[${parts(0).join(', ')}]` : `{ ${parts(0).join(', ')} }`;
  if (!flat.includes('\n') && indent + flat.length <= WIDTH) return flat;
  const pad = ' '.repeat(indent + 2);
  return `${open}\n${parts(indent + 2).map((p) => `${pad}${p},\n`).join('')}${' '.repeat(indent)}${close}`;
}
/** A call, whose last argument is left out when it is an object with no members. */
function call(name: string, args: Printable[], changes: { [key: string]: Printable } = {}): Code {
  return new Code(`${name}(${[...args, ...(Object.keys(changes).length === 0 ? [] : [changes])].map((a) => print(a)).join(', ')})`);
}

// ---------- Fields

const isText = (v: Json): v is string => typeof v === 'string';
const isTexts = (v: Json): v is string[] => Array.isArray(v) && v.every(isText);
const ABSENT = new Code('absent');
/** What arrived and is not what the field holds. Only the kinds the fixtures have are known. */
function malformed(v: Json): Code {
  if (typeof v === 'number') return call('malformed', [{ number: String(v) }]);
  return v === null || typeof v === 'boolean' || typeof v === 'string' ? call('malformed', [v]) : fail(`a malformed ${JSON.stringify(v)}`);
}
function field(v: Json | undefined, allowed: (v: Json) => boolean = isText): Code {
  if (v === undefined) return ABSENT;
  return allowed(v) ? call('present', [v]) : malformed(v);
}
const oneOf = (...values: string[]) => (v: Json): boolean => isText(v) && values.includes(v);

function target(v: Json | undefined): Code {
  if (v === undefined) return ABSENT;
  const t = obj(v, 'a target');
  only(t, 'a target', ['source', 'localId', 'revision']);
  if (['source', 'localId', 'revision'].every((n) => t[n] !== undefined && isText(t[n]!))) return call('revision', [t['source']!, t['localId']!, t['revision']!]);
  return call('present', [{ source: field(t['source']), localId: field(t['localId']), revision: field(t['revision']) }]);
}
function author(v: Json | undefined): Code {
  const a = obj(v, 'an author');
  only(a, 'an author', ['actor', 'permissions']);
  if (same(a, { actor: 'u2', permissions: ['demo.permission.amend-record'] })) return new Code('AMENDER');
  const permissions = a['permissions'];
  if (permissions === undefined) return call('author', [a['actor']!]);
  return isTexts(permissions) ? call('author', [a['actor']!, permissions]) : call('present', [{ actor: field(a['actor']), permissions: field(permissions, isTexts) }]);
}
function provenance(v: Json | undefined): Code {
  const p = obj(v, 'a provenance');
  only(p, 'a provenance', ['acquisition', 'sourceRecordRef']);
  return call('acquired', [p['acquisition']!, p['sourceRecordRef']!]);
}
function concept(v: Json | undefined): Code {
  if (v === undefined) return ABSENT;
  const c = obj(v, 'a concept');
  only(c, 'a concept', ['system', 'code']);
  if (c['system'] !== undefined && c['code'] !== undefined && isText(c['system']) && isText(c['code'])) return call('code', [c['system'], c['code']]);
  return call('present', [[{ system: field(c['system']), code: field(c['code']) }]]);
}

/** The members whose printed value is not the one the short form gives by itself. */
function changes(written: { [key: string]: Code }, usual: { [key: string]: string }): { [key: string]: Printable } {
  return Object.fromEntries(Object.entries(written).filter(([name, value]) => value.text !== (usual[name] ?? 'absent')));
}

// ---------- Input

const DEMO = "present('demo-model/DemoAssessment@0.1')";
const RECORD = ['key', 'revision', 'recordType', 'subject', 'supersedes', 'episode', 'encounter', 'concept', 'assertion', 'assertionKind', 'author', 'provenance'];
function record(v: Json): Code {
  const r = obj(v, 'a record');
  const key = obj(r['key'], "a record's key");
  only(key, "a record's key", ['source', 'localId']);
  const identity = [key['source']!, key['localId']!, r['revision']!];
  if (!identity.every((x) => typeof x === 'string' && x !== '')) fail('a record without a readable key');
  const written = changes(
    {
      recordType: field(r['recordType']),
      subject: field(r['subject']),
      supersedes: target(r['supersedes']),
      episode: field(r['episode']),
      encounter: field(r['encounter']),
      concept: concept(r['concept']),
      assertion: field(r['assertion'], oneOf('Affirmed', 'Denied', 'Indeterminate')),
      assertionKind: field(r['assertionKind'], oneOf('ClinicianDocumented', 'PatientReport')),
      author: author(r['author']),
      provenance: provenance(r['provenance']),
    },
    {
      recordType: DEMO,
      subject: "present('P1')",
      episode: "present('E1')",
      encounter: "present('N1')",
      concept: "code('demo-cs', 'item-x')",
      assertion: "present('Affirmed')",
      assertionKind: "present('ClinicianDocumented')",
      author: "author('u1', [])",
      provenance: `acquired('a0', '${identity.join(':')}')`,
    },
  );
  const unknown = Object.keys(r).filter((name) => !RECORD.includes(name));
  if (unknown.length > 0) written['unrecognized'] = unknown.map((name) => call('unrecognized', [name, r[name]!]));
  return call('record', identity, written);
}
function retraction(v: Json): Code {
  const r = obj(v, 'a retraction');
  only(r, 'a retraction', ['id', 'key', 'target', 'author', 'provenance']);
  const key = obj(r['key'], "a retraction's key");
  only(key, "a retraction's key", ['source', 'localId']);
  return call(
    'retraction',
    [key['source']!, r['id']!, key['localId']!, target(r['target'])],
    changes({ author: author(r['author']), provenance: provenance(r['provenance']) }, { author: 'AMENDER', provenance: `acquired('a0', '${key['source']}:${r['id']}')` }),
  );
}
const SCOPE = { appliesTo: "present('snap-1')", recordType: DEMO, subject: "present('P1')", sources: "present(['s1', 's2'])" };
function statement(s: Obj): { [key: string]: Code } {
  const applies = obj(s['appliesTo'], 'appliesTo');
  only(applies, 'appliesTo', ['snapshot']);
  return { appliesTo: field(applies['snapshot']), recordType: field(s['recordType']), subject: field(s['subject']), sources: field(s['sources'], isTexts) };
}
const STATEMENT = ['id', 'appliesTo', 'recordType', 'subject', 'sources'];
function coverage(v: Json): Code {
  const s = obj(v, 'a coverage statement');
  only(s, 'a coverage statement', [...STATEMENT, 'status', 'attestedBy']);
  const status = s['status']!;
  return call('coverage', [s['id']!, oneOf('Complete', 'Incomplete', 'Unknown')(status) ? status : malformed(status)], changes({ ...statement(s), attestedBy: field(s['attestedBy']) }, { ...SCOPE, attestedBy: "present('demo-adapter@1')" }));
}
function failure(v: Json): Code {
  const s = obj(v, 'a failure');
  only(s, 'a failure', [...STATEMENT, 'attempt', 'outcome', 'valueSet', 'episode', 'encounter']);
  const own = { attempt: field(s['attempt']), valueSet: field(s['valueSet']), episode: field(s['episode']), encounter: field(s['encounter']) };
  return call('failure', [s['id']!, s['outcome']!], changes({ ...statement(s), ...own }, { ...SCOPE, attempt: `present('a-${s['id']}')` }));
}
function rejectedItem(v: Json): Code {
  const s = obj(v, 'a rejected item');
  only(s, 'a rejected item', [...STATEMENT, 'reason']);
  return call('rejectedItem', [s['id']!, s['reason']!], changes(statement(s), { appliesTo: SCOPE.appliesTo }));
}

function input(id: string, v: Obj): Printable {
  only(v, 'an input', ['snapshot', 'supersedesSnapshot', 'context', 'records', 'retractions', 'coverage', 'failures', 'rejectedItems']);
  const context = obj(v['context'], 'a context');
  only(context, 'a context', ['subject', 'episode', 'encounter', 'clock', 'mode']);
  if (context['subject'] !== 'P1') fail(`${id} is about ${JSON.stringify(context['subject'])}`);
  const out: { [key: string]: Printable } = {};
  if (v['snapshot'] !== 'snap-1') out['snapshot'] = v['snapshot']!;
  if (!same(context['episode'], { known: 'E1' })) out['episode'] = context['episode']!;
  if (!same(context['encounter'], { known: 'N1' })) out['encounter'] = context['encounter']!;
  const records = list(v['records'], 'records');
  const keyed = records.filter((r) => isObj(r) && r['key'] !== undefined);
  const rejected = list(v['rejectedItems'], 'rejectedItems').map(rejectedItem);
  if (WITHOUT_KEY.includes(id)) {
    if (records.length !== 2 || keyed.length !== 1 || keyed[0] !== records[0]) fail(`${id} does not have exactly one record without a key, in the second place`);
    rejected.push(call('rejectedItem', [WITHOUT_KEY_ID, 'UnreadableKey']));
  } else if (keyed.length !== records.length) fail(`${id} has a record without a key and is not listed`);
  out['records'] = keyed.map(record);
  for (const [name, items] of [['retractions', list(v['retractions'], 'retractions').map(retraction)], ['coverage', list(v['coverage'], 'coverage').map(coverage)], ['failures', list(v['failures'], 'failures').map(failure)], ['rejectedItems', rejected]] as const) {
    if (items.length > 0 || name === 'coverage') out[name] = items;
  }
  return out;
}

// ---------- Expected facts

/** The expected facts as they are, with each usual Need key in its short form. */
function expected(v: Json): Printable {
  if (Array.isArray(v)) return v.map(expected);
  if (!isObj(v)) return v;
  const digest = v['contractDigest'];
  if (typeof digest === 'string') {
    const key = { query: 'q.demo', contractDigest: digest, subject: 'P1', episode: 'E1' };
    if (same(v, key)) return call('episodeNeedKey', [digest]);
    if (same(v, { ...key, encounter: 'N1' })) return call('needKey', [digest]);
  }
  return Object.fromEntries(Object.entries(v).map(([name, member]) => [name, expected(member)]));
}

// ---------- Files

/** The name of each inline query in `queries.ts`, which is written by hand. */
const QUERY_NAMES: { readonly [id: string]: string } = { 'EA-050': 'WHOLE_CONTRACT_HOLE', 'EA-051a': 'CROSS_ENUM', 'EA-051b': 'NOT_A_BOOLEAN', 'EA-052a': 'CRITERION_HOLE', 'EA-115a': 'CLINICIAN_ONLY' };
/** The files, by the stage their fixtures test, and the type their fixtures have. */
const FILES: { readonly [file: string]: { readonly about: string; readonly type: string } } = {
  's1-to-s3': { about: 'The fixtures that state facts of stages S1 to S3: history, candidates and admissibility.', type: 'StageFixture' },
  's1-to-s4': { about: 'The fixtures that state facts of stages S1 to S4: up to the selection.', type: 'StageFixture' },
  's1-to-s5': { about: 'The fixtures that state facts of stages S1 to S5: up to the criteria and the classes.', type: 'StageFixture' },
  's1-to-s6': { about: 'The fixtures that state facts of stages S1 to S6: up to the gaps and the evidence, with no decision.', type: 'StageFixture' },
  'evaluation-known': { about: 'Whole evaluations with a Known result: no cause is left.', type: 'EvaluationFixture' },
  'evaluation-s1': { about: 'Whole evaluations whose first cause comes from S1, the history of a record.', type: 'EvaluationFixture' },
  'evaluation-s2': { about: 'Whole evaluations whose first cause comes from S2, the code of a record.', type: 'EvaluationFixture' },
  'evaluation-s3': { about: 'Whole evaluations whose first cause comes from S3, the episode, encounter or kind of a record.', type: 'EvaluationFixture' },
  'evaluation-s5': { about: 'Whole evaluations whose first cause comes from S5, the assertion of a record.', type: 'EvaluationFixture' },
  'evaluation-s6': { about: 'Whole evaluations whose first cause comes from S6 step A, the records taken together.', type: 'EvaluationFixture' },
  'evaluation-gaps': { about: 'Whole evaluations whose causes come only from coverage, failures and rejected items.', type: 'EvaluationFixture' },
  preview: { about: 'The fixtures of a query with an undecided part, evaluated in preview.', type: 'PreviewFixture' },
  compilation: { about: 'The fixtures of a query that must not compile. They have no records, and no test runs them.', type: 'CompilationFixture' },
};
/** A stage fixture belongs to its last stage. An evaluation belongs to the earliest stage that gives it a cause. */
function fileOf(kind: string, facts: Obj): string {
  if (kind === 'stage') return `s1-to-${(list(facts['stages'], 'stages').at(-1) as string).toLowerCase()}`;
  if (kind !== 'evaluation') return kind;
  const stages = list(facts['causeAttribution'], 'causeAttribution').map((a) => obj(a, 'an attribution')['stage']);
  if (stages.length === 0) return 'evaluation-known';
  const first = ['S1', 'S2', 'S3', 'S5', 'S6'].find((stage) => stages.includes(stage));
  return first === undefined ? 'evaluation-gaps' : `evaluation-${first.toLowerCase()}`;
}
const KEYLESS_NOTE = '    // The occurrence without a readable key cannot be a record, so it is the rejected item here. See README.md.\n';
const HEAD = (about: string): string => `/**\n * EXPERIMENTAL, NONCLINICAL. ${about}\n * See README.md in this folder. A record shows only what differs from the one \`model.ts\` describes.\n */\n`;
const SHORT = ['acquired', 'AMENDER', 'author', 'code', 'coverage', 'episodeNeedKey', 'failure', 'input', 'needKey', 'record', 'rejectedItem', 'retraction', 'revision'];
const BUILDER = ['absent', 'malformed', 'present', 'unrecognized'];

export function convertAll(read: (path: string) => string, names: readonly string[]): { readonly [file: string]: string } {
  const queries: { [name: string]: Json } = { DEMO: JSON.parse(read('query/q.demo.json')), EPISODE_ONLY: JSON.parse(read('query/q.demo-eo.json')) };
  const files: { [file: string]: string[] } = Object.fromEntries(Object.keys(FILES).map((file) => [file, []]));
  for (const name of names) {
    const fx = obj(JSON.parse(read(`fixtures/${name}`)), name);
    if (fx['kind'] === 'canonicalization') continue; // Card P4.4 replaced these 12 (R-CASE-6).
    const id = fx['id'] as string;
    only(fx, id, ['id', 'contractCases', 'title', 'kind', 'policy', 'evidenceModel', 'query', 'requestedOutputs', 'comparison', 'input', 'expected']);
    const given = obj(fx['query'], 'a query');
    const inline = given['inline'];
    if (inline !== undefined && QUERY_NAMES[id] !== undefined) queries[QUERY_NAMES[id]!] = inline;
    const wanted = inline ?? { ...obj(JSON.parse(read((given['file'] as string).replace('../', ''))), 'a query file'), contractDigest: given['contractDigest']! };
    const query = Object.entries(queries).find(([, q]) => same(q, wanted))?.[0] ?? fail(`${id} has a query without a name`);
    const facts = obj(fx['expected'], 'expected');
    const file = fileOf(fx['kind'] as string, facts);
    const data = fx['input'] === null ? null : new Code(`input(${print(input(id, obj(fx['input'], 'input')), 4)})`);
    const out: Printable = { id, contractCases: fx['contractCases']!, title: fx['title']!, kind: fx['kind']!, query: new Code(query), input: data, expected: expected(facts) };
    (files[file] ?? fail(`no file for ${file}`)).push(`  {\n${WITHOUT_KEY.includes(id) ? KEYLESS_NOTE : ''}${Object.entries(out).map(([k, v]) => `    ${k}: ${print(v, 4)},\n`).join('')}  },\n`);
  }
  const written: { [file: string]: string } = {};
  for (const [file, { about, type }] of Object.entries(FILES)) {
    const body = files[file]!.join('');
    const uses = (names: readonly string[]): string => names.filter((n) => new RegExp(`(?<![\\w'])${n}(?![\\w':])`).test(body)).join(', ');
    const imports = [[uses(BUILDER), '../../index'], [[uses(SHORT), `type ${type}`].filter((x) => x !== '').join(', '), './model'], [uses(Object.keys(queries)), './queries']].filter(([names]) => names !== '');
    const constant = `${file.replace(/-/g, '_').toUpperCase()}_FIXTURES`;
    written[`${file}.fixtures.ts`] = `${HEAD(about)}${imports.map(([names, from]) => `import { ${names} } from '${from}';\n`).join('')}\nexport const ${constant}: readonly ${type}[] = [\n${body}];\n`;
  }
  return written;
}

if (require.main === module) {
  const read = (path: string): string => readFileSync(join(JSON_FIXTURES, path), 'utf8');
  for (const [file, text] of Object.entries(convertAll(read, readdirSync(join(JSON_FIXTURES, 'fixtures')).sort()))) writeFileSync(join(process.argv[2]!, file), text);
}
