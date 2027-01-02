import { ENUMS, MODEL_FIELDS, POLICY, RECORD_TYPE } from '../compile/catalogue';
import type { AssessmentDescriptor, CriterionSlot, EnumCriterion, ExplicitAssertionSettings, QueryContract } from '../compile/types';
import { quote } from '../quote';
import { DEMO_MODEL, modelFields, recordModel } from '../record/models';
import { DEMO_AUTHORITY_RULE } from '../s1/types';
import { locationOf } from './lower-conditions';
import type { NameEntry, NameTable } from './names';
import { notAvailableYet, type NotAvailableForm } from './not-available';
import { fullName } from './shareable';
import type { Span } from './span';
import type { Report } from './text';
import type { CriterionNode, EvidenceNode, TextNode, VersionedNode } from './tree';

/** The one policy of this subset as text writes it: `policy 'explicit-assertion' version '0'`. */
const POLICY_ID = 'explicit-assertion';
const POLICY_VERSION = '0';

/**
 * An ID and its version as one pinned identifier, `id@version`, which is how the engine names them (P2.5). With no
 * version the ID is used as written. An ID written with a separate version must not contain `@` (R-LANG-11): the
 * error is at the ID, and the result is null.
 */
export function pinnedId(id: TextNode, version: TextNode | null, report: Report = () => undefined): string | null {
  if (version === null) return id.value;
  if (id.value.includes('@')) {
    report('SYNTAX_ERROR', id.span, `${quote(id.value, "'")} is written with a separate version, so it must not contain '@'. Write the version only after the word 'version'.`);
    return null;
  }
  return `${id.value}@${version.value}`;
}

/**
 * The ID by which the package knows a value set, or null when `entry` is none or its ID is wrong (reported at its own
 * statement). That of a shared file has the library before it, so two files may each have a value set 'codes'.
 */
export function pinOf(entry: NameEntry | undefined): string | null {
  if (entry?.node.kind !== 'valueset') return null;
  const pin = pinnedId(entry.node.id, entry.node.version);
  return pin === null || entry.library === undefined ? pin : fullName(entry.library, pin);
}

/**
 * The evidence rule of one `evidence` statement, as the contract the engine takes (P2.5; spec 5.1). It returns null
 * when the rule cannot be compiled: a clause is missing or names something wrong, which the parser or
 * `resolveNames` has reported, or the error is reported here.
 *
 * The compiler writes what has one fixed value and no text form (R-LANG-9); for a contract that is its `kind`, the
 * policy `explicit-assertion-v0`, whose one obligation, that `established` and `refuted` cannot both hold, is
 * checked here. `subject`, `output` and `answerType` belong to the declaration and to `lowerAsk`.
 */
export function lowerEvidence(node: EvidenceNode, names: NameTable, report: Report = () => undefined): QueryContract | null {
  if (node.undecided) {
    // The whole rule is one undecided item. Such evidence has no clauses of its own (spec 5.3).
    return names.get(node.undecided.value)?.kind === 'undecided' ? { kind: 'hole', hole: node.undecided.value, location: locationOf(node.undecided.span) } : null;
  }

  let ok = true;
  const refuse: Report = (code, span, message, related) => {
    ok = false;
    report(code, span, message, related);
  };
  const unavailable = (form: NotAvailableForm, span: Span, shown?: string): void => refuse('NOT_AVAILABLE_YET', span, notAvailableYet(form, shown));
  /** A versioned ID that must be the one value this subset has. Null when the clause is missing (already reported). */
  const only = (clause: VersionedNode | null, expected: string, what: string): string | null => {
    if (clause === null) return null;
    const pinned = pinnedId(clause.id, clause.version, refuse);
    if (pinned !== null && pinned !== expected) {
      const [id, version] = expected.split('@');
      refuse('NOT_AVAILABLE_YET', clause.span, `Only ${what} '${id}' version '${version}' is available so far, and this is ${quote(clause.id.value, "'")} version ${quote(clause.version.value, "'")}.`);
    }
    return pinned === expected ? pinned : null;
  };

  // ---- Clauses that are read but have no effect yet (IMPROVE section 10; TIME; DIS R-DIS-5).
  if (node.use) unavailable('use', node.use.span, `'use ${node.use.choice.value}'`);
  if (node.ask?.settles) unavailable('settles', node.ask.settles.span);
  if (node.currentWithin) unavailable('current within', node.currentWithin.span);
  if (node.countsFrom) unavailable('counts from', node.countsFrom.span);
  node.notWithin.forEach((clause) => unavailable('not within', clause.span));
  if (node.during) unavailable('during', node.during.span);
  const episode = node.admit?.episode ?? null;
  if (episode !== null && episode.value !== 'same') unavailable(`admit episode ${episode.value}`, episode.span);

  // ---- The settings.
  const policy = node.policy && pinnedId(node.policy.id, node.policy.version, refuse);
  if (node.policy && policy !== null && policy !== `${POLICY_ID}@${POLICY_VERSION}`) {
    if (node.policy.id.value === POLICY_ID && node.policy.version.value === '1') unavailable('policy version 1', node.policy.span);
    else refuse('NOT_AVAILABLE_YET', node.policy.span, `Only policy '${POLICY_ID}' version '${POLICY_VERSION}' is available so far, and this is ${quote(node.policy.id.value, "'")} version ${quote(node.policy.version.value, "'")}.`);
  }
  // A type of the table of record types other than the demo type is known, and cannot be used yet (card P3.11b).
  // Its own names are used in the messages below, so that an author sees the fields and words of that type.
  const written = node.records && pinnedId(node.records.id, node.records.version);
  const known = written === null || written === RECORD_TYPE ? undefined : recordModel(written);
  if (known !== undefined) {
    refuse('NOT_AVAILABLE_YET', node.records!.span, `The record type '${known.name}' version '${known.version}' is known, but it cannot be used in a program yet. Only the record type '${DEMO_MODEL.name}' version '${DEMO_MODEL.version}' is available so far.`);
  }
  const recordType = known !== undefined ? null : only(node.records, RECORD_TYPE, 'the record type');
  const list = (words: readonly string[]) => words.map((word) => `'${word}'`).join(', ');
  const authorityRule = only(node.corrections, DEMO_AUTHORITY_RULE, 'the corrections rule');

  const pin = pinOf(node.concept ? names.get(node.concept.value) : undefined);

  const kinds = node.admit?.kinds ?? null;
  for (const kind of kinds?.values ?? []) {
    if (known !== undefined) {
      if (!known.kinds.includes(kind.value)) refuse('TYPE_MISMATCH', kind.span, `${quote(kind.value, "'")} is not a kind of a record of type '${written}'. Its kinds are ${list(known.kinds)}.`);
    } else if (!ENUMS.get('AssertionKind')!.includes(kind.value)) {
      refuse('TYPE_MISMATCH', kind.span, `${quote(kind.value, "'")} is not a kind of record. The kinds are ${ENUMS.get('AssertionKind')!.map((k) => `'${k}'`).join(' and ')}.`);
    }
  }
  const encounter = node.admit?.encounter ?? null;

  // ---- The two criteria.
  const criterion = (c: CriterionNode | null): CriterionSlot | null => {
    if (c === null) return null;
    if (c.kind === 'undecided') return names.get(c.name.value)?.kind === 'undecided' ? { kind: 'hole', hole: c.name.value, location: locationOf(c.span) } : null;
    const field = c.field.value;
    if (known !== undefined) {
      if (!modelFields(known).includes(field)) {
        refuse('UNDEFINED_REFERENCE', c.field.span, `A record of type '${written}' has no field '${field}'. Its fields are ${modelFields(known).join(', ')}.`);
        return null;
      }
      const own = known.fields[field];
      if (own?.is === 'choice' && !own.allowed.includes(c.value.value)) {
        refuse('UNDEFINED_REFERENCE', c.value.span, `${quote(c.value.value, "'")} is not a value of '${field}' of a record of type '${written}'. The values are ${list(own.allowed)}.`);
      }
      return null;
    }
    if (!MODEL_FIELDS.has(field)) {
      refuse('UNDEFINED_REFERENCE', c.field.span, `A record of type '${RECORD_TYPE}' has no field '${field}'.`);
      return null;
    }
    if (field !== 'assertion') {
      refuse('NOT_AVAILABLE_YET', c.field.span, `Only the field 'assertion' can be compared so far, and this is '${field}'.`);
      return null;
    }
    const enumType = MODEL_FIELDS.get(field)!;
    if (!ENUMS.get(enumType)!.includes(c.value.value)) {
      refuse('UNDEFINED_REFERENCE', c.value.span, `${quote(c.value.value, "'")} is not a value of '${field}'. The values are ${ENUMS.get(enumType)!.map((v) => `'${v}'`).join(', ')}.`);
      return null;
    }
    return { kind: 'complete', criterion: { field, enumType, value: c.value.value, location: locationOf(c.span) } };
  };
  const establishes = criterion(node.established);
  const refutes = criterion(node.refuted);
  if (establishes?.kind === 'complete' && refutes?.kind === 'complete' && establishes.criterion.value === refutes.criterion.value) {
    // The one obligation of this policy: no record may satisfy both criteria.
    const value = establishes.criterion.value;
    refuse('EXCLUSIVE_BRANCH_OVERLAP', node.refuted!.span, `A record with assertion = ${quote(value, "'")} would be both established and refuted. The two must name different values.`, node.established!.span);
  }

  if (!ok || policy === null || recordType === null || authorityRule === null || pin === null || node.sources === null || kinds === null || encounter === null || episode === null || establishes === null || refutes === null) {
    return null;
  }
  const settings: ExplicitAssertionSettings = {
    recordType,
    sources: node.sources.values.map((source) => source.value),
    valueSet: pin,
    authorityRule,
    admissible: { episode: 'same', encounter: encounter.value, assertionKinds: kinds.values.map((kind) => kind.value) },
    location: locationOf(node.span),
  };
  if (establishes.kind === 'complete' && refutes.kind === 'complete') {
    const complete = (slot: { criterion: EnumCriterion }) => slot.criterion;
    return { kind: POLICY, ...settings, establishes: complete(establishes), refutes: complete(refutes) };
  }
  // A criterion that is undecided proves nothing, and no value is assumed for it: the obligation stays pending.
  const holes = [establishes, refutes].flatMap((slot) => (slot.kind === 'hole' ? [slot] : []));
  return {
    kind: `${POLICY}-incomplete`,
    ...settings,
    establishes,
    refutes,
    // One item standing in both criteria is one decision, named once (R-UND-8); each place keeps its location.
    disjointness: { status: 'Pending', holes: [...new Set(holes.map((slot) => slot.hole))], locations: holes.map((slot) => slot.location) },
  };
}

/** The answers of this subset's one question type, as text writes them. */
const ANSWERS = ['Affirmed', 'Denied'] as const;

/**
 * The question of an `ask clinician` clause, or null when there is none or it cannot be compiled. The answer type
 * and the meaning of the two answers have one fixed value and no text form (R-LANG-9). The wording is kept exactly.
 */
export function lowerAsk(node: EvidenceNode, report: Report = () => undefined): AssessmentDescriptor | null {
  const ask = node.ask;
  if (ask === null) return null;
  const written = ask.answers.map((answer) => answer.value);
  if (written.length !== ANSWERS.length || !ANSWERS.every((answer) => written.includes(answer))) {
    report('NOT_AVAILABLE_YET', ask.answers[0]?.span ?? ask.span, `Only the answers 'Affirmed' and 'Denied' are available so far, and this question lists ${written.map((a) => quote(a, "'")).join(', ')}.`);
    return null;
  }
  return {
    prompt: ask.question.value,
    answerType: 'ReportedAssertion',
    answers: { affirmed: { enum: 'AssertionValue.Affirmed' }, denied: { enum: 'AssertionValue.Denied' } },
    location: locationOf(ask.span),
  };
}
