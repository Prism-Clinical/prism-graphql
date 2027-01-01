/**
 * EXPERIMENTAL, NONCLINICAL. Small text programs for the tests that used to build JSON programs (P5.2 to P5.7).
 * A test changes the parts of one short complete program and gets its whole text back, so that what is compiled
 * can always be read in full.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { PplDiagnostic } from '../../index';

/** The parts of the program, each one the lines of a statement or a clause as they are written. */
export interface Parts {
  header: string[];
  /** The statements inside `definitions { … }`. An empty list leaves the section out. */
  definitions: string[];
  /** `undecided` statements. */
  undecided: string[];
  applicability: string | null;
  /** The evidence statement: its first line, then one entry for each clause. A null clause is left out. */
  evidence: Record<'head' | 'policy' | 'records' | 'sources' | 'concept' | 'corrections' | 'admit' | 'established' | 'refuted', string | null> & Record<string, string | null>;
  define: string | null;
  /** The finding: its first line, then one entry for each clause. */
  finding: Record<'head' | 'label' | 'cites', string | null> & Record<string, string | null>;
  /** Statements after the finding. */
  more: string[];
}

export const SHA = 'a'.repeat(64);

/** A complete program: evidence `ev`, the define `pv` that reads it, the finding `fd`, and the applicability `scope`. */
export const parts = (): Parts => ({
  header: ['ppl 2', `library "test.pkg" version '0'`],
  definitions: [
    `codesystem "cs": 'cs'`,
    `valueset "vs/alpha": 'vs/alpha' version '3'`,
    `expansion "vs/alpha" covers "cs" codes { 'c1' from "cs" }`,
    `citation "ref-1" file 'x.txt' sha256 '${SHA}' lines 3 to 4 quote line 3 'line three'`,
  ],
  undecided: [],
  applicability: 'applicability "scope": true',
  evidence: {
    head: 'evidence "ev"',
    policy: "policy 'explicit-assertion' version '0'",
    records: "records 'demo-model/DemoAssessment' version '0.1'",
    sources: "sources 'src-a', 'src-b'",
    concept: 'concept in "vs/alpha"',
    corrections: "corrections 'demo-policy/same-source-amend' version '1'",
    admit: "admit episode same, encounter same, kind 'PatientReport'",
    established: "established when assertion = 'Affirmed'",
    refuted: "refuted when assertion = 'Denied'",
  },
  define: 'define "pv": "ev".value',
  finding: { head: 'finding "fd": "scope" and "pv"', label: "label 'L'", cites: 'cites "ref-1"' },
  more: [],
});

const statement = (s: Record<string, string | null>): string[] => {
  const { head, ...clauses } = s;
  return head == null ? [] : [head, ...Object.values(clauses).filter((c): c is string => c !== null).map((c) => `  ${c}`)];
};

/** Each statement of the parts as its own text, in the order they are written. */
export const statements = (p: Parts): string[] =>
  [
    ...(p.definitions.length > 0 ? [['definitions {', ...p.definitions.map((d) => `  ${d}`), '}']] : []),
    ...p.undecided.map((u) => [u]),
    ...(p.applicability === null ? [] : [[p.applicability]]),
    statement(p.evidence),
    ...(p.define === null ? [] : [[p.define]]),
    statement(p.finding),
    ...p.more.map((m) => [m]),
  ]
    .filter((lines) => lines.length > 0)
    .map((lines) => lines.join('\n'));

/** The text of the parts. */
export const written = (p: Parts): string => [...p.header, ...statements(p), ''].join('\n');

/** The text of the complete program, after `change` has changed its parts. */
export const program = (change: (p: Parts) => void = () => {}): string => {
  const p = parts();
  change(p);
  return written(p);
};

/** An `undecided` statement. Its note is `undecided: <name>` unless `rest` gives the clauses. */
export const undecided = (name: string, type: string, rest = `explains 'undecided: ${name}'`): string => `undecided "${name}": ${type} ${rest}`.trimEnd();

/** Where `text` stands in `source`, as `line:column`. `nth` counts from 0 when it is written more than once. */
export function place(source: string, text: string, nth = 0): string {
  let at = -1;
  for (let i = 0; i <= nth; i += 1) {
    at = source.indexOf(text, at + 1);
    if (at < 0) throw new Error(`${JSON.stringify(text)} is not written ${nth + 1} times in:\n${source}`);
  }
  const before = source.slice(0, at).split('\n');
  return `${before.length}:${before.at(-1)!.length + 1}`;
}

/** A position inside a compiled package: `place` with the file name. */
export const location = (source: string, text: string, nth = 0, file = 'x.ppl'): string => `${file}:${place(source, text, nth)}`;

/** Each diagnostic as `[code, line:column]`, or `[code, line:column, rule]` with `withRule`. */
export const problems = (diagnostics: readonly PplDiagnostic[], withRule = false): string[][] =>
  diagnostics.map((d) => [d.code, `${d.span.start.line}:${d.span.start.column}`, ...(withRule ? [String(d.rule)] : [])]);

/** The place just after `text`, which must not end a line. */
export function after(source: string, text: string, nth = 0): string {
  const [line, column] = place(source, text, nth).split(':').map(Number) as [number, number];
  return `${line}:${column + text.length}`;
}

// ---- The synthetic demonstration programs, and one with a recommendation (P5.3) ----

const LIBRARY = join(__dirname, '../../..');
/** The synthetic GERD program `try/gerd/synthetic.ppl`: evidence `q.demo` with a question, `p.demo`, `f.demo`. */
export const gerd = (): string => readFileSync(join(LIBRARY, 'try/gerd/synthetic.ppl'), 'utf8');
/** The synthetic UTI program, which differs in its wording and has the two criteria the other way round. */
export const uti = (): string => readFileSync(join(LIBRARY, 'src/__tests__/programs/a1-uti-synthetic.ppl'), 'utf8');

/** One recommendation: its first line, then one entry for each clause. A null clause is left out. */
export type Clauses = Record<string, string | null>;
/** The recommendation `r.demo` of the provider-assessment record R1, section 6.3. */
export const rDemo = (): Clauses => ({
  head: 'recommendation "r.demo"',
  action: "action education 'Synthetic education action: NOT clinical advice'",
  direction: 'direction for',
  strength: 'strength none',
  indicated: 'indicated when "p.demo"',
  requires: 'requires none',
  excluded: 'excluded when none',
  safety: "safety 'nonclinical-no-safety-checks' version '0'",
  review: 'review clinician',
});

/** The GERD program in parts, with recommendations after it. */
export interface Demo {
  /** Everything before the definitions section. */
  top: string;
  /** The lines inside the section. */
  definitions: string[];
  undecided: string[];
  applicability: string;
  /** The evidence, the define and the finding, each as it is written in the file. */
  statements: string[];
  recommendations: Clauses[];
}

/** The GERD program with `r.demo` after it, in parts. `change` gets `r.demo` and the whole. */
export function demoParts(change: (r: Clauses, d: Demo) => void = () => {}): Demo {
  const text = gerd();
  const [section, close, scope, first] = ['definitions {\n', '\n}\n', 'applicability "applicability"', 'evidence "q.demo"'].map((t) => text.indexOf(t)) as [number, number, number, number];
  const r = rDemo();
  const d: Demo = {
    top: text.slice(0, section),
    definitions: text.slice(section + 'definitions {\n'.length, close).split('\n'),
    undecided: [],
    applicability: text.slice(scope, first).trimEnd(),
    statements: text.slice(first).trimEnd().split('\n\n'),
    recommendations: [r],
  };
  change(r, d);
  return d;
}

/** The text of the parts. */
export const writtenDemo = (d: Demo): string =>
  [`${d.top}definitions {\n${d.definitions.join('\n')}\n}`, ...d.undecided, d.applicability, ...d.statements, ...d.recommendations.map((r) => statement(r).join('\n'))].join('\n\n') + '\n';

/** The text of the GERD program with `r.demo` after it. */
export const demo = (change?: (r: Clauses, d: Demo) => void): string => writtenDemo(demoParts(change));
