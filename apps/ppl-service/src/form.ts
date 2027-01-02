import {
  caseOutcomes, CaseRunError, compileTextPreview, formFacts, parseCases, PatientFormError, runCase, runPatient, writePatient,
  type CaseOutcome, type FactAnswer, type FormFact, type FormPatient, type PreviewPackage,
} from '@prism/pathway-language';
import { checkFiles, type CaseResult, type CheckResult } from './check';
import { roleOf, type SubmittedFile } from './files';

/** What the page sends: answers and names, never case text. */
export interface PatientInput {
  readonly name: string;
  readonly answers: readonly { readonly fact: string; readonly answer: FactAnswer }[];
  readonly unread: readonly { readonly recordType: string; readonly source: string }[];
  readonly expects: readonly { readonly rule: string; readonly value: string }[];
}

export interface Form {
  /** Why there is no form. */
  readonly problem: string | null;
  readonly facts: readonly FormFact[];
  /** What an author can say they expect: the recommendations and findings. */
  readonly results: readonly { readonly rule: string; readonly kind: string }[];
}

export interface TriedPatient {
  /** Why it did not run. */
  readonly problem: string | null;
  readonly text: string | null;
  readonly outcomes: CaseResult['outcomes'];
  /** Expected results that did not come. */
  readonly differences: CaseResult['differences'];
  /** Facts whose value, or why it is unknown, is not what was answered, because of another answer. */
  readonly changedFacts: readonly { readonly fact: string; readonly answer: FactAnswer; readonly value: string; readonly causes: readonly string[] }[];
  readonly utcUsed: boolean;
}

/** What an answer gives when no other answer touches the fact. A source that could not be read adds causes of its own. */
const GIVES: Record<FactAnswer, { readonly value: string; readonly cause: string | null }> = {
  yes: { value: 'True', cause: null }, no: { value: 'False', cause: null }, nothing: { value: 'Unknown', cause: 'Missing' }, disagree: { value: 'Unknown', cause: 'Conflicting' },
};

const packageOf = (files: readonly SubmittedFile[]): PreviewPackage | null => {
  const plan = files.find((file) => roleOf(file.text) === 'plan');
  const compiled = plan && compileTextPreview(plan.text, plan.name, { documents: new Map(files.filter((file) => roleOf(file.text) === 'document').map((file) => [file.name, file.text])) });
  return compiled?.outcome === 'PreviewPackage' ? compiled.package : null;
};
const NO_PLAN = 'This version of the language library does not read the plan, so no patient can be tried.';
const isResult = ({ kind }: { readonly kind: string }): boolean => kind === 'recommendation' || kind === 'finding';

const patientOf = (input: PatientInput, expects: FormPatient['expects'] = input.expects): FormPatient => ({
  name: input.name, answers: new Map(input.answers.map(({ fact, answer }) => [fact, answer])), unread: input.unread, expects,
});

/** The facts that a plan asks records for, and the results an author can expect. */
export function formOf(files: readonly SubmittedFile[]): Form {
  const pkg = packageOf(files);
  if (pkg === null) return { problem: NO_PLAN, facts: [], results: [] };
  return {
    problem: null,
    facts: formFacts(pkg),
    results: pkg.declarations.flatMap(({ id, kind }) => (kind === 'Recommendation' || kind === 'Finding' ? [{ rule: id, kind: kind.toLowerCase() }] : [])),
  };
}

function run(pkg: PreviewPackage, text: string) {
  const node = parseCases(text, 'form').tree!.cases[0]!;
  const result = runPatient(node, pkg);
  return { node, outcomes: caseOutcomes(pkg, result), utcUsed: 'zoneFallbackUsed' in result };
}
const notRun = (thrown: unknown): string => {
  if (thrown instanceof PatientFormError || thrown instanceof CaseRunError) return thrown.message;
  throw thrown;
};

/** Runs one patient. It saves nothing. */
export function tryPatient(files: readonly SubmittedFile[], input: PatientInput): TriedPatient {
  const failed = (problem: string): TriedPatient => ({ problem, text: null, outcomes: [], differences: [], changedFacts: [], utcUsed: false });
  const pkg = packageOf(files);
  if (pkg === null) return failed(NO_PLAN);
  try {
    const text = writePatient(pkg, patientOf(input));
    const { node, outcomes, utcUsed } = run(pkg, text);
    const answers = new Map(input.answers.map(({ fact, answer }) => [fact, answer]));
    const outcomeOf = new Map(outcomes.map((o) => [o.name, o]));
    const unread = (fact: FormFact): boolean => input.unread.some((u) => u.recordType === fact.recordType && fact.sources.includes(u.source));
    return {
      problem: null, text, utcUsed,
      outcomes: outcomes.map((o) => ({ rule: o.name, kind: o.kind, value: o.value, causes: o.causes ?? [], supportedBy: o.supportedBy })),
      // A case without an expected result checks nothing, and the library calls that an error.
      differences: node.expects.length === 0 ? [] : runCase(node, pkg).differences.map((d) => ({ line: d.span.start.line, rule: d.output, expected: d.expected, actual: d.actual })),
      changedFacts: formFacts(pkg).filter((fact) => fact.available).flatMap((fact) => {
        const answer = answers.get(fact.name) ?? 'nothing';
        const { value, causes } = outcomeOf.get(fact.name)!;
        const gives = GIVES[answer];
        const same = value === (unread(fact) ? 'Unknown' : gives.value) && ['Missing', 'Conflicting'].every((cause) => (causes ?? []).includes(cause) === (cause === gives.cause));
        return same ? [] : [{ fact: fact.name, answer, value, causes: causes ?? [] }];
      }),
    };
  } catch (thrown) {
    return failed(notRun(thrown));
  }
}

/**
 * The patient as a test file, checked together with the plan and its tests. With `fromResult` the expected results
 * are what the run gives for every recommendation and finding.
 */
export function patientFile(files: readonly SubmittedFile[], input: PatientInput, fromResult: boolean): { readonly problem: string | null; readonly file: SubmittedFile | null; readonly check: CheckResult | null } {
  const failed = (problem: string) => ({ problem, file: null, check: null });
  const pkg = packageOf(files);
  if (pkg === null) return failed(NO_PLAN);
  try {
    let text = writePatient(pkg, patientOf(input));
    if (fromResult) {
      const given = run(pkg, text).outcomes.filter((o: CaseOutcome) => isResult(o) && o.value !== 'marker');
      text = writePatient(pkg, patientOf(input, given.map((o) => ({ rule: o.name, value: o.value, causes: o.causes ?? [] }))));
    }
    const file = { name: `${input.name.trim()}.pplcase`, text };
    const check = checkFiles([...files, file]);
    const own = check.cases.find((one) => one.file === file.name);
    return { problem: check.problems[0] ?? own?.reasons[0] ?? (check.canSave ? null : 'The plan could not be checked with this patient.'), file, check };
  } catch (thrown) {
    return failed(notRun(thrown));
  }
}
