/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.40: what an allergy list says about one drug (VOCAB R-ALG-3; FLEX R-FLEX-10).
 * "Not known" never becomes "clear". Nothing calls this yet (card P6.63 does).
 */
import type { Field } from '../record/types';

/** `listed`: its substance is on the plan's list. `unreadable`: its substance can't be read. */
export type AllergyEntry = {
  readonly about: 'listed' | 'none-known' | 'another' | 'unreadable';
  readonly clinicalStatus: Field<string>;
  readonly verificationStatus: Field<string>;
};
export type EntryWas = 'stops' | 'clears' | 'set-aside' | 'another' | 'Missing' | 'Invalid';
export type AllergyCause = 'Conflicting' | 'InsufficientEvidence' | 'Invalid' | 'Missing';
/** `entries` says what each entry was, in the order given. `causes` are in alphabetical order. */
export type AllergyCheck = { readonly entries: readonly EntryWas[] } & (
  | { readonly state: 'stopped' }
  | { readonly state: 'clear' }
  | { readonly state: 'unknown'; readonly causes: readonly AllergyCause[] }
);

function entryWas({ about, clinicalStatus: clinical, verificationStatus: verification }: AllergyEntry): EntryWas {
  if (about === 'another') return 'another';
  // Either field is enough to set the entry aside, whatever the other one is.
  if (clinical.state === 'present' && clinical.value !== 'active') return 'set-aside';
  if (verification.state === 'present' && verification.value === 'refuted') return 'set-aside';
  if (about === 'unreadable' || clinical.state === 'malformed' || verification.state === 'malformed') return 'Invalid';
  if (clinical.state === 'absent') return 'Missing';
  if (about === 'listed') return 'stops';
  return verification.state === 'absent' ? 'Missing' : 'clears';
}

export function checkAllergy(entries: readonly AllergyEntry[], readComplete: boolean): AllergyCheck {
  const was = entries.map(entryWas);
  const stops = was.includes('stops');
  const clears = was.includes('clears');
  // One active allergy is enough, also beside an entry in doubt or an incomplete read.
  if (stops && !clears) return { entries: was, state: 'stopped' };

  const causes: AllergyCause[] = [];
  if (stops) causes.push('Conflicting');
  if (!readComplete) causes.push('InsufficientEvidence');
  if (was.includes('Invalid')) causes.push('Invalid');
  if (was.includes('Missing')) causes.push('Missing');
  if (causes.length > 0) return { entries: was, state: 'unknown', causes };
  return clears ? { entries: was, state: 'clear' } : { entries: was, state: 'unknown', causes: ['Missing'] };
}
