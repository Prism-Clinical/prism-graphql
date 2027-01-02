# PPL cross-checks against official CQL

Compares the pathway language library with the official CQL compiler (`@cqframework/cql` 5.9.0, a beta) and engine
(`cql-execution` 3.3.2). Nonclinical. Plan card P2.11; R-CQL-4, R-GUARD-2.

To run, from the repository root:

```
npm run build --prefix libs/pathway-language
npm ci --prefix tools/ppl-cross-checks
npm run check --prefix tools/ppl-cross-checks
```

Run it at the end of each phase and whenever the grammar, the conditions or the encoder change. It is not a
required CI step, because it depends on a beta tool. This package imports the built library; the library never
imports this package.

What it checks:

- `and`, `or` and `not` over true, false and unknown, nested two deep, give the same result in PPL's engine and in
  official CQL.
- Every condition without `undecided` in every `.ppl` program of the library compiles in official CQL.
- Each entry of `known-differences.mjs`, on both sides. That file is the one list of places where PPL is known to
  differ from official CQL. A new difference is added there, never worked around in `check.mjs`.

## The identity encoder

`npm run check:encoder` compares the library's identity encoder (`src/identity/encode.ts`, plan card P4.1; R-ID-1)
with the independent CBOR library `cborg` 7.0.1: 5,000 random values from a fixed seed must encode to the same
bytes. It needs the built library and no CQL tool. Run it whenever the encoder changes.

The older canonicalization cross-check (`canonical-crosscheck.cjs`, a CI step) stays until the identities
themselves move to the new encoder, because today's identities are still made by the code it guards.

`system-modelinfo.xml` is an unchanged copy from `cqframework/clinical_quality_language` (Apache 2.0), commit
`c2b72cf8`.
