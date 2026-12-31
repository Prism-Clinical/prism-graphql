// TEMPORARY: deleted in P5.9
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileText } from '../../../index';
import { compareProgram } from './compare';
import { jsonToPpl } from './json-to-ppl';

const LIB = join(__dirname, '../../../..');
const load = (path: string) => JSON.parse(readFileSync(join(LIB, path), 'utf8'));
const SCENARIOS = readdirSync(join(LIB, 'try/scenarios')).filter((f) => f.endsWith('.json')).sort().map((f) => load(`try/scenarios/${f}`));
const schematic = () => load('try/programs/schematic.ppl.json');
const R6 = '../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/gerd-education.companion.ppl.json';
const UTI = '../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment/uti.ppl.json';
/** Replaces exactly one place in the text, so that a test cannot pass by changing nothing. */
const change = (text: string, from: string, to: string): string => {
  expect(text.split(from)).toHaveLength(2);
  return text.replace(from, to);
};

describe('P2.9 the schematic program round-trips', () => {
  const text = jsonToPpl(schematic());
  it('converts to text that compiles', () => {
    expect(compileText(text, 'x.ppl').outcome).toBe('Compiled');
    expect(text.startsWith(`ppl 2\nlibrary "schematic.demo-finding" version '0'\nnonclinical\nrationale '`)).toBe(true);
  });
  it('compares equal, with no differences, on all four scenarios', () => {
    expect(SCENARIOS).toHaveLength(4);
    expect(compareProgram(schematic(), text, SCENARIOS)).toEqual([]);
  });
  it('changing one admitted kind in the text is reported', () => {
    const changed = change(text, "kind 'ClinicianDocumented', 'PatientReport'", "kind 'ClinicianDocumented'");
    const found = compareProgram(schematic(), changed, SCENARIOS);
    expect(found.some((d) => d.includes('assertionKinds'))).toBe(true);
    expect(found.some((d) => d.includes('contract digest of "q.demo"'))).toBe(true);
  });
  it('a change that alters a result is reported at the scenario as well', () => {
    const changed = change(text, "established when assertion = 'Affirmed'\n  refuted when assertion = 'Denied'", "established when assertion = 'Denied'\n  refuted when assertion = 'Affirmed'");
    expect(compareProgram(schematic(), changed, SCENARIOS).some((d) => d.startsWith('scenario '))).toBe(true);
  });
});

describe('P2.9 the whole compiled program is compared, not only results (owner, 2026-12-27)', () => {
  const program = load(R6);
  const text = jsonToPpl(program);
  it('the R6 GERD program compares equal', () => expect(compareProgram(program, text, SCENARIOS)).toEqual([]));
  it.each([
    ["a question's wording", (t: string) => change(t, 'does the clinician report a clinical diagnosis', 'does the clinician report a diagnosis'), 'assessment.prompt'],
    ['a removed question', (t: string) => t.replace(/\n  ask clinician '.*'\n    answers 'Affirmed', 'Denied'/u, ''), 'assessment: only in JSON'],
    ["a quote's wording", (t: string) => change(t, "quote line 108 '• Eliminate alcohol consumption'", "quote line 108 '• Eliminate alcohol'"), 'quote'],
  ] as const)('%s changed in the text is reported, though no scenario result changes', (_, edit, where) => {
    const changed = edit(text);
    expect(changed).not.toBe(text);
    const found = compareProgram(program, changed, SCENARIOS);
    expect(found.filter((d) => d.includes(where)).length).toBeGreaterThan(0);
    expect(found.filter((d) => d.startsWith('scenario '))).toEqual([]);
  });
  it.each([
    ['an action\'s wording', (t: string) => change(t, "action education 'Eat smaller,", "action education 'Eat much smaller,"), 'action.text'],
    ['a citation moved to another passage', (t: string) => change(t, '  review clinician\n  cites "src.gerd.l104-110"', '  review clinician\n  cites "src.gerd.l68-72"'), 'cites'],
  ] as const)('%s changed in the text is reported, in the program and in each result that shows it', (_, edit, where) => {
    const found = compareProgram(program, edit(text), SCENARIOS);
    expect(found.filter((d) => d.startsWith('the compiled package') && d.includes(where)).length).toBeGreaterThan(0);
    expect(found.filter((d) => d.startsWith('scenario ') && d.includes(where)).length).toBeGreaterThan(0);
  });
  it('a rule pointed at the wrong undecided item is reported', () => {
    const preview = load('try/gerd/source-preview.ppl.json');
    const converted = jsonToPpl(preview);
    expect(compareProgram(preview, converted, SCENARIOS)).toEqual([]);
    const wrong = change(converted, 'applicability "applicability": undecided "H-SCOPE"', 'applicability "applicability": undecided "H-SCOPE2"').replace('undecided "H-SCOPE": Boolean', 'undecided "H-SCOPE2": Boolean');
    expect(compareProgram(preview, wrong, SCENARIOS).length).toBeGreaterThan(0);
  });
});

describe('P2.9 what conversion removes, adds and refuses (R-LANG-9)', () => {
  it('an unknown JSON field throws, wherever it is', () => {
    expect(() => jsonToPpl({ ...schematic(), extra: 1 })).toThrow("the program has the field 'extra', which has no text form");
    const deep = schematic();
    deep.nodes[0].contract.retrieve.window = '5 days';
    expect(() => jsonToPpl(deep)).toThrow(/contract\.retrieve has the field 'window', which has no text form/u);
    const node = schematic();
    node.nodes[1].priority = 'high';
    expect(() => jsonToPpl(node)).toThrow(/has the field 'priority', which has no text form/u);
  });
  it('a field with one fixed value throws when it holds another', () => {
    const p = schematic();
    p.nodes[0].subject = 'encounter';
    expect(() => jsonToPpl(p)).toThrow(/subject is "encounter"; only "patient" can be converted/u);
    const q = schematic();
    q.nodes[0].contract.obligations = [];
    expect(() => jsonToPpl(q)).toThrow(/obligations/u);
  });
  it('a one-item "all" converts to the item itself and compares equal (PSC D3)', () => {
    const uti = load(UTI);
    const ones = uti.nodes.filter((n: any) => n.status?.all?.length === 1);
    expect(ones).toHaveLength(2);
    const text = jsonToPpl(uti);
    expect(text).toContain(`finding "${ones[0].id}": "${ones[0].status.all[0].ref}"\n`);
    expect(compareProgram(uti, text, [])).toEqual([]);
  });
  it('but a one-item "all" does not hide another difference in the same place', () => {
    const uti = load(UTI);
    const one = uti.nodes.find((n: any) => n.status?.all?.length === 1);
    const text = jsonToPpl(uti);
    const other = uti.nodes.find((n: any) => n.kind === 'Predicate').id;
    const changed = change(text, `finding "${one.id}": "${one.status.all[0].ref}"\n`, `finding "${one.id}": "${other}"\n`);
    expect(compareProgram(uti, changed, []).length).toBeGreaterThan(0);
  });
  it('only a one-item "all" is taken as its item: a change to a later part of a longer one is reported', () => {
    const text = jsonToPpl(schematic());
    // The same names are read, so the order and the dependencies stay; only the condition itself differs.
    const changed = change(text, 'finding "f.demo": "applicability" and "p.demo"', 'finding "f.demo": "applicability" and "p.demo" and "p.demo"');
    expect(compareProgram(schematic(), changed, [])).toEqual([
      'the compiled package.declarations[3].status.args: 2 items in JSON, 3 in text',
      'the preview package.declarations[3].status.args: 2 items in JSON, 3 in text',
    ]);
  });
  it('"nonclinical: false" converts to leaving the word out, as does leaving it out (PSC A22)', () => {
    const p = schematic();
    p.package.nonclinical = false;
    expect(jsonToPpl(p)).not.toMatch(/^nonclinical$/mu);
    delete p.package.nonclinical;
    expect(jsonToPpl(p)).not.toMatch(/^nonclinical$/mu);
    expect(jsonToPpl(schematic())).toMatch(/^nonclinical$/mu);
  });
  it('an action whose citations differ from its recommendation\'s throws, naming the recommendation (PSC A23)', () => {
    const p = load(R6);
    const r = p.nodes.find((n: any) => n.kind === 'Recommendation');
    r.action.cites = [];
    expect(() => jsonToPpl(p)).toThrow(`the recommendation "${r.id}" has an action whose citations differ from its own`);
  });
  it('it adds the library version, "direction for" and "strength none", and writes no approval state', () => {
    const text = jsonToPpl(load(R6));
    expect(text).toMatch(/^library "trial\.r6\.gerd\.education-companion" version '0'$/mu);
    expect(text).toMatch(/\n  direction for\n  strength none\n/u);
    expect(text).not.toMatch(/'Draft'|^\s*state\b/mu);
  });
  it('text with a quote, a backslash, a line break or an invisible character is written with escapes and reads back equal', () => {
    const p = schematic();
    p.nodes[2].label = "It's 5\\6\nnext\u00a0line\u200b";
    const text = jsonToPpl(p);
    expect(text).toContain("label 'It\\'s 5\\\\6\\nnext\\u00A0line\\u200B'");
    expect(compareProgram(p, text, SCENARIOS)).toEqual([]);
  });
});
