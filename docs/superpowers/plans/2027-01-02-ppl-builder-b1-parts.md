# B1.1 The parts of a plan's text

Lane: the builder. Needs: nothing. Frees: B1.2, B1.3 and the builder's outline.

**The behavior.** One function cuts a plan's text into its parts, with every comment, and loses nothing. A mistake in one part leaves the others readable. Today one mistake makes the whole `tree` null, and comments are dropped.

**Rules to read, and no others:** R-BLD-1, 4, 21 and 28 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/parts.ts`. Change `src/text/parse.ts` only to share its cutting and the result of each piece, and `src/index.ts` by one export. `Ppl.g4` does not change.

```ts
export interface PlanPart {
  /** 'header', or the kind of its statement. Null for a broken part. */
  readonly kind: 'header' | StatementNode['kind'] | null;
  readonly name: string | null;
  /** From its first word to its last. Comments before it are not in it. */
  readonly span: Span;
  /** As in the tree of a sound program. Null for a broken part and the header. */
  readonly node: StatementNode | null;
  readonly diagnostics: readonly PplDiagnostic[];
}
export interface PlanComment {
  readonly span: Span;
  /** Index in `parts`. Null: after the last part. */
  readonly part: number | null;
  readonly where: 'before' | 'inside' | 'same-line-after';
}
/** Null when no parts can be told apart. `diagnostics` then says why. */
export function partsOf(sourceText: string, fileName: string): {
  readonly parts: readonly PlanPart[] | null;
  readonly comments: readonly PlanComment[];
  readonly diagnostics: readonly PplDiagnostic[];
};
```

**Build**

- Parts stand in the order of the text. `diagnostics` is exactly what `parseProgram` gives. Each part also carries those inside its span.
- A name in a broken part is given when it can be read.
- `include` and `parts` lines belong to the header. Short names from a sound `include` are known in every part.
- Null for: a failed source check, a comment never closed, another `ppl` number.
- `parseProgram` gives the same result as before for every text.

**Examples the tests must hold**

| Text | Result |
|---|---|
| Every program in `src/__tests__/` | Nodes equal `tree.statements`. Between parts and comments stand only white space, `definitions`, `{` and `}` |
| One recommendation with `strength` and no value | That part is broken, with its name. All others have their node |
| Two broken parts | Each has its own diagnostic |
| `// a` above a rule; `// b` at the end of its last line; `/* c */` between its clauses | before; same-line-after; inside |
| A comment after the last part | `part: null` |
| `/*` never closed | `parts: null`, with its place |
| A step in a root is broken | The root is one broken part. The next part is sound |

**Planted mistake.** Leave out comments inside a part. A test must fail.

**Not in this card.** Clauses, which part uses which, one fact, changing a text, and any screen.

*Tried on `feat/ppl-trial` (a3d2b184) in a throwaway copy: all 426 statements of 35 programs, each built from its own piece, equal those in the whole tree.*
