/**
 * EXPERIMENTAL, NONCLINICAL. Runs one case against a package and compares the results (card P3.5, SPEC 4.4).
 *
 * A case keeps the patient and the expected results in one file (owner, 2027-01-01). They are still kept apart
 * here: `runPatient` gives the engine the patient part only and cannot see an `expect` line, and `runCase`
 * reads the `expect` lines only after the run, to compare.
 */
import type { CompiledPackage, PreviewPackage } from '../compile/types';
import { executeFromRecords, executePreviewFromRecords } from '../execute/from-records';
import { RawExecutionConfigurationError, RawPreviewConfigurationError, type RawExecutionResult, type RawPreviewResult } from '../execute/raw';
import { quote } from '../quote';
import type { RecordInput } from '../execute/from-records';
import { RecordBridgeError } from '../s1/payload';
import { buildSnapshot } from '../record/build';
import type { NodeRef } from '../s1/types';
import type { PplDiagnostic } from '../text/diagnostic';
import type { Span } from '../text/span';
import type { CaseExpectNode, CaseNode } from './tree';

export interface CaseDifference {
  /** The `expect` line. */
  readonly span: Span;
  readonly output: string;
  /** Both in the words of an `expect` line, such as `Unknown because Conflicting`. */
  readonly expected: string;
  readonly actual: string;
}

export interface CaseRunResult {
  /** True only when the case ran, expects at least one result, and every expected result is what the program gave. */
  readonly passed: boolean;
  readonly differences: readonly CaseDifference[];
  /** The results the case does not mention (R-CASE-4), in name order. */
  readonly notChecked: readonly string[];
  /** Why the case could not be run or compared. A case with an error never passes. */
  readonly errors: readonly PplDiagnostic[];
}

type Package = CompiledPackage | PreviewPackage;
type Result = RawExecutionResult | RawPreviewResult;
/** The patient part of a case: everything but its expected results. */
export type CasePatient = Omit<CaseNode, 'expects'>;

/** Thrown by `runPatient` when the case has an error of its own or the engine cannot hold what it states. */
export class CaseRunError extends Error {}

/** The engine's input, or null when the reader found an error in the case. */
export function patientInput(patient: CasePatient): RecordInput | null {
  const all = [...patient.records, ...patient.retractions, ...patient.coverage, ...patient.failures, ...patient.rejected];
  if (patient.errors > 0 || patient.context === null || patient.snapshot === null || all.some((statement) => statement.built === null)) return null;
  return {
    context: patient.context,
    records: patient.records.map((r) => r.built!),
    retractions: patient.retractions.map((r) => r.built!),
    snapshot: buildSnapshot({
      id: patient.snapshot.value,
      coverage: patient.coverage.map((s) => s.built!),
      failures: patient.failures.map((s) => s.built!),
      rejectedItems: patient.rejected.map((s) => s.built!),
    }),
  };
}

/** Runs the program for the patient of a case. It is given no expected result, so none can change what it returns. */
export function runPatient(patient: CasePatient, pkg: Package): Result {
  const input = patientInput(patient);
  if (input === null) throw new CaseRunError('The case has an error of its own, so it was not run. The diagnostics of reading it say what is wrong.');
  try {
    return pkg.kind === 'CompiledPackage' ? executeFromRecords({ ...input, package: pkg }) : executePreviewFromRecords({ ...input, package: pkg });
  } catch (thrown) {
    if (thrown instanceof RecordBridgeError || thrown instanceof RawExecutionConfigurationError || thrown instanceof RawPreviewConfigurationError) throw new CaseRunError(thrown.message);
    throw thrown;
  }
}

const label = (n: NodeRef): string => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}${n.digest ? `#${n.digest}` : ''}`;
const KIND_OF = { EvidenceQuery: 'evidence', Predicate: 'define', Finding: 'finding', Recommendation: 'recommendation' } as const;

interface Outcome {
  readonly value: string;
  readonly causes: readonly string[] | null;
  readonly supportedBy: readonly string[] | null;
}

/** What the program gave for one rule, in the terms of an `expect` line. */
function outcome(output: any): Outcome {
  // One of the engine's output shapes; which one is read from its members.
  const marker: Outcome = { value: 'marker', causes: null, supportedBy: null };
  if ('marker' in output) return marker;
  if ('disposition' in output) return 'marker' in output.disposition ? marker : { value: output.disposition.value, causes: null, supportedBy: null };
  if ('evidence' in output) {
    const e = output.evidence;
    return e.status === 'Known' ? { value: e.value ? 'True' : 'False', causes: null, supportedBy: e.supportingEvidenceIds.map(label) } : { value: 'Unknown', causes: e.causes, supportedBy: null };
  }
  const decision = 'status' in output ? output.status : output.decision;
  if ('marker' in decision) return marker;
  return decision.value === 'Unknown' ? { value: 'Unknown', causes: decision.causes, supportedBy: null } : { value: decision.value, causes: null, supportedBy: (output.supportingEvidenceIds ?? []).map(label) };
}

const sameSet = (a: readonly string[], b: readonly string[]): boolean => new Set(a).size === new Set(b).size && a.every((item) => b.includes(item));
const words = (value: string, causes: readonly string[] | null, supportedBy: readonly string[] | null): string =>
  value + (causes === null ? '' : ` because ${causes.join(', ')}`) + (supportedBy === null ? '' : supportedBy.length === 0 ? ' supported by none' : ` supported by ${supportedBy.map((id) => quote(id, "'")).join(', ')}`);

/** Why the case is not a case of this program (R-CASE-8): its `program` line must name the library and version. Empty when it does. */
export function programMismatch(node: Pick<CaseNode, 'name' | 'program'>, pkg: Package): PplDiagnostic[] {
  const errors: PplDiagnostic[] = [];
  const error = (code: PplDiagnostic['code'], span: Span, message: string): void => void errors.push({ code, severity: 'error', span, rule: node.name.value, message });
  if (node.program === null) error('MISSING_CLAUSE', node.name.span, "This case does not state its 'program', so it was not run.");
  else if (node.program.library !== pkg.packageId) error('TYPE_MISMATCH', node.program.span, `This case is written for the library ${node.program.library}, and the program given is ${pkg.packageId}. It was not run.`);
  else if (pkg.libraryVersion === undefined) error('TYPE_MISMATCH', node.program.span, `The program ${pkg.packageId} states no version, so this case cannot name the version it runs against. It was not run.`);
  else if (node.program.version !== pkg.libraryVersion) error('TYPE_MISMATCH', node.program.span, `This case is written for version ${quote(node.program.version, "'")} of ${pkg.packageId}, and the program given is version ${quote(pkg.libraryVersion, "'")}. It was not run.`);
  return errors;
}

/**
 * Runs a case and compares what the program gave with the case's `expect` lines. A part that a line does not
 * state (the supporting records) is not compared.
 */
export function runCase(node: CaseNode, pkg: Package): CaseRunResult {
  const errors: PplDiagnostic[] = [];
  const error = (code: PplDiagnostic['code'], span: Span, message: string): void => void errors.push({ code, severity: 'error', span, rule: node.name.value, message });
  const failed = (): CaseRunResult => ({ passed: false, differences: [], notChecked: [], errors });

  errors.push(...programMismatch(node, pkg));
  if (errors.length > 0) return failed();

  // A rule the program does not have is an error, not a pass (R-CASE-3).
  const declared = new Map(pkg.declarations.map((d) => [d.id, KIND_OF[d.kind]]));
  for (const expect of node.expects) {
    const kind = declared.get(expect.name.value);
    if (kind === undefined) error('UNDEFINED_REFERENCE', expect.name.span, `The program ${pkg.packageId} has no rule named "${expect.name.value}".`);
    else if (expect.kind !== 'marker' && expect.kind !== kind) error('TYPE_MISMATCH', expect.name.span, `"${expect.name.value}" is ${kind === 'evidence' ? 'evidence' : `a ${kind}`} in this program, and this line expects ${expect.kind === 'evidence' ? 'evidence' : `a ${expect.kind}`}.`);
  }
  if (node.expects.length === 0) error('MISSING_CLAUSE', node.name.span, "This case expects no result, so it checks nothing. Add an 'expect' line for each result the case is about.");
  if (errors.length > 0) return failed();

  const { expects, ...patient } = node;
  let result: Result;
  try {
    result = runPatient(patient, pkg);
  } catch (thrown) {
    if (!(thrown instanceof CaseRunError)) throw thrown;
    error('NOT_AVAILABLE_YET', node.name.span, thrown.message);
    return failed();
  }

  const differences: CaseDifference[] = [];
  for (const expect of expects as readonly CaseExpectNode[]) {
    const actual = outcome(result.outputs[expect.name.value]);
    const same =
      (expect.value ?? 'marker') === actual.value &&
      (expect.causes === null || (actual.causes !== null && sameSet(expect.causes, actual.causes))) &&
      (expect.supportedBy === null || (actual.supportedBy !== null && sameSet(expect.supportedBy, actual.supportedBy)));
    if (same) continue;
    differences.push({
      span: expect.span,
      output: expect.name.value,
      expected: words(expect.value ?? 'marker', expect.causes, expect.supportedBy),
      // The supporting records are shown only when the line states them, so the two read alike.
      actual: words(actual.value, actual.causes, expect.supportedBy === null ? null : actual.supportedBy),
    });
  }
  const mentioned = new Set(expects.map((e) => e.name.value));
  const notChecked = Object.keys(result.outputs).filter((name) => !mentioned.has(name)).sort();
  return { passed: differences.length === 0, differences, notChecked, errors };
}

/** What the program gave for one rule, in the terms of an `expect` line. */
export interface CaseOutcome extends Outcome {
  readonly name: string;
  readonly kind: (typeof KIND_OF)[keyof typeof KIND_OF];
}

/** What a run gave for every rule, in the order of the package. `value` is `marker` for a rule that is not finished. */
export function caseOutcomes(pkg: Package, result: Result): CaseOutcome[] {
  return pkg.declarations.map((d) => ({ name: d.id, kind: KIND_OF[d.kind], ...outcome(result.outputs[d.id]) }));
}

/**
 * The `expect` lines that state everything a result holds, one for each rule in the order of the package. A case
 * with these lines passes against that result and leaves nothing unchecked. For writing a case from a run that
 * someone has checked; the lines are only as right as that run.
 */
export function expectLines(pkg: Package, result: Result): string[] {
  return caseOutcomes(pkg, result).map(({ name, kind, value, causes, supportedBy }) => {
    if (/["\\]/.test(name)) throw new CaseRunError(`The rule name ${quote(name)} holds a quote or a backslash, which this does not write.`);
    return value === 'marker' ? `expect marker "${name}"` : `expect ${kind} "${name}" ${words(value, causes, supportedBy)}`;
  });
}
