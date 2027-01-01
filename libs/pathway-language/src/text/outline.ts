import { parseProgram } from './parse';
import type { Span } from './span';
import type { StatementNode, TextNode } from './tree';

/**
 * What a screen needs to show a program beside its source: each statement with its place and its citations, and
 * which lines of which document those citations name. It reads the tree only. Whether the program is right, and
 * whether a citation is, is the compiler's answer and not given here.
 */
export interface StatementOutline {
  /** The word of the language, such as `evidence`. */
  readonly kind: StatementNode['kind'];
  /** Null for a statement without a name, such as `covers`. An expansion has the name of its value set. */
  readonly name: string | null;
  readonly span: Span;
  /** The names after `cites`, in written order, those inside a route included. No name twice. */
  readonly cites: readonly string[];
}

export interface CitedLines {
  readonly name: string;
  readonly file: string;
  readonly from: number;
  readonly to: number;
}

export interface ProgramOutline {
  readonly library: string;
  readonly version: string | null;
  /** Every statement, in written order. None is left out. */
  readonly statements: readonly StatementOutline[];
  /** The citations that state a file and lines. */
  readonly citations: readonly CitedLines[];
  /** The lines that `covers` declares to be no rule, with the author's reason. */
  readonly notRules: readonly { readonly file: string; readonly from: number; readonly to: number; readonly reason: string }[];
}

/** Every `cites` at any depth, so that a new kind of route or clause needs no change here. */
function citesIn(value: unknown, found: TextNode[] = []): TextNode[] {
  if (Array.isArray(value)) for (const item of value) citesIn(item, found);
  else if (typeof value === 'object' && value !== null) {
    for (const [member, inner] of Object.entries(value)) {
      if (member === 'cites') found.push(...(inner as readonly TextNode[]));
      else citesIn(inner, found);
    }
  }
  return found;
}

const byPlace = (a: TextNode, b: TextNode): number => a.span.start.line - b.span.start.line || a.span.start.column - b.span.start.column;

/** Null when the file cannot be read, as with `parseProgram`. It reports no message: compile the program for those. */
export function outlineProgram(sourceText: string, fileName: string): ProgramOutline | null {
  const { tree } = parseProgram(sourceText, fileName);
  if (tree === null) return null;
  return {
    library: tree.library.name.value,
    version: tree.library.version?.value ?? null,
    statements: tree.statements.map((node) => ({
      kind: node.kind,
      name: node.kind === 'covers' ? null : node.kind === 'expansion' ? node.valueset.value : node.name.value,
      span: node.span,
      cites: [...new Set(citesIn(node).sort(byPlace).map((cite) => cite.value))],
    })),
    citations: tree.statements.flatMap((node) =>
      node.kind === 'citation' && node.file !== null && node.lines !== null
        ? [{ name: node.name.value, file: node.file.value, from: node.lines.from.value, to: node.lines.to.value }]
        : [],
    ),
    notRules: tree.statements.flatMap((node) =>
      node.kind === 'covers' ? node.notRules.map((n) => ({ file: node.file.value, from: n.lines.from.value, to: n.lines.to.value, reason: n.reason.value })) : [],
    ),
  };
}
