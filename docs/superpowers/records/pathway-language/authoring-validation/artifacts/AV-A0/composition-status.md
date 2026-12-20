# AV-A0 — Composition dependency re-check (read-only)

Inspected: `5e7fd6a7be7ef51d03c5f4d584e0793187088133` (origin/feat/ppl-composition-workstream as fetched by the coordinator).
Compared against pins in AV `DEPENDENCIES.md`: `5d8840bf021b1672f384278597419a57dc3e837f` (references) and `6f21e95d2e06528a1a1510694b23844de7b0d8dc` (EXT-K1B8 evidence).
Both pins are ancestors of 5e7fd6a (`git merge-base --is-ancestor` true). All paths below are relative to
`docs/superpowers/records/pathway-language/composition/` (abbrev. `C/`). Line numbers are at 5e7fd6a.
Composition worktree was not touched; all reads via `git show 5e7fd6a:<path>` from the AV worktree.

## 1. Slice states at 5e7fd6a (verbatim tracker states)

Top-level tracker `C/TRACKER.md`:
| Slice | State | Cite |
|---|---|---|
| PLAN (Composition) | accepted | C/TRACKER.md:9 |
| K0 | accepted | C/TRACKER.md:10 |
| K1a | accepted — "r3 accepted at `164c31b`" | C/TRACKER.md:11 |
| K1b (parent) | in-progress — derived from K1b.8, "not an active claim" | C/TRACKER.md:12, :23 |
| K1c | queued (Requires K1b; evidence "—") | C/TRACKER.md:13 |
| K2–K9 | queued | C/TRACKER.md:14–21 |

Accepted methodology: K1b method lock = "accepted K1a method (r3 accepted at `164c31b`)", SHA-256 pins for PROTOCOL.md, records.schema.md, check-records.py, corpus-classification.json, GBS records (C/K1b/TRACKER.md:7–15). Record format `k1-records/3` (cited in K1b.3/K1b.4/K1b.6 rows, C/K1b/TRACKER.md:53,54,56).

Batch tracker `C/K1b/TRACKER.md`:
| Batch | State | Cite / notes |
|---|---|---|
| K1b PLAN | in-progress | :50 — "PLAN repair 4 (review F1–F5) claimed 2026-12-20 at base `22ae205…`"; repair 3 review at f6bcdb4 requested F1–F5 |
| K1b.1 | accepted (at `aedeb03`) | :51 |
| K1b.2 | accepted (at `7430e79`) | :52 |
| K1b.3 | accepted (repair 3 at `0d62d18`) | :53 |
| K1b.4 | accepted (at `20e065d2`) | :54 |
| K1b.5 | accepted (at `91cb4eb`) | :55 |
| K1b.6 | accepted (at 358d913) | :56 |
| K1b.7 (aggregate of 7a–7e) | changes-requested; Requires K1b.7a–e | :57 — blocker confirmed; "waits for the PLAN amendment before any part is claimed" |
| K1b.7a (lines 1–382) | queued | :58, ledger :40 |
| K1b.7b (383–550) | queued | :59, :41 |
| K1b.7c (551–983) | queued | :60, :42 |
| K1b.7d (984–1428) | queued | :61, :43 |
| K1b.7e (1429–1678) | queued | :62, :44 |
| K1b.8 | queued; Requires K1b.1–K1b.7 | :63 |

Part rows/ledger (C/K1b/TRACKER.md:34–44) are new since 6f21e95 (added by 69b2ee2, PLAN repair 3); region digests all `—`.

D-K1b-2: **approved** 2026-12-20, option A, owner verbatim at C/DECISIONS.md:61 (status column `approved`; at 5d8840b it was `pending`). Owner text includes: "The subdivision requires an independently reviewed PLAN amendment before extraction begins. K1b.8 remains gated on complete K1b.7 acceptance." and "the existing K1c gate" preserved.

K1c requirements (C/prompts/K1c.md): Requires K1b; no start gates; raises none (:5). Work: capability matrix classifying each pattern `supported`/`partial`/`unsupported`/`unknown` with evidence (K-015, :13); stdlib `artifacts/K1/frequency.py` byte-reproducible (K-016, :14); candidate sections ≥3 patterns, unranked (:15). Outputs `artifacts/K1c.md`, `artifacts/K1/matrix.md`, `frequency.py` + output (:25). K1b.8 prompt: K1c "stays queued until parent K1b is accepted" (C/K1b/prompts/K1b.8.md:71).

Latest log entries: PLAN reopened at 5d8840b (C/K1b/TRACKER.md:193); repair 3 claimed (:195) and submitted (:197); PLAN changes-requested at f6bcdb4, F1–F5 (:199; review C/reviews/K1b/PLAN.md:96–137, verdict changes-requested :137); repair 4 claimed at 22ae205 (:201) — "K1b.7 changes-requested; K1b.7a–e, K1b.8 and K1c queued. No extraction."

## 2. Classification
- **Accepted:** Composition PLAN, K0, K1a (r3 / `k1-records/3`), K1b.1–K1b.6; D-K1b-1 and D-K1b-2 (owner decisions, approved).
- **In review:** nothing.
- **In progress (repair):** K1b PLAN repair 4 (amendment for D-K1b-2, review F1–F5). K1b parent row `in-progress` is derived, not a claim.
- **Changes-requested:** K1b.7 (aggregate; waits for PLAN amendment acceptance).
- **Queued:** K1b.7a–e, K1b.8, K1c, K2–K9.
- **Proposed (not accepted):** the K1b.7a–e planning mechanics (README §8.1, EXECUTE §9, REVIEW §7, check-batches part controls) — submitted in repair 3, rejected F1–F5, being repaired. Boundaries themselves are owner-approved.
- No HDP records file exists; no K1b.7 extraction has begun.

## 3. Composition references in AV DEPENDENCIES.md (pinned 5d8840b)
| Reference | Exists @5e7fd6a | `git diff --stat 5d8840b 5e7fd6a` |
|---|---|---|
| C/TRACKER.md | yes | no change |
| C/prompts/K1c.md | yes | no change |
| C/artifacts/K1/PROTOCOL.md | yes | no change (also method-locked by SHA, C/K1b/TRACKER.md:11) |
| C/K1b/TRACKER.md | yes | **changed**: 29 ins / 2 del (vs 6f21e95: 25 ins / 2 del) |
| C/artifacts/K1/corpus-classification.json | yes | no change |
| C/prompts/K9.md | yes | no change ("authoring validation" is a candidate in K-110 list at :13; K-110 is the case ID, :5) |
| Register-named outputs C/artifacts/K1c.md, C/artifacts/K1/matrix.md, C/artifacts/K1b.md | absent at both SHAs (expected: future outputs; paths confirmed by K1c.md:25 and K1b.8.md:9) | — |

Whole-range diff 5d8840b..5e7fd6a: 17 files, +2385/−123, all inside C/K1b/**, C/artifacts/K1b/PLAN.md, C/reviews/**, and C/DECISIONS.md (one row: D-K1b-2 pending → approved). No change to the top-level tracker, K1c/K9 prompts, PROTOCOL, corpus classification or records files.

## 4. AV slices gated on Composition
Per AV DEPENDENCIES.md: EXT-K1C (K1c `accepted`) is the **start** gate of AV-A6 (DEPENDENCIES.md:12, :57); EXT-K1B8 (K1b.8 `accepted`) gates **acceptance** of AV-D1 (:13, :51); C1 and D-after-D1 depend through A6 (:58–59). "There is no blanket K1c dependency: only A6 has a start gate on it" (:63).

Effect of new state: **none on status**. K1c still queued, K1b.8 still queued; both registers remain `unsatisfied`. Upstream path is now: K1b PLAN repair 4 → re-review/accept → K1b.7a…7e (serial, queued) → K1b.7 aggregate → K1b.8 → K1b parent → K1c. No AV-A0 dependency on Composition. The corpus-inventory revision rule (DEPENDENCIES.md:70) is not yet triggered (no inventory change; K1b.7 split adds no new source — source inventory unchanged, C/K1b/TRACKER.md:21–32, 7 care-plan sources + 2 design discussions).

Minor factual drift in DEPENDENCIES.md text (not register status):
- :29 says "K1b PLAN reopened and repair 3 claimed" — at 5e7fd6a repair 3 was submitted, reviewed changes-requested (F1–F5 at f6bcdb4/22ae205), and repair 4 is claimed.
- :13 evidence cites 6f21e95; still correct in substance (K1b.8 queued, K1b.7 changes-requested), but K1b.7a–e rows now exist (queued).

Proposed register text (for AV-A0 artifact / later dated history line; not edited):
- EXT-K1C — unsatisfied; evidence: "K1c `queued` at `5e7fd6a:docs/superpowers/records/pathway-language/composition/TRACKER.md:13` (file unchanged since 5d8840b)".
- EXT-K1B8 — unsatisfied; evidence: "K1b.8 `queued`; K1b.7 `changes-requested`; K1b.7a–e `queued`; K1b PLAN `in-progress` (repair 4 of D-K1b-2 amendment, review F1–F5) at `5e7fd6a:docs/superpowers/records/pathway-language/composition/K1b/TRACKER.md:50,57–63`".
- Status note: "Re-read at `5e7fd6a` (AV-A0, 2026-12-20): K1a accepted (r3); K1b.1–6 accepted; K1b PLAN repair 3 changes-requested (F1–F5), repair 4 in-progress; K1b.7 changes-requested; K1b.7a–e, K1b.8, K1c queued. No register status change."

## 5. Commits 5d8840b..5e7fd6a
`git log --oneline 5d8840b..5e7fd6a | wc -l` = **6** (4 after 6f21e95):
- 5e7fd6a docs: claim K1b PLAN repair 4 (review F1–F5, D-K1b-2)
- 22ae205 docs: request repairs to the K1b.7 subdivision plan
- f6bcdb4 docs: K1b PLAN repair 3 — fill verification results (T6, T7)
- 69b2ee2 docs: K1b PLAN repair 3 — subdivide K1b.7 into K1b.7a–K1b.7e (D-K1b-2)
- 6f21e95 docs: claim K1b PLAN repair 3 for D-K1b-2 subdivision
- f2d19d4 docs: reopen K1b PLAN for approved D-K1b-2 subdivision

Not run: Composition `check-pack.py` / `check-batches.py --next` (they read the working tree; running them would require a checkout of 5e7fd6a, which was out of scope).
