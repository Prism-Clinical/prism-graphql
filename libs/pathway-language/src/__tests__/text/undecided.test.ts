import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { contractHoles } from '../../compile/markers';
import { register } from '../../compile/registry';
import type { CompiledProgram, PreviewPackage } from '../../compile/types';
import { evaluateProgram, STRING_REFS } from '../../execute/execute';
import { experimentalCompilePreview, type JsonValue } from '../../index';
// The engine's own functions, which are no longer part of the public API (card P5.8).
import { queryNeed } from '../../need';
import { lowerDeclarations } from '../../text/lower-declarations';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { UndecidedType } from '../../text/tree';
import { previewParts, undecidedItems } from '../../text/undecided';

const LIB = join(__dirname, '../../..');
const withoutLocations = (value: unknown) => JSON.parse(JSON.stringify(value, (key, v) => (key === 'location' || key === 'locations' ? undefined : v)));

/**
 * The preview package of a text program, put together by hand until `compileTextPreview` exists (P2.8). The
 * declarations are in written order unless `order` gives another; every source here is written in dependency order.
 */
function preview(source: string, order?: readonly string[]) {
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  expect(diagnostics.map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column} ${d.message}`)).toEqual([]);
  const { names, diagnostics: nameErrors } = resolveNames(tree!);
  const lowered = lowerDeclarations(tree!, names);
  const items = undecidedItems(tree!, names);
  const show = (d: (typeof nameErrors)[number]) => `${d.code} ${d.span.start.line}:${d.span.start.column} [${d.rule}] ${d.message}`;
  const program: CompiledProgram = {
    packageId: 'x',
    languageVersion: 'ppl-2',
    capabilityProfileVersion: 'ppl-core-v0',
    applicabilityId: lowered.applicabilityId!,
    declarations: order ? order.map((id) => lowered.declarations.find((d) => d.id === id)!) : lowered.declarations,
    references: lowered.references,
    valueSets: Object.fromEntries(lowered.valueSets),
    dependencyEdges: [],
    holes: items.holes,
  };
  const pkg: PreviewPackage = { ...program, kind: 'PreviewPackage', experimental: 'nonclinical-ppl-compile-v0', ...previewParts(program) };
  register({ package: pkg }, 'PreviewPackage');
  return { pkg, errors: [...nameErrors, ...lowered.diagnostics].map(show), undecided: items.diagnostics.map(show) };
}

describe.each([
  ['the GERD source preview', 'src/__tests__/programs/gerd-preview.ppl', 'try/gerd/source-preview.ppl.json', 3],
  ['the UTI draft', 'src/__tests__/programs/uti.ppl', '../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment/uti.ppl.json', 4],
])('P2.7 %s: text gives the JSON preview', (_, textFile, jsonFile, count) => {
  const json = experimentalCompilePreview(JSON.parse(readFileSync(join(LIB, jsonFile), 'utf8')) as JsonValue);
  if (json.outcome !== 'PreviewPackage') throw new Error('the JSON program must compile as a preview');
  const text = preview(readFileSync(join(LIB, textFile), 'utf8'), json.package.declarations.map((d) => d.id));

  it('has no errors', () => {
    expect(text.errors).toEqual([]);
  });
  it('markers are equal', () => {
    expect(text.pkg.markers).toEqual(json.package.markers);
    expect(text.pkg.markers.length).toBeGreaterThan(0);
  });
  it('undecided items are equal, ignoring location', () => {
    expect(withoutLocations(text.pkg.holes)).toEqual(withoutLocations(json.package.holes));
    expect(text.pkg.holes).toHaveLength(count);
  });
  it('publication is blocked, and what can still be read is equal', () => {
    expect(text.pkg.publication).toBe('Blocked');
    expect(text.pkg.publication).toBe(json.package.publication);
    expect(text.pkg.inspectable).toEqual(json.package.inspectable);
  });
  it('normal compilation reports each item once', () => {
    expect(text.undecided.map((d) => d.split(' ')[0])).toEqual(Array(count).fill('UNDECIDED_ITEM'));
  });
  it('the engine runs the text preview and finds the same markers itself', () => {
    // Evidence that has a rule is supplied as missing; evidence that is undecided takes none.
    const missing = new Map(json.package.declarations.flatMap((d) => (d.kind === 'EvidenceQuery' && contractHoles(d.contract).length === 0 ? [[d.id, { status: 'Unresolved' as const, causes: ['Missing' as const], candidateEvidenceIds: [] }] as const] : [])));
    const run = (pkg: PreviewPackage) => evaluateProgram(pkg, missing, STRING_REFS, 'supplied').outputs;
    expect(withoutLocations(run(text.pkg))).toEqual(withoutLocations(run(json.package)));
  });
});

const HEADER = "ppl 2\nlibrary X version '1'\n";
/** Evidence "E" with the two criteria given. Lines 3 to 5 are the code system, value set and expansion. */
const EVIDENCE = (established = "assertion = 'Affirmed'", refuted = "assertion = 'Denied'", ask = '') =>
  `definitions { codesystem "CS": 'cs'\nvalueset "VS": 'vs/x' version '1'\nexpansion "VS" covers "CS" codes { 'c' from "CS" } }\n` +
  `evidence "E"\n  policy 'explicit-assertion' version '0'\n  records 'demo-model/DemoAssessment' version '0.1'\n  sources 's1'\n  concept in "VS"\n` +
  `  corrections 'demo-policy/same-source-amend' version '1'\n  admit episode same, encounter same, kind 'ClinicianDocumented'\n` +
  `  established when ${established}\n  refuted when ${refuted}\n${ask}`;
const REC = (clauses: Record<string, string> = {}) =>
  `recommendation "R" ${Object.values({
    action: "action education 'Do it'",
    direction: 'direction for',
    strength: 'strength none',
    indicated: 'indicated when "A"',
    requires: 'requires none',
    excluded: 'excluded when none',
    safety: "safety 'nonclinical-no-safety-checks' version '0'",
    review: 'review clinician',
    ...clauses,
  }).join(' ')}\n`;
const item = (type: UndecidedType, name = 'U') => `undecided "${name}": ${type} explains 'Not decided.'\n`;
const markersOf = (pkg: PreviewPackage) => Object.fromEntries(pkg.markers.map((m) => [m.output, m.holes]));
/** Runs the preview with no evidence. The engine throws if its own markers differ from the compiler's. */
const run = (pkg: PreviewPackage) => evaluateProgram(pkg, new Map(), STRING_REFS, 'supplied').outputs;

/** Each place an undecided item can stand, with the type the place takes and the output it marks. */
const PLACES: readonly { place: string; takes: UndecidedType; source: string; marks: string }[] = [
  { place: 'a condition', takes: 'Boolean', source: `${HEADER}${item('Boolean')}applicability "A": undecided "U"\n`, marks: 'A' },
  { place: 'an evidence criterion', takes: 'Boolean', source: `${HEADER}${item('Boolean')}applicability "A": true\n${EVIDENCE('undecided "U"')}`, marks: 'E' },
  { place: 'the other evidence criterion', takes: 'Boolean', source: `${HEADER}${item('Boolean')}applicability "A": true\n${EVIDENCE(undefined, 'undecided "U"')}`, marks: 'E' },
  { place: 'a whole list', takes: 'Conditions', source: `${HEADER}${item('Conditions')}applicability "A": true\n${REC({ requires: 'requires undecided list "U"' })}`, marks: 'R.prerequisites' },
  { place: 'a whole evidence rule', takes: 'Evidence', source: `${HEADER}${item('Evidence')}applicability "A": true\nevidence "E": undecided "U"\n`, marks: 'E' },
  { place: 'urgency', takes: 'Urgency', source: `${HEADER}${item('Urgency')}applicability "A": true\nfinding "F": "A" label 'L' urgency undecided "U"\n`, marks: 'F.urgency' },
  { place: 'safety', takes: 'Safety', source: `${HEADER}${item('Safety')}applicability "A": true\n${REC({ safety: 'safety undecided "U"' })}`, marks: 'R.disposition' },
];
const TYPES: readonly UndecidedType[] = ['Boolean', 'Conditions', 'Evidence', 'Urgency', 'Safety'];

describe('P2.7 each of the five types stands in its own place and in no other (R-UND-1, R-UND-5)', () => {
  it.each(PLACES)('$place takes an undecided $takes, and marks $marks', ({ source, marks }) => {
    const { pkg, errors } = preview(source);
    expect(errors).toEqual([]);
    expect(markersOf(pkg)[marks]).toEqual(['U']);
    expect(pkg.holes.map((h) => h.id)).toEqual(['U']);
    run(pkg);
  });

  const wrong = PLACES.flatMap((p) => TYPES.filter((t) => t !== p.takes).map((type) => ({ ...p, type })));
  it.each(wrong)('$place refuses an undecided $type', ({ source, takes, type }) => {
    const { errors } = preview(source.replace(`undecided "U": ${takes}`, `undecided "U": ${type}`));
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(new RegExp(`^TYPE_MISMATCH \\d+:\\d+ \\[\\w+\\] "U" is an undecided ${type}, and this place takes an undecided ${takes}\\. An undecided ${type} stands for `));
  });
  it('there are 28 wrong pairings, and the message says where the type does belong', () => {
    expect(wrong).toHaveLength(28);
    const { errors } = preview(`${HEADER}${item('Safety')}applicability "A": undecided "U"\n`);
    expect(errors).toEqual([`TYPE_MISMATCH 4:30 [A] "U" is an undecided Safety, and this place takes an undecided Boolean. An undecided Safety stands for the safety statement of a recommendation, after 'safety'.`]);
  });
  it('the engine names: a whole list is one decision, as in the JSON form', () => {
    const types = TYPES.map((t) => preview(`${HEADER}${item(t)}applicability "A": true\n`).pkg.holes[0]!.type);
    expect(types).toEqual(['Decision', 'Decision', 'EvidenceSelectionContract<Boolean>', 'UrgencyRequirement', 'SafetyRequirement']);
  });
});

describe('P2.7 what the JSON form could not say (R-UND-1, R-UND-2, R-UND-8)', () => {
  it('an item inside a larger condition marks it, whatever the other parts are', () => {
    const { pkg, errors } = preview(`${HEADER}${item('Boolean')}applicability "A": true\ndefine "D": "A" and (false or not undecided "U")\nfinding "F": "D" label 'L'\n`);
    expect(errors).toEqual([]);
    expect(markersOf(pkg)).toEqual({ D: ['U'], 'F.status': ['U'] });
    expect(run(pkg)).toMatchObject({ D: { marker: { holes: ['U'] } }, F: { status: { marker: { holes: ['U'] } } } });
  });
  it('an item as a whole define marks it and what reads it', () => {
    const { pkg, errors } = preview(`${HEADER}${item('Boolean')}applicability "A": true\ndefine "D": undecided "U"\ndefine "D2": "D" or "A"\n`);
    expect(errors).toEqual([]);
    expect(markersOf(pkg)).toEqual({ D: ['U'], D2: ['U'] });
    run(pkg);
  });
  it('an item used in two places is one decision, listed once and reported once', () => {
    const { pkg, errors, undecided } = preview(
      `${HEADER}${item('Boolean')}applicability "A": undecided "U"\ndefine "D": not undecided "U"\n${EVIDENCE('undecided "U"', 'undecided "U"')}${REC({ indicated: 'indicated when undecided "U" and "D"' })}`,
    );
    expect(errors).toEqual([]);
    expect(pkg.holes).toEqual([{ id: 'U', type: 'Decision', explains: 'Not decided.', cites: [], location: 'x.ppl:3:11' }]);
    expect(undecided).toEqual([`UNDECIDED_ITEM 3:11 [U] "U" is undecided. Its note: 'Not decided.' A program with an undecided item compiles only as a preview and cannot be published.`]);
    expect(markersOf(pkg)).toEqual({ A: ['U'], D: ['U'], E: ['U'], 'R.indication': ['U'], 'R.baseEligibility': ['U'], 'R.disposition': ['U'] });
    run(pkg);
  });
  it('two items in one condition both mark it, in name order', () => {
    const { pkg } = preview(`${HEADER}${item('Boolean', 'U2')}${item('Boolean', 'U1')}applicability "A": undecided "U2" or undecided "U1"\n`);
    expect(markersOf(pkg)).toEqual({ A: ['U1', 'U2'] });
    expect(pkg.holes.map((h) => h.id)).toEqual(['U1', 'U2']);
    run(pkg);
  });
  it('an item nobody uses marks nothing, is still listed and reported, and publication is still blocked', () => {
    const { pkg, errors, undecided } = preview(`${HEADER}definitions { citation "C" file 'f.md' sha256 '${'a'.repeat(64)}' lines 1 to 9 }\n${item('Safety').trimEnd()} cites "C"\napplicability "A": true\n`);
    expect(errors).toEqual([]);
    expect(pkg.markers).toEqual([]);
    expect(pkg.holes).toEqual([{ id: 'U', type: 'SafetyRequirement', explains: 'Not decided.', cites: ['C'], location: 'x.ppl:4:11' }]);
    expect(undecided).toHaveLength(1);
    expect(pkg.publication).toBe('Blocked');
  });
  it('a program with no undecided item reports none', () => {
    const { pkg, undecided } = preview(`${HEADER}applicability "A": true\n`);
    expect(undecided).toEqual([]);
    expect(pkg.holes).toEqual([]);
  });
  it('a name defined twice is one item: the first', () => {
    const { tree } = parseProgram(`${HEADER}${item('Boolean')}${item('Safety')}applicability "A": true\n`, 'x.ppl');
    const { names, diagnostics } = resolveNames(tree!);
    expect(diagnostics.map((d) => d.code)).toEqual(['DUPLICATE_NAME']);
    const items = undecidedItems(tree!, names);
    expect(items.holes.map((h) => h.type)).toEqual(['Decision']);
    expect(items.diagnostics).toHaveLength(1);
  });
});

describe('P2.7 an undecided item never asks about a patient (R-UND-3, R-UND-6)', () => {
  const ASK = "  ask clinician 'Is it there?' answers 'Affirmed', 'Denied'\n";
  it('evidence that is undecided as a whole takes no question', () => {
    const { diagnostics } = parseProgram(`${HEADER}${item('Evidence')}applicability "A": true\nevidence "E": undecided "U"\n${ASK}`, 'x.ppl');
    expect(diagnostics.map((d) => d.message)).toEqual([expect.stringMatching(/^A question needs a written evidence rule, and "E" is undecided/)]);
    // The same question on evidence with a written rule is accepted, so the refusal is about the undecided rule.
    expect(parseProgram(`${HEADER}applicability "A": true\n${EVIDENCE(undefined, undefined, ASK)}`, 'x.ppl').diagnostics).toEqual([]);
  });
  it('each item is reported as an error, not a warning', () => {
    const { tree } = parseProgram(`${HEADER}${item('Boolean')}applicability "A": true\n`, 'x.ppl');
    expect(undecidedItems(tree!, resolveNames(tree!).names).diagnostics.map((d) => d.severity)).toEqual(['error']);
  });
  it('an item without a note, or citing nothing that exists, is still one clear report', () => {
    const { tree } = parseProgram(`${HEADER}undecided "U": Boolean explains '' cites "Nope"\napplicability "A": true\n`, 'x.ppl');
    const items = undecidedItems(tree!, resolveNames(tree!).names);
    expect(items.diagnostics.map((d) => d.message)).toEqual(['"U" is undecided. A program with an undecided item compiles only as a preview and cannot be published.']);
    expect(items.holes[0]!.cites).toEqual([]);
  });
  it('evidence with an undecided criterion gives a marker and no value, and the engine takes no need from the preview', () => {
    const { pkg, errors } = preview(`${HEADER}${item('Boolean')}applicability "A": true\n${EVIDENCE('undecided "U"')}define "D": "E".value\n`);
    expect(errors).toEqual([]);
    expect(run(pkg)).toMatchObject({ E: { marker: { holes: ['U'] } }, D: { marker: { holes: ['U'] } } });
    expect(() => queryNeed({ package: pkg, query: 'E', subject: 's', revisions: [], retractions: [], contextEncounter: 'e', contextEpisode: 'ep', snapshot: 'snap' } as never)).toThrow(/preview packages are rejected: authoring holes never produce Needs/);
  });
});
