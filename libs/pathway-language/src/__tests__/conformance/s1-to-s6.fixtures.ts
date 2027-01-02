/**
 * EXPERIMENTAL, NONCLINICAL. The fixtures that state facts of stages S1 to S6: up to the gaps and the evidence, with no decision.
 * See README.md in this folder. A record shows only what differs from the one `model.ts` describes.
 */
import { absent, malformed, present } from '../../index';
import { AMENDER, author, code, coverage, failure, input, record, rejectedItem, retraction, revision, type StageFixture } from './model';
import { DEMO } from './queries';

export const S1_TO_S6_FIXTURES: readonly StageFixture[] = [
  {
    id: 'EA-135',
    contractCases: [135],
    title: 'Gap relevance: stated rejected items and an unattributable retraction',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r135a', '1')],
      retractions: [retraction('s2', 'x135', 'r135b', present({ source: present('s2'), localId: present('r135b'), revision: absent }))],
      coverage: [coverage('cov-all', 'Complete')],
      rejectedItems: [
        rejectedItem('x1', 'UnparseableItem', { recordType: present('demo-model/DemoAssessment@0.1'), subject: present('P2'), sources: present(['s1']) }),
        rejectedItem('x2', 'UnparseableItem'),
        rejectedItem('x3', 'UnsupportedTypeVersion', { recordType: present('demo-model/DemoAssessment@0.2'), subject: present('P1') }),
        rejectedItem('x4', 'UnparseableItem', { recordType: present('demo-model/DemoAssessment@0.1'), subject: present('P1'), sources: present(['s3']) }),
        rejectedItem('x5', 'UnparseableItem', { recordType: present('demo-model/DemoAssessment@0.1'), subject: present('P1'), sources: present(['s1']) }),
      ],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r135a', value: 'Current', current: 's1/r135a@1' },
        { fact: 'cell', source: 's1', value: 'Complete' },
        { fact: 'cell', source: 's2', value: 'Complete' },
        { fact: 'gap', ref: 's2:x135', relevant: true },
        { fact: 'gap', ref: 'x1', relevant: false, provenBy: 'subject' },
        { fact: 'gap', ref: 'x2', relevant: true },
        { fact: 'gap', ref: 'x3', relevant: false, provenBy: 'recordType' },
        { fact: 'gap', ref: 'x4', relevant: false, provenBy: 'sources' },
        { fact: 'gap', ref: 'x5', relevant: true },
      ],
    },
  },
  {
    id: 'EA-136',
    contractCases: [136],
    title: 'Gap relevance: malformed coverage statement, simultaneous failures, not-current failure',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r136a', '1')],
      coverage: [coverage('cov-all', 'Complete'), coverage('covB', malformed('Partial'), { sources: present(['s2']) })],
      failures: [
        failure('f1', 'Failed', { sources: present(['s1']) }),
        failure('f2', 'TimedOut', { subject: present('P2'), sources: present(['s2']) }),
        failure('f3', 'Refused', { sources: present(['s1']), valueSet: present('demo-vs/item-y@1'), episode: present('E9'), encounter: present('N9') }),
        failure('f4', 'Failed', { appliesTo: present('snap-0'), sources: present(['s1']) }),
      ],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'keyResult', ref: 's1/r136a', value: 'Current', current: 's1/r136a@1' },
        { fact: 'cell', source: 's1', value: 'Complete' },
        { fact: 'cell', source: 's2', value: 'Unknown' },
        { fact: 'diagnostic', code: 'ContradictoryAttestation', ref: 'cell:s2' },
        { fact: 'gap', ref: 'f1', relevant: true },
        { fact: 'gap', ref: 'f2', relevant: false, provenBy: 'subject' },
        { fact: 'gap', ref: 'f3', relevant: true },
        { fact: 'notCurrent', ref: 'f4' },
      ],
    },
  },
  {
    id: 'EA-137',
    contractCases: [137],
    title: 'Step A rule 5: an in-domain unresolved record that could only be excluded',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r137', '1', { encounter: present('N0') }),
        record('s1', 'r137', '2', { supersedes: revision('s1', 'r137', '1'), encounter: present('N0'), author: author('u2') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'selection', ref: 's1/r137', value: 'Unresolved', unresolvedBy: ['HistoryUnresolved'] },
        { fact: 'possibleClasses', ref: 's1/r137', value: ['excluded'] },
        { fact: 'rule', value: 5 },
        { fact: 'baseCauses', value: ['InsufficientEvidence'] },
      ],
    },
  },
  {
    id: 'EA-138',
    contractCases: [138],
    title: 'Step A rule 5: nothing in domain seen (out-of-domain history, retracted, corrected out of domain)',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r138a', '1', { concept: code('demo-cs', 'item-y') }),
        record('s1', 'r138a', '2', { supersedes: revision('s1', 'r138a', '1'), concept: code('demo-cs', 'item-y'), author: author('u2') }),
        record('s1', 'r138b', '1'),
        record('s1', 'r138c', '1'),
        record('s1', 'r138c', '2', { supersedes: revision('s1', 'r138c', '1'), concept: code('demo-cs', 'item-y'), author: AMENDER }),
      ],
      retractions: [retraction('s1', 'x138', 'r138b', revision('s1', 'r138b', '1'))],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'selection', ref: 's1/r138a', value: 'Unresolved', unresolvedBy: ['HistoryUnresolved'] },
        { fact: 'selection', ref: 's1/r138b', value: 'Retracted' },
        { fact: 'selection', ref: 's1/r138c', value: 'OutOfDomain' },
        { fact: 'rule', value: 5 },
        { fact: 'baseCauses', value: ['Missing'] },
      ],
    },
  },
  {
    // The occurrence without a readable key cannot be a record, so it is the rejected item here. See README.md.
    id: 'EA-139',
    contractCases: [139],
    title: 'Step A rule 4: a supporting revision beside an occurrence S1 could not identify',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r139', '1')],
      coverage: [coverage('cov-all', 'Complete')],
      rejectedItems: [rejectedItem('unidentified:revision#1', 'UnreadableKey')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'selection', ref: 's1/r139', value: 'Selected', selected: 's1/r139@1' },
        { fact: 'classification', ref: 's1/r139@1', value: 'Supporting' },
        { fact: 'gap', ref: 'unidentified:revision#1', relevant: true },
        { fact: 'rule', value: 4 },
        { fact: 'baseCauses', value: [] },
      ],
    },
  },
  {
    id: 'EA-140',
    contractCases: [140],
    title: 'Step A rule 5: inadmissible, non-informative and unclassified records together',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r140a', '1', { assertion: present('Indeterminate') }),
        record('s1', 'r140b', '1', { encounter: present('N0') }),
        record('s1', 'r140c', '1', { assertion: absent }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'classification', ref: 's1/r140a@1', value: 'NonInformative' },
        { fact: 'selection', ref: 's1/r140b', value: 'Inadmissible' },
        { fact: 'classification', ref: 's1/r140c@1', value: 'Unclassified', causes: ['Missing'] },
        { fact: 'rule', value: 5 },
        { fact: 'baseCauses', value: ['Inadmissible', 'InsufficientEvidence'] },
      ],
    },
  },
  {
    id: 'EA-141',
    contractCases: [141],
    title: 'Step A rule 5: unresolved candidacy beside definite inadmissibility (contract §2.8)',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r141', '1', { encounter: present('N0'), concept: code('other-cs', 'item-x') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'selection', ref: 's1/r141', value: 'Unresolved', unresolvedBy: ['CandidacyUnresolved'] },
        { fact: 'disposition', ref: 's1/r141@1', value: 'NotSelected', blockers: ['CandidacyUnresolved', 'Inadmissible'] },
        { fact: 'possibleClasses', ref: 's1/r141', value: ['excluded'] },
        { fact: 'rule', value: 5 },
        { fact: 'baseCauses', value: ['InsufficientEvidence'] },
      ],
    },
  },
  {
    id: 'EA-142',
    contractCases: [142],
    title: 'Step B against the original Known(true) base: a refuting record first, a supporting-only record after it',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r142a', '1'),
        record('s1', 'r142b', '1', { encounter: absent, assertion: present('Denied') }),
        record('s1', 'r142c', '1', { encounter: absent }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'rule', value: 2 },
        { fact: 'baseCauses', value: [] },
        { fact: 'possibleClasses', ref: 's1/r142b', value: ['Refuting', 'excluded'] },
        { fact: 'material', ref: 's1/r142b', value: true },
        { fact: 'possibleClasses', ref: 's1/r142c', value: ['Supporting', 'excluded'] },
        { fact: 'material', ref: 's1/r142c', value: false },
      ],
    },
  },
  {
    id: 'EA-143',
    contractCases: [143],
    title: 'Step B against the original Known(false) base: a supporting record first, a refuting-only record after it',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r143a', '1', { assertion: present('Denied') }),
        record('s1', 'r143b', '1', { encounter: absent }),
        record('s1', 'r143c', '1', { encounter: absent, assertion: present('Denied') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'rule', value: 3 },
        { fact: 'baseCauses', value: [] },
        { fact: 'possibleClasses', ref: 's1/r143b', value: ['Supporting', 'excluded'] },
        { fact: 'material', ref: 's1/r143b', value: true },
        { fact: 'possibleClasses', ref: 's1/r143c', value: ['Refuting', 'excluded'] },
        { fact: 'material', ref: 's1/r143c', value: false },
      ],
    },
  },
  {
    id: 'EA-144',
    contractCases: [144],
    title: 'Step B against an Unresolved base: non-informative and excluded possibilities are immaterial',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r144a', '1', { assertion: present('Indeterminate') }),
        record('s1', 'r144b', '1', { encounter: absent }),
        record('s1', 'r144c', '1', { encounter: absent, assertion: present('Indeterminate') }),
        record('s1', 'r144d', '1', { encounter: present('N0'), concept: code('other-cs', 'item-x') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      traceAssertions: [
        { fact: 'rule', value: 5 },
        { fact: 'baseCauses', value: ['InsufficientEvidence'] },
        { fact: 'possibleClasses', ref: 's1/r144b', value: ['Supporting', 'excluded'] },
        { fact: 'material', ref: 's1/r144b', value: true },
        { fact: 'possibleClasses', ref: 's1/r144c', value: ['NonInformative', 'excluded'] },
        { fact: 'material', ref: 's1/r144c', value: false },
        { fact: 'possibleClasses', ref: 's1/r144d', value: ['excluded'] },
        { fact: 'material', ref: 's1/r144d', value: false },
      ],
    },
  },
  {
    id: 'EA-145',
    contractCases: [145],
    title: 'Candidate membership: an out-of-domain possibility of an unresolved key is not a candidate',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r145', '1'),
        record('s1', 'r145', '2', { supersedes: revision('s1', 'r145', '1'), concept: code('demo-cs', 'item-y'), author: author('u2') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: ['s1/r145@1'] },
      traceAssertions: [
        { fact: 'rule', value: 5 },
        { fact: 'baseCauses', value: [] },
        { fact: 'possibleClasses', ref: 's1/r145', value: ['Supporting', 'excluded'] },
        { fact: 'material', ref: 's1/r145', value: true },
      ],
    },
  },
  {
    id: 'EA-146',
    contractCases: [146],
    title: 'Candidate membership: unresolved candidacy beside a definite mismatch remains a candidate',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r146', '1', { encounter: present('N0'), concept: code('other-cs', 'item-x') })],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r146@1'] },
      traceAssertions: [
        { fact: 'rule', value: 5 },
        { fact: 'baseCauses', value: ['InsufficientEvidence'] },
        { fact: 'possibleClasses', ref: 's1/r146', value: ['excluded'] },
        { fact: 'material', ref: 's1/r146', value: false },
      ],
    },
  },
  {
    id: 'EA-147',
    contractCases: [147],
    title: 'Candidate membership: selected non-informative and immaterial unresolved records are candidates',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [
        record('s1', 'r147a', '1', { assertion: present('Indeterminate') }),
        record('s1', 'r147b', '1', { encounter: absent, assertion: present('Indeterminate') }),
      ],
      coverage: [coverage('cov-all', 'Complete')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: ['s1/r147a@1', 's1/r147b@1'] },
      traceAssertions: [
        { fact: 'rule', value: 5 },
        { fact: 'baseCauses', value: ['InsufficientEvidence'] },
        { fact: 'possibleClasses', ref: 's1/r147b', value: ['NonInformative', 'excluded'] },
        { fact: 'material', ref: 's1/r147b', value: false },
      ],
    },
  },
  {
    // The occurrence without a readable key cannot be a record, so it is the rejected item here. See README.md.
    id: 'EA-148',
    contractCases: [148],
    title: 'Candidate membership: an unidentified rejected occurrence adds its gap cause but no candidate',
    kind: 'stage',
    query: DEMO,
    input: input({
      records: [record('s1', 'r148', '1')],
      coverage: [coverage('cov-all', 'Complete')],
      rejectedItems: [rejectedItem('unidentified:revision#1', 'UnreadableKey')],
    }),
    expected: {
      stages: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'],
      evidence: { status: 'Unresolved', causes: ['Invalid'], candidateEvidenceIds: ['s1/r148@1'] },
      traceAssertions: [{ fact: 'rule', value: 4 }, { fact: 'baseCauses', value: [] }, { fact: 'gap', ref: 'unidentified:revision#1', relevant: true }],
    },
  },
];
