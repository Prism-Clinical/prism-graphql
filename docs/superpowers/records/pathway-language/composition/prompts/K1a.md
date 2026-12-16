# K1a — Structural-analysis protocol and pilot

Follow [EXECUTE.md](../EXECUTE.md); this prompt is part of it. K1a–K1c together form parent slice K1 (corpus-wide structural analysis; [SPEC §4](../SPEC.md#4-slice-decomposition-and-dependencies)).

**Kind:** analysis method. **Requires:** K0. **Conditional:** no. **Start gates:** none. **Raises:** none. **Cases (primary):** K-010, K-011.

## Given → produce

Given the pinned corpus ([manifest](../../corpus/manifest.json)) and the accepted language subset, produce a reviewed analysis protocol, a record schema with a checker, and pilot records for one care-plan source, so the method is fixed before it is applied to every source.

## Work

1. **Classify the corpus (K-010).** Verify every manifest SHA-256. Classify each file as `care-plan source` or `design discussion` with a reason; the two temporal design discussions are expected to be design discussions (SPEC §6).
2. **Protocol (K-011)** in `artifacts/K1/PROTOCOL.md`:
   - pattern taxonomy with a definition and one counter-example per pattern: multiple indications; conjunctions and alternatives; required prerequisites; exclusions and contraindications; mixed evidence scope; shared evidence; dependent decisions; temporal conditions; provider judgment; conditional follow-up; repeated assessment; completion of earlier actions; alternative recommendations; conflicting recommendations; missing source information; plus `other` (must be described);
   - the five provenance classes of SPEC §6 with decision rules and examples;
   - unit of analysis (one source requirement = one record) and how compound sentences are split;
   - citation format (file, SHA-256, 1-based inclusive line range, verbatim excerpt).
3. **Schema and checker.** `artifacts/K1/records.schema.md` and `artifacts/K1/check-records.py` (Python stdlib): validates required fields, known pattern and class values, hash equality with the manifest, line range within the file, and that the excerpt occurs within the cited lines (whitespace-normalized). Include `--self-test` with negative controls (wrong hash, out-of-range lines, excerpt not at lines, unknown pattern, missing class).
4. **Pilot.** Choose one care-plan source (state why; prefer one not used by earlier PAL work) and produce its records `artifacts/K1/records/<source>.json`. Note every protocol ambiguity met and how the protocol resolves it.

## Acceptance

- All 10 manifest hashes verified; classification complete (K-010).
- Protocol, schema, checker and pilot exist; checker passes on the pilot and its self-test fails each negative control (K-011).
- No record presents an interpretation as explicit; no executable program is written; no clinical rule is inferred.

## Output and stop

`artifacts/K1a.md` plus the files above. `in-review`; stop. Do not analyze further sources.
