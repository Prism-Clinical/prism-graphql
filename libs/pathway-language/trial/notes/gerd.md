# P0.3: GERD drafts in PPL text

To rebuild: build the library, then in `trial/` run `npm run build` and `node dist/gerd.test.js`.

**Result:** both drafts fit. The synthetic program gives equal `outputs` for all nine scenarios. The clinical draft gives the same three `(code, hole)` pairs and the same five preview markers. `toToday` also gives objects deeply equal to both JSON files, so every ID, quote and explanation is word for word. `to-today.ts` was not changed.

## Size

| Program | Text lines | JSON lines | Text characters | JSON characters, no spacing |
|---|---|---|---|---|
| Synthetic | 29 (24 not blank) | 161 | 1,674 | 2,352 |
| Clinical draft | 33 (25 not blank) | 94 | 1,702 | 2,041 |

## The card's checks miss some changes

I changed the text on purpose and compared results. These changes are **not** noticed by outputs, `(code, hole)` pairs or markers:

- Synthetic: removing the `ask` question, or removing the source `s-assess`.
- Clinical draft: changing the words of `explains` or a `quote`, or removing the finding's `cites` or `heading`.

The deep comparison of the converted objects does notice them, so the test includes it. P2.10 ("proven equal") needs a comparison this strong. Contract digests would cover the evidence contract, but whether they cover the rest was not tested.

The outputs test is not empty. Swapping the two criteria changes affirmed, denied, corrected and patient-report. Removing `'PatientReport'` changes only patient-report. Both match the table in `try/gerd/README.md`.

## What was awkward

- **Long prose cannot be wrapped.** A CQL string may span lines, but the line break becomes part of the text. The longest line is 358 characters, a `rationale`. An `explains` reaches 219.
- **Quotes inside prose need `\'`,** as in `what \'immediate\' means`. Source text with apostrophes will need this often, and a missed one reads as the end of the string.
- **The heading and label repeat the citation's quotes.** The heading leaves out the source's final colon, and the label its bullet. Nothing links them to the quoted lines before P6.15.
- **Undecided items are declared away from where they are used.** That reads well with three, but the reader must look up each name.

## What was lost or added

- **Lost:** nothing from the JSON files.
- **Added, and dropped again by `toToday`:** the library `version`. The JSON has none, so the text says `'0'`, as `schematic.ppl` does.
- **Added, with no trace in today's input:** the names `"Demo"` and `"Item X"`. The JSON has only the code system and value set IDs.

## What the spec leaves open

1. **Which `version` a converted program gets.** R-LANG-4 makes it required on `library`, because R-LANG-11 makes it optional only on `codesystem` and `valueset`. The grammar allows leaving it out. R-LANG-9 covers fields that are removed, not ones that must be made up.
2. **What a citation's `file` is relative to.** The path here starts with `../../../../`. It still resolves only because `trial/examples/` is as deep as `try/gerd/`. R-FIX-7 has the caller supply the documents, but does not say how a document is matched to `file`.
3. **Long text.** The spec has no way to split a long string without changing it.
