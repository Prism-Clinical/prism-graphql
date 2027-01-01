// Kept (card P5.8): the identity digest of an evidence rule (card P4.3) is made of these two shapes, so they stay
// as they are for as long as the digest scheme keeps its name.
/**
 * EXPERIMENTAL, NONCLINICAL. The one adapter from the typed admissible rules of a compiled contract
 * (P2.5) to the JSON shapes that S3 and the contract digest still read. Nothing else may rebuild these
 * shapes. The bytes are fixed here, so no caller-visible value can change them.
 */
import type { IdValue } from '../identity/encode';
import { quote } from '../quote';
import type { ExplicitAssertionSettings } from './types';

// TEMPORARY (P5.8b): exported for the stage tests that still name these shapes; nothing else may use them.
export const SAME_EPISODE_RULE = { eq: [{ field: ['c', 'episode'] }, { ref: 'ctx.episode' }] } as const;
export const SAME_ENCOUNTER_RULE = { eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] } as const;
export const EPISODE_ONLY_ENCOUNTER_RULE = Object.freeze({ anyInEpisode: true } as const);

const same = (field: 'episode' | 'encounter'): IdValue => ({ eq: [{ field: ['c', field] }, { ref: `ctx.${field}` }] });

/** `episode: 'same'` is eq(c.episode, ctx.episode); `encounter: 'any'` is today's episode-only rule. */
export function legacyAdmissibleRules(admissible: ExplicitAssertionSettings['admissible']): { readonly episode: IdValue; readonly encounter: IdValue } {
  const { episode, encounter } = admissible;
  if (episode !== 'same') throw new Error(`invariant: episode rule ${quote(episode)} has no engine form`);
  if (encounter !== 'same' && encounter !== 'any') throw new Error(`invariant: encounter rule ${quote(encounter)} has no engine form`);
  return { episode: same('episode'), encounter: encounter === 'any' ? { anyInEpisode: true } : same('encounter') };
}
