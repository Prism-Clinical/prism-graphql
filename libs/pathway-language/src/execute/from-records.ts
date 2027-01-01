/**
 * EXPERIMENTAL, NONCLINICAL. The typed entry points (card P3.2, SPEC R-REC-1): the same programs and the same
 * outputs as the raw-record functions, over typed records that only `src/record/build.ts` can make.
 *
 * Until the stages read typed records themselves, the input goes through the temporary bridge in
 * `src/record/bridge.ts` to the raw-record functions, so a result here is exactly the raw-record result.
 */
import type { CompiledPackage, PreviewPackage } from '../compile/types';
import { rawInput, RecordBridgeError, type RecordInput } from '../record/bridge';
import { executeFromRawRecords, executePreviewFromRawRecords, type RawExecutionResult, type RawPreviewResult } from './raw';

const FIELDS = ['package', 'context', 'records', 'retractions', 'snapshot'];

function runtime<P>(input: RecordInput & { readonly package: P }): RecordInput {
  if (input === null || typeof input !== 'object') throw new RecordBridgeError('input must be an object');
  const extra = Object.keys(input).filter((name) => !FIELDS.includes(name));
  if (extra.length > 0) throw new RecordBridgeError(`unexpected input field(s) ${extra.join(', ')}; the typed entry point takes ${FIELDS.join(', ')}`);
  return input;
}

export function executeFromRecords(input: RecordInput & { readonly package: CompiledPackage }): RawExecutionResult {
  return executeFromRawRecords(input.package, rawInput(runtime(input)));
}

export function executePreviewFromRecords(input: RecordInput & { readonly package: PreviewPackage }): RawPreviewResult {
  return executePreviewFromRawRecords(input.package, rawInput(runtime(input)));
}
