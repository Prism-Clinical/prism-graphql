import { shownAs } from '../../text/shown-as';

// Settled while B1.6 was built: a statement that is shown as a whole answers for every clause name.
it.each([
  ['reading at', 'cites', { notYet: 'reading' }],
  ['reading at', 'no such clause', { notYet: 'reading' }],
  ['period', 'no such clause', { notYet: 'period' }],
  ['finding', 'no such clause', 'text'],
  // One with clauses of its own does not.
  ['evidence', 'no such clause', 'text'],
])('%s, %s', (statement, clause, answer) => {
  expect(shownAs(statement, clause)).toEqual(answer);
});
