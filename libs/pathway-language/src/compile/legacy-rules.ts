// TEMPORARY P5.8: deleted when the stages read the typed rules themselves.
/**
 * EXPERIMENTAL, NONCLINICAL. The one adapter from the typed admissible rules of a compiled contract
 * (P2.5) to the JSON shapes that S3 and the contract digest still read. Nothing else may rebuild these
 * shapes. The bytes are fixed here, so no caller-visible value can change them.
 */
import type { JsonValue } from '../s1/types';
import type { ExplicitAssertionSettings } from './types';

const same = (field: 'episode' | 'encounter'): JsonValue => ({ eq: [{ field: ['c', field] }, { ref: `ctx.${field}` }] });

/** `episode: 'same'` is eq(c.episode, ctx.episode); `encounter: 'any'` is today's episode-only rule. */
export function legacyAdmissibleRules(admissible: ExplicitAssertionSettings['admissible']): { readonly episode: JsonValue; readonly encounter: JsonValue } {
  const { episode, encounter } = admissible;
  if (episode !== 'same') throw new Error(`invariant: episode rule ${JSON.stringify(episode)} has no engine form`);
  if (encounter !== 'same' && encounter !== 'any') throw new Error(`invariant: encounter rule ${JSON.stringify(encounter)} has no engine form`);
  return { episode: same('episode'), encounter: encounter === 'any' ? { anyInEpisode: true } : same('encounter') };
}
