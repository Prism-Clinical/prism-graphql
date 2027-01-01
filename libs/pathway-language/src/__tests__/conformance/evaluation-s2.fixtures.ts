/**
 * EXPERIMENTAL, NONCLINICAL. Whole evaluations whose first cause comes from S2, the code of a record.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { absent, malformed, present } from '../../index';
import { code, coverage, input, needKey, record, type EvaluationFixture } from './model';
import { DEMO } from './queries';

export const EVALUATION_S2_FIXTURES: readonly EvaluationFixture[] = [
  {
    id: 'EA-013',
    contractCases: [13],
    title: 'Terminology information unavailable',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r10', '1', { concept: code('other-cs', 'item-x') })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Unavailable'], candidateEvidenceIds: ['s1/r10@1'] },
      decision: { value: 'Unknown', causes: ['Unavailable'] },
      causeAttribution: [{ cause: 'Unavailable', origin: 's1/r10@1', stage: 'S2', reason: 'TerminologyUnavailable' }],
      needs: { evidence: { key: needKey('d1'), causes: ['Unavailable'] }, deferred: null, obligations: [] },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r10@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-014',
    contractCases: [14],
    title: 'Malformed code',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r15', '1', { concept: present([{ system: present('demo-cs'), code: malformed({ number: '7' }) }]) })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r15@1'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r15@1', stage: 'S2', reason: 'CodeMalformed' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r15' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r15@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-093',
    contractCases: [93],
    title: 'Concept absent',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r93', '1', { concept: absent })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r93@1'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r93@1', stage: 'S2', reason: 'FieldAbsent:concept' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r93' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r93@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-094',
    contractCases: [94],
    title: 'Concept system absent',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r94', '1', { concept: present([{ system: absent, code: present('item-x') }]) })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r94@1'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r94@1', stage: 'S2', reason: 'FieldAbsent:concept.system' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r94' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r94@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-095',
    contractCases: [95],
    title: 'Concept code absent',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r95', '1', { concept: present([{ system: present('demo-cs'), code: absent }]) })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r95@1'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r95@1', stage: 'S2', reason: 'FieldAbsent:concept.code' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r95' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r95@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-096',
    contractCases: [96],
    title: 'Concept system null (malformed, not absent)',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r96', '1', { concept: present([{ system: malformed(null), code: present('item-x') }]) })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r96@1'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r96@1', stage: 'S2', reason: 'CodeMalformed' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r96' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r96@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-097',
    contractCases: [97],
    title: 'System absent and code malformed: both causes kept',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r97', '1', { concept: present([{ system: absent, code: malformed({ number: '7' }) }]) })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing', 'Invalid'], candidateEvidenceIds: ['s1/r97@1'] },
      decision: { value: 'Unknown', causes: ['Missing', 'Invalid'] },
      causeAttribution: [
        { cause: 'Missing', origin: 's1/r97@1', stage: 'S2', reason: 'FieldAbsent:concept.system' },
        { cause: 'Invalid', origin: 's1/r97@1', stage: 'S2', reason: 'CodeMalformed' },
      ],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing', 'Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r97' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r97@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-098a',
    contractCases: [98],
    title: 'Empty code',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r98', '1', { concept: code('demo-cs', '') })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r98@1'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r98@1', stage: 'S2', reason: 'CodeMalformed' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r98' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r98@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-098b',
    contractCases: [98],
    title: 'Empty system',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r98', '1', { concept: code('', 'item-x') })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r98@1'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r98@1', stage: 'S2', reason: 'CodeMalformed' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r98' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r98@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-099a',
    contractCases: [99],
    title: 'Whitespace-only code (ASCII spaces)',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r99', '1', { concept: code('demo-cs', '   ') })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r99@1'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r99@1', stage: 'S2', reason: 'CodeMalformed' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r99' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r99@1', value: 'Unresolved' }],
    },
  },
  {
    id: 'EA-099b',
    contractCases: [99],
    title: 'Whitespace-only code (U+00A0, U+2003)',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r99', '1', { concept: code('demo-cs', '  ') })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r99@1'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r99@1', stage: 'S2', reason: 'CodeMalformed' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r99' }],
      },
      traceAssertions: [{ fact: 'candidacy', ref: 's1/r99@1', value: 'Unresolved' }],
    },
  },
];
