import { compileTextPreview, partsOf, type PlanPart, type PplDiagnostic } from '@prism/pathway-language';
import { messageIn, shorten, type Message } from './check';
import { roleOf, type SubmittedFile } from './files';

type StatementNode = NonNullable<PlanPart['node']>;
type RouteNode = Extract<StatementNode, { kind: 'root' | 'group' }>['children'][number];

/** Where a line of the outline stands on the page (BUILD R-BLD-1). */
export type Section = 'plan' | 'who' | 'facts' | 'rules' | 'routes' | 'recommendations' | 'findings' | 'questions' | 'sources' | 'other';

/** One thing inside a route, in written order. */
export interface RouteLine {
  /** 0 for the route itself. */
  readonly depth: number;
  /** `root`, `group`, `step`, `choice`, `option`, `stop when` or `recommend`. */
  readonly kind: string;
  /** Of a node, or the recommendation that is named. */
  readonly name: string | null;
  /** Its condition as PPL text. */
  readonly condition: string | null;
  readonly line: number;
}

export interface OutlineLine {
  readonly section: Section;
  /** `header`, a kind of statement, or `include` or `parts` for such a line in the wrong place. Null when its words cannot be read. */
  readonly kind: string | null;
  readonly name: string | null;
  readonly fromLine: number;
  readonly toLine: number;
  readonly text: string;
  /** It names something that is undecided, or is an open question itself. */
  readonly open: boolean;
  /** It states something about patients, and nothing in it cites a source. */
  readonly noSource: boolean;
  /** One mistake can be in two lines. The counts of the outline count it once. */
  readonly messages: readonly Message[];
  readonly comments: readonly { readonly line: number; readonly text: string; readonly where: 'before' | 'inside' | 'after' }[];
  /** Empty for everything but a route. */
  readonly route: readonly RouteLine[];
  /** A name in a line that cannot be read, which looks like the next line with a mistyped first word (BUILD R-BLD-42). */
  readonly swallowed: string | null;
}

export interface PlanOutline {
  /** Why there is no outline, when it is not a mistake in the text. */
  readonly problem: string | null;
  /** False when no lines can be told apart. `messages` then says why (BUILD R-BLD-28). */
  readonly readable: boolean;
  readonly lines: readonly OutlineLine[];
  /**
   * False while a line has a mistake in its writing. The library then looks at no names, no sources and nothing that is
   * not available yet, in any line, so more mistakes can appear when that one is put right.
   */
  readonly allChecked: boolean;
  /** True when there are so many mistakes that some in no line may be missing here. */
  readonly tooMany: boolean;
  /** Mistakes that are in no line (BUILD R-BLD-40). */
  readonly messages: readonly Message[];
  /** Comments after the last line. */
  readonly comments: readonly { readonly line: number; readonly text: string }[];
  readonly errorCount: number;
  readonly warningCount: number;
}

const SECTION: Readonly<Record<StatementNode['kind'], Section>> = {
  applicability: 'who',
  codesystem: 'facts', valueset: 'facts', expansion: 'facts', evidence: 'facts', reading: 'facts', 'reading at': 'facts', event: 'facts', period: 'facts',
  define: 'rules', sequence: 'rules', known: 'rules', 'only one': 'rules',
  root: 'routes', group: 'routes',
  recommendation: 'recommendations',
  finding: 'findings',
  undecided: 'questions',
  citation: 'sources', covers: 'sources',
};
/** A code list, an open question and a source document need no source of their own. */
const NEEDS_SOURCE: readonly string[] = ['applicability', 'evidence', 'reading', 'event', 'period', 'define', 'sequence', 'known', 'only one', 'root', 'group', 'recommendation', 'finding'];
/** The browser and the service hold the whole answer. */
const MAX_RESULT = 4_000_000;

const MORE_IN_FILE = /^This file has \d+ more problems, from here on\./;

type Place = PplDiagnostic['span']['start'];
const isBefore = (a: Place, b: Place): boolean => a.line < b.line || (a.line === b.line && a.column < b.column);

/** Anything in a statement, at any depth, so that a new clause needs no change here. */
function some(value: unknown, test: (node: Record<string, unknown>) => boolean): boolean {
  if (typeof value !== 'object' || value === null) return false;
  return (!Array.isArray(value) && test(value as Record<string, unknown>)) || Object.values(value).some((inner) => some(inner, test));
}
const isOpen = (node: StatementNode): boolean => some(node, (each) => each.kind === 'undecided' || each.kind === 'undecidedList' || (typeof each.undecided === 'object' && each.undecided !== null));
const hasSource = (node: StatementNode): boolean => some(node, (each) => Array.isArray(each.cites) && each.cites.length > 0);

/** Every line of a plan, also of one with mistakes, for the page that shows a draft. It reads the plan and runs no patient. */
export function outlineOf(files: readonly SubmittedFile[], options: { readonly maxResult?: number } = {}): PlanOutline {
  const none: PlanOutline = { problem: null, readable: false, allChecked: false, tooMany: false, lines: [], messages: [], comments: [], errorCount: 0, warningCount: 0 };
  // The first file of a draft is its plan, also while its first line is being typed.
  const [plan, ...others] = files;
  if (plan === undefined) return { ...none, problem: 'There is no plan.' };
  const documents = new Map(others.filter((file) => roleOf(file.text) === 'document').map((file) => [file.name, file.text]));
  const { parts, comments, diagnostics } = partsOf(plan.text, plan.name);
  const compiled = compileTextPreview(plan.text, plan.name, { documents }).diagnostics;

  const source = plan.text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const messageOf = messageIn(new Map([[plan.name, source]]));
  // Each line is taken apart once: one of 128 KB can hold 30,000 comments.
  const characters: string[][] = [];
  const cut = (start: Place, end: Place): string => source.slice(start.line - 1, end.line).map((line, i, all) =>
    (characters[start.line - 1 + i] ??= [...line]).slice(i === 0 ? start.column - 1 : 0, i === all.length - 1 ? end.column - 1 : undefined).join('')).join('\n');

  /** The first word of a part. A line that cannot be read still says in it what it was meant to be. */
  const wordOf = (part: PlanPart): string => /^only\s+one\b|^\w+/.exec(cut(part.span.start, part.span.end))?.[0].replace(/\s+/, ' ') ?? '';
  const meantOf = (part: PlanPart): Section | null => { const word = wordOf(part); return Object.hasOwn(SECTION, word) ? SECTION[word as StatementNode['kind']] : null; };
  const isPlan = (part: PlanPart): boolean => part.kind === 'header' || (part === parts![0] && part.node === null && meantOf(part) === null);
  // Of a text without its first lines, the library says so at the very start, where another line may stand (BUILD R-BLD-45).
  const noHeader = parts?.[0] === undefined || isPlan(parts[0]) ? undefined
    : diagnostics.find(({ span: { start, end } }) => start.line === 1 && start.column === 1 && end.line === 1 && end.column === 1);

  // Neither list is complete: the whole text leaves out what it cannot reach yet, and only it knows what names mean (BUILD R-BLD-39).
  const all = new Map<string, { readonly found: PplDiagnostic; readonly lines: Set<number> }>();
  const add = (found: PplDiagnostic, line: number | null): void => {
    const { code, message, span: { start } } = found;
    if (message === noHeader?.message) return;
    const key = JSON.stringify([code, start.line, start.column, message]);
    const known = all.get(key) ?? { found, lines: new Set<number>() };
    if (line !== null) known.lines.add(line);
    all.set(key, known);
  };
  parts?.forEach((part, i) => part.diagnostics.forEach((found) => add(found, i)));

  const ends = (parts ?? []).map((part, i): Place => {
    // What stands after the last word and breaks the line goes with it (BUILD R-BLD-41).
    const next = parts![i + 1]?.span.start;
    return part.diagnostics.reduce<Place>((end, { span }) => (part.kind === null && (next === undefined || isBefore(span.start, next)) && isBefore(end, span.end) ? span.end : end), part.span.end);
  });
  for (const found of [...diagnostics, ...compiled]) {
    // Each line lists its own mistakes, so the sentence that the library puts in place of those after the 100th is wrong here.
    // One after the 100th that is in no line is then missing, and `tooMany` says so.
    if (parts !== null && MORE_IN_FILE.test(found.message)) continue;
    const at = (parts ?? []).findIndex((part, i) => !isBefore(found.span.start, part.span.start) && isBefore(found.span.start, ends[i]!));
    add(found, at < 0 ? null : at);
  }
  const found = [...all.values()].sort((a, b) => (isBefore(a.found.span.start, b.found.span.start) ? -1 : isBefore(b.found.span.start, a.found.span.start) ? 1 : 0));
  const count = (severity: string): number => found.filter((each) => each.found.severity === severity).length;

  const routeOf = (node: RouteNode, depth = 0): RouteLine[] => {
    const inside = [
      ...node.stops.map((stop) => ({ at: stop.span.start, lines: [{ depth: depth + 1, kind: 'stop when', name: null, condition: cut(stop.condition.span.start, stop.condition.span.end), line: stop.span.start.line }] })),
      ...node.recommends.map((each) => ({ at: each.span.start, lines: [{ depth: depth + 1, kind: 'recommend', name: each.name.value, condition: null, line: each.span.start.line }] })),
      ...node.children.map((child) => ({ at: child.span.start, lines: routeOf(child, depth + 1) })),
    ].sort((a, b) => (isBefore(a.at, b.at) ? -1 : 1));
    return [
      { depth, kind: node.kind, name: node.name.value, condition: node.when && cut(node.when.span.start, node.when.span.end), line: node.span.start.line },
      ...inside.flatMap((each) => each.lines),
    ];
  };

  const names = new Set(parts?.map(({ name }) => name));
  const swallowed = (part: PlanPart): string | null => {
    const first = part.kind === null ? part.diagnostics.find((each) => each.severity === 'error')?.span.start : undefined;
    if (first === undefined || cut({ line: first.line, column: 1 }, first).trim() !== '') return null;
    const name = /^\w+\s+"([^"]+)"/.exec(cut(first, { line: first.line, column: Infinity }))?.[1];
    // A clause that is in the wrong place mostly names a line that is there.
    return name === undefined || names.has(name) ? null : name;
  };

  const lines = (parts ?? []).map((part, i): OutlineLine => {
    const { node } = part;
    const text = cut(part.span.start, ends[i]!);
    const word = wordOf(part);
    const misplaced = part.kind === null && (word === 'include' || word === 'parts');
    return {
      section: node !== null ? SECTION[node.kind] : isPlan(part) ? 'plan' : (meantOf(part) ?? 'other'),
      kind: misplaced && !isPlan(part) ? word : part.kind,
      name: part.name,
      fromLine: part.span.start.line,
      toLine: ends[i]!.line,
      text,
      open: node !== null && isOpen(node),
      noSource: node !== null && NEEDS_SOURCE.includes(node.kind) && !hasSource(node),
      messages: found.filter((each) => each.lines.has(i)).map((each) => messageOf(each.found)),
      comments: comments.filter((comment) => comment.part === i).map(({ span, where }) => ({ line: span.start.line, text: cut(span.start, span.end), where: where === 'same-line-after' ? 'after' : where })),
      route: node?.kind === 'root' || node?.kind === 'group' ? routeOf(node) : [],
      swallowed: swallowed(part),
    };
  });
  if (noHeader !== undefined) {
    lines.unshift({ section: 'plan', kind: 'header', name: null, fromLine: 1, toLine: 1, text: '', open: false, noSource: false, messages: [messageOf(noHeader)], comments: [], route: [], swallowed: null });
  }

  const result: PlanOutline = {
    problem: null,
    readable: parts !== null,
    allChecked: parts !== null && !diagnostics.some((each) => each.severity === 'error'),
    tooMany: parts !== null && diagnostics.some(({ message }) => MORE_IN_FILE.test(message)),
    lines,
    messages: found.filter((each) => each.lines.size === 0).map((each) => messageOf(each.found)),
    comments: comments.filter((comment) => comment.part === null).map(({ span }) => ({ line: span.start.line, text: cut(span.start, span.end) })),
    errorCount: count('error') + (noHeader === undefined ? 0 : 1),
    warningCount: count('warning'),
  };
  if (JSON.stringify(result).length > (options.maxResult ?? MAX_RESULT)) return { ...none, problem: 'This plan is too large to show its outline.' };
  return result;
}
