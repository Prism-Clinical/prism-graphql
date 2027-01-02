## Testing and CI

**Local checks, from the repository root.**
- **Python:** 3.12 is used in CI; any Python 3 with the standard library suffices.
- **Node:** the cross-check needs Node ≥ 22.

```bash
npm ci --prefix libs/pathway-language && npm run --prefix libs/pathway-language typecheck \
  && npm run --prefix libs/pathway-language build && npm test --prefix libs/pathway-language
python3 docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/validate.py              # fixture structure
python3 docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/validate.py --self-test  # validator self-test
python3 docs/superpowers/records/pathway-language/programs/check.py                                         # programs, examples, pinned corpus hashes
node docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1/check.js                # Recommendation sketch contract
bash .github/scripts/ppl-whitespace.sh                                                                       # whitespace of tracked PPL files at HEAD
node --test .github/scripts/ppl-ci-helpers.test.cjs                                                          # CI helper regression tests
```

**The workflow.** [`.github/workflows/ppl-ci.yml`](../../../../.github/workflows/ppl-ci.yml) (**PPL CI**) runs on pull requests to `main`, pushes to `main`, merge groups and manual dispatch. There are no path filters.

| Job | What it runs |
|---|---|
| `PPL package (Node 22)`, `PPL package (Node 24)` | `npm ci`, typecheck, build, the complete Jest suite with a JSON report, the suite again with the machine's zone set to `UTC`, `America/New_York` and `Asia/Tokyo` (card P3.0a), the test-inventory guard (every `src/**/*.test.ts` file ran; no empty, partial or skipped suite), and the canonicalization cross-check |
| `PPL conformance, programs and whitespace` | `validate.py` and its self-test, `programs/check.py`, `R1/check.js`, whitespace, and the CI helper regression tests |
| `PPL production dependency audit` | `npm audit --omit=dev --audit-level=high`, which fails closed on an incomplete report |
| **`PPL gate`** | Passes only if all three jobs succeeded |

- **CI is not a required check (yet).** `PPL gate` is the *recommended* required check, but this documentation does not establish that branch protection requires it. That setting has not been verified (merge-readiness F-15, M5).
- **Hosted runs:** recorded in [M2](../../../../docs/superpowers/records/pathway-language/merge-readiness/artifacts/M2.md).
- **Not in CI:** the more expensive reproductions (C1/C2/R6 trial harnesses, regeneration of recorded results, independent rebuild) are reserved for M4 or manual verification.

**Canonicalization.** The library no longer uses `canonicalize` (card P5.9), and the dependency and its cross-version check left CI with card P5.10. The script and its record stay under `docs/` as history: [conformance README §Canonicalization checks](../../../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/README.md#canonicalization-checks).

**JSON stays out.** `src/__tests__/no-json.test.ts` (card P5.11) fails when JSON comes back: a `.json` file, `JSON.parse`, `JSON.stringify`, a JSON import or the removed names in the library's code or `try/`, apart from the printed `--json` output; and in the tests a `.json` file, a JSON import or a read of a `.json` file. Tests may still use `JSON.parse` and `JSON.stringify` on values in memory. Test data that once came from the historical JSON under `docs/` is in `src/__tests__/support/history.ts`.

