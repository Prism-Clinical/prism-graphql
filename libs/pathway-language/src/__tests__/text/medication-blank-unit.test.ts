import { parseProgram } from '../../text/parse';
import { HEADER, recommendation } from './support';

/** P6.35: a unit that holds only spaces is empty (R-LANG-16), and is not also reported as a unit with a space in it. */
it.each(["'  '", "'\\u00A0'"])('the blank dose unit %s gives one error, at the unit', (unit) => {
  const source = `${HEADER}${recommendation('R', { action: `action medication 'X' dose 5 ${unit}`, indicated: 'indicated when true' })}`;
  const line = source.split('\n').findIndex((text) => text.includes(unit));
  const column = source.split('\n')[line]!.indexOf(unit) + 1;
  const { diagnostics } = parseProgram(source, 'x.ppl');
  expect(diagnostics.map(({ code, span }) => [code, span.start, span.end.column])).toEqual([['SYNTAX_ERROR', { line: line + 1, column }, column + unit.length]]);
});
