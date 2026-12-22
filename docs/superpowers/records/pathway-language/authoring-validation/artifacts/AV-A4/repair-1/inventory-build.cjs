#!/usr/bin/env node
'use strict';
// AV-A4 Repair 1 (F1): builds output-inventory.json. Every output position of the engine's result types is derived from
// the TypeScript sources with the TypeScript compiler of libs/pathway-language (reads types only; runs no engine code),
// then classified by the hand-written inventory-rules.json (longest whole-segment prefix among rules whose root matches).
//   node inventory-build.cjs <libs/pathway-language dir>     prints the inventory (check G1 compares it with the committed file)
// A4R1_TS_CONTROL=1 removes the Finding member from the preview union (negative control G9: must produce diagnostics).
const path = require('node:path');
const lib = path.resolve(process.argv[2]);
const ts = require(path.join(lib, 'node_modules', 'typescript'));

// Roots: the executor's entry points and, per declaration kind and mode, the output type it may receive.
// The per-kind preview unions are written here by hand; CHECKS below prove both directions of assignability
// against the engine's own unions, so a hand union that is too wide or too narrow fails to compile.
const ROOTS = `
import type { RawExecutionResult, RawPreviewResult, QueryNeedResult, CompileResult, PreviewCompileResult, RawDecisionOutput,
  RawFindingOutput, RawQueryOutput, RawProgramOutput, RecommendationOutput, RecommendationPreviewOutput, RawPreviewQueryOutput,
  RawPreviewOutput, Marker, NodeRef } from './src/index';
export type Root_execution_normal = RawExecutionResult;
export type Root_execution_preview = RawPreviewResult;
export type Root_need = QueryNeedResult;
export type Root_compile_normal = CompileResult;
export type Root_compile_preview = PreviewCompileResult;
export type Root_output_normal_predicate = RawDecisionOutput;
export type Root_output_normal_finding = RawFindingOutput;
export type Root_output_normal_query = RawQueryOutput;
export type Root_output_normal_recommendation = RecommendationOutput<NodeRef>;
export type Root_output_preview_predicate = RawDecisionOutput | { readonly marker: Marker };
export type Root_output_preview_finding = RawFindingOutput | { readonly status: { readonly marker: Marker }; readonly urgency?: { readonly marker: Marker } };
export type Root_output_preview_query = RawPreviewQueryOutput | RawQueryOutput | { readonly marker: Marker };
export type Root_output_preview_recommendation = RecommendationPreviewOutput<NodeRef>;
type N = Root_output_normal_predicate | Root_output_normal_finding | Root_output_normal_query | Root_output_normal_recommendation;
type P = Root_output_preview_predicate | ${process.env.A4R1_TS_CONTROL === '1' ? '' : 'Root_output_preview_finding |'} Root_output_preview_query | Root_output_preview_recommendation;
declare const n: RawProgramOutput; declare const n2: N; declare const p: RawPreviewOutput; declare const p2: P;
export const CHECKS: [N, RawProgramOutput, P, RawPreviewOutput] = [n, n2, p, p2];
`;
// The output maps are walked per declaration kind (roots above), not as the engine's union.
const DELEGATED = { execution_normal: ['/outputs/*'], execution_preview: ['/outputs/*'] };
// Engine objects passed back as execution input; never serialized into actual results (AV-A4.md §5.3).
const OPAQUE = { compile_normal: ['/package'], compile_preview: ['/package'] };

const ROOT_FILE = path.join(lib, '__av_a4_r1_roots__.ts');
const options = { strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, moduleResolution: ts.ModuleResolutionKind.Node10,
  skipLibCheck: true, noEmit: true, types: ['node'], typeRoots: [path.join(lib, 'node_modules', '@types')], lib: ['lib.es2022.d.ts'] };
const host = ts.createCompilerHost(options);
const getSourceFile = host.getSourceFile.bind(host);
host.getSourceFile = (f, v) => (path.resolve(f) === ROOT_FILE ? ts.createSourceFile(f, ROOTS, v) : getSourceFile(f, v));
const fileExists = host.fileExists.bind(host);
host.fileExists = (f) => path.resolve(f) === ROOT_FILE || fileExists(f);
const program = ts.createProgram([ROOT_FILE], options, host);
const diags = ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' '));
const checker = program.getTypeChecker();
const sf = program.getSourceFile(ROOT_FILE);
const moduleSym = checker.getSymbolAtLocation(sf);

const roots = {};
function add(root, p, shape) {
  const r = (roots[root] ??= {});
  const list = (r[p] ??= []);
  const key = JSON.stringify(shape);
  if (!list.some((s) => JSON.stringify(s) === key)) list.push(shape);
}
function walk(root, type, p, stack) {
  if ((DELEGATED[root] ?? []).includes(p)) return add(root, p, { delegated: 'output-by-declaration-kind' });
  if ((OPAQUE[root] ?? []).includes(p)) return add(root, p, { opaque: checker.typeToString(type) });
  // JsonValue (recursive): any JSON value; checked as JSON, never walked.
  if (type.aliasSymbol?.name === 'JsonValue') return add(root, p, { type: 'json' });
  const f = type.flags;
  if (f & ts.TypeFlags.Union) { for (const t of type.types) walk(root, t, p, stack); return; }
  if (f & ts.TypeFlags.Undefined) return; // optionality is taken from the property symbol
  if (f & ts.TypeFlags.StringLiteral) return add(root, p, { literal: type.value });
  if (f & ts.TypeFlags.NumberLiteral) return add(root, p, { literal: type.value });
  if (f & ts.TypeFlags.BooleanLiteral) return add(root, p, { literal: checker.typeToString(type) === 'true' });
  if (f & ts.TypeFlags.TemplateLiteral) {
    const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hole = (t) => { if (t.flags & ts.TypeFlags.String) return '[\\s\\S]*'; throw new Error(`${root} ${p}: template hole ${checker.typeToString(t)}`); };
    return add(root, p, { pattern: '^' + type.texts.map((t, i) => esc(t) + (i < type.types.length ? hole(type.types[i]) : '')).join('') + '$' });
  }
  if (f & ts.TypeFlags.String) return add(root, p, { type: 'string' });
  if (f & ts.TypeFlags.Number) return add(root, p, { type: 'number' });
  if (f & ts.TypeFlags.Boolean) return add(root, p, { type: 'boolean' });
  if (f & ts.TypeFlags.Null) return add(root, p, { literal: null });
  if (f & (ts.TypeFlags.Unknown | ts.TypeFlags.Any)) return add(root, p, { type: 'unknown' });
  if (stack.includes(type)) return add(root, p, { recursive: checker.typeToString(type) });
  const next = [...stack, type];
  if (checker.isTupleType(type)) {
    add(root, p, { array: 'tuple', length: checker.getTypeArguments(type).length });
    checker.getTypeArguments(type).forEach((t) => walk(root, t, `${p}/[]`, next));
    return;
  }
  if (checker.isArrayType(type)) {
    add(root, p, { array: 'list' });
    walk(root, checker.getTypeArguments(type)[0], `${p}/[]`, next);
    return;
  }
  if (f & ts.TypeFlags.Object || f & ts.TypeFlags.Intersection) {
    const index = checker.getIndexInfosOfType(type).find((i) => i.keyType.flags & ts.TypeFlags.String);
    const props = checker.getPropertiesOfType(type);
    if (index && props.length === 0) {
      add(root, p, { map: true });
      walk(root, index.type, `${p}/*`, next);
      return;
    }
    if (index) throw new Error(`${root} ${p}: object with both properties and an index signature`);
    const required = [], optional = [];
    for (const s of props) {
      ((s.flags & ts.SymbolFlags.Optional) ? optional : required).push(s.name);
      walk(root, checker.getTypeOfSymbol(s), `${p}/${s.name.replace(/~/g, '~0').replace(/\//g, '~1')}`, next);
    }
    return add(root, p, { object: { required: required.sort(), optional: optional.sort() } });
  }
  throw new Error(`${root} ${p}: unhandled type ${checker.typeToString(type)} flags ${f}`);
}
for (const s of checker.getExportsOfModule(moduleSym)) {
  if (!s.name.startsWith('Root_')) continue;
  walk(s.name.slice(5), checker.getDeclaredTypeOfSymbol(s), '', []);
}
const sortObj = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
const rules = JSON.parse(require('node:fs').readFileSync(path.join(__dirname, 'inventory-rules.json'), 'utf8')).rules;
const glob = (g) => new RegExp('^' + g.split('*').map((t) => t.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[\\s\\S]*') + '$');
const covers = (prefix, p) => prefix === '' || p === prefix || p.startsWith(prefix + '/');
const used = rules.map(() => 0);
const errors = [];
const out = {};
for (const r of Object.keys(roots).sort()) {
  out[r] = {};
  for (const p of Object.keys(roots[r]).sort()) {
    const cand = rules.map((x, i) => [x, i]).filter(([x]) => glob(x.root).test(r) && covers(x.prefix, p));
    const best = Math.max(-1, ...cand.map(([x]) => (x.prefix === '' ? 0 : x.prefix.split('/').length)));
    const top = cand.filter(([x]) => (x.prefix === '' ? 0 : x.prefix.split('/').length) === best);
    if (top.length !== 1) { errors.push(`${r} ${p || '""'}: ${top.length} rules of equal length`); continue; }
    used[top[0][1]] += 1;
    const shapes = roots[r][p].map((s) => JSON.stringify(s)).sort().map((s) => JSON.parse(s));
    out[r][p] = { class: top[0][0].class, shapes };
  }
}
used.forEach((n, i) => { if (n === 0) errors.push(`rule ${i} (${rules[i].root} ${rules[i].prefix || '""'}) matches no position`); });
const pkg = require(path.join(lib, 'package.json'));
process.stdout.write(JSON.stringify({ formatVersion: 'ppl-av-output-inventory/1', engine: { package: pkg.name, version: pkg.version },
  typescript: ts.version, diagnostics: diags, ruleErrors: errors, roots: out }, null, 1) + '\n');
