import { caseOutcomes, CaseRunError, compileTextPreview, parseCases, runPatient, type CaseOutcome, type PreviewPackage } from '@prism/pathway-language';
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
  /** In the words of an `expect` line. Null when that plan has no such rule. */
  readonly differences: readonly { readonly rule: string; readonly before: string | null; readonly after: string | null }[];
}

export interface ResultChanges {
  /** Why the results cannot be compared. Then the rest is empty. */
  readonly problems: readonly string[];
  readonly patients: readonly PatientChange[];
}

const MAX_EDITS = 4_000;
const MAX_LINES = 1_000;
const MAX_CASES = 200;
const AROUND = 3;

const linesOf = (text: string): string[] => text.replace(/^\ufeff/, '').split(/\r?\n/);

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
  return { name, status: 'changed', changed, lines: all.filter((_, i) => near[i] === 1).slice(0, room).map((line) => ({ ...line, text: shorten(line.text, 500) })) };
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
  for (const { end } of programs) {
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

const inWords = ({ value, causes, supportedBy }: CaseOutcome): string =>
  value + (causes?.length ? ` because ${[...causes].sort().join(', ')}` : '') + (supportedBy?.length ? ` supported by ${[...supportedBy].sort().join(', ')}` : '');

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
  if (!old || !now) return { problems: broken.map((side) => `${side} cannot be read with the present build of the language, so no patient was run.`), patients: [] };

  // Each patient once: a test that was taken over differs from its original in the version only.
  const texts = new Map<string, { readonly name: string; readonly onOld: string | null; readonly onNow: string | null }>();
  for (const { name, text } of before.tests) { const onNow = forVersion(text, old.version, now.version); texts.set(onNow ?? text, { name, onOld: text, onNow }); }
  for (const { name, text } of after.tests) if (!texts.has(text)) texts.set(text, { name, onOld: forVersion(text, now.version, old.version), onNow: text });

  const run = (text: string | null, side: Side, label: string) => (text === null ? [] : parseCases(text, '').tree?.cases ?? []).map((node): { readonly name: string; readonly reason: string | null; readonly outcomes: readonly CaseOutcome[] } => {
    const not = (reason: string) => ({ name: node.name.value, reason: `Not run on the plan ${label}: ${reason}`, outcomes: [] });
    if (node.program?.library !== side.pkg.packageId || node.program.version !== side.version) return not('the patient is written for another plan or version.');
    try {
      return { name: node.name.value, reason: null, outcomes: caseOutcomes(side.pkg, runPatient(node, side.pkg)) };
    } catch (error) {
      if (!(error instanceof CaseRunError)) throw error;
      return not(shorten(error.message, 1000));
    }
  });

  const patients: PatientChange[] = [];
  for (const { name: file, onOld, onNow } of texts.values()) {
    const [b, a] = [run(onOld, old, 'before'), run(onNow, now, 'after')];
    if (b.length === 0 || a.length === 0) patients.push({ file, name: file, notRun: ['This file could not be read for both versions.'], differences: [] });
    else b.forEach((was, i) => {
      const is = a[i]!;
      const notRun = [was.reason, is.reason].filter((reason) => reason !== null);
      const words = (outcomes: readonly CaseOutcome[]) => new Map(outcomes.map((o) => [o.name, inWords(o)]));
      const [wasBy, isBy] = [words(was.outcomes), words(is.outcomes)];
      const rules = notRun.length > 0 ? [] : [...new Set([...isBy.keys(), ...wasBy.keys()])];
      patients.push({
        file, name: was.name, notRun,
        differences: rules.filter((rule) => wasBy.get(rule) !== isBy.get(rule)).map((rule) => ({ rule, before: wasBy.get(rule) ?? null, after: isBy.get(rule) ?? null })),
      });
    });
    if (patients.length > MAX_CASES) return { problems: [`There are more than ${MAX_CASES} test patients in these two submissions together, so they were not run.`], patients: [] };
  }
  if (JSON.stringify(patients).length > 2_000_000) return { problems: ['The differences are too large to show.'], patients: [] };
  return { problems: [], patients };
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
    const free = names.has(name) ? `${from} ${name}` : name;
    names.add(free);
    files.push({ name: free, text: written });
  }
  const check = checkFiles([...existing, ...files]);
  const problems = unwritten.map((name) => `The version ${to} could not be written into "${name}".`);
  return { files, check: problems.length === 0 ? check : { ...check, problems: [...check.problems, ...problems], canSave: false } };
}
