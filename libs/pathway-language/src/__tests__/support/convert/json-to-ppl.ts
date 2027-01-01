// TEMPORARY: deleted in P5.9
/**
 * Converts a JSON program to PPL text (P2.9; T1, R-LANG-9). It removes only what R-LANG-9 lists and adds only what
 * JSON lacks. Anything else it does not know throws: a field with no text form is a defect to raise, never to drop.
 */

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Obj = { [key: string]: Json };

/** What the converter adds or changes on purpose. `compareProgram` allows exactly these, each by name. */
export const LIBRARY_VERSION = '0';

const fail = (message: string): never => {
  throw new Error(`jsonToPpl: ${message}`);
};
const isObj = (v: Json | undefined): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const obj = (v: Json | undefined, where: string): Obj => (isObj(v) ? v : fail(`${where} must be an object`));
const str = (v: Json | undefined, where: string): string => (typeof v === 'string' ? v : fail(`${where} must be text`));
const list = (v: Json | undefined, where: string): Json[] => (Array.isArray(v) ? v : fail(`${where} must be a list`));
/** Refuses any field but the ones named: every field is converted, removed by R-LANG-9, or an error. */
function only(o: Obj, where: string, known: readonly string[]): void {
  for (const key of Object.keys(o)) if (!known.includes(key)) fail(`${where} has the field '${key}', which has no text form`);
}
/** A field that has one fixed value and no text form (R-LANG-9). Any other value is an error. */
function fixed(o: Obj, key: string, where: string, value: Json): void {
  if (key in o && JSON.stringify(o[key]) !== JSON.stringify(value)) fail(`${where}.${key} is ${JSON.stringify(o[key])}; only ${JSON.stringify(value)} can be converted`);
}

const INVISIBLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u2800]|(?! )\p{Zs}/u;
/** Text in single quotes, with CQL's escapes. A character a reader cannot see is written as an escape. */
function text(value: string): string {
  let out = '';
  for (const ch of value) {
    if (ch === '\\') out += '\\\\';
    else if (ch === "'") out += "\\'";
    else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '\\r';
    else if (ch === '\t') out += '\\t';
    else if (INVISIBLE.test(ch)) {
      const code = ch.codePointAt(0)!;
      if (code > 0xffff) fail(`the character U+${code.toString(16)} cannot be written as an escape`);
      out += `\\u${code.toString(16).toUpperCase().padStart(4, '0')}`;
    } else out += ch;
  }
  return `'${out}'`;
}
/** A name in double quotes. A converted program keeps each old ID as its name. */
function name(value: string): string {
  if (value === '' || INVISIBLE.test(value)) fail(`the ID ${JSON.stringify(value)} cannot be a name`);
  return `"${value.replace(/\\/gu, '\\\\').replace(/"/gu, '\\"')}"`;
}
/** `id@version` as `'id' version 'version'`. */
function pinned(value: string, where: string): string {
  const at = value.lastIndexOf('@');
  if (at <= 0 || at === value.length - 1) fail(`${where} is ${JSON.stringify(value)}, not 'id@version'`);
  return `${text(value.slice(0, at))} version ${text(value.slice(at + 1))}`;
}

const HOLE_TYPE: Readonly<Record<string, string>> = { 'EvidenceSelectionContract<Boolean>': 'Evidence', UrgencyRequirement: 'Urgency', SafetyRequirement: 'Safety' };

export function jsonToPpl(program: object): string {
  const root = obj(program as Json, 'the program');
  only(root, 'the program', ['ppl', 'package', 'references', 'valueSets', 'applicability', 'nodes']);
  const out: string[] = [];
  const undecided: string[] = [];
  const seenHoles = new Set<string>();

  /** An undecided item, written once where it is first met. `as` is the type its place takes. */
  const hole = (v: Json | undefined, where: string, as: 'Boolean' | 'Conditions' | 'Evidence' | 'Urgency' | 'Safety'): string => {
    const h = obj(v, where);
    only(h, where, ['id', 'type', 'explains', 'cites']);
    const id = str(h['id'], `${where}.id`);
    const type = str(h['type'], `${where}.type`);
    const expected = as === 'Boolean' || as === 'Conditions' ? 'Decision' : Object.keys(HOLE_TYPE).find((k) => HOLE_TYPE[k] === as);
    if (type !== expected) fail(`${where} has type ${type} where ${expected} is needed`);
    if (seenHoles.has(id)) fail(`the hole ID ${JSON.stringify(id)} is used twice`);
    seenHoles.add(id);
    const cites = 'cites' in h ? list(h['cites'], `${where}.cites`).map((c) => name(str(c, `${where}.cites`))) : [];
    undecided.push(`undecided ${name(id)}: ${as}\n  explains ${text(str(h['explains'], `${where}.explains`))}${cites.length > 0 ? `\n  cites ${cites.join(', ')}` : ''}\n`);
    return name(id);
  };

  /** A condition. `nested` is true inside an `and` chain, where a chain of its own needs parentheses. */
  const condition = (v: Json | undefined, where: string, nested = false): string => {
    const e = obj(v, where);
    const keys = Object.keys(e);
    if (keys.length !== 1) fail(`${where} must have exactly one form`);
    const form = keys[0]!;
    if (form === 'ref') return name(str(e['ref'], `${where}.ref`));
    if (form === 'hole') return `undecided ${hole(e['hole'], `${where}.hole`, 'Boolean')}`;
    if (form === 'evidenceValue') {
      const arg = obj(e['evidenceValue'], `${where}.evidenceValue`);
      only(arg, `${where}.evidenceValue`, ['ref']);
      return `${name(str(arg['ref'], `${where}.evidenceValue.ref`))}.value`;
    }
    if (form === 'all') {
      const parts = list(e['all'], `${where}.all`);
      if (parts.length === 0) return 'true';
      // A one-item `all` has no text form: it becomes the item itself (T1; PSC D3).
      if (parts.length === 1) return condition(parts[0], `${where}.all[0]`, nested);
      const chain = parts.map((part, i) => condition(part, `${where}.all[${i}]`, true)).join(' and ');
      return nested ? `(${chain})` : chain;
    }
    return fail(`${where} has the form '${form}', which has no text form`);
  };
  const cites = (o: Obj, where: string): string[] => ('cites' in o ? list(o['cites'], `${where}.cites`).map((c) => str(c, `${where}.cites`)) : []);
  /** The `cites` and `rationale` lines every declaration may end with. */
  const tail = (o: Obj, where: string): string => {
    const cited = cites(o, where);
    return `${cited.length > 0 ? `\n  cites ${cited.map(name).join(', ')}` : ''}${'rationale' in o ? `\n  rationale ${text(str(o['rationale'], `${where}.rationale`))}` : ''}\n`;
  };

  // ---- The header.

  const ppl = obj(root['ppl'], 'ppl');
  only(ppl, 'ppl', ['languageVersion', 'capabilityProfileVersion', 'sourceStatus']);
  fixed(ppl, 'languageVersion', 'ppl', 'ppl-1');
  fixed(ppl, 'capabilityProfileVersion', 'ppl', 'ppl-core-v0');
  const pkg = obj(root['package'], 'package');
  only(pkg, 'package', ['id', 'state', 'nonclinical']);
  // `package.state` is removed: the author does not write an approval state (R-LANG-3).
  if ('state' in pkg) str(pkg['state'], 'package.state');
  if ('nonclinical' in pkg && typeof pkg['nonclinical'] !== 'boolean') fail('package.nonclinical must be true or false');
  out.push(
    `ppl 2\nlibrary ${name(str(pkg['id'], 'package.id'))} version ${text(LIBRARY_VERSION)}\n` +
      // `nonclinical: false` becomes leaving the word out (PSC A22).
      `${pkg['nonclinical'] === true ? 'nonclinical\n' : ''}${'sourceStatus' in ppl ? `rationale ${text(str(ppl['sourceStatus'], 'ppl.sourceStatus'))}\n` : ''}`,
  );

  // ---- Code systems and value sets. JSON has only their IDs, so each ID is also the name.

  const valueSets = 'valueSets' in root ? obj(root['valueSets'], 'valueSets') : {};
  const systems = new Set<string>();
  const sets: string[] = [];
  for (const [pin, v] of Object.entries(valueSets)) {
    const where = `valueSets[${JSON.stringify(pin)}]`;
    const set = obj(v, where);
    only(set, where, ['expansion', 'coveredSystems']);
    const covered = list(set['coveredSystems'], `${where}.coveredSystems`).map((s) => str(s, `${where}.coveredSystems`));
    const codes = list(set['expansion'], `${where}.expansion`).map((c, i) => {
      const code = obj(c, `${where}.expansion[${i}]`);
      only(code, `${where}.expansion[${i}]`, ['system', 'code']);
      const system = str(code['system'], `${where}.expansion[${i}].system`);
      systems.add(system);
      return `${text(str(code['code'], `${where}.expansion[${i}].code`))} from ${name(system)}`;
    });
    covered.forEach((s) => systems.add(s));
    const setName = name(pin.slice(0, Math.max(pin.lastIndexOf('@'), 0)) || pin);
    sets.push(`valueset ${setName}: ${pinned(pin, where)}\nexpansion ${setName} covers ${covered.map(name).join(', ')} codes ${codes.length === 0 ? 'none' : `{ ${codes.join(', ')} }`}\n`);
  }
  // Everything that gives a name its meaning goes in the one definitions section (R-DEF-1).
  const definitions: string[] = [];
  if (systems.size > 0) definitions.push([...systems].map((s) => `codesystem ${name(s)}: ${text(s)}\n`).join(''));
  definitions.push(...sets);
  const valueSetName = (pin: string, where: string): string => (pin in valueSets ? name(pin.slice(0, Math.max(pin.lastIndexOf('@'), 0)) || pin) : fail(`${where} names the value set ${JSON.stringify(pin)}, which the program does not have`));

  // ---- Citations.

  for (const [i, v] of ('references' in root ? list(root['references'], 'references') : []).entries()) {
    const where = `references[${i}]`;
    const r = obj(v, where);
    only(r, where, ['id', 'kind', 'file', 'sha256', 'lines', 'quote']);
    fixed(r, 'kind', where, 'EvidenceReference');
    const lines = list(r['lines'], `${where}.lines`);
    if (lines.length !== 2 || !lines.every((n) => typeof n === 'number')) fail(`${where}.lines must be [first, last]`);
    const quotes = Object.entries('quote' in r ? obj(r['quote'], `${where}.quote`) : {})
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([line, quoted]) => `\n  quote line ${line} ${text(str(quoted, `${where}.quote`))}`);
    definitions.push(`citation ${name(str(r['id'], `${where}.id`))}\n  file ${text(str(r['file'], `${where}.file`))}\n  sha256 ${text(str(r['sha256'], `${where}.sha256`))}\n  lines ${lines[0]} to ${lines[1]}${quotes.join('')}\n`);
  }
  if (definitions.length > 0) {
    const indented = definitions.join('\n').split('\n').map((line) => (line === '' ? '' : `  ${line}`)).join('\n');
    out.push(`definitions {\n${indented}}\n`);
  }

  // ---- Declarations. Undecided items are written before them, once all are known.

  const declarations: string[] = [];
  const applicability = obj(root['applicability'], 'applicability');
  only(applicability, 'applicability', ['id', 'kind', 'expr', 'rationale', 'cites']);
  fixed(applicability, 'kind', 'applicability', 'Predicate');
  declarations.push(`applicability ${name(str(applicability['id'], 'applicability.id'))}: ${condition(applicability['expr'], 'applicability.expr')}${tail(applicability, 'applicability')}`);

  const SAME = (field: string): string => JSON.stringify({ eq: [{ field: ['c', field] }, { ref: `ctx.${field}` }] });
  const criterion = (v: Json | undefined, where: string): string => {
    const c = obj(v, where);
    if ('hole' in c) {
      only(c, where, ['hole']);
      return `undecided ${hole(c['hole'], `${where}.hole`, 'Boolean')}`;
    }
    const match = /^\{"eq":\[\{"field":\["c","assertion"\]\},\{"enum":"AssertionValue\.([A-Za-z]+)"\}\]\}$/u.exec(JSON.stringify(c));
    return match ? `assertion = ${text(match[1]!)}` : fail(`${where} is not eq(c.assertion, AssertionValue.<value>), the one criterion that has a text form`);
  };
  const group = (v: Json | undefined, where: string, word: string): string => {
    if (Array.isArray(v)) return v.length === 0 ? `${word} none` : `${word} ${v.map((e, i) => condition(e, `${where}[${i}]`, true)).join(', ')}`;
    const g = obj(v, where);
    only(g, where, ['hole']);
    return `${word} undecided list ${hole(g['hole'], `${where}.hole`, 'Conditions')}`;
  };

  for (const [i, v] of list(root['nodes'], 'nodes').entries()) {
    const n = obj(v, `nodes[${i}]`);
    const id = str(n['id'], `nodes[${i}].id`);
    const where = `the node ${JSON.stringify(id)}`;
    const kind = str(n['kind'], `${where}.kind`);
    if (kind === 'Predicate') {
      only(n, where, ['id', 'kind', 'expr', 'cites', 'rationale']);
      declarations.push(`define ${name(id)}: ${condition(n['expr'], `${where}.expr`)}${tail(n, where)}`);
    } else if (kind === 'EvidenceQuery') {
      only(n, where, ['id', 'kind', 'subject', 'output', 'contract', 'assessment', 'cites', 'rationale']);
      fixed(n, 'subject', where, 'patient');
      fixed(n, 'output', where, 'Evidence<Boolean>');
      const contract = obj(n['contract'], `${where}.contract`);
      if ('hole' in contract) {
        only(contract, `${where}.contract`, ['hole']);
        if ('assessment' in n) fail(`${where} has a question and an undecided evidence rule; a question needs a written rule`);
        declarations.push(`evidence ${name(id)}: undecided ${hole(contract['hole'], `${where}.contract.hole`, 'Evidence')}${tail(n, where)}`);
        continue;
      }
      only(contract, `${where}.contract`, ['retrieve', 'corrections', 'admissible', 'policy', 'establishes', 'refutes', 'obligations']);
      fixed(contract, 'obligations', `${where}.contract`, [{ disjoint: ['establishes', 'refutes'] }]);
      const retrieve = obj(contract['retrieve'], `${where}.contract.retrieve`);
      only(retrieve, `${where}.contract.retrieve`, ['type', 'sources', 'valueSet']);
      const corrections = obj(contract['corrections'], `${where}.contract.corrections`);
      only(corrections, `${where}.contract.corrections`, ['authority']);
      const admissible = obj(contract['admissible'], `${where}.contract.admissible`);
      only(admissible, `${where}.contract.admissible`, ['episode', 'encounter', 'assertionKind']);
      if (JSON.stringify(admissible['episode']) !== SAME('episode')) fail(`${where}.contract.admissible.episode is not the same-episode rule, the one episode rule that has a text form`);
      const encounter = JSON.stringify(admissible['encounter']);
      const encounterWord = encounter === SAME('encounter') ? 'same' : encounter === JSON.stringify({ anyInEpisode: true }) ? 'any' : fail(`${where}.contract.admissible.encounter has no text form`);
      const kinds = obj(admissible['assertionKind'], `${where}.contract.admissible.assertionKind`);
      only(kinds, `${where}.contract.admissible.assertionKind`, ['in']);
      const kindList = list(kinds['in'], `${where}.contract.admissible.assertionKind.in`).map((k) => text(str(k, `${where} kind`)));
      const policy = str(contract['policy'], `${where}.contract.policy`);
      const split = /^(.+)-v([^-]+)$/u.exec(policy) ?? fail(`${where}.contract.policy is ${JSON.stringify(policy)}, not '<id>-v<version>'`);
      let ask = '';
      if ('assessment' in n) {
        const a = obj(n['assessment'], `${where}.assessment`);
        only(a, `${where}.assessment`, ['prompt', 'answerType', 'answers']);
        fixed(a, 'answerType', `${where}.assessment`, 'ReportedAssertion');
        fixed(a, 'answers', `${where}.assessment`, { affirmed: { enum: 'AssertionValue.Affirmed' }, denied: { enum: 'AssertionValue.Denied' } });
        if (!('answers' in a)) fail(`${where}.assessment has no answers`);
        ask = `\n  ask clinician ${text(str(a['prompt'], `${where}.assessment.prompt`))}\n    answers 'Affirmed', 'Denied'`;
      }
      declarations.push(
        `evidence ${name(id)}\n  policy ${text(split[1]!)} version ${text(split[2]!)}\n  records ${pinned(str(retrieve['type'], `${where} type`), `${where}.contract.retrieve.type`)}\n` +
          `  sources ${list(retrieve['sources'], `${where} sources`).map((s) => text(str(s, `${where} source`))).join(', ') || 'none'}\n` +
          `  concept in ${valueSetName(str(retrieve['valueSet'], `${where} valueSet`), where)}\n` +
          `  corrections ${pinned(str(corrections['authority'], `${where} authority`), `${where}.contract.corrections.authority`)}\n` +
          `  admit episode same, encounter ${encounterWord}, kind ${kindList.join(', ') || 'none'}\n` +
          `  established when ${criterion(contract['establishes'], `${where}.contract.establishes`)}\n  refuted when ${criterion(contract['refutes'], `${where}.contract.refutes`)}${ask}${tail(n, where)}`,
      );
    } else if (kind === 'Finding') {
      only(n, where, ['id', 'kind', 'status', 'label', 'heading', 'urgency', 'cites', 'rationale']);
      let urgency = '';
      if ('urgency' in n) {
        const u = obj(n['urgency'], `${where}.urgency`);
        only(u, `${where}.urgency`, ['hole']);
        urgency = `\n  urgency undecided ${hole(u['hole'], `${where}.urgency.hole`, 'Urgency')}`;
      }
      declarations.push(
        `finding ${name(id)}: ${condition(n['status'], `${where}.status`)}\n  label ${text(str(n['label'], `${where}.label`))}${'heading' in n ? `\n  heading ${text(str(n['heading'], `${where}.heading`))}` : ''}${urgency}${tail(n, where)}`,
      );
    } else if (kind === 'Recommendation') {
      only(n, where, ['id', 'kind', 'action', 'indication', 'prerequisites', 'exclusions', 'safety', 'review', 'cites', 'rationale']);
      const action = obj(n['action'], `${where}.action`);
      only(action, `${where}.action`, ['kind', 'text', 'cites']);
      fixed(action, 'kind', `${where}.action`, 'Education');
      // An action's own citations are removed only where they equal the recommendation's (R-LANG-9; PSC A23).
      if (JSON.stringify(cites(action, `${where}.action`)) !== JSON.stringify(cites(n, where))) {
        fail(`the recommendation ${JSON.stringify(id)} has an action whose citations differ from its own; text has one citation list for both, so it cannot be converted`);
      }
      fixed(n, 'review', where, 'clinician_required');
      const safety = obj(n['safety'], `${where}.safety`);
      let safetyText: string;
      if ('hole' in safety) {
        only(safety, `${where}.safety`, ['hole']);
        safetyText = `undecided ${hole(safety['hole'], `${where}.safety.hole`, 'Safety')}`;
      } else {
        only(safety, `${where}.safety`, ['policy']);
        safetyText = pinned(str(safety['policy'], `${where}.safety.policy`), `${where}.safety.policy`);
      }
      // `direction for` and `strength none` are added: JSON has neither, and text requires both.
      declarations.push(
        `recommendation ${name(id)}\n  action education ${text(str(action['text'], `${where}.action.text`))}\n  direction for\n  strength none\n` +
          `  indicated when ${condition(n['indication'], `${where}.indication`)}\n  ${group(n['prerequisites'], `${where}.prerequisites`, 'requires')}\n  ${group(n['exclusions'], `${where}.exclusions`, 'excluded when')}\n` +
          `  safety ${safetyText}\n  review clinician${tail(n, where)}`,
      );
    } else fail(`${where} has the kind '${kind}', which has no text form`);
  }

  return [...out, ...undecided, ...declarations].join('\n');
}
