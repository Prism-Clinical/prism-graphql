/**
 * EXPERIMENTAL, NONCLINICAL. What a care plan asks for (card P3.11d, EPIC R-EPIC-28, R-EPIC-29): the list of records
 * that a plan's author chose, and the test whether a record may be on it. With these a service requests and keeps
 * only what the plans ask for. Nothing here requests a record, and nothing here knows Epic.
 */
import { compiledKind } from './compile/registry';
import type { CompiledPackage } from './compile/types';
import type { Field, RecordCode } from './record/types';
import { codesOf } from './s1/payload';
import { compareCodePoints } from './s1/resolve';
import { judgeCodes } from './s2/identify';
import type { ValueSetExpansion } from './s2/types';

/** One source, one record type with its version (`name@version`), and one list of codes. */
export type Ask = { readonly source: string; readonly recordType: string; readonly valueSet: ValueSetExpansion };

/** Not a program that compiled. Never patient uncertainty. */
export class AsksConfigurationError extends Error {}

/** Every ask of a compiled program, each once, in a fixed order. A program with errors, or with something left undecided, is refused, as it is for a run. */
export function asksOf(compiled: CompiledPackage): readonly Ask[] {
  if (compiledKind(compiled) !== 'CompiledPackage') throw new AsksConfigurationError('Only a program that compiled, with nothing left undecided, says what it asks for.');
  const asks = compiled.declarations.flatMap((item): Ask[] => {
    // Every kind of item is named here, so a later kind does not compile until it says what it asks for.
    switch (item.kind) {
      case 'EvidenceQuery': {
        const { sources, recordType, valueSet } = item.contract;
        return sources.map((source) => ({ source, recordType, valueSet: compiled.valueSets[valueSet]! }));
      }
      case 'Predicate':
      case 'Finding':
      case 'Recommendation':
        return [];
      default:
        item satisfies never;
        throw new Error('invariant: a kind of item that does not say what it asks for');
    }
  });
  const order = (a: Ask, b: Ask): number => compareCodePoints(a.source, b.source) || compareCodePoints(a.recordType, b.recordType) || compareCodePoints(a.valueSet.id, b.valueSet.id);
  return asks.sort(order).filter((ask, index) => index === 0 || order(asks[index - 1]!, ask) !== 0);
}

/**
 * Whether a record may be what an ask is for. False only when it certainly is not: it is from another source, of
 * another type, or stage S2 would put its codes out of the list (`OutOfDomain`). A record with no code, an unreadable
 * one, or only codes that the list cannot judge may be what the plan asks for, so it is true.
 *
 * This looks at the codes alone, for a record that is the one version of itself and replaces no other (R-EPIC-10).
 * A record with `supersedes`, or one of several versions in a run, also says which version is current, so keep all
 * versions or none.
 */
export function mayAnswer(ask: Ask, recordType: string, source: string, codes: Field<readonly RecordCode[]>): boolean {
  return ask.source === source && ask.recordType === recordType && judgeCodes(codesOf(codes), ask.valueSet).candidacy !== 'OutOfDomain';
}
