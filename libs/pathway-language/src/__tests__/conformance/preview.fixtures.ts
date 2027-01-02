/**
 * EXPERIMENTAL, NONCLINICAL. The fixtures of a query with an undecided part, evaluated in preview.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { present } from '../../index';
import { coverage, input, record, type PreviewFixture } from './model';
import { WHOLE_CONTRACT_HOLE, CRITERION_HOLE } from './queries';

export const PREVIEW_FIXTURES: readonly PreviewFixture[] = [
  {
    id: 'EA-050',
    contractCases: [50],
    title: 'Whole-contract hole',
    kind: 'preview',
    query: WHOLE_CONTRACT_HOLE,
    input: input({ records: [record('s1', 'r1', '1')], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      outcome: 'PreviewOnly',
      markers: [{ output: 'p.demo', holes: ['H-EVIDENCE'] }, { output: 'q.demo', holes: ['H-EVIDENCE'] }],
      evidence: null,
      needs: { evidence: null, deferred: null, obligations: [] },
      publication: 'Blocked',
      traceAssertions: [{ fact: 'stagesRun', value: [] }],
    },
  },
  {
    id: 'EA-052a',
    contractCases: [52],
    title: 'Nested criterion hole with a refuting record',
    kind: 'preview',
    query: CRITERION_HOLE,
    input: input({ records: [record('s1', 'r2', '1', { assertion: present('Denied') })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      outcome: 'PreviewOnly',
      markers: [{ output: 'p.demo', holes: ['H-CRITERION'] }, { output: 'q.demo', holes: ['H-CRITERION'] }],
      evidence: null,
      needs: { evidence: null, deferred: null, obligations: [] },
      publication: 'Blocked',
      traceAssertions: [
        { fact: 'stagesRun', value: ['S1', 'S2', 'S3', 'S4', 'S5'] },
        { fact: 'keyResult', ref: 's1/r2', value: 'Current', current: 's1/r2@1' },
        { fact: 'admissibility', ref: 's1/r2@1', value: 'Admissible' },
        { fact: 'criterion', ref: 's1/r2@1', criterion: 'refutes', value: 'True' },
        { fact: 'criterion', ref: 's1/r2@1', criterion: 'establishes', value: 'Marker' },
      ],
    },
  },
  {
    id: 'EA-052b',
    contractCases: [52],
    title: 'Nested criterion hole with an empty snapshot',
    kind: 'preview',
    query: CRITERION_HOLE,
    input: input({ records: [], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      outcome: 'PreviewOnly',
      markers: [{ output: 'p.demo', holes: ['H-CRITERION'] }, { output: 'q.demo', holes: ['H-CRITERION'] }],
      evidence: null,
      needs: { evidence: null, deferred: null, obligations: [] },
      publication: 'Blocked',
      traceAssertions: [{ fact: 'stagesRun', value: ['S1', 'S2', 'S3', 'S4', 'S5'] }],
    },
  },
];
