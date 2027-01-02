import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareResults, compareTexts, forVersion, takeTests } from '../compare';

const read = (name: string) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');
const KNEE = read('knee.ppl');
const DOC = { name: 'knee.txt', text: read('knee.txt') };
const CASES = read('knee.pplcase');
const WOUND = { name: 'wound.pplcase', text: CASES.slice(0, CASES.indexOf('case "nothing')) };
const NOTHING = { name: 'nothing.pplcase', text: CASES.slice(CASES.indexOf('case "nothing')) };
const plan = (text = KNEE) => ({ name: 'knee.ppl', text });
/** Version 0.4, in which an open wound no longer leads to a review on the same day. */
const NEXT = KNEE.replace("version '0.3'", "version '0.4'").replace('"Has an open wound" or ', '');
const next = (test: { name: string; text: string }) => ({ ...test, text: test.text.replaceAll("version '0.3'", "version '0.4'") });
const side = (text: string, ...tests: { name: string; text: string }[]) => ({ files: [plan(text), DOC], tests });

describe('the lines that differ', () => {
  const texts = (before: string, after: string) => compareTexts([{ name: 'a.ppl', text: `ppl 2\n${before}` }], [{ name: 'b.ppl', text: `ppl 2\n${after}` }])[0]!;

  it('have their numbers in both plans, and three lines around them', () => {
    expect(texts('1\n2\n3\n4\n5\n6\n7\n8\n9', '1\n2\n3\n4\nnew\nfive\n6\n7\n8\n9')).toEqual({
      name: 'b.ppl', status: 'changed', changed: 3,
      lines: [
        { before: 3, after: 3, text: '2' }, { before: 4, after: 4, text: '3' }, { before: 5, after: 5, text: '4' },
        { before: 6, after: null, text: '5' }, { before: null, after: 6, text: 'new' }, { before: null, after: 7, text: 'five' },
        { before: 7, after: 8, text: '6' }, { before: 8, after: 9, text: '7' }, { before: 9, after: 10, text: '8' },
      ],
    });
  });

  it('say when only the line endings or the byte order mark differ', () => {
    expect(texts('1\n2', '1\r\n2')).toMatchObject({ status: 'endings', lines: [] });
    expect(compareTexts([plan()], [plan(`\ufeff${KNEE}`)])[0]!.status).toBe('endings');
    expect(texts('1', '1').status).toBe('same');
  });

  it('are limited, and say how many there are', () => {
    const many = (word: string, n: number) => Array.from({ length: n }, (_, i) => `${word} ${i}`).join('\n');
    const result = texts(many('a', 900), many('b', 900));
    expect([result.changed, result.lines.length]).toEqual([1800, 1000]);
    expect(texts(many('a', 9000), many('b', 9000))).toEqual({ name: 'b.ppl', status: 'tooMany', changed: 0, lines: [] });
  });

  it('show the place of the change when a line is long', () => {
    const long = (word: string) => `${'x'.repeat(900)}${word}${'y'.repeat(900)}`;
    const [was, is] = texts(long(' three '), long(' thirty ')).lines.filter((line) => line.before === null || line.after === null);
    expect([was!.text, is!.text]).toEqual([expect.stringContaining(' three '), expect.stringContaining(' thirty ')]);
    expect(was!.text.length).toBeLessThan(510);
  });

  it('are compared for each document of the same name', () => {
    const before = [plan(), DOC, { name: 'old.txt', text: 'x' }];
    expect(compareTexts(before, [plan(), { ...DOC, text: `${DOC.text}\nmore` }, { name: 'new.txt', text: 'x' }]).map((f) => [f.name, f.status])).toEqual([
      ['knee.ppl', 'same'], ['knee.txt', 'changed'], ['new.txt', 'added'], ['old.txt', 'removed'],
    ]);
  });
});

describe('the results that differ', () => {
  const changes = (after: string, test = WOUND) => compareResults(side(KNEE, test), side(after));

  it('hold another action of the same recommendation, also when no patient gets it', () => {
    const advice = (text: string) => ({ rule: 'Same-day review', part: 'action text', before: 'Arrange a same-day review of the knee', after: text });
    const after = KNEE.replace("'Arrange a same-day review of the knee'", "'Arrange a review within four weeks'");
    expect(changes(after)).toMatchObject({ stated: [advice('Arrange a review within four weeks')], patients: [{ differences: [advice('Arrange a review within four weeks')] }] });
    expect(changes(after, NOTHING)).toMatchObject({ stated: [advice('Arrange a review within four weeks')], patients: [{ differences: [] }] });
    expect(changes(KNEE)).toMatchObject({ stated: [], patients: [{ differences: [], notCompared: [] }] });
  });

  it('hold another question, and another reason or other records for the same recommendation', () => {
    expect(changes(KNEE.replace("'Is there an open wound at the knee?'", "'Is the wound open?'")).stated).toEqual([
      { rule: 'Has an open wound (records)', part: 'assessment prompt', before: 'Is there an open wound at the knee?', after: 'Is the wound open?' },
    ]);
    const now = KNEE.replace('indicated when "Uses a walking aid already"\n  requires none', 'indicated when "Has an open wound"\n  requires "Uses a walking aid already"');
    expect(changes(now).patients[0]!.differences).toContainEqual({ rule: 'Walking aid sheet', part: 'reason', before: 'not indicated', after: 'prerequisite unsatisfied' });
  });

  it('hold another record behind the same unknown result', () => {
    const record = WOUND.text.split('\n').find((line) => line.includes("'r2'"))!;
    const more = (source: string, id: string, says: string) => record.replaceAll('clinic-chart', source).replaceAll("'r2'", `'${id}'`).replaceAll(':r2:', `:${id}:`).replace("'Affirmed'", `'${says}'`);
    const text = WOUND.text.replace(record, [record, more('clinic-chart', 'r8', 'Denied'), more('letter', 'r9', 'Denied')].join('\n')).replace("'intake-form' }", "'intake-form', 'letter' }");
    const reads = KNEE.replace(/(evidence "Has an open wound \(records\)"[^]*?sources 'clinic-chart', 'intake-form')/, "$1, 'letter'");
    const unknown = 'Unknown because Conflicting from clinic-chart/r2@1, clinic-chart/r8@1';
    expect(changes(reads, { name: 'w', text }).patients).toEqual([{
      file: 'w', name: 'an open wound', notRun: [], notCompared: [],
      differences: [
        { rule: 'Has an open wound (records)', part: 'record letter/r9@1', before: 'set aside: source not declared', after: 'part of why it is unknown' },
        ...['Has an open wound', 'Needs a same-day review'].map((rule) => ({ rule, part: 'from', before: unknown.split('from ')[1], after: `${unknown.split('from ')[1]}, letter/r9@1` })),
        { rule: 'Rest and movement advice', part: 'excluded when', before: unknown, after: `${unknown}, letter/r9@1` },
        { rule: 'Same-day review', part: 'indicated when', before: unknown, after: `${unknown}, letter/r9@1` },
      ],
    }]);
  });

  it('do not hold a rule that is undecided in both plans: it is listed as not compared', () => {
    const undecided = (item: string) => KNEE.replace('evidence "Uses a walking aid already (records)"', `undecided "${item}": Boolean explains 'x'\n\nevidence "Uses a walking aid already (records)"`)
      .replace('define "Uses a walking aid already": "Uses a walking aid already (records)".value', `define "Uses a walking aid already": undecided "${item}"`);
    const [patient] = compareResults(side(undecided('one'), WOUND), side(undecided('two'))).patients;
    expect(patient).toMatchObject({ notRun: [], notCompared: ['Uses a walking aid already', 'Walking aid sheet'], differences: [] });
    expect(compareResults(side(KNEE, WOUND), side(undecided('one'))).patients[0]).toMatchObject({ notCompared: [], differences: [
      { rule: 'Uses a walking aid already', part: null, before: 'False supported by clinic-chart/r4@1', after: 'undecided' }, { rule: 'Walking aid sheet', part: null, before: 'NotApplicable', after: 'undecided' },
    ] });
  });

  it('are found for the patients they change, and for no other', () => {
    const { problems, patients } = compareResults(side(KNEE, WOUND, NOTHING), side(NEXT));
    expect(problems).toEqual([]);
    expect(patients.map((p) => [p.file, p.name, p.notRun])).toEqual([['wound.pplcase', 'an open wound', []], ['nothing.pplcase', 'nothing serious', []]]);
    expect(patients[0]!.differences).toContainEqual({ rule: 'Same-day review', part: null, before: 'Proposed', after: expect.not.stringMatching('Proposed') });
    // The same result, with one record less behind it.
    expect(patients[1]!.differences.filter((d) => d.part === null).map((d) => d.rule)).not.toContain('Same-day review');
  });

  it('are found also when no test checks them', () => {
    const text = WOUND.text.split('\n').filter((line) => !line.includes('Same-day review')).join('\n');
    expect(compareResults(side(KNEE, { name: 'w', text }), side(NEXT)).patients[0]!.differences.map((d) => d.rule)).toContain('Same-day review');
  });

  it('name a rule that only one plan has', () => {
    const renamed = KNEE.replace('recommendation "Walking aid sheet"', 'recommendation "Sheet"');
    expect(compareResults(side(KNEE, NOTHING), side(renamed)).patients[0]!.differences).toEqual([
      { rule: 'Sheet', part: null, before: null, after: expect.any(String) }, { rule: 'Walking aid sheet', part: null, before: expect.any(String), after: null },
    ]);
  });

  it('take the patients of both, and one that was taken over once', () => {
    const { patients } = compareResults(side(KNEE, WOUND), side(NEXT, next(WOUND), next(NOTHING)));
    expect(patients.map((p) => p.name)).toEqual(['an open wound', 'nothing serious']);
    expect(patients.every((p) => p.notRun.length === 0)).toBe(true);
  });

  it('never call a patient that did not run the same', () => {
    const other = { name: 'o', text: WOUND.text.replace("version '0.3'", "version '0.1'") };
    const [patient] = compareResults(side(KNEE, other), side(NEXT)).patients;
    expect(patient).toMatchObject({ differences: [], notRun: [expect.stringContaining('before'), expect.stringContaining('after')] });
  });

  it('are not given when a plan cannot be read any more', () => {
    expect(compareResults(side(KNEE, WOUND), side(KNEE.replace('"Has an open wound" or', '"Gone" or')))).toEqual({
      problems: ['The plan after cannot be read with the present build of the language, so no patient was run.'], stated: [], patients: [],
    });
  });
});

describe('a test for another version', () => {
  it('changes in the version only, in place', () => {
    const text = `// 😀 before\r\n${CASES.replace("version '0.3'", "version '0.3' // 😀 stays '0.3'")}`;
    expect(forVersion(text, '0.3', "it's \\ 1")).toBe(text.replace("version '0.3' // 😀 stays '0.3'", "version 'it\\'s \\\\ 1' // 😀 stays '0.3'").replace("fall\" version '0.3'\n", "fall\" version 'it\\'s \\\\ 1'\n"));
  });

  it('changes in every case of one line, also when the new version is longer', () => {
    const text = WOUND.text.replace(/\n/g, ' ').replace(/^\/\/.*?(?=case )/, '');
    expect(forVersion(text + text.replace('an open wound', 'again'), '0.3', '0.3.1-draft')).toBe((text + text.replace('an open wound', 'again')).replaceAll("version '0.3'", "version '0.3.1-draft'"));
  });

  it('is not misled by a plan whose name holds a version', () => {
    const text = WOUND.text.replace('"Knee pain after a fall"', `"Knee version '0.3'"`);
    expect(forVersion(text, '0.3', '0.4')).toBe(text.replace(`" version '0.3'`, `" version '0.4'`));
  });

  it('stays as it is when it was written for a third version', () => {
    expect(forVersion(WOUND.text, '0.1', '0.4')).toBe(WOUND.text);
  });

  it('is refused when the version cannot be written', () => {
    expect(forVersion(WOUND.text, '0.3', 'a\nb')).toBeNull();
    expect(takeTests([plan(), DOC], [WOUND], '0.3', 'a\nb').check).toMatchObject({ canSave: false, problems: ['The version a\nb could not be written into "wound.pplcase".'] });
  });

  it('is added once, and gets its version in front when the name is taken', () => {
    const existing = [plan(NEXT), DOC, next(WOUND), { name: 'nothing.pplcase', text: next(WOUND).text.replace('an open wound', 'another') }];
    const taken = takeTests(existing, [WOUND, NOTHING], '0.3', '0.4');
    expect(taken.files).toEqual([{ name: '0.3 nothing.pplcase', text: next(NOTHING).text }]);
    const third = { name: 'nothing.pplcase', text: NOTHING.text.replace('nothing serious', 'a third') };
    expect(takeTests([...existing, ...taken.files], [third], '0.3', '0.4')).toMatchObject({ files: [{ name: '0.3 (2) nothing.pplcase' }], check: { canSave: true } });
    expect(taken.check).toMatchObject({ canSave: true, cases: [{}, {}, { name: 'nothing serious', status: 'passed' }] });
  });
});
