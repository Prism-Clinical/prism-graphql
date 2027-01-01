/**
 * EXPERIMENTAL, NONCLINICAL. Card P3.2a: a field stated as unreadable is never read as an answer.
 *
 * The stages read what arrived in a malformed field. So a value that the field allows cannot be stated as
 * malformed: the builder refuses that one record, and the adapter gives it as a rejected item. Found by review:
 * before this card, "unreadable, text 'Denied'" was read as a denial.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { absent, buildRecord, buildRejectedItem, buildRetraction, buildSnapshot, compileText, experimentalExecuteFromRecords, malformed, present, RecordBuildError, type Field } from '../../index';
import { parseCases } from '../../case/parse';
import { patientInput } from '../../case/run';

const LIB = join(__dirname, '..', '..', '..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
const compiled = compileText(read('try/programs/schematic.ppl'), 'schematic.ppl');
if (compiled.outcome !== 'Compiled') throw new Error('the schematic program compiles');
const caseOf = (name: string) => patientInput(parseCases(read(`try/scenarios/${name}.pplcase`), name).tree!.cases[0]!)!;
const ESTABLISHED = caseOf('established');
const RECORD = ESTABLISHED.records[0]!;
const REFUSED = /is stated as malformed, and it holds a value that the field allows/;
const statusOf = (input: typeof ESTABLISHED) => (experimentalExecuteFromRecords({ package: compiled.package, ...input }).outputs['f.demo'] as { status: unknown }).status;

describe('the four cases of the review are refused, each for its one record', () => {
  const record = (change: { [name: string]: Field<unknown> }) => () => buildRecord({ ...RECORD, ...change } as never);
  it.each(['Denied', 'Affirmed'])("an answer stated as unreadable with the text '%s'", (word) => {
    expect(record({ assertion: malformed(word) })).toThrow(REFUSED);
    expect(record({ assertion: malformed(word) })).toThrow(RecordBuildError);
  });
  it('a code stated as unreadable: one code, a part of a code, and two codes', () => {
    const code = { members: { system: 'demo-cs', code: 'item-x' } };
    expect(record({ concept: malformed(code) })).toThrow(REFUSED);
    expect(record({ concept: malformed([code, code]) })).toThrow(REFUSED);
    expect(record({ concept: present([{ system: present('demo-cs'), code: malformed('item-x') }]) })).toThrow(REFUSED);
  });
  it("a correction whose author is stated as unreadable, and one whose corrected record is", () => {
    expect(record({ author: malformed({ members: { actor: 'u1', permissions: ['amend'] } }) })).toThrow(REFUSED);
    expect(record({ author: present({ actor: present('u1'), permissions: malformed(['amend']) }) })).toThrow(REFUSED);
    expect(record({ supersedes: malformed({ members: { source: 's1', localId: 'r1', revision: '1' } }) })).toThrow(REFUSED);
  });
  it('a withdrawal whose target, or whose author, is stated as unreadable', () => {
    const retraction = (change: { [name: string]: Field<unknown> }) => () =>
      buildRetraction({ id: 'x1', key: { source: 's1', localId: present('r1') }, target: absent, author: absent, provenance: absent, storedAt: absent, unrecognized: [], ...change } as never);
    expect(retraction({ target: malformed({ members: { source: 's1', localId: 'r1', revision: '1' } }) })).toThrow(REFUSED);
    expect(retraction({ author: malformed({ members: { actor: 'u1', permissions: ['amend'] } }) })).toThrow(REFUSED);
  });
});

describe('what stays as it was', () => {
  it('a value the field does not allow is still stated as malformed, and the answer is unknown', () => {
    for (const bad of [malformed('Maybe'), malformed({ number: '7' }), malformed(null)]) {
      const records = [buildRecord({ ...RECORD, assertion: bad } as never)];
      expect(statusOf({ ...ESTABLISHED, records })).toMatchObject({ value: 'Unknown' });
    }
  });
  it('a structure with a member the model does not know keeps its readable parts', () => {
    const records = [buildRecord({ ...RECORD, concept: malformed({ members: { system: 'demo-cs', code: 'item-x', display: 'X' } }) } as never)];
    expect(statusOf({ ...ESTABLISHED, records })).toEqual({ value: 'True' });
  });
});

describe("the adapter's way: the refused record is given as a rejected item", () => {
  it("the asthma answer 'Denied' that could not be trusted gives unknown, never no and never nothing on file", () => {
    // The record itself is refused, so it is not among the records.
    expect(() => buildRecord({ ...RECORD, assertion: malformed('Denied') } as never)).toThrow(REFUSED);
    const rejected = buildRejectedItem({
      id: 'rej-1',
      appliesTo: present('snap-1'),
      recordType: present('demo-model/DemoAssessment@0.1'),
      subject: present('P1'),
      sources: present(['s1']),
      reason: present('a field of s1/r1@1 could not be read'),
      unrecognized: [],
    } as never);
    const input = { ...ESTABLISHED, records: [], snapshot: buildSnapshot({ ...ESTABLISHED.snapshot, rejectedItems: [rejected] }) };
    const status = statusOf(input as never) as { value: string; causes: string[] };
    expect(status.value).toBe('Unknown');
    expect(status.causes).not.toEqual(['Missing']);
    // With no record and no rejected item the same patient has nothing on file.
    expect(statusOf({ ...ESTABLISHED, records: [] })).toEqual({ value: 'Unknown', causes: ['Missing'] });
  });
});
