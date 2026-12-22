# K1b.7 — Hypertensive disorders (aggregate of K1b.7a–K1b.7e)

Batch of parent slice [K1b](../../prompts/K1b.md) ([batch pack](../README.md)). Since owner decision [D-K1b-2](../../DECISIONS.md#4-raised-decisions) (2026-12-20, option A), this source is executed as five parts under [README §8.1](../README.md#81-the-subdivided-source-k1b7). This row is the **aggregate**: it is never claimed, executed or reviewed as one batch. It records the source's history and its final acceptance.

- **Batch:** K1b.7
- **Requires:** K1b.7a, K1b.7b, K1b.7c, K1b.7d, K1b.7e
- **Source:** `hypertensive-disorders-pregnancy-care-pathway.txt`
- **SHA-256:** `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e`
- **Prefix:** `HDP`
- **Records:** `artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json`
- **Artifact:** `artifacts/K1b/K1b.7.md`
- **Review:** `reviews/K1b/K1b.7.md`
- **Method:** PROTOCOL.md r3, `k1-records/3`, `check-records.py` as pinned in the [method lock](../TRACKER.md#method-lock) (K1a r3, accepted at `164c31b`)
- **Contributes to:** K-012, K-013, K-014

## History (preserved)

- **Original prompt.** Until the D-K1b-2 amendment this prompt asked for one batch over all 1678 lines under the method lock then named (r2 wording, superseded by K1a r3). It also asked the executor to decide, before extracting, whether one review could cover the source, and to propose parts under README §8 if not. The earlier text is in this file's git history.
- **Claim.** `4c6b8d3` on 2026-12-20, at base `edd49b2`.
- **Assessment and decision request.** `5d8840b`: [artifacts/K1b/K1b.7.md](../../artifacts/K1b/K1b.7.md) projected about 530–690 records and proposed five banner-aligned parts. D-K1b-2 was raised and the row set `awaiting-decision`. That artifact is kept unchanged as the assessment record.
- **Owner approval and reopening.** D-K1b-2 was approved (option A) and an independent reviewer reopened the accepted PLAN at `f2d19d4`. The row became `changes-requested` with `**Verdict — blocker confirmed**` in [reviews/K1b/K1b.7.md](../../reviews/K1b/K1b.7.md).

## Parts

| Part | Lines | Record IDs | Prompt |
|---|---|---|---|
| K1b.7a | 1–382 | `HDP-R001`–`HDP-R229` | [K1b.7a](K1b.7a.md) |
| K1b.7b | 383–550 | `HDP-R230`–`HDP-R599` | [K1b.7b](K1b.7b.md) |
| K1b.7c | 551–983 | `HDP-R600`–`HDP-R1399` | [K1b.7c](K1b.7c.md) |
| K1b.7d | 984–1428 | `HDP-R1400`–`HDP-R2299` | [K1b.7d](K1b.7d.md) |
| K1b.7e | 1429–1678 | `HDP-R2300`–`HDP-R2599` | [K1b.7e](K1b.7e.md) |

The [K1b.7 parts](../TRACKER.md#k1b7-parts) ledger is authoritative. There is one cumulative records file, a cross-part dependency ledger carried in every part artifact, and acceptance digests (document identity plus region, with exactly authorized earlier-part additions removed) that preserve each part's accepted content (README §8.1.3–§8.1.5).

## States of this row

- `changes-requested` while the amending PLAN repair runs.
- `subdivided` from the PLAN re-acceptance, when the PLAN reviewer also promotes K1b.7a, until the final source acceptance.
- `accepted` when the K1b.7e reviewer accepts K1b.7e and this aggregate in one commit, appending `**Verdict — accepted**` to `reviews/K1b/K1b.7.md` (REVIEW §7.4).

A part accepted while this row is `subdivided` is provisionally accepted. It unlocks only the next part, never K1b.8 or K1c. If a part is reopened after final acceptance, this row returns to `subdivided`, with a `reopened` verdict in its review (README §8.1.7).

## Acceptance criteria (unchanged)

[K1b/REVIEW.md](../REVIEW.md) §§1–5 apply to every part. The final source acceptance also requires README §8.1.6:
- coverage of all 1678 lines;
- the full accepted checker and `--controls` on the complete file;
- a disposition for every cross-part ledger row, each recorded relation matched exactly once, and every forward citation `citation-verified`;
- verification of every earlier part's accepted content: each part currently accepted (README §8.1.7), every recorded digest reproducible, every earlier-part change and later-reference update exactly authorized, and the document identity (`k1-records/3`, `PROTOCOL.md r3`, `HDP`, the pinned source) unchanged;
- the K-012, K-013 and K-014 contributions for the source.

## How the parts handle the recurring situations

Each part prompt has a "Situations" section, following EXECUTE §9.4a and README §8.1.3–§8.1.7, for:
- initial extraction (the extent ends at the part's end; no future coverage);
- earlier repair (the later content stays, protected by its digests; retired IDs need declared later-reference updates; affected later parts are revalidated);
- declared additions (relation or derived pattern only, bound to one recorded relation row);
- forward citations (`open` excuses exactly one diagnostic; `citation-verified` only when the lines are analyzed and the checker is silent);
- cross-section relationships (one row per relation, matched on origin, type and target);
- missing or stale dependencies;
- final reconciliation.

## Scope

No executor changes this row's state or evidence, or its artifact. Part executors write only their own outputs (README §6.1). K1b.8 stays queued until this row is accepted.
