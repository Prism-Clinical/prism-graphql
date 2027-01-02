import { partsOf } from '../../text/parts';
import type { CitationNode } from '../../text/tree';
import { withoutHidden, writeName, writeQuote, writeText } from '../../text/typed';

/** B2.3, the points settled while it was built (the last paragraph of the card). Hidden characters stand here as escapes. */

const ZWSP = '\u200b';
const NBSP = '\u00a0';
const HIGH = '\ud83d';

/** The name, quote and rationale that PPL reads, each given as PPL with its marks. There must be no mistake. */
function read(name: string, quote: string, text: string, clean = (pplText: string) => pplText): string[] {
  const pplText = clean(`ppl 2
library X version '1'
nonclinical
definitions {
  citation ${name} // after "it
    file 'a.md' sha256 '<64 hex characters>' lines 1 to 9
    quote line 4 ${quote} // after 'it
    rationale ${text} // after 'it
}
define "Last": true
`);
  const { parts, diagnostics, comments } = partsOf(pplText, 'x.ppl');
  expect([...diagnostics, ...(parts ?? []).flatMap((part) => part.diagnostics)]).toEqual([]);
  // Nothing after the value changed: every comment is still one, and the last rule is there.
  expect(comments).toHaveLength(3);
  expect(parts!.at(-1)!.name).toBe('Last');
  const node = parts!.find(({ kind }) => kind === 'citation')!.node as CitationNode;
  return [node.name.value, node.quotes[0]!.text.value, node.rationale!.value];
}

describe('a backslash before a hidden character', () => {
  // Given between the marks; then the name, the quote and the text that PPL reads.
  it.each([
    ['at the end', `a\\${ZWSP}`, 'a\\', `a\\${ZWSP}`, `a\\${ZWSP}`],
    ['before a letter that an escape has', `a\\${ZWSP}n`, 'a\\n', `a\\${ZWSP}n`, `a\\${ZWSP}n`],
    ['before an unusual space', `a\\${NBSP}b`, 'a\\ b', `a\\${NBSP}b`, 'a\\ b'],
    ['before a tab', 'a\\\tb', 'a\\ b', 'a\\\tb', 'a\\\tb'],
    ['before a line break of its own kind', 'a\\\u2028b', 'a\\ b', 'a\\\u2028b', 'a\\\nb'],
    ['before two of them', `a\\${ZWSP}${ZWSP}b`, 'a\\b', `a\\${ZWSP}${ZWSP}b`, `a\\${ZWSP}${ZWSP}b`],
    // Two backslashes are one, already written as an escape, and three are that and one more.
    ['as the second of two', `a\\\\${ZWSP}b`, 'a\\b', `a\\${ZWSP}b`, `a\\${ZWSP}b`],
    ['as the third of three', `a\\\\\\${ZWSP}b`, 'a\\\\b', `a\\\\${ZWSP}b`, `a\\\\${ZWSP}b`],
  ])('%s', (_what, given, name, quoted, text) => {
    expect(read(`"${given}"`, `'${given}'`, `'${given}'`, withoutHidden)).toEqual([name, quoted, text]);
    expect(read(`\`${given}\``, `'${given}'`, `'${given}'`, withoutHidden)).toEqual([name, quoted, text]);
  });

  it('before half of a character pair, which would turn into visible letters in a quote', () => {
    expect(withoutHidden(`quote line 4 'a\\${HIGH}b'`)).toBe("quote line 4 'a\\\\\\ud83db'");
    expect(withoutHidden(`rationale 'a\\${HIGH}b'`)).toBe("rationale 'a\\\\\ufffdb'");
  });
});

it.each([['U+000B', '\u000b', '\\u000b'], ['U+000C', '\u000c', '\\f'], ['U+0085', '\u0085', '\\u0085']])('%s is a line break', (_what, c, escape) => {
  const given = `a${c}b`;
  expect([writeText(given), writeName(given), writeQuote(given)]).toEqual(["'a\\nb'", '"a b"', `'a${escape}b'`]);
  expect(withoutHidden(`true${c}and "${given}" '${given}' quote line 4 '${given}' /* ${given} */ // ${given}`)).toBe(
    `true\nand "a b" 'a\\nb' quote line 4 'a${escape}b' /* a\nb */ // a b`,
  );
});

it.each([HIGH, '\ude00'])('half of a character pair is seen in a comment and between words', (half) => {
  expect(withoutHidden(`a${half}b /* a${half}b */ // a${half}b`)).toBe('a\ufffdb /* a\ufffdb */ // a\ufffdb');
});

it('U+2800 is no space', () => {
  expect([writeText('a\u2800b'), writeName('a\u2800b'), withoutHidden('a\u2800b')]).toEqual(["'a\\u2800b'", '"ab"', 'ab']);
});

it('a quote is known right after a number, and not after a longer word', () => {
  expect(withoutHidden(`lines 1 to 9quote line 4 'a${NBSP}b'`)).toBe("lines 1 to 9quote line 4 'a\\u00a0b'");
  expect(withoutHidden(`a9quote line 4 'a${NBSP}b'`)).toBe("a9quote line 4 'a b'");
});

it('a very long word before a quote keeps it fast', () => {
  const start = performance.now();
  for (const piece of ['quote', '9', 'a', 'quote line 4']) withoutHidden(`${piece.repeat(Math.floor(130_000 / piece.length))} quote line 4 'a'`);
  expect(performance.now() - start).toBeLessThan(2_000);
});

it.each(['quote ', 'quote line ', 'quote/* x */line/**/4'])('a quote is known by %s', (words) => {
  expect(withoutHidden(`${words}'a${NBSP}b'`)).toBe(`${words}'a\\u00a0b'`);
});

it('a second text right after a quote is an ordinary one', () => {
  expect(withoutHidden(`quote line 4 'a' 'b${NBSP}c'`)).toBe("quote line 4 'a' 'b c'");
});
