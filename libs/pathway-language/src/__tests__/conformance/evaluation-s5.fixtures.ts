/**
 * EXPERIMENTAL, NONCLINICAL. Whole evaluations whose first cause comes from S5, the assertion of a record.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { absent, malformed } from '../../index';
import { acquired, coverage, input, needKey, record, type EvaluationFixture } from './model';
import { DEMO } from './queries';

export const EVALUATION_S5_FIXTURES: readonly EvaluationFixture[] = [
  {
    id: 'EA-004',
    contractCases: [4],
    title: 'Missing assertion field',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r3', '1', { assertion: absent })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r3@1'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r3@1', stage: 'S5', reason: 'FieldAbsent:assertion' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r3' }],
      },
      traceAssertions: [
        { fact: 'classification', ref: 's1/r3@1', value: 'Unclassified' },
        { fact: 'possibleClasses', ref: 's1/r3', value: ['Supporting', 'Refuting', 'NonInformative'] },
        { fact: 'material', ref: 's1/r3', value: true },
      ],
    },
  },
  {
    id: 'EA-074',
    contractCases: [74],
    title: 'Numeric malformed values equal under RFC 8785',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1', { assertion: malformed({ number: '1' }) }),
        record('s1', 'r1', '1', { assertion: malformed({ number: '1' }), provenance: acquired('a1', 's1:r1:1') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r1@1', stage: 'S5', reason: 'FieldMalformed:assertion' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [{ fact: 'occurrences', ref: 's1/r1@1', count: 2 }, { fact: 'classification', ref: 's1/r1@1', value: 'Unclassified' }],
    },
  },
];
