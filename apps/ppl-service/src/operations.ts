const MESSAGE = '{ code severity file line column rule message lineText }';
const CHECK = `{
  files { name role } library version problems hints canSave
  messages ${MESSAGE} errorCount warningCount blockers ${MESSAGE} blockerCount
  rules { kind name file fromLine toLine reads cites { name file fromLine toLine } }
  documents { file cited citedByNone notRules { fromLine toLine reason } }
  cases { file name line status reasons differences { line rule expected actual } notChecked outcomes { rule kind value causes supportedBy } utcUsed }
  unreadCaseFiles
  notShown { rule kind values }
}`;
const TEST = 'id name origin text withPlan authorName createdAt takenFrom { version number }';
const LINE = 'id library version number authorName libraryBuild createdAt finishedBy finishedAt';
const DRAFT = '{ id name number changedAt from { id library version number } }';
const SUMMARY = `{ ${LINE} }`;

/**
 * Every request that the service answers, by name. The care plan pages send the name and the variables, never a
 * query: one query of a stranger could otherwise ask for the same check or the same texts a hundred times.
 */
export const OPERATIONS: Readonly<Record<string, string>> = {
  Check: `query Check($files: [FileInput!]!) { check(files: $files) ${CHECK} check(files: $files) { takenAlong { version number files } } }`,
  Submit: `mutation Submit($files: [FileInput!]!, $authorName: String!, $takeTests: Boolean! = true) { submit(files: $files, authorName: $authorName, takeTests: $takeTests) { notes submission ${SUMMARY} check ${CHECK} } }`,
  Submissions: `query Submissions($library: String) { submissions(library: $library) ${SUMMARY} }`,
  Submission: `query Submission($id: ID!) { libraryBuild submission(id: $id) { ${LINE} versionFinished { ${LINE} } } }`,
  Finish: `mutation Finish($id: ID!, $authorName: String!) { finish(id: $id, authorName: $authorName) ${SUMMARY} }`,
  Content: `query Content($id: ID!) { submission(id: $id) { files { name role text } tests { name } check ${CHECK} } }`,
  Tests: `query Tests($id: ID!, $later: Boolean!) { submission(id: $id) { tests { ${TEST} } removedTests { ${TEST} removedBy removedAt } tested(later: $later) ${CHECK} } }`,
  TryTests: `query TryTests($id: ID!, $files: [FileInput!]!) { tryTests(id: $id, files: $files) ${CHECK} }`,
  AddTests: `mutation AddTests($id: ID!, $files: [FileInput!]!, $authorName: String!) { addTests(id: $id, files: $files, authorName: $authorName) { saved check ${CHECK} } }`,
  RemoveTest: 'mutation RemoveTest($id: ID!, $test: ID!, $authorName: String!) { removeTest(id: $id, test: $test, authorName: $authorName) }',
  CompareTexts: `query CompareTexts($before: ID!, $after: ID!) { compareTexts(before: $before, after: $after) { name status changed lines { before after text } } }`,
  CompareResults: `query CompareResults($before: ID!, $after: ID!, $later: Boolean!) { compareResults(before: $before, after: $after, later: $later) { problems stated { rule part before after } patients { file name notRun notCompared differences { rule part before after } } removed } }`,
  TryTaken: `query TryTaken($id: ID!, $from: ID!, $withLater: Boolean!) { tryTaken(id: $id, from: $from, withLater: $withLater) ${CHECK} }`,
  Form: 'query Form($id: ID!) { form(id: $id) { problem facts { name recordType sources available } results { rule kind } } }',
  TryPatient: 'mutation TryPatient($id: ID!, $patient: PatientInput!) { tryPatient(id: $id, patient: $patient) { problem text outcomes { rule kind value causes supportedBy } differences { line rule expected actual } changedFacts { fact answer value causes } utcUsed } }',
  KeepPatient: 'mutation KeepPatient($id: ID!, $patient: PatientInput!, $fromResult: Boolean!, $authorName: String!) { keepPatient(id: $id, patient: $patient, fromResult: $fromResult, authorName: $authorName) { problem origin } }',
  Drafts: `query Drafts { drafts ${DRAFT} }`,
  Draft: `query Draft($id: ID!, $number: Int) { draft(id: $id, number: $number) { id name number changedAt from { id library version number } files { name kind text } } }`,
  Outline: `query Outline($id: ID!, $number: Int!) { outline(id: $id, number: $number) { problem readable allChecked tooMany lines { section kind name fromLine toLine text open noSource swallowed messages ${MESSAGE} comments { line text where } route { depth kind name condition line } } messages ${MESSAGE} comments { line text } errorCount warningCount } }`,
  EarlierDrafts: 'query EarlierDrafts($id: ID!) { earlierDrafts(id: $id) { number changedAt files } }',
  NewDraft: `mutation NewDraft($name: String!, $files: [FileInput!], $submission: ID) { newDraft(name: $name, files: $files, submission: $submission) ${DRAFT} }`,
  ChangeDraft: 'mutation ChangeDraft($id: ID!, $known: Int!, $files: [FileEdit!]!) { changeDraft(id: $id, known: $known, files: $files) { saved number changedAt } }',
  RenameDraft: 'mutation RenameDraft($id: ID!, $name: String!) { renameDraft(id: $id, name: $name) }',
  RemoveDraft: 'mutation RemoveDraft($id: ID!) { removeDraft(id: $id) }',
  TakeTests: `mutation TakeTests($id: ID!, $from: ID!, $withLater: Boolean!, $authorName: String!) { takeTests(id: $id, from: $from, withLater: $withLater, authorName: $authorName) { saved check ${CHECK} } }`,
};
