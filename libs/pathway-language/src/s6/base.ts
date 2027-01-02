/**
 * EXPERIMENTAL, NONCLINICAL. S6 step A: the base result (evidence-query contract §4.2 step A,
 * "Step A boundary").
 *
 * For ONE query-bound evaluation: S (Supporting) and R (Refuting) from the selected keys' own
 * classifications, G from the same evaluation's gap relevance, then rules 1–5 and rule 5's base
 * causes. Classifications, possible classes and gaps are all derived here from the authentic S4
 * result; none is accepted from the caller.
 *
 * The result is intermediate: a provisional Known can still become Unresolved in step B
 * (materiality), and an Unresolved base's final causes come from step C. Neither step runs here,
 * so this is never an Evidence<Boolean> and never reaches the program executor.
 */
import { queryContract, selectionEvaluation } from '../bound';
import { ENUMS } from '../compile/catalogue';
import type { DisagreementKind, ExplicitAssertionContract } from '../compile/types';
import type { PartialDate, RecordDate } from '../record/types';
import { detach } from '../compile/registry';
import { readChoice, readCodes, valueKey, type Payload } from '../s1/payload';
import { compareCodePoints } from '../s1/resolve';
import type { NodeRef, RecordKey } from '../s1/types';
import { selectionEvidence } from '../s4/select';
import type { KeySelection, SelectionStatus } from '../s4/types';
import { classifyRecord } from '../s5/classify';
import { CriteriaConfigurationError, ineligibility } from '../s5/criteria';
import { possibleClasses } from '../s5/possible-classes';
import type { EvidenceClass } from '../s5/types';
import { keepOrder } from '../time';
import { gapRelevance, GapRelevanceConfigurationError, type GapRef, type GapRelevanceInput } from './gaps';

/** Invalid API input. Never a base result or patient uncertainty. */
export class BaseResultConfigurationError extends Error {}

/** The same three fields as gap relevance: everything else comes from the bound evaluation. */
export type BaseResultInput = GapRelevanceInput;

export type BaseRule = 1 | 2 | 3 | 4 | 5;

/** Base causes only (§4.2 step A), with the README's S6 `query`-origin reasons. Never a gap cause. */
export type BaseCause =
  | {
      readonly cause: 'Conflicting';
      readonly reason: 'AssertionConflict';
      /** Policy version '0': S ∪ R in NodeRef order. Version '1': every record that disagrees, earliest first. */
      readonly refs: readonly NodeRef[];
      /** Policy version '1' only (SPEC R-FIX-4): the kind, and each record of `refs` with its class and date. */
      readonly kind?: DisagreementKind;
      readonly records?: readonly DisagreeingRecord[];
    }
  | { readonly cause: 'Missing'; readonly reason: 'NoInDomainRecord' }
  | { readonly cause: 'Inadmissible'; readonly reason: 'InadmissibleSeen'; readonly keys: readonly RecordKey[] }
  | { readonly cause: 'InsufficientEvidence'; readonly reason: 'NonInformativeSeen' | 'DeniesPartOfList'; readonly keys: readonly RecordKey[] };

/**
 * One record of a disagreement. `date` is the record's own full date, and null when it has none that can be
 * ordered (none, a month or a year only, or one that could not be read): such a record is listed last.
 */
export interface DisagreeingRecord {
  readonly node: NodeRef;
  readonly class: 'Supporting' | 'Refuting' | 'NonInformative';
  readonly date: RecordDate | null;
  /** The date as stated, when it is a month or a year only: shown, never used for the order. */
  readonly stated?: PartialDate;
  /**
   * Card P6.5, point f: the record only might disagree. `reasons`: why it is not certain (what left its key
   * unresolved, or `ClassUnknown` for a record whose class is not known). `classes`: every class it could have;
   * `class` is the first of them.
   */
  readonly possible?: { readonly reasons: readonly string[]; readonly classes: readonly DisagreeingRecord['class'][] };
}

/** INTERNAL. Reads the own date of a record of this evaluation, and gives the one order of a disagreement's records. */
export function disagreementOrder(s4: BaseResultInput['s4']) {
  const variants = selectionEvaluation(s4)!.s1.keys.flatMap((k) => k.revisions.flatMap((r) => r.variants.map((v) => ({ ref: r.ref, v }))));
  const dated = (n: NodeRef): Pick<DisagreeingRecord, 'date' | 'stated'> => {
    const observed = variants.find((x) => compareNodes({ revision: x.ref, digest: n.digest === undefined ? undefined : x.v.digest }, n) === 0)?.v.observed;
    if (observed?.state !== 'present') return { date: null };
    return typeof observed.value === 'string' ? { date: null, stated: observed.value } : { date: observed.value as Exclude<RecordDate | PartialDate, string> };
  };
  // Earliest first by the record's own date and time; no usable date last; then NodeRef order, so the list is one order.
  const order = (a: DisagreeingRecord, b: DisagreeingRecord) =>
    a.date === null || b.date === null ? Number(a.date === null) - Number(b.date === null) || compareNodes(a.node, b.node) : keepOrder(a.date, b.date) || compareNodes(a.node, b.node);
  return { dated, order };
}

/** What one key is for step A (contract "Rule 5 decision table"). */
export type BaseKeyRole =
  | 'Supporting'
  | 'Refuting'
  | 'NonInformative'
  /** Policy version '1' (card P6.116): selected, and a "no" about only some codes of the list. Never in S or R. */
  | 'DeniesPartOfList'
  /** Selected but Unclassified: an unresolved record, never in S or R. */
  | 'Unclassified'
  | 'InadmissibleCandidate'
  | 'UnresolvedCandidate'
  | 'UnresolvedNotCandidate'
  /**
   * §2.8: a current revision with unresolved candidacy and a definite mismatch. An unresolved
   * candidate (decided on review, 2026-11-02): potentially in domain, never a base Inadmissible.
   */
  | 'CandidacyUnresolvedBesideInadmissible'
  | 'OutOfDomain'
  | 'Retracted'
  | 'NoRecord';

export interface BaseKey {
  readonly key: RecordKey;
  readonly status: SelectionStatus;
  /** S2 key candidacy: some possibility could be in domain (§2.3). */
  readonly candidate: boolean;
  readonly role: BaseKeyRole;
  /** The selected current revision (selected keys only). */
  readonly node?: NodeRef;
  /** Unresolved records only: read for rule 5's condition, never for materiality. */
  readonly possibleClasses?: readonly EvidenceClass[];
  readonly inDomainSeen: boolean;
  readonly inadmissibleSeen: boolean;
  readonly nonInformativeSeen: boolean;
}

export interface BaseResult {
  readonly experimental: 'nonclinical-s6-base-result-v0';
  readonly stage: 'S6';
  /** Step A only: no materiality (step B), cause union or attribution (step C). */
  readonly step: 'A';
  readonly scope: 'base-result';
  readonly packageId: string;
  readonly query: string;
  readonly snapshot: string;
  readonly rule: BaseRule;
  /** Provisional: step B can still turn a Known base into Unresolved. */
  readonly base: { readonly status: 'Known'; readonly value: boolean } | { readonly status: 'Unresolved' };
  /** S and R: exact revision and variant identity, RevisionRef then digest order. */
  readonly supporting: readonly NodeRef[];
  readonly refuting: readonly NodeRef[];
  /** G, and the gaps proven irrelevant (no effect), from the same evaluation's gap relevance. */
  readonly relevantGaps: readonly GapRef[];
  readonly irrelevantGaps: readonly GapRef[];
  /**
   * Base causes only, Stage A order. Rule 1: Conflicting. Rules 2–3: none. Rule 4: none: its
   * causes come only from step C (`causes: 'DeferredToStepC'`). Rule 5: those decided below.
   */
  readonly baseCauses: readonly BaseCause[];
  readonly causes: 'Conflict' | 'NoneForKnown' | 'DeferredToStepC' | 'Rule5';
  /** Every S4 key, RecordKey order. */
  readonly keys: readonly BaseKey[];
  readonly notRun: readonly ['StepB:Materiality', 'StepC:Causes', 'Evidence', 'Needs'];
}

const INPUT_FIELDS = ['package', 'query', 's4'];

const nodeTuple = (n: NodeRef) => [n.revision.source, n.revision.localId, n.revision.revision, n.digest ?? ''];
export function compareNodes(a: NodeRef, b: NodeRef): number {
  const x = nodeTuple(a);
  const y = nodeTuple(b);
  for (let i = 0; i < x.length; i++) {
    const c = compareCodePoints(x[i]!, y[i]!);
    if (c !== 0) return c;
  }
  return 0;
}

/** §2.8: a current revision, unresolved only by candidacy, whose combined S3 result is Inadmissible. */
const candidacyBesideInadmissible = (k: KeySelection) =>
  k.status === 'Unresolved' &&
  k.s1Status === 'Current' &&
  k.unresolvedBy.length === 1 &&
  k.unresolvedBy[0] === 'CandidacyUnresolved' &&
  k.possibilities.some((p) => p.kind === 'node' && p.selection.disposition === 'NotSelected' && p.selection.blockers.includes('Inadmissible'));

/** How a record says yes or no about its codes (card P6.116). The one place that names the field and its two words. */
const ASSERTED = { field: 'assertion', affirmed: 'Affirmed', denied: 'Denied' } as const;

/**
 * Card P6.116, policy version '1' and a list of two codes or more: a "no" about one code says nothing about the
 * others. The denials count if together they name every code of the list, and otherwise each one counts only if an
 * affirmation names one of its codes. Of those that do not count, `contested` are the ones that an uncertain record
 * may contradict: they keep their side, and never make a certain disagreement. `part` are the rest.
 */
function partialDenials({ package: pkg, s4 }: BaseResultInput, contract: ExplicitAssertionContract, keys: readonly BaseKey[]): { readonly part: ReadonlySet<BaseKey>; readonly contested: ReadonlySet<BaseKey> } {
  const part = new Set<BaseKey>();
  const contested = new Set<BaseKey>();
  const lists = (c: ExplicitAssertionContract['establishes']) => c.field === ASSERTED.field && c.value === ASSERTED.denied;
  const side = lists(contract.establishes) ? 'Supporting' : lists(contract.refutes) ? 'Refuting' : null;
  if (contract.policyVersion !== '1' || side === null) return { part, contested };
  const list = new Set(pkg.valueSets[contract.valueSet]!.expansion.map((c) => valueKey([c.system, c.code])));
  if (list.size < 2) return { part, contested };
  const words = ENUMS.get(contract[side === 'Supporting' ? 'establishes' : 'refutes'].enumType)!;

  /** The codes of the list that a record names: all of them, where S2 gives only the first. */
  const named = (record: Payload): string[] => {
    const codes = readCodes(record);
    return codes.state !== 'present' ? [] : codes.value.flatMap(({ system, code }) => (system.state === 'present' && code.state === 'present' ? [valueKey([system.value, code.value])] : [])).filter((c) => list.has(c));
  };
  const denials = new Map<BaseKey, readonly string[]>();
  const affirmed = new Set<string>();
  const maybeAffirmed = new Set<string>();
  s4.keys.forEach((k, i) => {
    const key = keys[i]!;
    for (const p of k.possibilities) {
      // Only a current version that is, or might be, admitted.
      if (p.kind !== 'node' || p.candidacy === 'OutOfDomain' || ineligibility(p) !== null) continue;
      const record = selectionEvidence(s4, p);
      const codes = named(record);
      if (key.role === side) {
        denials.set(key, codes);
        continue;
      }
      const says = readChoice(record, ASSERTED.field, words);
      if (says.status === 'Present' && says.value !== ASSERTED.affirmed) continue;
      if (k.status === 'Selected' && says.status === 'Present') codes.forEach((c) => affirmed.add(c));
      // An uncertain record without a code of the list may name any code, if one of its codes is missing or unreadable.
      // `Unavailable` is a readable code of a system that the list does not cover, which is no code of the list.
      else (codes.length === 0 && p.s2Findings.some((f) => f.cause !== 'Unavailable') ? [...list] : codes).forEach((c) => maybeAffirmed.add(c));
    }
  });
  if (new Set([...denials.values()].flat()).size === list.size) return { part, contested };
  for (const [key, codes] of denials) if (!codes.some((c) => affirmed.has(c))) (codes.some((c) => maybeAffirmed.has(c)) ? contested : part).add(key);
  return { part, contested };
}

export function baseResult(input: BaseResultInput): BaseResult {
  if (input === null || typeof input !== 'object') throw new BaseResultConfigurationError('input must be an object');
  const extra = Object.keys(input).filter((k) => !INPUT_FIELDS.includes(k));
  // In particular classifications, possible classes, gap decisions, payloads or query settings.
  if (extra.length > 0) throw new BaseResultConfigurationError(`unexpected input field(s) ${extra.join(', ')}; classifications and gaps come only from the query-bound evaluation`);
  let gaps;
  try {
    // Checks the package, query, S4 binding and snapshot, exactly as gap relevance does.
    gaps = gapRelevance({ package: input.package, query: input.query, s4: input.s4 });
  } catch (e) {
    if (e instanceof GapRelevanceConfigurationError || e instanceof CriteriaConfigurationError) throw new BaseResultConfigurationError(e.message);
    throw e;
  }
  const { s4 } = input;
  const own = { package: input.package, query: input.query, s4 };
  const classesOf = (k: KeySelection) => possibleClasses({ ...own, key: k }).possibleClasses;

  const judged = s4.keys.map((k): BaseKey => {
    const common = { key: k.key, status: k.status, candidate: k.candidate };
    const none = { inDomainSeen: false, inadmissibleSeen: false, nonInformativeSeen: false } as const;
    switch (k.status) {
      case 'Selected': {
        const p = k.possibilities.find((x) => x.kind === 'node' && x.selection.disposition === 'Selected');
        if (!p || p.kind !== 'node') throw new Error('invariant: a Selected key has a selected revision');
        const r = classifyRecord({ ...own, possibility: p });
        if (r.outcome !== 'Evaluated') throw new Error('invariant: a selected revision is evaluated');
        const c = r.classification.class;
        if (c === 'Unclassified') {
          return { ...common, role: 'Unclassified', node: p.node, possibleClasses: classesOf(k), inDomainSeen: true, inadmissibleSeen: false, nonInformativeSeen: false };
        }
        return { ...common, role: c, node: p.node, inDomainSeen: true, inadmissibleSeen: false, nonInformativeSeen: c === 'NonInformative' };
      }
      case 'Inadmissible':
        return { ...common, role: 'InadmissibleCandidate', inDomainSeen: true, inadmissibleSeen: true, nonInformativeSeen: false };
      case 'Unresolved': {
        const pc = classesOf(k);
        // 7.5: a key no possibility of which could be in domain is not seen at all.
        if (!k.candidate) return { ...common, role: 'UnresolvedNotCandidate', possibleClasses: pc, ...none };
        // An unresolved candidate, the §2.8 case included: potentially in domain, never a base
        // Inadmissible (only a definite current in-domain revision is), and InsufficientEvidence
        // exactly when it could only be non-informative or excluded.
        const onlyUninformative = pc.length > 0 && pc.every((c) => c === 'NonInformative' || c === 'excluded');
        const role = candidacyBesideInadmissible(k) ? 'CandidacyUnresolvedBesideInadmissible' : 'UnresolvedCandidate';
        return { ...common, role, possibleClasses: pc, inDomainSeen: true, inadmissibleSeen: false, nonInformativeSeen: onlyUninformative };
      }
      default:
        return { ...common, role: k.status, ...none };
    }
  });

  const contract = queryContract(input.package, input.query, (m) => { throw new BaseResultConfigurationError(m); }, s4);
  const { part, contested } = partialDenials(own, contract, judged);
  const keys = judged.map((k): BaseKey => (part.has(k) ? { ...k, role: 'DeniesPartOfList' } : k));

  const supporting = keys.filter((k) => k.role === 'Supporting').map((k) => k.node!).sort(compareNodes);
  const refuting = keys.filter((k) => k.role === 'Refuting').map((k) => k.node!).sort(compareNodes);
  const g = gaps.relevant;
  const S = supporting.length > 0;
  const R = refuting.length > 0;

  let rule: BaseRule;
  let baseCauses: BaseCause[] = [];
  let causes: BaseResult['causes'];
  // Policy version '1' (card P6.3): selected records of more than one class disagree, a record that does neither
  // included. No record is given precedence, by date or by class. A denial that only an uncertain record may
  // contradict (card P6.116) takes no part in a disagreement that is certain.
  const versionOne = contract.policyVersion === '1';
  const certain = (role: BaseKeyRole) => keys.filter((k) => k.role === role && !contested.has(k)).map((k) => k.node!).sort(compareNodes);
  const certainS = certain('Supporting');
  const certainR = certain('Refuting');
  const neither = versionOne ? keys.filter((k) => k.role === 'NonInformative').map((k) => k.node!) : [];
  const classes = [certainS, certainR, neither].filter((nodes) => nodes.length > 0).length;
  if (versionOne && classes > 1) {
    rule = 1;
    causes = 'Conflict';
    const { dated, order } = disagreementOrder(s4);
    const listed = (nodes: readonly NodeRef[], cls: DisagreeingRecord['class']) => nodes.map((node): DisagreeingRecord => ({ node, class: cls, ...dated(node) }));
    const records = [...listed(certainS, 'Supporting'), ...listed(certainR, 'Refuting'), ...listed(neither, 'NonInformative')].sort(order);
    const kind: DisagreementKind = certainS.length > 0 && certainR.length > 0 ? 'established-refuted' : certainS.length > 0 ? 'established-indeterminate' : 'refuted-indeterminate';
    baseCauses = [{ cause: 'Conflicting', reason: 'AssertionConflict', refs: records.map((r) => r.node), kind, records }];
  } else if (contested.size > 0 && classes > 0) {
    // A denial that may be contradicted, beside a certain record of another class: step C asks about it.
    rule = 4;
    causes = 'DeferredToStepC';
  } else if (S && R) {
    rule = 1;
    causes = 'Conflict';
    // Both sides stay: neither is chosen, counted or weighted.
    baseCauses = [{ cause: 'Conflicting', reason: 'AssertionConflict', refs: [...supporting, ...refuting].sort(compareNodes) }];
  } else if ((S || R) && g.length === 0) {
    rule = S ? 2 : 3;
    causes = 'NoneForKnown';
  } else if (S || R) {
    // A relevant gap could hold the opposing assertion (symmetric): no Known, and no base cause.
    rule = 4;
    causes = 'DeferredToStepC';
  } else {
    rule = 5;
    causes = 'Rule5';
    const keysWhere = (f: (k: BaseKey) => boolean) => keys.filter(f).map((k) => k.key);
    const inadmissible = keysWhere((k) => k.inadmissibleSeen);
    const uninformative = keysWhere((k) => k.nonInformativeSeen);
    const partly = keysWhere((k) => k.role === 'DeniesPartOfList');
    if (keysWhere((k) => k.inDomainSeen).length === 0) baseCauses.push({ cause: 'Missing', reason: 'NoInDomainRecord' });
    if (inadmissible.length > 0) baseCauses.push({ cause: 'Inadmissible', reason: 'InadmissibleSeen', keys: inadmissible });
    if (uninformative.length > 0) baseCauses.push({ cause: 'InsufficientEvidence', reason: 'NonInformativeSeen', keys: uninformative });
    if (partly.length > 0) baseCauses.push({ cause: 'InsufficientEvidence', reason: 'DeniesPartOfList', keys: partly });
  }

  return detach({
    experimental: 'nonclinical-s6-base-result-v0',
    stage: 'S6',
    step: 'A',
    scope: 'base-result',
    packageId: gaps.packageId,
    query: gaps.query,
    snapshot: gaps.snapshot,
    rule,
    base: rule === 2 ? { status: 'Known', value: true } : rule === 3 ? { status: 'Known', value: false } : { status: 'Unresolved' },
    supporting,
    refuting,
    relevantGaps: g,
    irrelevantGaps: gaps.irrelevant,
    baseCauses,
    causes,
    keys,
    notRun: ['StepB:Materiality', 'StepC:Causes', 'Evidence', 'Needs'],
  } as BaseResult);
}
