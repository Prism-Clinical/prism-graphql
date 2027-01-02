import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { accountForUnread, ACCOUNT_REASONS, type ItemAccounting } from '../../account';
import { reasonText, SET_ASIDE_REASONS, STEP_REASONS, WITHDRAWAL_REASONS, withdrawalReasonText, type SetAsideReason, type WithdrawalReason } from '../../select';
import { accountLines } from '../../try/try-ppl';

/**
 * Card P6.6a, the check in two parts. By type: every reason has one text, and the accounting and the printed
 * output take it from `src/select/reasons.ts`. By search: the stages S4 to S6 name no reason that belongs to a
 * selection step, so a step's work cannot be done anywhere else.
 */
const SRC = join(__dirname, '..', '..');
const REASONS = Object.keys(SET_ASIDE_REASONS) as SetAsideReason[];
const WITHDRAWALS = Object.keys(WITHDRAWAL_REASONS) as WithdrawalReason[];
const record = { revision: { source: 's1', localId: 'r1', revision: '1' } };
const item = (more: Partial<ItemAccounting>): ItemAccounting => ({ ...accountForUnread('q', 0, 0), ...more });

describe('one list of reasons, and one text for each (P6.6a)', () => {
  it('holds every set-aside reason of R-FIX-3 and R-READ-5 with its text', () => {
    expect(REASONS.map(reasonText)).toEqual([
      'wrong episode', 'wrong encounter', 'kind not admitted', 'source not declared', 'code not in the value set', 'amended', 'retracted',
      'unauthorized amendment', 'indeterminate', 'settled by an answer', 'not the latest', 'not the first', 'too old', 'too early',
      'before the event', 'not from before this episode', 'entered in error', 'cancelled',
      'not a record of this type for this patient', 'invalid amendment', 'could not change the result', 'says no about only part of the list',
    ]);
  });

  it('no two reasons share a text, and no two withdrawal reasons of different meaning do', () => {
    expect(new Set(REASONS.map(reasonText)).size).toBe(REASONS.length);
    // Two names mean the same to a reader: no record of the item has the id the withdrawal names.
    expect(withdrawalReasonText('NoRecordOfThisItem')).toBe(withdrawalReasonText('TargetKeyOutsideEnvelope'));
    expect(new Set(WITHDRAWALS.map(withdrawalReasonText)).size).toBe(WITHDRAWALS.length - 1);
  });

  it('the accounting holds no table of its own: its list is this list', () => {
    expect(ACCOUNT_REASONS).toBe(SET_ASIDE_REASONS);
  });

  it.each(REASONS)('the printed output shows exactly the text of %s', (reason) => {
    expect(accountLines(item({ accounting: [{ record, copies: 1, status: 'setAside', reason }] }))).toEqual([`set aside, ${reasonText(reason)}: s1/r1@1`]);
  });

  it.each(WITHDRAWALS)('the printed output shows a withdrawal reason in plain words: %s', (reason) => {
    const printed = accountLines(item({ withdrawals: [{ withdrawal: { source: 's1', id: 'x1' }, outcome: 'refused', reason }] }));
    expect(printed).toEqual(['no record was sent', `withdrawal s1/x1: refused, and the record is kept (${withdrawalReasonText(reason)})`]);
    expect(printed.join('\n')).not.toContain(reason);
  });
});

describe('S4 to S6 name no reason of a selection step (P6.6a)', () => {
  const STEP_NAMES = Object.keys(STEP_REASONS);
  /** The step reasons a file names, as the type spells them, outside comments. */
  const named = (text: string): string[] => {
    const code = text.replace(/\/\*[^]*?\*\/|(^|\s)\/\/.*/g, '');
    return STEP_NAMES.filter((name) => new RegExp(`\\b${name}\\b`).test(code));
  };
  const files = ['s4', 's5', 's6'].flatMap((folder) => readdirSync(join(SRC, folder)).map((file) => join(folder, file)));

  it('the step reasons are the ones the card names, and the two of a record\'s status', () => {
    expect(STEP_NAMES.sort()).toEqual(['beforeTheEvent', 'cancelled', 'enteredInError', 'notTheFirst', 'notTheLatest', 'settledByAnswer', 'tooEarly', 'tooOld']);
  });

  it('the search reaches the three folders, and the tree is clean', () => {
    for (const file of ['s4/select.ts', 's5/criteria.ts', 's6/base.ts', 's6/causes.ts']) expect(files).toContain(file);
    expect(files.filter((file) => named(readFileSync(join(SRC, file), 'utf8')).length > 0)).toEqual([]);
  });

  it('a planted step reason fails the search, and a comment or a printed word does not', () => {
    for (const name of STEP_NAMES) expect(named(`if (older) return setAside(record, '${name}');`)).toEqual([name]);
    expect(named('// notTheLatest is given by the use step\n/* tooOld */\nconst text = "not the latest, too old, retracted";')).toEqual([]);
    expect(named("return setAside(record, 'retracted');")).toEqual([]);
  });
});
