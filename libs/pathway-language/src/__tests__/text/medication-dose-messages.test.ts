import { parseProgram } from '../../text/parse';
import { HEADER, recommendation } from './support';

/** P6.49: a dose may have parts, and the messages for a dose that is one amount stay as good as they were. */

const messages = (clause: string) =>
  parseProgram(
    `${HEADER}applicability "In scope": true\n${recommendation('R', { action: `action medication 'X' ${clause}`, indicated: 'indicated when "In scope"' })}`,
    'x.ppl',
  ).diagnostics.map((d) => d.message);

describe('P6.49 the words of an error in a dose', () => {
  it.each(["Interval(1 'mg', 2 'mg']", `Interval(1 'mg', 2 'mg'] of "A"`, `7 'mg' of "B", Interval(1 'mg', 2 'mg'] of "A"`])(
    "dose %s says which bracket is expected",
    (dose) => {
      expect(messages(`dose ${dose}`)).toEqual(["Expected '[' after 'Interval', but found '('."]);
    },
  );

  it("calls the list 'dose' when a name is listed twice", () => {
    expect(messages(`dose 500 'mg' of "A", 125 'mg' of "A"`)).toEqual([`"A" is listed twice in 'dose'.`]);
  });
});
