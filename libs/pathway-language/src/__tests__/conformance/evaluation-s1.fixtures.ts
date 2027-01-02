/**
 * EXPERIMENTAL, NONCLINICAL. Whole evaluations whose first cause comes from S1, the history of a record.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { absent, malformed, present } from '../../index';
import { acquired, AMENDER, author, coverage, episodeNeedKey, failure, input, needKey, record, retraction, revision, type EvaluationFixture } from './model';
import { DEMO, EPISODE_ONLY } from './queries';

export const EVALUATION_S1_FIXTURES: readonly EvaluationFixture[] = [
  {
    id: 'EA-018',
    contractCases: [18],
    title: 'Correction authority missing',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '2', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: author('u2') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r1@1', 's1/r1@2'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r1', stage: 'S1', reason: 'CorrectionAuthorityMissing' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r1@1', 's1/r1@2'] },
        { fact: 'possibleClasses', ref: 's1/r1', value: ['Supporting', 'Refuting'] },
      ],
    },
  },
  {
    id: 'EA-019',
    contractCases: [19],
    title: 'Correction authority malformed',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '2', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: present({ actor: present('u2'), permissions: malformed('yes') }) }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r1@1', 's1/r1@2'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r1', stage: 'S1', reason: 'CorrectionAuthorityMalformed' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [{ fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Invalid'], possibleCurrent: ['s1/r1@1', 's1/r1@2'] }],
    },
  },
  {
    id: 'EA-026',
    contractCases: [26],
    title: 'Missing correction target',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r9', '2', { supersedes: revision('s1', 'r9', '1'), author: AMENDER })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r9@2'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r9', stage: 'S1', reason: 'CorrectionTargetAbsent' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r9' }],
      },
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r9', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r9@2', 'unknown'] },
        { fact: 'diagnostic', code: 'ContradictoryAttestation', ref: 'cell:s1' },
      ],
    },
  },
  {
    id: 'EA-027',
    contractCases: [27],
    title: 'Same RevisionRef, conflicting assertions',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r14', '1'), record('s1', 'r14', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r14:1') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: [
          's1/r14@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r14@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
        ],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r14', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r14' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r14@1',
          value: [
            's1/r14@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r14@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
          ],
        },
      ],
    },
  },
  {
    id: 'EA-028',
    contractCases: [28],
    title: 'Fork',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r12', '1'),
        record('s1', 'r12', '2a', { supersedes: revision('s1', 'r12', '1'), author: AMENDER }),
        record('s1', 'r12', '2b', { supersedes: revision('s1', 'r12', '1'), encounter: present('N0'), author: AMENDER }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Conflicting'], candidateEvidenceIds: ['s1/r12@2a', 's1/r12@2b'] },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r12', stage: 'S1', reason: 'Fork' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r12' }],
      },
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r12', value: 'UnresolvedRevision', causes: ['Conflicting'], possibleCurrent: ['s1/r12@2a', 's1/r12@2b'] },
        { fact: 'possibleClasses', ref: 's1/r12', value: ['Supporting', 'excluded'] },
      ],
    },
  },
  {
    id: 'EA-029',
    contractCases: [29],
    title: 'Self-supersession',
    kind: 'evaluation',
    query: DEMO,
    input: input({ records: [record('s1', 'r40', '1', { supersedes: revision('s1', 'r40', '1'), author: AMENDER })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r40@1'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r40', stage: 'S1', reason: 'SelfSupersession' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r40' }],
      },
      traceAssertions: [{ fact: 'keyResult', ref: 's1/r40', value: 'UnresolvedRevision', causes: ['Invalid'], possibleCurrent: ['s1/r40@1'] }],
    },
  },
  {
    id: 'EA-030',
    contractCases: [30],
    title: 'Correction cycle',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r41', '1'),
        record('s1', 'r41', '2', { supersedes: revision('s1', 'r41', '3'), assertion: present('Denied'), author: AMENDER }),
        record('s1', 'r41', '3', { supersedes: revision('s1', 'r41', '2'), author: AMENDER }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r41@1', 's1/r41@2', 's1/r41@3'] },
      decision: { value: 'Unknown', causes: ['Invalid'] },
      causeAttribution: [{ cause: 'Invalid', origin: 's1/r41', stage: 'S1', reason: 'Cycle' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r41' }],
      },
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r41', value: 'UnresolvedRevision', causes: ['Invalid'], possibleCurrent: ['s1/r41@1', 's1/r41@2', 's1/r41@3'] },
        { fact: 'possibleClasses', ref: 's1/r41', value: ['Supporting', 'Refuting'] },
      ],
    },
  },
  {
    id: 'EA-031',
    contractCases: [31],
    title: 'Retraction authority unresolved',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r42', '1')],
      retractions: [retraction('s1', 'x42', 'r42', revision('s1', 'r42', '1'), { author: author('u2') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r42@1'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r42', stage: 'S1', reason: 'RetractionAuthorityMissing' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r42' }],
      },
      traceAssertions: [{ fact: 'keyResult', ref: 's1/r42', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r42@1', 'excluded'] }],
    },
  },
  {
    id: 'EA-055a',
    contractCases: [55],
    title: 'Missing correction target with irrelevant P2 failure',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r9', '2', { supersedes: revision('s1', 'r9', '1'), author: AMENDER }), record('s1', 'r1', '1')],
      coverage: [coverage('cov-all', 'Complete')],
      failures: [failure('f1', 'Failed', { subject: present('P2'), sources: present(['s1']) })],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r1@1', 's1/r9@2'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r9', stage: 'S1', reason: 'CorrectionTargetAbsent' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r9' }],
      },
      traceAssertions: [{ fact: 'gap', ref: 'f1', relevant: false, provenBy: 'subject' }, { fact: 'material', ref: 's1/r9', value: true }, { fact: 'rule', value: 2 }],
    },
  },
  {
    id: 'EA-058',
    contractCases: [58],
    title: 'Correction identity undeterminable',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '2', { supersedes: present({ source: absent, localId: present('r1'), revision: present('1') }), assertion: present('Denied'), author: AMENDER }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r1@1', 's1/r1@2'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r1', stage: 'S1', reason: 'CorrectionRefIncomplete' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [{ fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r1@1', 's1/r1@2'] }],
    },
  },
  {
    id: 'EA-060',
    contractCases: [60],
    title: 'Same RevisionRef, payloads differ only in permissions',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '1', { author: author('u1', ['demo.permission.amend-record']), provenance: acquired('a1', 's1:r1:1') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: [
          's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r1@1#50c2e4352c4db1836de3838e0b691318745e269b24170e0f180832d638184434',
        ],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r1@1',
          value: [
            's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r1@1#50c2e4352c4db1836de3838e0b691318745e269b24170e0f180832d638184434',
          ],
        },
      ],
    },
  },
  {
    id: 'EA-062',
    contractCases: [62],
    title: 'Conflicting variants differing in subject',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r1', '1'), record('s1', 'r1', '1', { subject: present('P2'), provenance: acquired('a1', 's1:r1:1') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: ['s1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3'],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r1@1',
          value: [
            's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r1@1#dd46998b1f931385b3ae9f538d30eacd8bc9ac225d9ef46a4a27eb4b9e67cd78',
          ],
        },
        {
          fact: 'keyResult',
          ref: 's1/r1',
          value: 'UnresolvedRevision',
          causes: ['Conflicting'],
          possibleCurrent: ['s1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3', 'excluded'],
        },
        { fact: 'possibleClasses', ref: 's1/r1', value: ['Supporting', 'excluded'] },
      ],
    },
  },
  {
    id: 'EA-065',
    contractCases: [65],
    title: 'Subject undeterminable',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '2', { subject: absent, supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: AMENDER }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r1@1', 's1/r1@2'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r1', stage: 'S1', reason: 'EnvelopeFieldAbsent' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [{ fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r1@1', 's1/r1@2', 'excluded'] }],
    },
  },
  {
    id: 'EA-066',
    contractCases: [66],
    title: 'Conflicting retraction occurrences',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r1', '1')],
      retractions: [
        retraction('s1', 'x1', 'r1', revision('s1', 'r1', '1')),
        retraction('s1', 'x1', 'r1', revision('s1', 'r1', '1'), { author: author('u2', []), provenance: acquired('a1', 's1:x1') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Conflicting'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'RetractionConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [{ fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Conflicting'], possibleCurrent: ['s1/r1@1', 'excluded'] }],
    },
  },
  {
    id: 'EA-068',
    contractCases: [68],
    title: 'Absent versus null under one RevisionRef',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r1', '1', { assertion: absent }), record('s1', 'r1', '1', { assertion: malformed(null), provenance: acquired('a1', 's1:r1:1') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Missing', 'Conflicting', 'Invalid'],
        candidateEvidenceIds: [
          's1/r1@1#9c71813faa475fb777d6babf1012d2e77d391a2abcda3c8476e8ed69a89e6f29',
          's1/r1@1#a71591d091ff0abc6aa6e2b7261f0d05c73e2aa040a7ef3cb881bff3ce2bb30f',
        ],
      },
      decision: { value: 'Unknown', causes: ['Missing', 'Conflicting', 'Invalid'] },
      causeAttribution: [
        {
          cause: 'Missing',
          origin: 's1/r1@1#9c71813faa475fb777d6babf1012d2e77d391a2abcda3c8476e8ed69a89e6f29',
          stage: 'S5',
          reason: 'FieldAbsent:assertion',
        },
        { cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'PayloadConflict' },
        {
          cause: 'Invalid',
          origin: 's1/r1@1#a71591d091ff0abc6aa6e2b7261f0d05c73e2aa040a7ef3cb881bff3ce2bb30f',
          stage: 'S5',
          reason: 'FieldMalformed:assertion',
        },
      ],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing', 'Conflicting', 'Invalid'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r1@1',
          value: [
            's1/r1@1#9c71813faa475fb777d6babf1012d2e77d391a2abcda3c8476e8ed69a89e6f29',
            's1/r1@1#a71591d091ff0abc6aa6e2b7261f0d05c73e2aa040a7ef3cb881bff3ce2bb30f',
          ],
        },
      ],
    },
  },
  {
    id: 'EA-070',
    contractCases: [70],
    title: 'Three variants of one RevisionRef',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r14', '1'),
        record('s1', 'r14', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r14:1') }),
        record('s1', 'r14', '1', { assertion: present('Indeterminate'), provenance: acquired('a2', 's1:r14:1') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: [
          's1/r14@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r14@1#7d085de2a529b1f8b61bb538e58af553611c7f18418b51d1aa27d12617c5feb4',
          's1/r14@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
        ],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r14', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r14' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r14@1',
          value: [
            's1/r14@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r14@1#7d085de2a529b1f8b61bb538e58af553611c7f18418b51d1aa27d12617c5feb4',
            's1/r14@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
          ],
        },
      ],
    },
  },
  {
    id: 'EA-071',
    contractCases: [71],
    title: 'Three variants of one RevisionRef (permuted input)',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r14', '1', { assertion: present('Indeterminate'), provenance: acquired('a2', 's1:r14:1') }),
        record('s1', 'r14', '1'),
        record('s1', 'r14', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r14:1') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: [
          's1/r14@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r14@1#7d085de2a529b1f8b61bb538e58af553611c7f18418b51d1aa27d12617c5feb4',
          's1/r14@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
        ],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r14', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r14' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r14@1',
          value: [
            's1/r14@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r14@1#7d085de2a529b1f8b61bb538e58af553611c7f18418b51d1aa27d12617c5feb4',
            's1/r14@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
          ],
        },
      ],
    },
  },
  {
    id: 'EA-073',
    contractCases: [73],
    title: 'Conflict with an undeterminable correction',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r1:1') }),
        record('s1', 'r1', '2', { supersedes: revision('s1', 'r1', '1'), author: author('u2') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Missing', 'Conflicting'],
        candidateEvidenceIds: [
          's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r1@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
          's1/r1@2',
        ],
      },
      decision: { value: 'Unknown', causes: ['Missing', 'Conflicting'] },
      causeAttribution: [
        { cause: 'Missing', origin: 's1/r1', stage: 'S1', reason: 'CorrectionAuthorityMissing' },
        { cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'PayloadConflict' },
      ],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing', 'Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'keyResult',
          ref: 's1/r1',
          value: 'UnresolvedRevision',
          causes: ['Missing', 'Conflicting'],
          possibleCurrent: [
            's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r1@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
            's1/r1@2',
          ],
        },
      ],
    },
  },
  {
    id: 'EA-076',
    contractCases: [76],
    title: 'Before-state: conflicting payloads at revision 1',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r1', '1'), record('s1', 'r1', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r1:1') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: [
          's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r1@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
        ],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r1@1',
          value: [
            's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r1@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
          ],
        },
        {
          fact: 'keyResult',
          ref: 's1/r1',
          value: 'UnresolvedRevision',
          causes: ['Conflicting'],
          possibleCurrent: [
            's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r1@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
          ],
        },
      ],
    },
  },
  {
    id: 'EA-077',
    contractCases: [77],
    title: 'Conflict resolved, independent defect remains',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r1:1') }),
        record('s1', 'r1', '2', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
      ],
      retractions: [retraction('s1', 'x2', 'r1', revision('s1', 'r1', '2'), { author: author('u2') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r1@2'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r1', stage: 'S1', reason: 'RetractionAuthorityMissing' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r1@2', 'excluded'] },
        { fact: 'diagnostic', code: 'HistoricalDefect', ref: 's1/r1@1', cause: 'Conflicting', reason: 'PayloadConflict' },
      ],
    },
  },
  {
    id: 'EA-078',
    contractCases: [78],
    title: 'Later revision without supersedes does not resolve the conflict',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r1:1') }),
        record('s1', 'r1', '2'),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: [
          's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r1@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
          's1/r1@2',
        ],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'keyResult',
          ref: 's1/r1',
          value: 'UnresolvedRevision',
          causes: ['Conflicting'],
          possibleCurrent: [
            's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r1@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
            's1/r1@2',
          ],
        },
        { fact: 'possibleClasses', ref: 's1/r1', value: ['Supporting', 'Refuting'] },
      ],
    },
  },
  {
    id: 'EA-079',
    contractCases: [79],
    title: 'Correction of an ownership-conflicted revision stays undeterminable',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '1', { subject: present('P2'), provenance: acquired('a1', 's1:r1:1') }),
        record('s1', 'r1', '2', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: ['s1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3', 's1/r1@2'],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [
        { cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'CorrectionBoundaryUndeterminable' },
        { cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'PayloadConflict' },
      ],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r1@1',
          value: [
            's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r1@1#dd46998b1f931385b3ae9f538d30eacd8bc9ac225d9ef46a4a27eb4b9e67cd78',
          ],
        },
        {
          fact: 'keyResult',
          ref: 's1/r1',
          value: 'UnresolvedRevision',
          causes: ['Conflicting'],
          possibleCurrent: ['s1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3', 's1/r1@2', 'excluded'],
        },
      ],
    },
  },
  {
    id: 'EA-082',
    contractCases: [82],
    title: 'Fork with an unauthorized retraction',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '2a', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
        record('s1', 'r1', '2b', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: AMENDER }),
      ],
      retractions: [retraction('s1', 'x1', 'r1', revision('s1', 'r1', '2b'), { author: author('u2', []) })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Conflicting'], candidateEvidenceIds: ['s1/r1@2a', 's1/r1@2b'] },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'Fork' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        { fact: 'rejected', ref: 's1:x1', reason: 'Unauthorized' },
        { fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Conflicting'], possibleCurrent: ['s1/r1@2a', 's1/r1@2b'] },
      ],
    },
  },
  {
    id: 'EA-083',
    contractCases: [83],
    title: 'Fork with retraction authority missing',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '2a', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
        record('s1', 'r1', '2b', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: AMENDER }),
      ],
      retractions: [retraction('s1', 'x1', 'r1', revision('s1', 'r1', '2b'), { author: author('u2') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing', 'Conflicting'], candidateEvidenceIds: ['s1/r1@2a', 's1/r1@2b'] },
      decision: { value: 'Unknown', causes: ['Missing', 'Conflicting'] },
      causeAttribution: [
        { cause: 'Missing', origin: 's1/r1', stage: 'S1', reason: 'RetractionAuthorityMissing' },
        { cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'Fork' },
      ],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing', 'Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'keyResult',
          ref: 's1/r1',
          value: 'UnresolvedRevision',
          causes: ['Missing', 'Conflicting'],
          possibleCurrent: ['s1/r1@2a', 's1/r1@2b', 'excluded'],
        },
      ],
    },
  },
  {
    id: 'EA-084',
    contractCases: [84],
    title: 'Before-state: fork with Affirmed and Denied branches',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '2a', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
        record('s1', 'r1', '2b', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: AMENDER }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Conflicting'], candidateEvidenceIds: ['s1/r1@2a', 's1/r1@2b'] },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'Fork' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Conflicting'], possibleCurrent: ['s1/r1@2a', 's1/r1@2b'] },
        { fact: 'possibleClasses', ref: 's1/r1', value: ['Supporting', 'Refuting'] },
      ],
    },
  },
  {
    id: 'EA-085',
    contractCases: [85],
    title: 'Retracted correction with unknown authority',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '2', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: author('u2') }),
      ],
      retractions: [retraction('s1', 'x2', 'r1', revision('s1', 'r1', '2'))],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r1@1'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r1', stage: 'S1', reason: 'CorrectionAuthorityMissing' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r1@1', 'excluded'] },
        { fact: 'possibleClasses', ref: 's1/r1', value: ['Supporting', 'excluded'] },
      ],
    },
  },
  {
    id: 'EA-088',
    contractCases: [88],
    title: 'Conflicted revision superseded by two authorized corrections (fork fallback)',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r1:1') }),
        record('s1', 'r1', '2a', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
        record('s1', 'r1', '2b', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: AMENDER }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Conflicting'], candidateEvidenceIds: ['s1/r1@2a', 's1/r1@2b'] },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'Fork' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r1@1',
          value: [
            's1/r1@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r1@1#e426b54e92848c1f2de99789ce2f8d6125bfea9755dc40b1eb1146cc7e5811ab',
          ],
        },
        { fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Conflicting'], possibleCurrent: ['s1/r1@2a', 's1/r1@2b'] },
        { fact: 'diagnostic', code: 'HistoricalDefect', ref: 's1/r1@1', cause: 'Conflicting', reason: 'PayloadConflict' },
        { fact: 'possibleClasses', ref: 's1/r1', value: ['Supporting', 'Refuting'] },
      ],
    },
  },
  {
    id: 'EA-091',
    contractCases: [91],
    title: 'Fork fallback with an unauthorized retraction',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r1:1') }),
        record('s1', 'r1', '2a', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
        record('s1', 'r1', '2b', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: AMENDER }),
      ],
      retractions: [retraction('s1', 'x1', 'r1', revision('s1', 'r1', '2b'), { author: author('u2', []) })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Conflicting'], candidateEvidenceIds: ['s1/r1@2a', 's1/r1@2b'] },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r1', stage: 'S1', reason: 'Fork' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        { fact: 'rejected', ref: 's1:x1', reason: 'Unauthorized' },
        { fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Conflicting'], possibleCurrent: ['s1/r1@2a', 's1/r1@2b'] },
        { fact: 'diagnostic', code: 'HistoricalDefect', ref: 's1/r1@1', cause: 'Conflicting', reason: 'PayloadConflict' },
      ],
    },
  },
  {
    id: 'EA-092',
    contractCases: [92],
    title: 'Fork fallback not applied: retraction authority missing remains active',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r1', '1', { assertion: present('Denied'), provenance: acquired('a1', 's1:r1:1') }),
        record('s1', 'r1', '2a', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
        record('s1', 'r1', '2b', { supersedes: revision('s1', 'r1', '1'), assertion: present('Denied'), author: AMENDER }),
      ],
      retractions: [retraction('s1', 'x1', 'r1', revision('s1', 'r1', '2b'), { author: author('u2') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r1@2a', 's1/r1@2b'] },
      decision: { value: 'Unknown', causes: ['Missing'] },
      causeAttribution: [{ cause: 'Missing', origin: 's1/r1', stage: 'S1', reason: 'RetractionAuthorityMissing' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Missing'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r1' }],
      },
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r1', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r1@2a', 's1/r1@2b', 'excluded'] },
        { fact: 'diagnostic', code: 'HistoricalDefect', ref: 's1/r1@1', cause: 'Conflicting', reason: 'PayloadConflict' },
      ],
    },
  },
  {
    id: 'EA-104',
    contractCases: [104],
    title: 'Payload variants that differ only in encounter',
    kind: 'evaluation',
    query: DEMO,
    input: input({
      records: [record('s1', 'r104', '1'), record('s1', 'r104', '1', { encounter: present('N0'), provenance: acquired('a1', 's1:r104:1') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: [
          's1/r104@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r104@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d',
        ],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r104', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: needKey('d1'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: needKey('d1'), record: 's1/r104' }],
      },
      traceAssertions: [
        {
          fact: 'keyResult',
          ref: 's1/r104',
          value: 'UnresolvedRevision',
          causes: ['Conflicting'],
          possibleCurrent: [
            's1/r104@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r104@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d',
          ],
        },
        {
          fact: 'variants',
          ref: 's1/r104@1',
          value: [
            's1/r104@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r104@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d',
          ],
        },
        { fact: 'encounterScope', ref: 's1/r104@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d', value: 'DoesNotMatch' },
        { fact: 'encounterScope', ref: 's1/r104@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3', value: 'Matches' },
        { fact: 'possibleClasses', ref: 's1/r104', value: ['Supporting', 'excluded'] },
      ],
    },
  },
  {
    id: 'EA-160',
    contractCases: [160],
    title: 'Episode-only analogue of EA-104: payload variants that differ only in encounter',
    kind: 'evaluation',
    query: EPISODE_ONLY,
    input: input({
      records: [record('s1', 'r104', '1'), record('s1', 'r104', '1', { encounter: present('N0'), provenance: acquired('a1', 's1:r104:1') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      evidence: {
        status: 'Unresolved',
        causes: ['Conflicting'],
        candidateEvidenceIds: [
          's1/r104@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          's1/r104@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d',
        ],
      },
      decision: { value: 'Unknown', causes: ['Conflicting'] },
      causeAttribution: [{ cause: 'Conflicting', origin: 's1/r104', stage: 'S1', reason: 'PayloadConflict' }],
      needs: {
        evidence: { key: episodeNeedKey('d-eo'), causes: ['Conflicting'] },
        deferred: null,
        obligations: [{ kind: 'CorrectRecord', needKey: episodeNeedKey('d-eo'), record: 's1/r104' }],
      },
      traceAssertions: [
        {
          fact: 'keyResult',
          ref: 's1/r104',
          value: 'UnresolvedRevision',
          causes: ['Conflicting'],
          possibleCurrent: [
            's1/r104@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r104@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d',
          ],
        },
        {
          fact: 'variants',
          ref: 's1/r104@1',
          value: [
            's1/r104@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r104@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d',
          ],
        },
        { fact: 'encounterScope', ref: 's1/r104@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d', value: 'NotConsulted' },
        { fact: 'encounterScope', ref: 's1/r104@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3', value: 'NotConsulted' },
        { fact: 'possibleClasses', ref: 's1/r104', value: ['Supporting'] },
        { fact: 'material', ref: 's1/r104', value: true },
        { fact: 'rule', value: 5 },
      ],
    },
  },
];
