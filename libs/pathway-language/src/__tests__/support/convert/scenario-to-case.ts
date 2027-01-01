// TEMPORARY: deleted in P5.9
/**
 * Writes a JSON scenario as a case (P3.6). It writes every member the scenario has and throws on one it does not
 * know, so nothing is dropped silently. An empty list of failures, retractions or rejected items is written as
 * `failures none`, `retractions none` or `rejected none` (R-CASE-10).
 */
type Json = { [key: string]: any }; // scenario documents are untyped JSON

const text = (value: unknown): string => {
  if (typeof value !== 'string' || !/^[\x20-\x7e]*$/.test(value)) throw new Error(`scenarioToCase writes plain text only, and ${JSON.stringify(value)} is not.`);
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
};
const texts = (values: unknown): string => {
  if (!Array.isArray(values)) throw new Error(`scenarioToCase expected a list, and found ${JSON.stringify(values)}.`);
  return values.length === 0 ? '{ }' : `{ ${values.map(text).join(', ')} }`;
};
const tuple = (fields: readonly string[]): string => `Tuple { ${fields.join(', ')} }`;

/** Takes the named members out of `object` in order, each written by its writer, and throws on any member left over. */
function members(object: Json, what: string, writers: { readonly [name: string]: (value: any) => string }): string[] {
  const unknown = Object.keys(object).filter((name) => !Object.hasOwn(writers, name));
  if (unknown.length > 0) throw new Error(`scenarioToCase does not know ${what} member(s) ${unknown.join(', ')}.`);
  return Object.entries(writers).flatMap(([name, write]) => (object[name] === undefined ? [] : [write(object[name])]));
}
const field = (name: string) => (value: unknown) => `${name}: ${text(value)}`;
const reference = (name: string) => (value: Json) => `${name}: ${tuple(members(value, name, { source: field('source'), localId: field('localId'), revision: field('revision') }))}`;
const author = (value: Json) => `author: ${tuple(members(value, 'author', { actor: field('actor'), permissions: (p) => `permissions: ${texts(p)}` }))}`;
const provenance = (value: Json) => `provenance: ${tuple(members(value, 'provenance', { acquisition: field('acquisition'), sourceRecordRef: field('sourceRecordRef') }))}`;
const key = (value: Json) => members(value, 'key', { source: field('source'), localId: field('localId') }).join(', ');
const snapshotOf = (value: Json) => `appliesTo: ${text(members(value, 'appliesTo', { snapshot: (s) => s })[0])}`;
const STATEMENT = { id: field('id'), appliesTo: snapshotOf, recordType: field('recordType'), subject: field('subject'), sources: (s: unknown) => `sources: ${texts(s)}` };

export interface CaseHeading {
  readonly name: string;
  readonly library: string;
  readonly version: string;
  /** The `expect` lines, without indentation. */
  readonly expects: readonly string[];
}

export function scenarioToCase(scenario: Json, heading: CaseHeading): string {
  const lines: string[] = [];
  const rest = members(scenario, 'scenario', {
    description: (d: string) => `// ${d.replace(/\s+/g, ' ')}`,
    snapshot: (s) => `  snapshot ${text(s)}`,
    context: (c: Json) => {
      const bound = (word: string) => (b: Json) => `${word} ${text(members(b, word, { known: (k) => k })[0])}`;
      return `  ${members(c, 'context', { subject: (s) => `subject ${text(s)}`, episode: bound('episode'), encounter: bound('encounter') }).join(' ')}`;
    },
    records: (records: Json[]) =>
      records
        .map((r) => {
          const fields = members(r, 'record', {
            key,
            revision: field('revision'),
            recordType: field('recordType'),
            subject: field('subject'),
            supersedes: reference('supersedes'),
            episode: field('episode'),
            encounter: field('encounter'),
            concept: (c: Json) => `concept: ${tuple(members(c, 'concept', { system: field('system'), code: field('code') }))}`,
            assertion: field('assertion'),
            assertionKind: field('assertionKind'),
            author,
            provenance,
          });
          return `  record ${tuple(fields)}`;
        })
        .join('\n'),
    retractions: (retractions: Json[]) =>
      retractions.length === 0 ? '  retractions none' : retractions.map((r) => `  retraction ${tuple(members(r, 'retraction', { id: field('id'), key, target: reference('target'), author, provenance }))}`).join('\n'),
    coverage: (coverage: Json[]) => coverage.map((c) => `  coverage ${tuple(members(c, 'coverage statement', { ...STATEMENT, status: field('status'), attestedBy: field('attestedBy') }))}`).join('\n'),
    failures: (failures: Json[]) => {
      if (failures.length > 0) throw new Error('scenarioToCase writes no failure statement yet: no scenario has one.');
      return '  failures none';
    },
    rejectedItems: (rejected: Json[]) => {
      if (rejected.length > 0) throw new Error('scenarioToCase writes no rejected item yet: no scenario has one.');
      return '  rejected none';
    },
  });
  const [description, ...body] = scenario['description'] === undefined ? ['', ...rest] : rest;
  if (description !== '') lines.push(description!);
  const library = /^[A-Za-z_][A-Za-z0-9_]*$/.test(heading.library) ? heading.library : `"${heading.library}"`;
  lines.push(`case "${heading.name}"`, `  program ${library} version ${text(heading.version)}`);
  // The subject line comes before the snapshot line, as in SPEC 4.4.
  const [snapshot, context, ...others] = body;
  lines.push(context!, snapshot!, ...others.filter((line) => line !== ''), ...heading.expects.map((line) => `  ${line}`));
  return `${lines.join('\n')}\n`;
}
