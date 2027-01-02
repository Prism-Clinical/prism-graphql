# R8b independent engineering review · 2026-12-15

**Accepted** at `9c44f63d63caca7f9416994e0030b9caf532e7d8`. No blocking findings or new owner decisions. R9 is ready for planning and remains unclaimed. C3 awaits a human participant.

Reviewed the [prompt](../prompts/R8b.md), [expectations and report](../artifacts/R8b.md), [R7 rules](../artifacts/R7.md), [R7 review](R7.md), [R8a review](R8a.md), B2a and B2b amendments, changed tests and implementation under the pack review protocol. Commit `c72d836` contains only the claim and expectations. Its predictions precede the implementation and were preserved. The two prior test changes follow the new structure and step 6 rules.

## Findings and decisions

- D-R7-5(a) is respected. Unknown origins retain their causes. Unknown-to-unknown validation can succeed even when the causes differ. The record then omits the encounter. The origin remains trusted issuer state and cannot be reconstructed from the snapshot digest.
- The stricter inherited-record check is appropriate. R7 §3.5 requires every answer's recorded encounter to agree with its request, including five-member keys. Valid legacy records produced by B5 already meet this condition.
- Replay precedes binding mismatch. Changes of contract remain distinct from changes of visit. B7 requires the query, subject, episode and applicable visit to match one verified response. Later ordinary evaluation can reuse evidence across visits under the episode-only rule.
- The companion has no Finding declaration. Its derived predicate is an appropriate control for separating a reported assertion from a computed result. The absence of a Finding limits that test's claim.

## Independent evidence

- Node 24.12.0 typecheck, build and 1,939 tests across 45 suites passed. The structural validator passed for 181 fixtures and 156 fixture-backed cases. All 53 self-tests, program checks, R1 checks and whitespace diff checks passed.
- Recomputed the descriptor digest, both record identifiers and both payload digests independently with Python from the authored assessment and the B2a/B2b formulas. All five matched.
- Four additional probes passed in a disposable copy using the actual implementation. A mixed batch paired a same-visit Affirmed answer at N1 with an episode-only Denied answer at N2. Each immediate evaluation required its own response's visit. The episode-wide reader returned Conflicting and the same-visit reader returned true at N1 and false at N2.
- A multi-cause unknown origin survived validation under a different unknown cause. B6 rejected a substituted request and the genuine record had no encounter. Padded visit IDs compared exactly and multiple changed binding components appeared in contract order.
- A scratch CLI run changed the stored evaluation context from N1 to N2 after request issue to simulate a different validation visit. It returned OriginEncounterChanged (exit 4), preserved the state files byte for byte and created no child. The ordinary runner reads the stored snapshot context.
- Node 22, full byte comparisons and deliberate fault counts are executor-reported. No hosted PR run, clinical validation or human usability review is claimed.

Next: submit R8b as a bounded PR when authorized. Use merged main for the R9 trial and retain R7's requirement to pin each explained expected/observed pair.
