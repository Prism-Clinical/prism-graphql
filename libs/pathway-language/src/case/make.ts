/**
 * EXPERIMENTAL, NONCLINICAL. Makes a patient from answers to the facts that a program asks records for (SUBMIT
 * R-SUB-8, R-SUB-9). An author says what the chart holds, and this writes the case text that says so.
 *
 * It keeps no list of the facts it can do. It makes a patient, runs the program, and offers a fact only when "yes"
 * gives True and "no" gives False. So a fact it cannot make records for is never offered.
 */
import type { CompiledPackage, ExplicitAssertionContract, PreviewPackage } from '../compile/types';
import { quote } from '../quote';
import { parseCases } from './parse';
import { caseOutcomes, CaseRunError, runPatient } from './run';
import { DECISIONS, DISPOSITIONS } from './tree';
import { CAUSES } from '../record/build';
import { writeText } from './write';

/** What the chart says about a fact. A fact without an answer is the same as `nothing`. */
export type FactAnswer = 'yes' | 'no' | 'nothing' | 'disagree';

/** A fact that the program asks records for. */
export interface FormFact {
  /** The name of the evidence rule. */
  readonly name: string;
  /** With its version, or null when the program leaves it undecided. */
  readonly recordType: string | null;
  readonly sources: readonly string[];
  /** False when no records can be made that answer it. */
  readonly available: boolean;
}

export interface FormPatient {
  readonly name: string;
  /** By the name of the fact. */
  readonly answers: ReadonlyMap<string, FactAnswer>;
  /** Sources that could not be read. Every fact that uses one is then unknown, so this is not an answer to one fact. */
  readonly unread: readonly { readonly recordType: string; readonly source: string }[];
  /** For recommendations and findings, in the words of an `expect` line. */
  readonly expects: readonly { readonly rule: string; readonly value: string; readonly causes?: readonly string[] }[];
}

/** An answer, source or expected result that cannot be written. The message is for the author. */
export class PatientFormError extends Error {}

type Package = CompiledPackage | PreviewPackage;
interface Fact {
  readonly name: string;
  /** Null when something in it is undecided. */
  readonly contract: ExplicitAssertionContract | null;
}

const factsOf = (pkg: Package): Fact[] =>
  pkg.declarations.flatMap((d) => (d.kind === 'EvidenceQuery' ? [{ name: d.id, contract: d.contract.kind === 'explicit-assertion-v0' ? d.contract : null }] : []));

/** The case text, without asking whether the answers come out as given. */
function write(pkg: Package, patient: FormPatient): string {
  if (pkg.libraryVersion === undefined) throw new PatientFormError('The program states no version, so no patient can be written for it.');
  if (patient.name.trim() === '') throw new PatientFormError('Give the patient a name.');
  const facts = factsOf(pkg);
  const unknownFact = [...patient.answers.keys()].find((name) => !facts.some((fact) => fact.name === name));
  if (unknownFact !== undefined) throw new PatientFormError(`The program asks no records for ${quote(unknownFact)}.`);

  // Every source that the program reads, by record type.
  const sources = new Map<string, Set<string>>();
  for (const { contract } of facts) if (contract) sources.set(contract.recordType, new Set([...(sources.get(contract.recordType) ?? []), ...contract.sources]));
  const unreadOf = new Map<string, Set<string>>();
  for (const { recordType, source } of patient.unread) {
    if (!sources.get(recordType)?.has(source)) throw new PatientFormError(`The program has no source ${quote(source)} for ${quote(recordType)}.`);
    unreadOf.set(recordType, new Set([...(unreadOf.get(recordType) ?? []), source]));
  }

  const t = (value: string): string => writeText(value);
  const records = facts.flatMap(({ name, contract }, i): string[] => {
    const answer = patient.answers.get(name) ?? 'nothing';
    if (!['yes', 'no', 'nothing', 'disagree'].includes(answer)) throw new PatientFormError(`${quote(answer)} is not an answer.`);
    if (answer === 'nothing') return [];
    const code = contract && pkg.valueSets[contract.valueSet]?.expansion[0];
    const kind = contract?.admissible.assertionKinds[0];
    if (!contract || !code || !kind) throw new PatientFormError(`${quote(name)} is not available: no records can be made that answer it.`);
    const read = contract.sources.filter((source) => !unreadOf.get(contract.recordType)?.has(source));
    if (read.length === 0) throw new PatientFormError(`No source of ${quote(name)} could be read, so no record can answer it.`);
    const record = (criterion: { readonly field: string; readonly value: string }, source: string, localId: string): string =>
      `record Tuple { source: ${t(source)}, localId: '${localId}', revision: '1', recordType: ${t(contract.recordType)}, subject: 'P1', episode: 'E1', encounter: 'N1', ` +
      `concept: Tuple { system: ${t(code.system)}, code: ${t(code.code)} }, ${criterion.field}: ${t(criterion.value)}, assertionKind: ${t(kind)}, ` +
      `author: Tuple { actor: 'u1', permissions: { } }, provenance: Tuple { acquisition: 'a1', sourceRecordRef: ${t(`${source}:${localId}:1`)} } }`;
    return [
      ...(answer === 'no' ? [] : [record(contract.establishes, read[0]!, `r${i + 1}`)]),
      // In another source when there is one.
      ...(answer === 'yes' ? [] : [record(contract.refutes, answer === 'no' ? read[0]! : (read[1] ?? read[0]!), `r${i + 1}n`)]),
    ];
  });

  const list = (items: readonly string[]): string => `{ ${items.map(t).join(', ')} }`;
  const coverage: string[] = [];
  const failures: string[] = [];
  for (const [recordType, used] of sources) {
    const about = `appliesTo: 'snap-1', recordType: ${t(recordType)}, subject: 'P1'`;
    // Complete for every source, and what failed is stated apart: the failure alone makes the facts Unavailable.
    coverage.push(`coverage Tuple { id: 'c${coverage.length + 1}', ${about}, sources: ${list([...used])}, status: 'Complete', attestedBy: 'form@1' }`);
    const unread = [...used].filter((source) => unreadOf.get(recordType)?.has(source));
    if (unread.length > 0) failures.push(`failure Tuple { id: 'f${failures.length + 1}', attempt: 'a1', outcome: 'Failed', ${about}, sources: ${list(unread)} }`);
  }

  const expects = patient.expects.map(({ rule, value, causes }) => {
    const kind = pkg.declarations.find((d) => d.id === rule)?.kind;
    if (kind !== 'Recommendation' && kind !== 'Finding') throw new PatientFormError(`The program has no recommendation or finding ${quote(rule)}.`);
    const allowed: readonly string[] = kind === 'Recommendation' ? DISPOSITIONS : DECISIONS;
    if (!allowed.includes(value) || causes?.some((cause) => !(CAUSES as readonly string[]).includes(cause))) throw new PatientFormError(`${quote(value)} is not a result that ${quote(rule)} can have.`);
    return `expect ${kind === 'Recommendation' ? 'recommendation' : 'finding'} ${writeText(rule, '"')} ${value}${causes && causes.length > 0 ? ` because ${causes.join(', ')}` : ''}`;
  });

  const lines = [
    `program ${writeText(pkg.packageId, '"')} version ${t(pkg.libraryVersion)}`,
    "subject 'P1' episode 'E1' encounter 'N1'",
    "snapshot 'snap-1'",
    ...records, ...coverage,
    'retractions none',
    ...(failures.length === 0 ? ['failures none'] : failures),
    'rejected none',
    ...expects,
  ];
  return `case ${writeText(patient.name, '"')}\n${lines.map((line) => `  ${line}\n`).join('')}`;
}

/** Whether the program gives these facts what was answered. */
function comesOut(pkg: Package, names: readonly string[], answer: 'yes' | 'no'): Set<string> {
  try {
    const node = parseCases(write(pkg, { name: 'P', answers: new Map(names.map((name) => [name, answer])), unread: [], expects: [] }), 'form').tree?.cases[0];
    if (!node) return new Set();
    const wanted = answer === 'yes' ? 'True' : 'False';
    return new Set(caseOutcomes(pkg, runPatient(node, pkg)).filter((o) => o.value === wanted).map((o) => o.name));
  } catch (thrown) {
    if (thrown instanceof PatientFormError || thrown instanceof CaseRunError) return new Set();
    throw thrown;
  }
}

/** Every fact that the program asks records for, in the order of the package. None is left out. */
export function formFacts(pkg: Package): readonly FormFact[] {
  const facts = factsOf(pkg);
  const complete = facts.filter((fact) => fact.contract !== null).map((fact) => fact.name);
  // All together first: two runs are then enough for most programs. Only what fails there is tried alone.
  const yes = comesOut(pkg, complete, 'yes');
  const no = comesOut(pkg, complete, 'no');
  const works = (name: string): boolean => (yes.has(name) && no.has(name)) || (comesOut(pkg, [name], 'yes').has(name) && comesOut(pkg, [name], 'no').has(name));
  return pkg.declarations.flatMap((d): FormFact[] => {
    if (d.kind !== 'EvidenceQuery') return [];
    const settings = d.contract.kind === 'hole' ? null : d.contract;
    return [{ name: d.id, recordType: settings?.recordType ?? null, sources: settings?.sources ?? [], available: complete.includes(d.id) && works(d.id) }];
  });
}

/**
 * The patient as case text, which `parseCases` reads without an error. The same answers give the same text.
 * Two answers can affect each other, for example when two facts read the same codes, so compare what a run gives
 * with what was answered.
 */
export function writePatient(pkg: Package, patient: FormPatient): string {
  const text = write(pkg, patient);
  const error = parseCases(text, patient.name).diagnostics.find((d) => d.severity === 'error');
  if (error) throw new PatientFormError(`This patient cannot be written as a case: ${error.message}`);
  return text;
}
