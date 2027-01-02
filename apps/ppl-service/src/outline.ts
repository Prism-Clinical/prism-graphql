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
}

export interface PlanOutline {
  /** Why there is no outline, when it is not a mistake in the text. */
  readonly problem: string | null;
  /** False when no lines can be told apart. `messages` then says why (BUILD R-BLD-28). */
  readonly readable: boolean;
  readonly lines: readonly OutlineLine[];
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
  const none: PlanOutline = { problem: null, readable: false, lines: [], messages: [], comments: [], errorCount: 0, warningCount: 0 };
  // The first file of a draft is its plan, also while its first line is being typed.
  const [plan, ...others] = files;
  if (plan === undefined) return { ...none, problem: 'There is no plan.' };
  const documents = new Map(others.filter((file) => roleOf(file.text) === 'document').map((file) => [file.name, file.text]));
  const { parts, comments, diagnostics } = partsOf(plan.text, plan.name);
  const compiled = compileTextPreview(plan.text, plan.name, { documents }).diagnostics;

  const source = plan.text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const messageOf = messageIn(new Map([[plan.name, source]]));
  const cut = (start: Place, end: Place): string => source.slice(start.line - 1, end.line).map((line, i, all) => {
    const characters = [...line];
    return characters.slice(i === 0 ? start.column - 1 : 0, i === all.length - 1 ? end.column - 1 : undefined).join('');
  }).join('\n');

  // Neither list is complete: the whole text leaves out what it cannot reach yet, and only it knows what names mean (BUILD R-BLD-39).
  const all = new Map<string, { readonly found: PplDiagnostic; readonly lines: Set<number> }>();
  const add = (found: PplDiagnostic, line: number | null): void => {
    const { code, message, span: { start } } = found;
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

  const lines = (parts ?? []).map((part, i): OutlineLine => {
    const { node } = part;
    const text = cut(part.span.start, ends[i]!);
    // A line that cannot be read still says in its first words what it was meant to be.
    const word = /^only\s+one\b|^\w+/.exec(text)?.[0].replace(/\s+/, ' ') ?? '';
    const meant = Object.hasOwn(SECTION, word) ? SECTION[word as StatementNode['kind']] : null;
    const misplaced = part.kind === null && (word === 'include' || word === 'parts');
    const isPlan = part.kind === 'header' || (i === 0 && node === null && meant === null);
    return {
      section: node !== null ? SECTION[node.kind] : isPlan ? 'plan' : (meant ?? 'other'),
      kind: misplaced && !isPlan ? word : part.kind,
      name: part.name,
      fromLine: part.span.start.line,
      toLine: ends[i]!.line,
      text,
      open: node !== null && isOpen(node),
      noSource: node !== null && NEEDS_SOURCE.includes(node.kind) && !hasSource(node),
      messages: found.filter((each) => each.lines.has(i)).map((each) => messageOf(each.found)),
      comments: comments.filter((comment) => comment.part === i).map(({ span, where }) => ({ line: span.start.line, text: cut(span.start, span.end), where: where === 'same-line-after' ? 'after' : where })),
      route: node?.kind === 'root' || node?.kind === 'group' ? routeOf(node) : [],
    };
  });

  const result: PlanOutline = {
    problem: null,
    readable: parts !== null,
    lines,
    messages: found.filter((each) => each.lines.size === 0).map((each) => messageOf(each.found)),
    comments: comments.filter((comment) => comment.part === null).map(({ span }) => ({ line: span.start.line, text: cut(span.start, span.end) })),
    errorCount: count('error'),
    warningCount: count('warning'),
  };
  if (JSON.stringify(result).length > (options.maxResult ?? MAX_RESULT)) return { ...none, problem: 'This plan is too large to show its outline.' };
  return result;
}
