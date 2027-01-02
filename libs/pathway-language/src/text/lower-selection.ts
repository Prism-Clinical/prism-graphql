import type { ExplicitAssertionSettings } from '../compile/types';
import { quote } from '../quote';
import { DEMO_AUTHORITY_RULE } from '../s1/types';
import type { NameTable } from './names';
import { notAvailableYet, type NotAvailableForm } from './not-available';
import type { Span } from './span';
import type { Report } from './text';
import type { SelectionNode, TextNode, VersionedNode } from './tree';

/** The clauses that select records, which `evidence` and `reading` share (card P6.38; R-READ-1). */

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

/** A versioned ID that must be the one value this subset has. Null when the clause is missing (already reported). */
export function onlyOne(clause: VersionedNode | null, expected: string, what: string, report: Report): string | null {
  if (clause === null) return null;
  const pinned = pinnedId(clause.id, clause.version, report);
  if (pinned !== null && pinned !== expected) {
    const [id, version] = expected.split('@');
    report('NOT_AVAILABLE_YET', clause.span, `Only ${what} '${id}' version '${version}' is available so far, and this is ${quote(clause.id.value, "'")} version ${quote(clause.version.value, "'")}.`);
  }
  return pinned === expected ? pinned : null;
}

/** Refuses the clauses and words of a selection that have no effect yet. No form is accepted and ignored. */
export function refuseNotYet(node: SelectionNode, report: Report): void {
  const unavailable = (form: NotAvailableForm, span: Span): void => report('NOT_AVAILABLE_YET', span, notAvailableYet(form));
  if (node.currentWithin) unavailable('current within', node.currentWithin.span);
  if (node.countsFrom) unavailable('counts from', node.countsFrom.span);
  node.notWithin.forEach((clause) => unavailable('not within', clause.span));
  if (node.during) unavailable('during', node.during.span);
  const episode = node.admit?.episode ?? null;
  if (episode?.value === 'earlier') unavailable('admit episode earlier', episode.span);
}

/** The kinds that `admit` may name. A message names `recordType` with them, unless it is null. */
export type KindRule = { readonly allowed: readonly string[]; readonly recordType: string | null };
export type Selection = Pick<ExplicitAssertionSettings, 'sources' | 'valueSet' | 'authorityRule' | 'admissible'>;

/**
 * `sources`, `concept in`, `corrections` and `admit` as the settings the engine takes. With no `kinds`, the kinds are
 * not checked. Null when a part is missing or wrong. What is wrong in a name is reported by `resolveNames`, `episode
 * earlier` by `refuseNotYet`, and `episode any` beside `encounter same` by the parser (R-HIST-6).
 */
export function lowerSelection(node: SelectionNode, names: NameTable, kinds: KindRule | null, report: Report): Selection | null {
  const authorityRule = onlyOne(node.corrections, DEMO_AUTHORITY_RULE, 'the corrections rule', report);

  const valueSet = node.concept && names.get(node.concept.value);
  const pin = valueSet?.node.kind === 'valueset' ? pinnedId(valueSet.node.id, valueSet.node.version) : null;

  const { episode = null, encounter = null, kinds: written = null } = node.admit ?? {};
  const wrong = kinds === null ? [] : (written?.values ?? []).filter((kind) => !kinds.allowed.includes(kind.value));
  for (const kind of wrong) {
    const { allowed, recordType } = kinds!;
    const words = allowed.map((word) => `'${word}'`);
    const message = recordType === null ? `is not a kind of record. The kinds are ${words.join(' and ')}.` : `is not a kind of a record of type '${recordType}'. Its kinds are ${words.join(', ')}.`;
    report('TYPE_MISMATCH', kind.span, `${quote(kind.value, "'")} ${message}`);
  }

  if (authorityRule === null || pin === null || node.sources === null || written === null || wrong.length > 0 || encounter === null || episode === null || episode.value === 'earlier') return null;
  if (episode.value === 'any' && encounter.value === 'same') return null;
  return {
    sources: node.sources.values.map((source) => source.value),
    valueSet: pin,
    authorityRule,
    admissible: { episode: episode.value, encounter: encounter.value, assertionKinds: written.values.map((kind) => kind.value) },
  };
}
