## Running

```bash
npm install --prefix libs/pathway-language
npm run --prefix libs/pathway-language typecheck   # strict, noUncheckedIndexedAccess
npm run --prefix libs/pathway-language build       # tsc → dist/ (gitignored)
npm test --prefix libs/pathway-language            # independent tests + fixture runners (S1/S2/encounter/episode/assertionKind; I1 compile/preview)
```

This package has its own Jest configuration and is not part of the root Jest roots, which require the Docker test stack.

