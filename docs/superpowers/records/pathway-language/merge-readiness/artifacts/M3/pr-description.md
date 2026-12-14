# Draft PR description (not published)

Prepared in M3 for owner review. The live PR #64 title and description were **not** changed.

**Proposed title (as requested):** Establish experimental Prism Pathway Language compiler, evidence evaluator and recommendation runtime

**Shorter alternative:** Add experimental Prism Pathway Language (PPL) baseline. The requested title has about 100 characters, and the repository guideline (`CLAUDE.md`) asks for PR titles under 70. The owner chooses which to use.

---

## Summary

Pathway logic in Prism is currently embedded in application code, which makes it hard to inspect why a result was produced, to tell missing evidence from negative evidence, or to predict what an edit changes. This PR adds an **experimental, nonclinical** baseline for the Prism Pathway Language (PPL), isolated in `libs/pathway-language`:

- **A compiler** for a small JSON pathway language. It reports diagnostics with JSON Pointers and previews unfinished rules as *authoring holes*.
- **An evidence evaluator (S1–S7).** It resolves record revisions, candidacy, admissibility, selection, criteria, coverage and causes into `Evidence<Boolean>` and three-valued Decisions. Missing evidence stays `Unknown(Missing)`, disagreement stays `Unknown(Conflicting)`, and every result names its records.
- **Program execution and preview** from raw records, with one or more evidence queries.
- **Query-level Need identity and existence**, and a **provider-assessment harness**: validate a synthetic answer, record it as evidence, create the next snapshot, and reevaluate.
- **One fixed Education Recommendation** with a disposition reducer (`Proposed`, `NotApplicable`, `Withheld`, `Unresolved`), in normal and preview mode.

It also adds the contracts, conformance fixtures, example programs, trials and independent review records the implementation was built and checked against, plus a dedicated **PPL CI** workflow.

## Isolation

No application, service, schema, migration, Docker image or root build imports or includes the package. It has its own `package.json` and lockfile, and its only runtime dependency is `canonicalize@2.1.0`. **Merging does trigger the existing staging CD workflow** (owner decision D-M1-4).

## Verification

- **PPL CI** (`.github/workflows/ppl-ci.yml`), whose aggregate `PPL gate` passes only if every job succeeded:
  - package typecheck, build and the complete test suite on Node 22 and 24, with an inventory guard;
  - conformance validators;
  - program and corpus hash checks;
  - the Recommendation contract check;
  - a canonicalization cross-version check;
  - the production dependency audit;
  - whitespace and CI-helper tests.
- **Independent review:** merge-readiness audits M1 and M2 were independently accepted. M3 (documentation) is in review, and M4 (independent baseline verification) follows.
- **Trials with pre-committed predictions:** provider loop (C1), change isolation (C2) and Recommendations (R6). All mismatches are explained in their artifacts.

## Try it

```bash
cd libs/pathway-language && npm ci
npm run -s try:ppl -- --program try/programs/schematic.ppl.json --scenario try/scenarios/established.json
```

See the [package README](../../../../../../../libs/pathway-language/README.md) (quick start, capability matrix, provider walkthrough) and the [reviewer guide](reviewer-guide.md).

## Not included / limitations

- **Policies:** episode-only admissibility (contract accepted, implementation paused); temporal rules and recency; clinical overrides.
- **Needs:** the lifecycle, acquisition and conflict resolution.
- **Platform:** authentication, persistence and production integration.
- **Clinical:** clinical review, approval or finalization. **Nothing here is clinically validated or for patient care.**
- **Human review:** the C3 human usability review is awaiting a participant.

## Before merge

- Owner decisions D-M1-1 (corpus authorization, including history), D-M1-2 (merge method), D-M1-3 (regenerable results, before M4) and D-M1-4 (staging deploy).
- M4 and M5 acceptance.
- A green `PPL gate` at the final head.
