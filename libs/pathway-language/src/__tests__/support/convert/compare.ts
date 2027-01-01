// TEMPORARY: deleted in P5.9
/**
 * Compares a JSON program with its PPL text (P2.9; T1). An empty list means equal.
 *
 * It compares what T1 lists: outcomes, diagnostic codes, outputs, causes, supporting records and undecided markers,
 * on every scenario; and contract digests. It also compares the two compiled programs as whole objects, word for
 * word (owner, 2026-12-27): comparing results alone missed planted mistakes such as a removed question or a changed
 * quote. The only differences allowed are the ones named in `ALLOWED`; traces and positions are not compared.
 */
import {
  compileText,
  compileTextPreview,
  experimentalCompile,
  experimentalCompilePreview,
  experimentalNeedIdentity,
  type JsonValue,
} from '../../../index';
// The engine's own functions, which are no longer part of the public API (card P5.8).
import { executeRawTyped as executeFromRawRecords, previewRawTyped as executePreviewFromRawRecords } from '../typed-records';
import type { CompiledProgram } from '../../../compile/types';
import { contractDigest, contractDigestProjection } from '../../../identity';

/** Every difference the comparison lets pass, by name. Nothing else passes. */
export const ALLOWED = {
  positions: 'A position is a JSON pointer in one and file:line:column in the other, so positions and traces are not compared (T1).',
  oneItemAll: 'A one-item "all" has no text form and becomes the item itself (T1; PSC D3).',
  libraryVersion: "Text adds the library version, '0' unless the history gives a better one (R-LANG-9; PSC A17). The text package keeps it as `libraryVersion`, for a case's `program` line (R-CASE-8). It is in no identity.",
  directionAndStrength: "Text adds 'direction for' and 'strength none' to each recommendation, which JSON lacks. Neither is compiled yet.",
  removedFields: 'Text has no package.state, sourceStatus (now the library rationale), subject, output, answerType, capabilityProfileVersion or obligations (R-LANG-9). None is in a compiled package.',
  languageVersion: "A JSON program is 'ppl-1' and its text is 'ppl-2' (card P4.6), and the version is part of a contract digest. So the JSON side is compared with its version and each contract digest as they are under 'ppl-2', worked out from the JSON program itself. A digest that differs for any other reason is still a difference.",
  undecidedCode: 'UNRESOLVED_AUTHORING_HOLE is called UNDECIDED_ITEM in text (spec 6.5).',
} as const;

const POSITION_KEYS = new Set(['location', 'locations', 'source', 'trace', 'libraryVersion']);
/** Without positions, traces and the library version, and with each one-item `all` in a condition replaced by its item. */
function normal(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normal);
  if (value === null || typeof value !== 'object') return value;
  const o = value as Record<string, unknown>;
  if (o['form'] === 'all' && Array.isArray(o['args']) && o['args'].length === 1) return normal(o['args'][0]);
  return Object.fromEntries(Object.entries(o).filter(([key]) => !POSITION_KEYS.has(key)).map(([key, v]) => [key, normal(v)]));
}
/** Every place two values differ, as `path: one ≠ other`. */
function differences(a: unknown, b: unknown, path: string, out: string[]): void {
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) out.push(`${path}: ${a.length} items in JSON, ${b.length} in text`);
    for (let i = 0; i < Math.min(a.length, b.length); i += 1) differences(a[i], b[i], `${path}[${i}]`, out);
  } else if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    for (const key of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
      if (!(key in a)) out.push(`${path}.${key}: only in text`);
      else if (!(key in b)) out.push(`${path}.${key}: only in JSON`);
      else differences((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], `${path}.${key}`, out);
    }
  } else if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${path}: JSON has ${JSON.stringify(a)}, text has ${JSON.stringify(b)}`);
}
/** What a call gives, or the error it throws; so that two refusals can be compared as well. */
const attempt = (run: () => unknown): unknown => {
  try {
    return normal(JSON.parse(JSON.stringify(run())));
  } catch (e) {
    return { threw: (e as Error).message };
  }
};
/** What `pkg`, a JSON program, gives, as the same program gives it under `ppl-2`: see `ALLOWED.languageVersion`. */
export function asPpl2(pkg: Pick<CompiledProgram, 'languageVersion' | 'capabilityProfileVersion' | 'valueSets' | 'declarations'>): <T>(value: T) => T {
  const queries = pkg.declarations.flatMap((d) => (d.kind === 'EvidenceQuery' && d.contract.kind === 'explicit-assertion-v0' ? [{ ...d, contract: d.contract }] : []));
  const under = (languageVersion: 'ppl-1' | 'ppl-2') => queries.map((q) => contractDigest(contractDigestProjection({ ...pkg, languageVersion }, q)).sha256);
  const now = under('ppl-2');
  const pairs = under('ppl-1').map((before, i) => [before, now[i]!] as const);
  return (value) =>
    JSON.parse(pairs.reduce((text, [before, after]) => text.replaceAll(before, after), JSON.stringify(value)).replaceAll('"languageVersion":"ppl-1"', '"languageVersion":"ppl-2"'));
}
const TEXT_CODE: Readonly<Record<string, string>> = { UNRESOLVED_AUTHORING_HOLE: 'UNDECIDED_ITEM' };

export function compareProgram(json: object, text: string, scenarios: readonly object[]): readonly string[] {
  const out: string[] = [];
  const jsonNormal = experimentalCompile(json as JsonValue);
  const jsonPreview = experimentalCompilePreview(json as JsonValue);
  const textNormal = compileText(text, 'converted.ppl');
  const textPreview = compileTextPreview(text, 'converted.ppl');

  // ---- Outcomes and diagnostic codes, in both modes.
  for (const [mode, j, t] of [['normal', jsonNormal, textNormal], ['preview', jsonPreview, textPreview]] as const) {
    if (j.outcome !== t.outcome) out.push(`${mode} compilation: JSON gives ${j.outcome}, text gives ${t.outcome}${t.outcome === 'CompileFailure' ? ` (${t.diagnostics.map((d) => `${d.code} line ${d.span.start.line}: ${d.message}`).join('; ')})` : ''}`);
    const jsonCodes = j.diagnostics.map((d) => TEXT_CODE[d.code] ?? d.code).sort();
    const textCodes = t.diagnostics.filter((d) => d.severity === 'error').map((d) => d.code).sort();
    if (JSON.stringify(jsonCodes) !== JSON.stringify(textCodes)) out.push(`${mode} compilation: JSON reports ${JSON.stringify(jsonCodes)}, text reports ${JSON.stringify(textCodes)}`);
  }

  // ---- The compiled programs as whole objects, and contract digests.
  const pairs = [
    ['the compiled package', 'package' in jsonNormal ? jsonNormal.package : null, 'package' in textNormal ? textNormal.package : null],
    ['the preview package', 'package' in jsonPreview ? jsonPreview.package : null, 'package' in textPreview ? textPreview.package : null],
  ] as const;
  for (const [what, j, t] of pairs) {
    if (j === null || t === null) continue;
    const converted = asPpl2(j);
    differences(normal(converted(j)), normal(t), what, out);
    for (const d of j.declarations) {
      if (d.kind !== 'EvidenceQuery') continue;
      const identity = (pkg: typeof j | typeof t) => attempt(() => experimentalNeedIdentity({ package: pkg, query: d.id, subject: 'p1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } }));
      differences(converted(identity(j)), identity(t), `${what}: the need identity and contract digest of "${d.id}"`, out);
    }
  }

  // ---- Every scenario, in each mode that compiled.
  scenarios.forEach((scenario, n) => {
    const s = scenario as Record<string, any>;
    const input = { subject: s['context']?.subject, revisions: s['records'], retractions: s['retractions'], contextEncounter: s['context']?.encounter, contextEpisode: s['context']?.episode, snapshot: { id: s['snapshot'], coverage: s['coverage'], failures: s['failures'], rejectedItems: s['rejectedItems'] } } as never;
    if ('package' in jsonNormal && 'package' in textNormal) {
      differences(asPpl2(jsonNormal.package)(attempt(() => executeFromRawRecords(jsonNormal.package, input))), attempt(() => executeFromRawRecords(textNormal.package, input)), `scenario ${n + 1}, normal`, out);
    }
    if ('package' in jsonPreview && 'package' in textPreview) {
      differences(asPpl2(jsonPreview.package)(attempt(() => executePreviewFromRawRecords(jsonPreview.package, input))), attempt(() => executePreviewFromRawRecords(textPreview.package, input)), `scenario ${n + 1}, preview`, out);
    }
  });
  return out;
}
