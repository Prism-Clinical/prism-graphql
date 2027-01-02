/**
 * EXPERIMENTAL, NONCLINICAL. The fixtures that state facts of stages S1 to S4: up to the selection.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { absent, present } from '../../index';
import { acquired, AMENDER, author, code, coverage, input, record, retraction, revision, type StageFixture } from './model';
import { DEMO } from './queries';

export const S1_TO_S4_FIXTURES: readonly StageFixture[] = [
  {
    id: 'EA-125',
    contractCases: [125],
    title: 'Selection status for each current-revision row',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r1', '1'),
        record('s1', 'r2', '1', { episode: absent, encounter: present('N0') }),
        record('s1', 'r3', '1', { episode: absent }),
        record('s1', 'r4', '1', { concept: code('demo-cs', 'item-y') }),
        record('s1', 'r5', '1', { concept: code('other-cs', 'item-x') }),
        record('s1', 'r6', '1', { encounter: present('N0'), concept: code('other-cs', 'item-x') }),
        record('s1', 'r7', '1'),
        record('s2', 'r8', '1', { supersedes: revision('s1', 'r1', '1'), author: AMENDER }),
      ],
      retractions: [retraction('s1', 'x7', 'r7', revision('s1', 'r7', '1'))],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4'],
      traceAssertions: [
        { fact: 'selection', ref: 's1/r1', value: 'Selected', selected: 's1/r1@1' },
        { fact: 'disposition', ref: 's1/r1@1', value: 'Selected' },
        { fact: 'selection', ref: 's1/r2', value: 'Inadmissible' },
        { fact: 'disposition', ref: 's1/r2@1', value: 'NotSelected', blockers: ['Inadmissible'] },
        { fact: 'admissibility', ref: 's1/r2@1', value: 'Inadmissible', reasons: ['OtherEncounter'], causes: ['Missing'] },
        { fact: 'selection', ref: 's1/r3', value: 'Unresolved', unresolvedBy: ['AdmissibilityUnresolved'] },
        { fact: 'disposition', ref: 's1/r3@1', value: 'NotSelected', blockers: ['AdmissibilityUnresolved'] },
        { fact: 'selection', ref: 's1/r4', value: 'OutOfDomain' },
        { fact: 'disposition', ref: 's1/r4@1', value: 'NotSelected', blockers: ['OutOfDomain'] },
        { fact: 'selection', ref: 's1/r5', value: 'Unresolved', unresolvedBy: ['CandidacyUnresolved'] },
        { fact: 'disposition', ref: 's1/r5@1', value: 'NotSelected', blockers: ['CandidacyUnresolved'] },
        { fact: 'selection', ref: 's1/r6', value: 'Unresolved', unresolvedBy: ['CandidacyUnresolved'] },
        { fact: 'disposition', ref: 's1/r6@1', value: 'NotSelected', blockers: ['CandidacyUnresolved', 'Inadmissible'] },
        { fact: 'selection', ref: 's1/r7', value: 'Retracted' },
        { fact: 'selection', ref: 's2/r8', value: 'NoRecord' },
      ],
    },
  },
  {
    id: 'EA-126',
    contractCases: [126],
    title: 'Unresolved history with admissible and inadmissible alternatives',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r126', '1'),
        record('s1', 'r126', '2', { supersedes: revision('s1', 'r126', '1'), encounter: present('N0'), author: author('u2') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4'],
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r126', value: 'UnresolvedRevision', causes: ['Missing'], possibleCurrent: ['s1/r126@1', 's1/r126@2'] },
        { fact: 'selection', ref: 's1/r126', value: 'Unresolved', unresolvedBy: ['HistoryUnresolved'] },
        { fact: 'disposition', ref: 's1/r126@1', value: 'NotSelected', blockers: ['HistoryUnresolved'] },
        { fact: 'disposition', ref: 's1/r126@2', value: 'NotSelected', blockers: ['HistoryUnresolved', 'Inadmissible'] },
      ],
    },
  },
  {
    id: 'EA-127',
    contractCases: [127],
    title: 'Unresolved history whose every alternative is inadmissible',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r127', '1', { episode: present('E0') }),
        record('s1', 'r127', '2', { supersedes: revision('s1', 'r127', '1'), encounter: present('N0'), author: author('u2') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4'],
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r127', value: 'UnresolvedRevision', causes: ['Missing'] },
        { fact: 'selection', ref: 's1/r127', value: 'Unresolved', unresolvedBy: ['HistoryUnresolved'] },
        { fact: 'disposition', ref: 's1/r127@1', value: 'NotSelected', blockers: ['HistoryUnresolved', 'Inadmissible'] },
        { fact: 'disposition', ref: 's1/r127@2', value: 'NotSelected', blockers: ['HistoryUnresolved', 'Inadmissible'] },
      ],
    },
  },
  {
    id: 'EA-128',
    contractCases: [128],
    title: 'Payload variants with different selection blockers',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r128', '1'), record('s1', 'r128', '1', { encounter: present('N0'), provenance: acquired('a1', 's1:r128:1') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4'],
      traceAssertions: [
        {
          fact: 'variants',
          ref: 's1/r128@1',
          value: [
            's1/r128@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
            's1/r128@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d',
          ],
        },
        { fact: 'selection', ref: 's1/r128', value: 'Unresolved', unresolvedBy: ['HistoryUnresolved'] },
        {
          fact: 'disposition',
          ref: 's1/r128@1#08485d35efa9db843e72b102c82229c10e6b5f50f59b33bb607a705389b2c6d3',
          value: 'NotSelected',
          blockers: ['HistoryUnresolved'],
        },
        {
          fact: 'disposition',
          ref: 's1/r128@1#d632f63762a26841bc0e88e15ca0018cc38a5a4432f757035ded6fc79f4db73d',
          value: 'NotSelected',
          blockers: ['HistoryUnresolved', 'Inadmissible'],
        },
      ],
    },
  },
  {
    id: 'EA-129',
    contractCases: [129],
    title: 'Excluded and unknown possibilities in selection',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r129a', '1'), record('s1', 'r129b', '2', { supersedes: revision('s1', 'r129b', '1'), author: AMENDER })],
      retractions: [retraction('s1', 'x129', 'r129a', revision('s1', 'r129a', '1'), { author: author('u2') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4'],
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r129a', value: 'UnresolvedRevision', possibleCurrent: ['s1/r129a@1', 'excluded'] },
        { fact: 'keyResult', ref: 's1/r129b', value: 'UnresolvedRevision', possibleCurrent: ['s1/r129b@2', 'unknown'] },
        { fact: 'selection', ref: 's1/r129a', value: 'Unresolved', unresolvedBy: ['HistoryUnresolved'] },
        { fact: 'disposition', ref: 's1/r129a@1', value: 'NotSelected', blockers: ['HistoryUnresolved'] },
        { fact: 'selection', ref: 's1/r129b', value: 'Unresolved', unresolvedBy: ['HistoryUnresolved'] },
        { fact: 'disposition', ref: 's1/r129b@2', value: 'NotSelected', blockers: ['HistoryUnresolved'] },
      ],
    },
  },
];
