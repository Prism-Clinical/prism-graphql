/**
 * EXPERIMENTAL, NONCLINICAL. A limit as whole numbers of steps (card P6.32, VOCAB R-LIM-1, R-LIM-3, R-LIM-4 and
 * R-LIM-7). Only for a limit on a reading's `.quantity`. An interval that no value can meet is not refused.
 */
import type { LimitNode, QuantityNode } from '../text/tree';
import { stepsOf } from './steps';
import type { HeldIn } from './steps';

export type LimitEnd = {
  readonly comparison: '<' | '<=' | '>' | '>=';
  readonly steps: bigint;
  /** The nearest value on each side of this end (R-LIM-7). */
  readonly nearestFalse: bigint;
  readonly nearestTrue: bigint;
};
/** One end for a comparison. Two for an interval, the low end first. */
export type Limit = { readonly ends: readonly LimitEnd[] };
export type LimitRefused = { readonly refused: 'other-unit' | 'between-steps' | 'low-above-high'; readonly at: QuantityNode };

function endAt(comparison: LimitEnd['comparison'], steps: bigint): LimitEnd {
  switch (comparison) {
    case '<':
      return { comparison, steps, nearestFalse: steps, nearestTrue: steps - 1n };
    case '<=':
      return { comparison, steps, nearestFalse: steps + 1n, nearestTrue: steps };
    case '>':
      return { comparison, steps, nearestFalse: steps, nearestTrue: steps + 1n };
    case '>=':
      return { comparison, steps, nearestFalse: steps - 1n, nearestTrue: steps };
  }
}

/**
 * Throws for two things that no correct program holds: an operator that does not go with its value, such as `in` with
 * one quantity, and a number that cannot be held exactly, because it has too many digits (`readNumber`).
 */
export function limitInSteps({ operator, value }: Pick<LimitNode, 'operator' | 'value'>, held: HeldIn): Limit | LimitRefused {
  if (operator !== 'in' && value.kind === 'quantity') {
    const steps = stepsOf(value, held);
    return typeof steps === 'bigint' ? { ends: [endAt(operator, steps)] } : { refused: steps, at: value };
  }
  if (operator !== 'in' || value.kind !== 'interval') throw new Error(`'${operator}' does not go with one ${value.kind}.`);
  const low = stepsOf(value.low, held);
  if (typeof low !== 'bigint') return { refused: low, at: value.low };
  const high = stepsOf(value.high, held);
  if (typeof high !== 'bigint') return { refused: high, at: value.high };
  if (low > high) return { refused: 'low-above-high', at: value.high };
  return { ends: [endAt(value.lowClosed ? '>=' : '>', low), endAt(value.highClosed ? '<=' : '<', high)] };
}

/** True when the value is on the true side of every end. */
export function meets(steps: bigint, { ends }: Limit): boolean {
  return ends.every(({ comparison, nearestTrue }) => (comparison.startsWith('<') ? steps <= nearestTrue : steps >= nearestTrue));
}
