/**
 * EXPERIMENTAL, NONCLINICAL. The fixtures of a query that must not compile. They have no records; `fixtures.test.ts` compiles them.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { type CompilationFixture } from './model';
import { CROSS_ENUM, NOT_A_BOOLEAN } from './queries';

export const COMPILATION_FIXTURES: readonly CompilationFixture[] = [
  {
    id: 'EA-051a',
    contractCases: [51],
    title: 'Cross-enum equality in establishes',
    kind: 'compilation',
    query: CROSS_ENUM,
    input: null,
    expected: { outcome: 'CompileFailure', diagnostics: ['UNDEFINED_REFERENCE'], preview: null, needs: null },
  },
  {
    id: 'EA-051b',
    contractCases: [51],
    title: 'Predicate references a non-Evidence<Boolean> value',
    kind: 'compilation',
    query: NOT_A_BOOLEAN,
    input: null,
    expected: { outcome: 'CompileFailure', diagnostics: ['TYPE_MISMATCH'], preview: null, needs: null },
  },
];
