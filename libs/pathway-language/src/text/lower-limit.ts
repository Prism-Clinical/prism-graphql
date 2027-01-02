import type { LimitContract, ReadingContract } from '../compile/types';
import { readNumber } from '../number';
import { quote } from '../quote';
import { limitInSteps } from '../reading/limit';
import type { Amount, UnitText } from '../reading/steps';
import { locationOf } from './lower-conditions';
import { notAvailableYet } from './not-available';
import type { Report } from './text';
import type { LimitNode } from './tree';

const shownUnit = ({ value, quoted }: UnitText): string => (quoted ? quote(value, "'") : value);
const shown = ({ value, unit }: Amount): string => (unit === null ? value : `${value} ${shownUnit(unit)}`);

/**
 * One limit on a reading's `.quantity` as whole numbers of the reading's steps (card P6.41; R-LIM-1, R-LIM-3, R-LIM-4,
 * R-LIM-7). It returns null when the limit cannot be compiled: the error is reported here, unless the parser,
 * `resolveNames` or `lowerReading` has reported it. It never throws for a tree of the parser, also one with an error.
 */
export function lowerLimit(node: LimitNode, readings: ReadonlyMap<string, ReadingContract>, report: Report = () => undefined): LimitContract | null {
  const { name, value } = node;
  if (node.reads === 'elapsed') {
    report('NOT_AVAILABLE_YET', node.span, notAvailableYet('limit'));
    return null;
  }
  const held = name.from === undefined ? readings.get(name.value)?.held : undefined;
  if (held === undefined) return null;

  const amounts = value.kind === 'interval' ? [value.low, value.high] : [value];
  // The parser has reported both of these.
  if (amounts.some((amount) => amount.unit === null || readNumber(amount.value).state !== 'exact')) return null;

  const limit = limitInSteps(node, held);
  if ('refused' in limit) {
    const { refused, at } = limit;
    const reading = `"${name.value}" is held in ${shownUnit(held.unit)} with a step of ${shown(held.step)}`;
    if (refused === 'other-unit') {
      report('UNIT_MISMATCH', at.unit!.span, `The unit ${shownUnit(at.unit!)} does not fit: ${reading}. Only days and weeks are converted.`);
    } else if (refused === 'between-steps') {
      report('UNIT_MISMATCH', at.span, `${shown(at)} is not a whole number of steps: ${reading}.`);
    } else {
      report('SYNTAX_ERROR', value.span, `The low end of this interval, ${shown(amounts[0]!)}, is above its high end, ${shown(at)}.`);
    }
    return null;
  }
  return {
    reading: name.value,
    ends: limit.ends.map(({ comparison, steps, nearestFalse, nearestTrue }, i) => {
      const { value: number, unit, span } = amounts[i]!;
      return {
        comparison,
        written: { value: number, unit: { value: unit!.value, quoted: unit!.quoted } },
        steps: String(steps),
        nearestFalse: String(nearestFalse),
        nearestTrue: String(nearestTrue),
        location: locationOf(span),
      };
    }),
    location: locationOf(node.span),
  };
}
