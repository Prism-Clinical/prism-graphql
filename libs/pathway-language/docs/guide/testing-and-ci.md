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
node docs/superpowers/records/pathway-language/merge-readiness/artifacts/M1/canonical-crosscheck.cjs         # canonicalization cross-check (Node >= 22; after npm ci above)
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

**Canonicalization.**
- The engine writes the retained text of a payload with `canonicalize@2.1.0` (RFC 8785). Since card P4.4 the digest of a payload is not made from that text.
- The cross-check runs the canonical bytes and digests of the JSON fixtures (from before P4.4) through a *different version* of the same library, `canonicalize@5.1.0`. It is installed in isolation, needs Node ≥ 22, and is guarded so that it fails if the runtime 2.1.0 is resolved instead (negative control).
- This is a cross-version check, not an independent implementation. Details: [conformance README §Canonicalization checks](../../../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/README.md#canonicalization-checks).

