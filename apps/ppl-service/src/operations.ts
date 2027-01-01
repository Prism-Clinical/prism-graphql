const MESSAGE = '{ code severity file line column rule message lineText }';
const CHECK = `{
  files { name role } library version problems canSave
  messages ${MESSAGE} errorCount warningCount blockers ${MESSAGE} blockerCount
  rules { kind name file fromLine toLine reads cites { name file fromLine toLine } }
  documents { file cited citedByNone notRules { fromLine toLine reason } }
}`;
const SUMMARY = '{ id library version number authorName libraryBuild createdAt }';

/**
 * Every request that the service answers, by name. The care plan pages send the name and the variables, never a
 * query: one query of a stranger could otherwise ask for the same check or the same texts a hundred times.
 */
export const OPERATIONS: Readonly<Record<string, string>> = {
  Check: `query Check($files: [FileInput!]!) { check(files: $files) ${CHECK} }`,
  Submit: `mutation Submit($files: [FileInput!]!, $authorName: String!) { submit(files: $files, authorName: $authorName) { submission ${SUMMARY} check ${CHECK} } }`,
  Submissions: `query Submissions($library: String) { submissions(library: $library) ${SUMMARY} }`,
  Submission: `query Submission($id: ID!) { libraryBuild submission(id: $id) ${SUMMARY} }`,
  Content: `query Content($id: ID!) { submission(id: $id) { files { name role text } check ${CHECK} } }`,
};
