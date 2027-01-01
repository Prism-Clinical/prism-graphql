// The one list of places where PPL and official CQL are known to differ (plan card P2.11, R-CQL-4).
// Each entry is checked on both sides by check.mjs, which fails if either side changes.
// `cql` is the text given to the official compiler, after a library line. `ppl` is the text given to PPL, after
// a header and an applicability. `code` is the diagnostic PPL must give; official CQL must give no error.
export const KNOWN_DIFFERENCES = [
  {
    id: 'define-names-evidence-without-value',
    why: 'A CQL define may have any type, so it accepts evidence named without .value. A PPL define is a condition, so PPL refuses it (R-CQL-3; trial finding E8, owner decision 2).',
    cql: 'parameter "Fact" Tuple{value Boolean}\ndefine "X": "Fact"',
    ppl: 'FACT\ndefine "X": "Fact"\n',
    code: 'TYPE_MISMATCH',
  },
  {
    id: 'escape-cql-does-not-define',
    why: "Official CQL accepts '\\q' and keeps the backslash: the value is the two characters \\q. PPL refuses an escape CQL does not define (R-LANG-13; PSC A26).",
    cql: "define \"S\": '\\q'",
    ppl: "define \"X\": true\n  rationale '\\q'\n",
    code: 'SYNTAX_ERROR',
  },
  {
    id: 'string-that-spans-lines',
    why: 'Official CQL accepts a string with a raw line break in it, and the value holds the line break. PPL keeps a string on one line (R-LANG-15; PSC A15).',
    cql: "define \"S\": 'a\nb'",
    ppl: "define \"X\": true\n  rationale 'a\nb'\n",
    code: 'SYNTAX_ERROR',
  },
];
