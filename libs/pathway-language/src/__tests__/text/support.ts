import { register } from '../../compile/registry';
import type { CompiledDeclaration, CompiledProgram, Expr, PreviewPackage } from '../../compile/types';
import { evaluateProgram, STRING_REFS } from '../../execute/execute';
import { lowerDeclarations } from '../../text/lower-declarations';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import { previewParts, undecidedItems } from '../../text/undecided';

/**
 * Test support until `compileTextPreview` exists (P2.8): a text program put together as a preview package, with
 * its declarations sorted so that each comes after what it reads. A preview package runs with or without
 * undecided items, so every program here is built as one.
 */

export const HEADER = "ppl 2\nlibrary X version '1'\n";
/** The definitions section, on the lines it had before there was one, so that the positions after it stay. */
export const VALUE_SET = `definitions { codesystem "CS": 'cs'\nvalueset "VS": 'vs/x' version '1'\nexpansion "VS" covers "CS" codes { 'c' from "CS" } }\n`;
/** One evidence item with the usual rule, and `define "<name> holds"` that reads it. `VALUE_SET` must be written once. */
export const fact = (name: string) =>
  `evidence "Fact ${name}"\n  policy 'explicit-assertion' version '0'\n  records 'demo-model/DemoAssessment' version '0.1'\n  sources 's1'\n  concept in "VS"\n` +
  `  corrections 'demo-policy/same-source-amend' version '1'\n  admit episode same, encounter same, kind 'ClinicianDocumented'\n` +
  `  established when assertion = 'Affirmed'\n  refuted when assertion = 'Denied'\ndefine "${name} holds": "Fact ${name}".value\n`;
export const recommendation = (name: string, clauses: Record<string, string> = {}) =>
  `recommendation "${name}" ${Object.values({
    action: `action education '${name} text'`,
    direction: 'direction for',
    strength: 'strength none',
    indicated: 'indicated by routes',
    requires: 'requires none',
    excluded: 'excluded when none',
    safety: "safety 'nonclinical-no-safety-checks' version '0'",
    review: 'review clinician',
    ...clauses,
  }).join(' ')}\n`;

const reads = (d: CompiledDeclaration, applicabilityId: string): string[] => {
  const out: string[] = [];
  const walk = (e: Expr): void => {
    if (e.form === 'ref') out.push(e.target);
    else if (e.form === 'evidenceValue' || e.form === 'not') walk(e.arg);
    else if (e.form !== 'hole') e.args.forEach(walk);
  };
  if (d.kind === 'Predicate') walk(d.expr);
  else if (d.kind === 'Finding') walk(d.status);
  else if (d.kind === 'Recommendation') {
    out.push(applicabilityId);
    walk(d.indication);
    for (const group of [d.prerequisites, d.exclusions]) if (group.kind === 'elements') group.elements.forEach(walk);
  }
  return out;
};

export function build(source: string) {
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  expect(diagnostics.map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column} ${d.message}`)).toEqual([]);
  const { names, diagnostics: nameErrors } = resolveNames(tree!);
  const lowered = lowerDeclarations(tree!, names);
  const show = (d: (typeof nameErrors)[number]) => `${d.code} ${d.span.start.line}:${d.span.start.column} [${d.rule}] ${d.message}`;
  const all = [...nameErrors, ...lowered.diagnostics];
  const applicabilityId = lowered.applicabilityId ?? '';
  const sorted: CompiledDeclaration[] = [];
  const left = [...lowered.declarations];
  while (left.length > 0) {
    const ready = left.findIndex((d) => reads(d, applicabilityId).every((id) => sorted.some((s) => s.id === id) || !left.some((l) => l.id === id)));
    if (ready < 0) throw new Error('the declarations read each other in a loop');
    sorted.push(...left.splice(ready, 1));
  }
  const program: CompiledProgram = {
    packageId: 'x',
    languageVersion: 'ppl-2',
    capabilityProfileVersion: 'ppl-core-v0',
    applicabilityId,
    declarations: sorted,
    references: lowered.references,
    valueSets: Object.fromEntries(lowered.valueSets),
    dependencyEdges: [],
    holes: undecidedItems(tree!, names).holes,
  };
  const pkg: PreviewPackage = { ...program, kind: 'PreviewPackage', experimental: 'nonclinical-ppl-compile-v0', ...previewParts(program) };
  register({ package: pkg }, 'PreviewPackage');
  return { pkg, lowered, errors: all.filter((d) => d.severity === 'error').map(show), warnings: all.filter((d) => d.severity === 'warning').map(show) };
}

/** The program with more definitions put in its section, which `VALUE_SET` wrote. */
export const defined = (program: string, more: string): string => program.replace(' }\n', `\n${more.trimEnd()} }\n`);

export type Answer = 'T' | 'F' | 'U';
/** Runs a package with each fact true, false or missing. A fact not named is missing. */
export function run(pkg: PreviewPackage, answers: Record<string, Answer> = {}) {
  const evidence = new Map(
    pkg.declarations
      .filter((d) => d.kind === 'EvidenceQuery' && d.contract.kind === 'explicit-assertion-v0')
      .map((d) => {
        const answer = answers[d.id.replace(/^Fact /u, '')] ?? 'U';
        return [d.id, answer === 'U' ? ({ status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] } as const) : ({ status: 'Known', value: answer === 'T', supportingEvidenceIds: [`s1/${d.id.replace(/[^A-Za-z0-9]/gu, "")}@1`] } as const)];
      }),
  );
  return evaluateProgram(pkg, evidence as never, STRING_REFS, 'supplied').outputs as Record<string, any>;
}
