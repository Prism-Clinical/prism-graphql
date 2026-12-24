# Trial notes

## P0.1: grammar

The example in spec 5.1 is read with no change to it or to the design.

**To rebuild:** install `libs/pathway-language` first (the trial uses its `@types/node`), then in `trial/` run `npm ci`, `npm run gen`, `npm run build`, `node dist/parse.test.js`.

### Rules

`Ppl.g4` has 54 rules. 30 come from CQL 1.5 (tag v5.9.0, commit `c2b72cf8`) and 24 are new.

| Origin | Count | Rules |
|---|---|---|
| Copied as is | 20 | `libraryDefinition`, `codesystemId`, `valuesetId`, `versionSpecifier`, `codeId`, `qualifiedIdentifier`, `qualifier`, `identifier`, `reservedWord`, `IDENTIFIER`, `DELIMITEDIDENTIFIER`, `QUOTEDIDENTIFIER`, `STRING`, `NUMBER`, `WS`, `COMMENT`, `LINE_COMMENT`, `ESC`, `UNICODE`, `HEX` |
| Copied, parts removed | 10 | `codesystemDefinition`, `valuesetDefinition`, `expressionDefinition`, `expression`, `expressionTerm`, `term`, `qualifiedInvocation`, `invocation`, `literal`, `referentialIdentifier` |
| New | 24 | `program`, `statement`, `annotation`, and the Prism declarations and clauses |

- One copied rule also gained something: `expression` accepts `undecided "Name"`.
- `reservedWord` was not in the card's list. Without it, `define "A": null` or `define "A": exists` reads the word as an unquoted name. In CQL it is a reserved word, so PPL would have given it a different meaning.
- `cql.g4` has no licence notice of its own. `Ppl.g4` names the source and the Apache 2.0 licence. The library copy (P1.1) should include the licence text.

### Words that clash with CQL

- **`concept`** is the only real clash. It starts a statement in CQL, and is a clause inside `evidence` in PPL.
- **`case`** (spec 4.4, not in this grammar) is a reserved word in CQL, where it starts an expression.
- **Same word, new place:** `version`, `in`, `from`, `to`, `when`, `same`.
- **PPL words that CQL allows as unquoted names** and PPL now rejects there: every new PPL word, such as `evidence`, `kind`, `line`, `file`, `missing`, `safety`, `any`. Quoted names are not affected.
- **The reverse:** CQL keywords that are not reserved words, such as `implies` or `context`, are plain names in PPL, so `define implies: true` is accepted here and rejected by CQL. Copying CQL's `keywordIdentifier` rule would close this.
- **Case files (P3.3)** share this lexer. `episode`, `encounter`, `kind` and `concept` are now keywords, so a record field with such a name needs its own rule.

### Where the spec is unclear or does not fit

1. **R-LANG-4 contradicts the 5.1 example.** It says every clause is required unless called optional. The example writes `codesystem "Demo": 'demo-cs'` without a `version`, and no rule calls that optional. The grammar keeps CQL's optional `version` for `library`, `codesystem` and `valueset`.
2. **`requires undecided "X"` has two readings:** one undecided condition, or the whole list undecided. Only the declared type (`Boolean` or `Conditions`) tells them apart. The same is true of `excluded when`. The parser cannot decide, so the name check must.
3. **`finding` urgency has no decided form.** The spec shows none, and today's compiler accepts only an undecided one. The grammar accepts only `urgency undecided "X"`.

### Guesses the spec should confirm

1. Several conditions in `requires` or `excluded when` are separated by commas, and `excluded when none` means an empty list.
2. Declarations, and clauses inside one, can come in any order. CQL wants definitions such as `valueset` before any `define`.
3. `rationale` and `cites` can follow any declaration. On the library, `rationale` comes after `nonclinical`.
4. `kind none` means no admitted kind, and an expansion may have an empty code list. Both are needed for `EVIDENCE_NEVER_MATCHES`.
5. Commas in `admit` separate both the rules and the kinds. It parses, but reads oddly with several kinds.
6. A question may leave out `settles`, because policy version `0` rejects it.

### Accepted here, for later checks to reject

Missing or repeated clauses; `lines 1.5 to 2`; `ppl 7`; `"X".anything`; a citation that cites something; a type that does not fit its position.

### Error positions

- An error is reported where the parser notices it. For `define "A": "B" and` that is the first word of the **next** line, and the next `define` then gets a false second error. P1.3 must handle this.
- A missing closing quote takes in the text up to the next quote of that kind, or to the end of the file, because CQL strings may span lines.
- ANTLR's own messages list every token it expected. They are not plain sentences (R-FIX-8).
