/**
 * EXPERIMENTAL, NONCLINICAL. Whole evaluations whose causes come only from coverage, failures and rejected items.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { absent, present } from '../../index';
import { coverage, failure, input, needKey, record, type EvaluationFixture } from './model';
import { DEMO } from './queries';

export const EVALUATION_GAPS_FIXTURES: readonly EvaluationFixture[] = [
  {
    id: 'EA-035',
    contractCases: [35],
    title: 'Complete and Incomplete for the same source',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r1', '1')],
      coverage: [
        coverage('covA', 'Complete', { sources: present(['s1']) }),
        coverage('covB', 'Complete', { sources: present(['s2']) }),
        coverage('covC', 'Incomplete', { sources: present(['s2']) }),
      ],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['InsufficientEvidence'] },
      causeAttribution: [{ cause: 'InsufficientEvidence', origin: 'cell:s2', stage: 'coverage', reason: 'CellIncomplete' }],
      needs: { evidence: { key: needKey('d1'), causes: ['InsufficientEvidence'] }, deferred: null, obligations: [] },
      traceAssertions: [
        { fact: 'cell', source: 's1', value: 'Complete' },
        { fact: 'cell', source: 's2', value: 'Incomplete' },
        { fact: 'diagnostic', code: 'ContradictoryAttestation', ref: 'cell:s2' },
        { fact: 'rule', value: 4 },
      ],
    },
  },
  {
    id: 'EA-036',
    contractCases: [36],
    title: 'Broad Complete plus narrower Incomplete',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r1', '1')], coverage: [coverage('covA', 'Complete'), coverage('covB', 'Incomplete', { sources: present(['s2']) })] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['InsufficientEvidence'] },
      causeAttribution: [{ cause: 'InsufficientEvidence', origin: 'cell:s2', stage: 'coverage', reason: 'CellIncomplete' }],
      needs: { evidence: { key: needKey('d1'), causes: ['InsufficientEvidence'] }, deferred: null, obligations: [] },
      traceAssertions: [
        { fact: 'cell', source: 's1', value: 'Complete' },
        { fact: 'cell', source: 's2', value: 'Incomplete' },
        { fact: 'diagnostic', code: 'ContradictoryAttestation', ref: 'cell:s2' },
      ],
    },
  },
  {
    id: 'EA-037',
    contractCases: [37],
    title: 'Complete and Unknown for the same source (negative)',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r2', '1', { assertion: present('Denied') })],
      coverage: [coverage('covA', 'Complete'), coverage('covB', 'Unknown', { sources: present(['s2']) })],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r2@1'] },
      decision: { value: 'Unknown', causes: ['InsufficientEvidence'] },
      causeAttribution: [{ cause: 'InsufficientEvidence', origin: 'cell:s2', stage: 'coverage', reason: 'CellUnknown' }],
      needs: { evidence: { key: needKey('d1'), causes: ['InsufficientEvidence'] }, deferred: null, obligations: [] },
      traceAssertions: [
        { fact: 'cell', source: 's2', value: 'Unknown' },
        { fact: 'diagnostic', code: 'ContradictoryAttestation', ref: 'cell:s2' },
        { fact: 'rule', value: 4 },
      ],
    },
  },
  {
    id: 'EA-038',
    contractCases: [38],
    title: 'Narrower Complete plus broad Unknown',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r1', '1')], coverage: [coverage('covA', 'Complete', { sources: present(['s1']) }), coverage('covB', 'Unknown')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['InsufficientEvidence'] },
      causeAttribution: [
        { cause: 'InsufficientEvidence', origin: 'cell:s1', stage: 'coverage', reason: 'CellUnknown' },
        { cause: 'InsufficientEvidence', origin: 'cell:s2', stage: 'coverage', reason: 'CellUnknown' },
      ],
      needs: { evidence: { key: needKey('d1'), causes: ['InsufficientEvidence'] }, deferred: null, obligations: [] },
      traceAssertions: [
        { fact: 'cell', source: 's1', value: 'Unknown' },
        { fact: 'cell', source: 's2', value: 'Unknown' },
        { fact: 'diagnostic', code: 'ContradictoryAttestation', ref: 'cell:s1' },
      ],
    },
  },
  {
    id: 'EA-039',
    contractCases: [39],
    title: 'Absent coverage for a declared source (negative)',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r2', '1', { assertion: present('Denied') })], coverage: [coverage('covA', 'Complete', { sources: present(['s1']) })] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r2@1'] },
      decision: { value: 'Unknown', causes: ['InsufficientEvidence'] },
      causeAttribution: [{ cause: 'InsufficientEvidence', origin: 'cell:s2', stage: 'coverage', reason: 'CellAbsent' }],
      needs: { evidence: { key: needKey('d1'), causes: ['InsufficientEvidence'] }, deferred: null, obligations: [] },
      traceAssertions: [{ fact: 'cell', source: 's2', value: 'Absent' }],
    },
  },
  {
    id: 'EA-040',
    contractCases: [40],
    title: 'Complete statement with unstated subject',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r1', '1')], coverage: [coverage('covA', 'Complete', { subject: absent })] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['InsufficientEvidence'] },
      causeAttribution: [
        { cause: 'InsufficientEvidence', origin: 'cell:s1', stage: 'coverage', reason: 'CellAbsent' },
        { cause: 'InsufficientEvidence', origin: 'cell:s2', stage: 'coverage', reason: 'CellAbsent' },
      ],
      needs: { evidence: { key: needKey('d1'), causes: ['InsufficientEvidence'] }, deferred: null, obligations: [] },
      traceAssertions: [
        { fact: 'cell', source: 's1', value: 'Absent' },
        { fact: 'cell', source: 's2', value: 'Absent' },
        { fact: 'diagnostic', code: 'InsufficientlyScopedStatement', ref: 'covA' },
      ],
    },
  },
  {
    id: 'EA-041',
    contractCases: [41],
    title: 'Failure alongside Complete coverage',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r1', '1')],
      coverage: [coverage('cov-all', 'Complete')],
      failures: [failure('f1', 'Failed', { sources: present(['s2']) })],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Unavailable'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['Unavailable'] },
      causeAttribution: [{ cause: 'Unavailable', origin: 'f1', stage: 'gap', reason: 'AcquisitionFailed' }],
      needs: { evidence: { key: needKey('d1'), causes: ['Unavailable'] }, deferred: null, obligations: [] },
      traceAssertions: [{ fact: 'cell', source: 's2', value: 'Complete' }, { fact: 'gap', ref: 'f1', relevant: true }, { fact: 'rule', value: 4 }],
    },
  },
  {
    id: 'EA-042',
    contractCases: [42],
    title: 'Negative with relevant failure',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r2', '1', { assertion: present('Denied') })],
      coverage: [coverage('cov-all', 'Complete')],
      failures: [failure('f1', 'Failed', { sources: present(['s2']) })],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Unavailable'], candidateEvidenceIds: ['s1/r2@1'] },
      decision: { value: 'Unknown', causes: ['Unavailable'] },
      causeAttribution: [{ cause: 'Unavailable', origin: 'f1', stage: 'gap', reason: 'AcquisitionFailed' }],
      needs: { evidence: { key: needKey('d1'), causes: ['Unavailable'] }, deferred: null, obligations: [] },
      traceAssertions: [{ fact: 'gap', ref: 'f1', relevant: true }, { fact: 'rule', value: 4 }],
    },
  },
  {
    id: 'EA-044',
    contractCases: [44],
    title: 'Coverage statement for a non-current snapshot',
    kind: 'evaluation',
    query: DEMO,
    input: input({ snapshot: 'snap-2', records: [record('s1', 'r1', '1')], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['InsufficientEvidence'] },
      causeAttribution: [
        { cause: 'InsufficientEvidence', origin: 'cell:s1', stage: 'coverage', reason: 'CellAbsent' },
        { cause: 'InsufficientEvidence', origin: 'cell:s2', stage: 'coverage', reason: 'CellAbsent' },
      ],
      needs: { evidence: { key: needKey('d1'), causes: ['InsufficientEvidence'] }, deferred: null, obligations: [] },
      traceAssertions: [{ fact: 'notCurrent', ref: 'cov-all' }, { fact: 'cell', source: 's1', value: 'Absent' }, { fact: 'cell', source: 's2', value: 'Absent' }],
    },
  },
  {
    id: 'EA-048',
    contractCases: [48],
    title: 'Failure narrowed to another value set',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r1', '1')],
      coverage: [coverage('cov-all', 'Complete')],
      failures: [failure('f1', 'Failed', { sources: present(['s1']), valueSet: present('demo-vs/item-y@1') })],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Unavailable'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['Unavailable'] },
      causeAttribution: [{ cause: 'Unavailable', origin: 'f1', stage: 'gap', reason: 'AcquisitionFailed' }],
      needs: { evidence: { key: needKey('d1'), causes: ['Unavailable'] }, deferred: null, obligations: [] },
      traceAssertions: [{ fact: 'gap', ref: 'f1', relevant: true }],
    },
  },
  {
    id: 'EA-049',
    contractCases: [49],
    title: 'Failure with unstated subject',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r1', '1')],
      coverage: [coverage('cov-all', 'Complete')],
      failures: [failure('f1', 'Failed', { subject: absent, sources: present(['s1']) })],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Unavailable'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['Unavailable'] },
      causeAttribution: [{ cause: 'Unavailable', origin: 'f1', stage: 'gap', reason: 'AcquisitionFailed' }],
      needs: { evidence: { key: needKey('d1'), causes: ['Unavailable'] }, deferred: null, obligations: [] },
      traceAssertions: [{ fact: 'gap', ref: 'f1', relevant: true }],
    },
  },
];
