/**
 * EXPERIMENTAL, NONCLINICAL. The fixtures that state facts of stages S1 to S3: history, candidates and admissibility.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { absent, malformed, present } from '../../index';
import { acquired, author, coverage, input, record, revision, type StageFixture } from './model';
import { DEMO, CLINICIAN_ONLY } from './queries';

export const S1_TO_S3_FIXTURES: readonly StageFixture[] = [
  {
    id: 'EA-119',
    contractCases: [119],
    title: 'Encounter mismatch beside an absent episode',
    kind: 'stage',
    query: DEMO,
    input: input({ records: [record('s1', 'r119', '1', { episode: absent, encounter: present('N0') })], coverage: [coverage('cov-all', 'Complete')] }),
    expected: {
      stages: ['S1', 'S2', 'S3'],
      traceAssertions: [
        { fact: 'encounterScope', ref: 's1/r119@1', value: 'DoesNotMatch' },
        { fact: 'episodeScope', ref: 's1/r119@1', value: 'Unresolved', causes: ['Missing'] },
        { fact: 'assertionKindScope', ref: 's1/r119@1', value: 'Matches' },
        { fact: 'admissibility', ref: 's1/r119@1', value: 'Inadmissible', reasons: ['OtherEncounter'], causes: ['Missing'] },
      ],
    },
  },
  {
    id: 'EA-120',
    contractCases: [120],
    title: 'Every admissibility rule mismatches',
    kind: 'stage',
    query: CLINICIAN_ONLY,
    input: input({
      records: [record('s1', 'r120', '1', { episode: present('E0'), encounter: present('N0'), assertionKind: present('PatientReport') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3'],
      traceAssertions: [
        { fact: 'encounterScope', ref: 's1/r120@1', value: 'DoesNotMatch' },
        { fact: 'episodeScope', ref: 's1/r120@1', value: 'DoesNotMatch' },
        { fact: 'assertionKindScope', ref: 's1/r120@1', value: 'DoesNotMatch' },
        {
          fact: 'admissibility',
          ref: 's1/r120@1',
          value: 'Inadmissible',
          reasons: ['AssertionKindNotAllowed', 'OtherEncounter', 'OtherEpisode'],
          causes: [],
        },
      ],
    },
  },
  {
    id: 'EA-121',
    contractCases: [121],
    title: 'Episode mismatch beside malformed encounter and assertion kind',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r121', '1', { episode: present('E0'), encounter: malformed({ number: '7' }), assertionKind: malformed('x') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3'],
      traceAssertions: [
        { fact: 'encounterScope', ref: 's1/r121@1', value: 'Unresolved', causes: ['Invalid'] },
        { fact: 'episodeScope', ref: 's1/r121@1', value: 'DoesNotMatch' },
        { fact: 'assertionKindScope', ref: 's1/r121@1', value: 'Unresolved', causes: ['Invalid'] },
        { fact: 'admissibility', ref: 's1/r121@1', value: 'Inadmissible', reasons: ['OtherEpisode'], causes: ['Invalid'] },
      ],
    },
  },
  {
    id: 'EA-122',
    contractCases: [122],
    title: 'Several unresolved rules, no mismatch',
    kind: 'stage',
    query: DEMO,
    input: input({
      episode: { unknown: ['Conflicting'] },
      records: [record('s1', 'r122', '1', { encounter: absent, assertionKind: malformed(null) })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3'],
      traceAssertions: [
        { fact: 'encounterScope', ref: 's1/r122@1', value: 'Unresolved', causes: ['Missing'] },
        { fact: 'episodeScope', ref: 's1/r122@1', value: 'Unresolved', causes: ['Conflicting'] },
        { fact: 'assertionKindScope', ref: 's1/r122@1', value: 'Unresolved', causes: ['Invalid'] },
        { fact: 'admissibility', ref: 's1/r122@1', value: 'UnresolvedAdmissibility', causes: ['Missing', 'Conflicting', 'Invalid'] },
      ],
    },
  },
  {
    id: 'EA-123',
    contractCases: [123],
    title: 'Possible revisions with different combined outcomes',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r123', '1'),
        record('s1', 'r123', '2', { supersedes: revision('s1', 'r123', '1'), episode: absent, encounter: present('N0'), author: author('u2') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3'],
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r123', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r123@1', 's1/r123@2'] },
        { fact: 'admissibility', ref: 's1/r123@1', value: 'Admissible' },
        { fact: 'admissibility', ref: 's1/r123@2', value: 'Inadmissible', reasons: ['OtherEncounter'], causes: ['Missing'] },
      ],
    },
  },
  {
    id: 'EA-124',
    contractCases: [124],
    title: 'Payload variants assessed independently',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r124', '1'), record('s1', 'r124', '1', { assertionKind: malformed('x'), provenance: acquired('a1', 's1:r124:1') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3'],
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r124', value: 'UnresolvedRevision', causes: ['Conflicting'] },
        {
          fact: 'variants',
          ref: 's1/r124@1',
          value: [
            's1/r124@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r124@1#d88b862d39b9d9c9bdb7eacb31701a5e0997354d4ff1830387bc87a79607a9e6',
          ],
        },
        { fact: 'admissibility', ref: 's1/r124@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3', value: 'Admissible' },
        {
          fact: 'admissibility',
          ref: 's1/r124@1#d88b862d39b9d9c9bdb7eacb31701a5e0997354d4ff1830387bc87a79607a9e6',
          value: 'UnresolvedAdmissibility',
          causes: ['Invalid'],
        },
      ],
    },
  },
];
