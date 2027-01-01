/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.1 (SPEC R-FIX-3, test T12): every record accounted for. The expected lines
 * are written from the rule: a record the result names is used, a record of an unknown contributed to it, and
 * any other record is set aside with its reason. T12 itself is also checked over every conformance fixture, in
 * `support/fixture-runner.ts`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACCOUNT_REASONS, type ItemAccounting } from '../account';
import type { CompiledPackage, JsonValue } from '../index';
// The engine's own function, which is no longer part of the public API (card P5.8).
import { executeRawTyped as experimentalExecuteFromRawRecords } from './support/typed-records';
import { compileText } from '../text/compile';
import { scenarioInput } from './support/scenario';
import { t12Problems } from './support/accounting';
import { AMEND, CTX, INADMISSIBLE, NONINF, OUT, PKG, REFUTING, SUPPORTING, UNCLASSIFIED, evidence, history, pkg, retract, rev, show, snap, sup, type J } from './support/s6-records';

const run = (revisions: J[], retractions: J[] = [], program: CompiledPackage = PKG) => {
  const result = experimentalExecuteFromRawRecords(program, { ...CTX, revisions: revisions as JsonValue[], retractions: retractions as JsonValue[], snapshot: snap() });
  for (const item of result.recordAccounting) expect(t12Problems(revisions.filter((r) => 'key' in r), item)).toEqual([]);
  return result;
};
const lines = (item: ItemAccounting): string[] => item.accounting.map((e) => `${show(e.record).replace(/#.*/, '#…')}: ${e.status === 'setAside' ? `set aside, ${ACCOUNT_REASONS[e.reason]}` : e.status === 'used' ? 'used' : 'contributed to unknown'}`);
const account = (revisions: J[], retractions: J[] = []): string[] => lines(run(revisions, retractions).recordAccounting[0]!);
const evidenceOf = (revisions: J[], retractions: J[] = []) => (run(revisions, retractions).outputs['q'] as { evidence: { status: string; value?: boolean; causes?: string[] } }).evidence;

describe('every record is used, contributed to unknown, or set aside with a reason (card P6.1)', () => {
  it('a record the result names is used', () => {
    expect(account([SUPPORTING])).toEqual(['s1/r1@1: used']);
    expect(account([REFUTING])).toEqual(['s1/r2@1: used']);
  });

  it('Denied with Indeterminate: the Indeterminate record is set aside and named', () => {
    expect(evidenceOf([REFUTING, NONINF])).toMatchObject({ status: 'Known', value: false });
    expect(account([REFUTING, NONINF])).toEqual(['s1/r2@1: used', 's1/r7@1: set aside, indeterminate']);
  });

  it('records that disagree, and a record that cannot be read, contributed to unknown', () => {
    expect(account([SUPPORTING, REFUTING])).toEqual(['s1/r1@1: contributed to unknown', 's1/r2@1: contributed to unknown']);
    expect(account([UNCLASSIFIED])).toEqual(['s1/r3@1: contributed to unknown']);
    // One revision sent with two contents: each content is a record, and neither is preferred.
    expect(account([SUPPORTING, rev('r1', { assertion: 'Denied' })])).toEqual(['s1/r1@1#…: contributed to unknown', 's1/r1@1#…: contributed to unknown']);
  });

  it.each([
    ['wrong episode', rev('r5', { episode: 'E0' })],
    ['wrong encounter', INADMISSIBLE],
    ['kind not admitted', rev('r5', { assertionKind: 'PatientReport' })],
    ['code not in the value set', rev('r5', { concept: OUT })],
    ['not a record of this type for this patient', rev('r5', { subject: 'P2' })],
    ['not a record of this type for this patient', rev('r5', { recordType: 'demo-model/Other@0.1' })],
  ] as const)('set aside: %s', (reason, record) => {
    expect(account([SUPPORTING, record])).toEqual(['s1/r1@1: used', `s1/r5@1: set aside, ${reason}`]);
  });

  it('a record with two reasons has one: the episode before the encounter', () => {
    expect(account([rev('r5', { episode: 'E0', encounter: 'N0' })])).toEqual(['s1/r5@1: set aside, wrong episode']);
  });

  it('set aside: source not declared', () => {
    expect(account([SUPPORTING, rev('r5', {}, 's9')])).toEqual(['s1/r1@1: used', 's9/r5@1: set aside, source not declared']);
  });

  it('a record sent twice from a source the item does not read gives the result, with one entry for both copies', () => {
    // Found by review: this stopped the whole run ("accounted for twice"). The same bytes, and other bytes under the same reference.
    expect(account([SUPPORTING, rev('r5', {}, 's9'), rev('r5', {}, 's9')])).toEqual(['s1/r1@1: used', 's9/r5@1: set aside, source not declared']);
    expect(account([SUPPORTING, rev('r5', {}, 's9'), rev('r5', { assertion: 'Denied' }, 's9')])).toEqual(['s1/r1@1: used', 's9/r5@1: set aside, source not declared']);
    expect(evidenceOf([SUPPORTING, rev('r5', {}, 's9'), rev('r5', {}, 's9')])).toMatchObject({ status: 'Known', value: true });
  });

  it('a line says how many of the records sent it stands for', () => {
    const copies = (revisions: J[]) => run(revisions).recordAccounting[0]!.accounting.map((e) => `${show(e.record).replace(/#.*/, '#…')} x${e.copies}`);
    // Never read, so one line for the reference: two different records under it are two copies (found by review).
    expect(copies([SUPPORTING, rev('z', {}, 's9'), rev('z', { assertion: 'Denied' }, 's9')])).toEqual(['s1/r1@1 x1', 's9/z@1 x2']);
    // A declared source, and both copies are another patient's.
    expect(copies([SUPPORTING, rev('r7', { subject: 'P2' }), rev('r7', { subject: 'P2', assertion: 'Denied' })])).toEqual(['s1/r1@1 x1', 's1/r7@1 x2']);
    // Read: the same bytes twice are one line of two, and different content is a line each.
    expect(copies([SUPPORTING, SUPPORTING])).toEqual(['s1/r1@1 x2']);
    expect(copies([SUPPORTING, { ...SUPPORTING, assertion: 'Denied' }, { ...SUPPORTING, assertion: 'Denied' }])).toEqual(['s1/r1@1#… x1', 's1/r1@1#… x2']);
  });
  it('the T12 check compares the numbers, not only the references', () => {
    const revisions = [SUPPORTING, rev('z', {}, 's9'), rev('z', {}, 's9')];
    const item = run(revisions).recordAccounting[0]!;
    const one = { ...item, accounting: item.accounting.map((e) => ({ ...e, copies: 1 })) };
    expect(t12Problems(revisions, one)).toEqual(['2 record(s) were sent as ["s9","z","1"] and the accounting counts 1']);
  });

  it('set aside: amended, and the amendment is used', () => {
    expect(account(history('r1', {}, { assertion: 'Denied', author: AMEND }))).toEqual(['s1/r1@1: set aside, amended', 's1/r1@2: used']);
  });

  it('an unauthorized amendment appears, and changes nothing', () => {
    expect(evidenceOf(history('r1', {}, { assertion: 'Denied', author: { actor: 'u2', permissions: [] } }))).toMatchObject({ status: 'Known', value: true });
    expect(account(history('r1', {}, { assertion: 'Denied', author: { actor: 'u2', permissions: [] } }))).toEqual(['s1/r1@1: used', 's1/r1@2: set aside, unauthorized amendment']);
  });

  it('set aside: an amendment that names a record of another key', () => {
    const other = rev('r8', { revision: '2', supersedes: sup('r1'), author: AMEND });
    expect(account([SUPPORTING, other])).toContain('s1/r8@2: set aside, invalid amendment');
  });

  it('set aside: retracted', () => {
    expect(evidenceOf([SUPPORTING], [retract('x1', 'r1')])).toMatchObject({ status: 'Unresolved', causes: ['Missing'] });
    expect(account([SUPPORTING], [retract('x1', 'r1')])).toEqual(['s1/r1@1: set aside, retracted']);
  });

  it('a record that could not be judged: set aside when no reading of it could change the result, otherwise it contributed to unknown', () => {
    // No encounter, so it may be admitted or not. Affirmed beside Affirmed changes nothing; Denied beside Affirmed could.
    expect(account([SUPPORTING, rev('r4', { encounter: undefined })])).toEqual(['s1/r1@1: used', 's1/r4@1: set aside, could not change the result']);
    expect(account([SUPPORTING, rev('r4', { assertion: 'Denied', encounter: undefined })])).toEqual(['s1/r1@1: contributed to unknown', 's1/r4@1: contributed to unknown']);
  });

  it('the same bytes sent twice are one record; a record with no key is listed apart; an unrecognized field is listed with its record', () => {
    const result = run([SUPPORTING, SUPPORTING, { revision: '1' }, rev('r2', { colour: 'blue' })]);
    const item = result.recordAccounting[0]!;
    // The record with no key could hold the other answer, so the result is unknown and the two that were read are records of that unknown.
    expect(lines(item)).toEqual(['s1/r1@1: contributed to unknown', 's1/r2@1: contributed to unknown']);
    // Card P5.8b: a record with no key cannot be built. It reaches the run as a rejected item of the snapshot, which is
    // what keeps the result unknown, so the list of records with no identity is empty here.
    expect(item.unidentified).toEqual([]);
    expect(item.unrecognizedFields.map((u) => [show(u.record), u.fields])).toEqual([['s1/r2@1', [{ path: 'colour', value: 'blue' }]]]);
  });

  it('a rejected item from a source the plan does not use changes nothing and is still shown in the result', () => {
    // Nothing that arrived may go missing (card P5.8b): the item is listed with the gaps that do not matter to this evidence.
    const s = snap() as unknown as { id: string };
    const rejected = { id: 'rej-other', appliesTo: { snapshot: s.id }, reason: 'UnparseableItem', sources: ['s-elsewhere'] };
    const input = (rejectedItems: J[]) => ({ ...CTX, revisions: [SUPPORTING] as JsonValue[], retractions: [], snapshot: { ...s, rejectedItems } as never });
    const result = experimentalExecuteFromRawRecords(PKG, input([rejected])) as unknown as { outputs: unknown; recordAccounting: unknown; queryEvidence: { trace: { stepB: { stepA: { irrelevantGaps: { label: string; identity: unknown }[]; relevantGaps: unknown[] } } } } };
    const without = experimentalExecuteFromRawRecords(PKG, input([])) as unknown as typeof result;
    expect(result.outputs).toBeDefined();
    expect(result.outputs).toEqual(without.outputs);
    expect(result.recordAccounting).toEqual(without.recordAccounting);
    const { irrelevantGaps, relevantGaps } = result.queryEvidence.trace.stepB.stepA;
    expect(relevantGaps).toEqual([]);
    expect(irrelevantGaps.map((g) => g.label)).toEqual(['rej-other']);
    expect(irrelevantGaps[0]!.identity).toMatchObject({ kind: 'RejectedItem', origin: 'snapshot', statement: { kind: 'rejectedItem', id: 'rej-other' } });
  });

  it('a record used by one item and outside another item’s value set is counted once in each', () => {
    const two = pkg(
      [
        'ppl 2',
        `library "test.account" version '0'`,
        'definitions {',
        `  codesystem "demo-cs": 'demo-cs'`,
        `  valueset "item-x": 'demo-vs/item-x' version '1'`,
        `  expansion "item-x" covers "demo-cs" codes { 'item-x' from "demo-cs" }`,
        `  valueset "item-y": 'demo-vs/item-y' version '1'`,
        `  expansion "item-y" covers "demo-cs" codes { 'item-y' from "demo-cs" }`,
        '}',
        'applicability "scope": true',
        evidence('qx'),
        evidence('qy').replace('concept in "item-x"', 'concept in "item-y"'),
        'define "px": "qx".value',
        'define "py": "qy".value',
        '',
      ].join('\n'),
    );
    const result = run([SUPPORTING], [], two);
    expect(result.recordAccounting.map((item) => [item.query, lines(item)])).toEqual([
      ['qx', ['s1/r1@1: used']],
      ['qy', ['s1/r1@1: set aside, code not in the value set']],
    ]);
  });

  it('the accounting changes no result: the outputs are those of the run without it', () => {
    const { recordAccounting, ...rest } = run([SUPPORTING, NONINF]);
    expect(recordAccounting).toHaveLength(1);
    expect(Object.keys(rest).sort()).toEqual(['experimental', 'findingAttributes', 'mode', 'notRun', 'outcome', 'outputs', 'packageId', 'query', 'queryEvidence', 'rejectedItems', 'scope', 'snapshot', 'trace']);
  });

  it('every reason has one printed text, and the reasons of R-FIX-3 are all there', () => {
    const texts = Object.values(ACCOUNT_REASONS);
    expect(new Set(texts).size).toBe(texts.length);
    for (const reason of ['wrong episode', 'wrong encounter', 'kind not admitted', 'source not declared', 'code not in the value set', 'amended', 'retracted', 'unauthorized amendment', 'indeterminate', 'settled by an answer', 'not the latest', 'not the first', 'too early', 'before the event', 'not from before this episode', 'entered in error', 'cancelled']) {
      expect(texts).toContain(reason);
    }
  });
});

describe('T12 over the trial scenarios', () => {
  const LIB = join(__dirname, '..', '..');
  const load = (path: string) => JSON.parse(readFileSync(join(LIB, path), 'utf8'));
  it.each([
    ['try/scenarios', 'try/programs/schematic.ppl'],
    ['try/gerd/scenarios', 'try/gerd/synthetic.ppl'],
  ])('%s', (folder, program) => {
    const compiled = compileText(readFileSync(join(LIB, program), 'utf8'), program);
    if (compiled.outcome !== 'Compiled') throw new Error('the trial program compiles');
    const scenarios = readdirSync(join(LIB, folder)).filter((name) => name.endsWith('.json'));
    expect(scenarios.length).toBeGreaterThan(3);
    for (const name of scenarios) {
      const { input } = scenarioInput(load(`${folder}/${name}`));
      const result = experimentalExecuteFromRawRecords(compiled.package, input);
      for (const item of result.recordAccounting) expect([name, t12Problems(input.revisions as unknown[], item)]).toEqual([name, []]);
    }
  });
});

describe('what the result leaves out (card P6.2a)', () => {
  const CLERK = { actor: 'clerk', permissions: [] };
  const withdrawals = (revisions: J[], retractions: J[]) => run(revisions, retractions).recordAccounting[0]!.withdrawals.map((w) => `${w.withdrawal.source}/${w.withdrawal.id}: ${w.outcome}${w.reason === null ? '' : ` (${w.reason})`}`);

  it('a withdrawal that is applied is listed with its record', () => {
    expect(withdrawals([SUPPORTING], [retract('x1', 'r1')])).toEqual(['s1/x1: removed']);
  });

  it('a refused withdrawal is shown: the record is kept and used, and the result says a withdrawal of it was refused', () => {
    // Made up: a clerk without permission tries to withdraw Ben's "no asthma" record.
    expect(evidenceOf([REFUTING], [retract('x1', 'r2', CLERK)])).toMatchObject({ status: 'Known', value: false });
    expect(account([REFUTING], [retract('x1', 'r2', CLERK)])).toEqual(['s1/r2@1: used']);
    expect(withdrawals([REFUTING], [retract('x1', 'r2', CLERK)])).toEqual(['s1/x1: refused (Unauthorized)']);
  });

  it('a withdrawal of a record that does not exist, and one from a source the item does not declare, are listed', () => {
    expect(withdrawals([SUPPORTING], [retract('x2', 'r99')])).toEqual(['s1/x2: noEffect (TargetKeyOutsideEnvelope)']);
    const elsewhere = { ...retract('x3', 'r1'), key: { source: 's9', localId: 'r1' } };
    expect(withdrawals([SUPPORTING], [elsewhere])).toEqual(['s9/x3: notRead (SourceNotDeclared)']);
    expect(account([SUPPORTING], [elsewhere])).toEqual(['s1/r1@1: used']);
  });

  it('every rejected item is in the result, also one stated for another snapshot, and it changes no output', () => {
    const s = snap() as unknown as { id: string };
    const items = [
      { id: 'rej-now', appliesTo: { snapshot: s.id }, reason: 'UnparseableItem', sources: ['s-elsewhere'] },
      { id: 'rej-then', appliesTo: { snapshot: 'snap-0' }, reason: 'UnparseableItem', sources: ['s-elsewhere'] },
    ];
    const input = (rejectedItems: J[]) => ({ ...CTX, revisions: [SUPPORTING] as JsonValue[], retractions: [], snapshot: { ...s, rejectedItems } as never });
    const result = experimentalExecuteFromRawRecords(PKG, input(items));
    expect(result.rejectedItems).toEqual([
      { id: 'rej-now', reason: 'UnparseableItem', current: true },
      { id: 'rej-then', reason: 'UnparseableItem', current: false },
    ]);
    expect(result.outputs).toEqual(experimentalExecuteFromRawRecords(PKG, input([])).outputs);
  });
});
