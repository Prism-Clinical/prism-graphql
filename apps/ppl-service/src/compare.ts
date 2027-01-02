import { ACCOUNT_REASONS, caseOutcomes, CaseRunError, compileTextPreview, parseCases, runPatient, type PreviewPackage } from '@prism/pathway-language';
import { diffArrays } from 'diff';
import { checkFiles, shorten, type CheckResult } from './check';
import { roleOf, type SubmittedFile } from './files';

/** One line. `before` and `after` are its numbers in the two texts, null where it is missing. */
export interface LineChange {
  readonly before: number | null;
  readonly after: number | null;
  readonly text: string;
}

export interface FileChange {
  /** The name after, or the name before when the file is gone. */
  readonly name: string;
  /** `endings`: only line endings or the byte order mark differ. `tooMany`: too different to be compared line by line. */
  readonly status: 'same' | 'changed' | 'added' | 'removed' | 'endings' | 'tooMany';
  /** How many lines were added and removed. */
  readonly changed: number;
  /** The first changed lines, each with up to three lines around it. */
  readonly lines: readonly LineChange[];
}

/** One test patient, run on both plans. */
export interface PatientChange {
  readonly file: string;
  readonly name: string;
  /** Why it did not run on a plan. Such a patient shows nothing about what changed. */
  readonly notRun: readonly string[];
  /** Rules that are undecided in both plans. They gave no result, so nothing is known about them. */
  readonly notCompared: readonly string[];
  readonly differences: readonly RuleChange[];
}

export interface RuleChange {
  readonly rule: string;
  /** What differs while the result is the same, such as a record behind it. Null for the result itself. */
  readonly part: string | null;
  /** A result is in the words of an `expect` line. Null when that plan has no such rule or part. */
  readonly before: string | null;
  readonly after: string | null;
}

export interface ResultChanges {
  /** Why the results cannot be compared. Then the rest is empty. */
  readonly problems: readonly string[];
  /** What the rules of both plans say to the provider, such as the action, where it differs. No patient is needed to see it. */
  readonly stated: readonly RuleChange[];
  readonly patients: readonly PatientChange[];
}

const MAX_EDITS = 4_000;
const MAX_LINES = 1_000;
const MAX_CASES = 200;
const AROUND = 3;

const linesOf = (text: string): string[] => text.replace(/^\ufeff/, '').split(/\r?\n/);

/** For a removed line and the line that came in its place: where they first differ, so that a shortened line shows it. */
function firstDifference(parts: readonly { readonly added: boolean; readonly removed: boolean; readonly value: readonly string[] }[]): Map<number, number> {
  const at = new Map<number, number>();
  let start = 0;
  parts.forEach((part, p) => {
    const next = parts[p + 1];
    if (next && (part.removed ? next.added : part.added && next.removed)) {
      for (let i = 0; i < Math.min(part.value.length, next.value.length); i += 1) {
        const [a, b] = [part.value[i]!, next.value[i]!];
        let same = 0;
        while (same < a.length && a[same] === b[same]) same += 1;
        at.set(start + i, same).set(start + part.value.length + i, same);
      }
    }
    start += part.value.length;
  });
  return at;
}

function compareText(name: string, before: string, after: string, room: number): FileChange {
  if (before === after) return { name, status: 'same', changed: 0, lines: [] };
  const parts = diffArrays(linesOf(before), linesOf(after), { maxEditLength: MAX_EDITS });
  if (parts === undefined) return { name, status: 'tooMany', changed: 0, lines: [] };
  let [b, a] = [0, 0];
  const all = parts.flatMap(({ added, removed, value }) => value.map((text): LineChange => ({ before: added ? null : (b += 1), after: removed ? null : (a += 1), text })));
  const isChange = (line: LineChange) => line.before === null || line.after === null;
  const changed = all.filter(isChange).length;
  if (changed === 0) return { name, status: 'endings', changed, lines: [] };
  const near = new Uint8Array(all.length);
  all.forEach((line, i) => { if (isChange(line)) near.fill(1, Math.max(0, i - AROUND), i + AROUND + 1); });
  const at = firstDifference(parts);
  return { name, status: 'changed', changed, lines: all.flatMap((line, i) => (near[i] === 1 ? [{ ...line, text: shorten(line.text, 500, at.get(i)) }] : [])).slice(0, room) };
}

/** The lines that differ: the plan with the plan, and each document with the one of the same name (SUBMIT R-SUB-16). */
export function compareTexts(before: readonly SubmittedFile[], after: readonly SubmittedFile[]): FileChange[] {
  const isPlan = (file: SubmittedFile) => roleOf(file.text) === 'plan';
  let room = MAX_LINES;
  const changes = after.map((file): FileChange => {
    const old = before.find((b) => (isPlan(file) ? isPlan(b) : !isPlan(b) && b.name === file.name));
    if (old === undefined) return { name: file.name, status: 'added', changed: 0, lines: [] };
    const change = compareText(file.name, old.text, file.text, room);
    room -= change.lines.length;
    return change;
  });
  const gone = before.filter((file) => !isPlan(file) && !after.some((a) => !isPlan(a) && a.name === file.name));
  return [...changes, ...gone.map((file): FileChange => ({ name: file.name, status: 'removed', changed: 0, lines: [] }))];
}

/**
 * The same case file for another version of the plan: only the version in its `program` lines changes, in place, so
 * that comments stay (SUBMIT R-SUB-15). A case written for a version other than `from` is left as it is. Null when
 * the version cannot be written.
 */
export function forVersion(text: string, from: string, to: string): string | null {
  const cases = parseCases(text, '').tree?.cases ?? [];
  const programs = cases.flatMap((c) => (c.program?.version === from ? [c.program.span] : []));
  if (from === to || programs.length === 0) return text;
  const lines = text.split('\n');
  // From the last to the first, so that a place on a line that holds several cases stays right.
  for (const { end } of programs.reverse()) {
    // A column counts characters, and some take two places in a string.
    const line = [...lines[end.line - 1]!];
    const head = line.slice(0, end.column - 1).join('').replace(/'(?:[^'\\]|\\.)*'$/, () => `'${to.replace(/[\\']/g, '\\$&')}'`);
    lines[end.line - 1] = head + line.slice(end.column - 1).join('');
  }
  const written = lines.join('\n');
  const now = parseCases(written, '').tree?.cases ?? [];
  const right = now.length === cases.length && cases.every((c, i) => now[i]!.program?.version === (c.program?.version === from ? to : c.program?.version));
  return right ? written : null;
}

interface Side {
  readonly version: string;
  readonly pkg: PreviewPackage;
}

function sideOf(files: readonly SubmittedFile[]): Side | null {
  const plan = files.find((file) => roleOf(file.text) === 'plan')!;
  const documents = new Map(files.filter((file) => file !== plan).map((file) => [file.name, file.text]));
  const compiled = compileTextPreview(plan.text, plan.name, { documents });
  return compiled.outcome === 'PreviewPackage' ? { version: compiled.package.libraryVersion ?? '', pkg: compiled.package } : null;
}

interface RuleResult {
  /** Null for a rule that is undecided. */
  readonly result: string | null;
  /** Everything else that the run gave for it. */
  readonly parts: ReadonlyMap<string, string>;
}

interface NodeRef { readonly revision: { readonly source: string; readonly localId: string; readonly revision: string }; readonly digest?: string }
const recordName = ({ revision: r, digest }: NodeRef): string => `${r.source}/${r.localId}@${r.revision}${digest ? `#${digest}` : ''}`;

interface ComponentOutput {
  /** Missing where the component is undecided. */
  readonly decision?: { readonly value: string; readonly causes?: readonly string[] };
  readonly supportingEvidenceIds?: readonly NodeRef[];
  readonly candidateEvidenceIds?: readonly NodeRef[];
}
const inWords = (value: string, causes: readonly string[] | null | undefined, records: readonly string[] | null | undefined): string =>
  value + (causes?.length ? ` because ${[...causes].sort().join(', ')}` : '') + (records?.length ? ` supported by ${[...records].sort().join(', ')}` : '');
const namesOf = (records: readonly NodeRef[] = []): string[] => records.map(recordName);
const decisionInWords = ({ decision, supportingEvidenceIds, candidateEvidenceIds }: ComponentOutput): string =>
  (decision === undefined ? 'undecided'
    : inWords(decision.value, decision.causes, namesOf(supportingEvidenceIds)) + (candidateEvidenceIds?.length ? ` from ${namesOf(candidateEvidenceIds).sort().join(', ')}` : ''));

/** What a rule says besides its conditions, by name: an action, a label, a question. These are not results, so they are compared apart. */
function statedBy(declaration: PreviewPackage['declarations'][number]): Map<string, string> {
  const { kind: _kind, id: _id, location: _location, ...rest } = declaration as unknown as Record<string, unknown>;
  for (const condition of ['subject', 'output', 'contract', 'applicability', 'expr', 'status', 'indication', 'prerequisites', 'exclusions']) delete rest[condition];
  const found = new Map<string, string>();
  const walk = (value: unknown, path: string): void => {
    if (value === null || value === undefined) return;
    if (Array.isArray(value) && value.every((item) => typeof item === 'string')) found.set(path, value.join(', '));
    else if (typeof value === 'object') { for (const [name, inner] of Object.entries(value)) if (name !== 'location') walk(inner, path === '' ? name : `${path} ${name}`); }
    else found.set(path, String(value));
  };
  walk(rest, '');
  return found;
}

const partsThatDiffer = (rule: string, before: ReadonlyMap<string, string>, after: ReadonlyMap<string, string>): RuleChange[] =>
  [...new Set([...before.keys(), ...after.keys()])].filter((part) => before.get(part) !== after.get(part)).map((part) => ({ rule, part, before: before.get(part) ?? null, after: after.get(part) ?? null }));

/** What one run gave for every rule: its result, and what stands behind it. */
function resultsOf(pkg: PreviewPackage, run: ReturnType<typeof runPatient>): Map<string, RuleResult> {
  const accounts = new Map(run.recordAccounting.map((item) => [item.query, item]));
  const declared = new Map(pkg.declarations.map((d) => [d.id, d]));
  return new Map(caseOutcomes(pkg, run).map(({ name, value, causes, supportedBy }) => {
    const parts = new Map<string, string>();
    for (const { record, status, reason, copies } of accounts.get(name)?.accounting ?? []) {
      const use = status === 'used' ? 'used' : status === 'contributedToUnknown' ? 'part of why it is unknown' : `set aside: ${ACCOUNT_REASONS[reason!]}`;
      parts.set(`record ${recordName(record)}`, copies === 1 ? use : `${use} (${copies} copies)`);
    }
    for (const { inputIndex, reason } of accounts.get(name)?.unidentified ?? []) parts.set(`unreadable record ${inputIndex + 1}`, reason);
    const declaration = declared.get(name)!;
    const output = run.outputs[name] as unknown as Record<string, unknown>;
    if (declaration.kind === 'Recommendation') {
      // Why it came out so, with the records: the same result can have another reason.
      const { reason = '', qualifications = [] } = output['disposition'] as { readonly reason?: string; readonly qualifications?: readonly string[] };
      parts.set('reason', [reason, ...qualifications].join(', ').replaceAll('_', ' ').toLowerCase());
      for (const [part, words] of [['indication', 'indicated when'], ['prerequisites', 'requires'], ['exclusions', 'excluded when']] as const) parts.set(words, decisionInWords(output[part] as ComponentOutput));
    }
    // An unknown result names no supporting record, but the engine still says which records it comes from.
    const from = namesOf(output['candidateEvidenceIds'] as readonly NodeRef[] | undefined);
    if (from.length > 0) parts.set('from', from.sort().join(', '));
    // What is said to the provider for this patient.
    if (value === 'Proposed' || (declaration.kind === 'Finding' && value === 'True')) for (const [part, text] of statedBy(declaration)) parts.set(part, text);
    return [name, { result: value === 'marker' ? null : inWords(value, causes, supportedBy), parts }];
  }));
}

/** The result when it differs, and otherwise whatever differs behind it. */
function ruleChanges(rule: string, before: RuleResult | undefined, after: RuleResult | undefined): RuleChange[] {
  const word = (side: RuleResult | undefined) => (side === undefined ? null : (side.result ?? 'undecided'));
  if (word(before) !== word(after)) return [{ rule, part: null, before: word(before), after: word(after) }];
  return partsThatDiffer(rule, before!.parts, after!.parts);
}

/**
 * Runs the test patients of both submissions on both plans, and gives the rules whose results differ, also those
 * that no test checks. The patients of each side are given with the texts of that side.
 */
export function compareResults(
  before: { readonly files: readonly SubmittedFile[]; readonly tests: readonly SubmittedFile[] },
  after: { readonly files: readonly SubmittedFile[]; readonly tests: readonly SubmittedFile[] },
): ResultChanges {
  const [old, now] = [sideOf(before.files), sideOf(after.files)];
  const broken = [...(old ? [] : ['The plan before']), ...(now ? [] : ['The plan after'])];
  if (!old || !now) return { problems: broken.map((side) => `${side} cannot be read with the present build of the language, so no patient was run.`), stated: [], patients: [] };

  // Each patient once: a test that was taken over differs from its original in the version only.
  const texts = new Map<string, { readonly name: string; readonly onOld: string | null; readonly onNow: string | null }>();
  for (const { name, text } of before.tests) { const onNow = forVersion(text, old.version, now.version); texts.set(onNow ?? text, { name, onOld: text, onNow }); }
  for (const { name, text } of after.tests) if (!texts.has(text)) texts.set(text, { name, onOld: forVersion(text, now.version, old.version), onNow: text });

  const run = (text: string | null, side: Side, label: string) => (text === null ? [] : parseCases(text, '').tree?.cases ?? []).map((node): { readonly name: string; readonly reason: string | null; readonly results: ReadonlyMap<string, RuleResult> } => {
    const not = (reason: string) => ({ name: node.name.value, reason: `Not run on the plan ${label}: ${reason}`, results: new Map<string, RuleResult>() });
    if (node.program?.library !== side.pkg.packageId || node.program.version !== side.version) return not('the patient is written for another plan or version.');
    try {
      return { name: node.name.value, reason: null, results: resultsOf(side.pkg, runPatient(node, side.pkg)) };
    } catch (error) {
      if (!(error instanceof CaseRunError)) throw error;
      return not(shorten(error.message, 1000));
    }
  });

  const saidBefore = new Map(old.pkg.declarations.map((d) => [d.id, statedBy(d)]));
  const stated = now.pkg.declarations.flatMap((d) => (saidBefore.has(d.id) ? partsThatDiffer(d.id, saidBefore.get(d.id)!, statedBy(d)) : []));

  const patients: PatientChange[] = [];
  for (const { name: file, onOld, onNow } of texts.values()) {
    const [b, a] = [run(onOld, old, 'before'), run(onNow, now, 'after')];
    if (b.length === 0 || a.length === 0) patients.push({ file, name: file, notRun: ['This file could not be read for both versions.'], notCompared: [], differences: [] });
    else b.forEach((was, i) => {
      const is = a[i]!;
      const notRun = [was.reason, is.reason].filter((reason) => reason !== null);
      const rules = notRun.length > 0 ? [] : [...new Set([...is.results.keys(), ...was.results.keys()])];
      // The same word for two different undecided items says nothing about what either would give.
      const undecided = (rule: string) => was.results.get(rule)?.result === null && is.results.get(rule)?.result === null;
      patients.push({
        file, name: was.name, notRun,
        notCompared: rules.filter(undecided),
        differences: rules.filter((rule) => !undecided(rule)).flatMap((rule) => ruleChanges(rule, was.results.get(rule), is.results.get(rule))),
      });
    });
    if (patients.length > MAX_CASES) return { problems: [`There are more than ${MAX_CASES} test patients in these two submissions together, so they were not run.`], stated, patients: [] };
  }
  if (JSON.stringify([stated, patients]).length > 2_000_000) return { problems: ['The differences are too large to show.'], stated: [], patients: [] };
  return { problems: [], stated, patients };
}

/** Writes tests of another submission for this one, and checks them together with what it has. */
export function takeTests(
  existing: readonly SubmittedFile[], tests: readonly SubmittedFile[], from: string, to: string,
): { readonly check: CheckResult; readonly files: readonly SubmittedFile[] } {
  const names = new Set(existing.map((file) => file.name));
  const files: SubmittedFile[] = [];
  const unwritten: string[] = [];
  for (const { name, text } of tests) {
    const written = forVersion(text, from, to);
    if (written === null) { unwritten.push(name); continue; }
    if ([...existing, ...files].some((file) => file.text === written)) continue;
    let free = name;
    for (let n = 1; names.has(free); n += 1) free = n === 1 ? `${from} ${name}` : `${from} (${n}) ${name}`;
    names.add(free);
    files.push({ name: free, text: written });
  }
  const check = checkFiles([...existing, ...files]);
  const problems = unwritten.map((name) => `The version ${to} could not be written into "${name}".`);
  return { files, check: problems.length === 0 ? check : { ...check, problems: [...check.problems, ...problems], canSave: false } };
}
