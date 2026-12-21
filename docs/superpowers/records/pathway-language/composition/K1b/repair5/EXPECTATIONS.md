# PLAN repair 5 — expectations written before implementation

Committed with `reproduce-unrepaired.py` and its output (`reproduce-unrepaired.txt`) before any change to
`check-batches.py` or the planning rules. The repaired checker's controls are named after the rows below
(`repair5 R1-n`, `repair5 R2-n`, `repair5 O1-n`, `repair5 E2E-n`), and each must give the outcome stated
here. An outcome is never derived from the modified checker; if the implementation disagrees with a row, the
disagreement is reported in artifacts/K1b/PLAN.md Repair 5 instead of editing this file.

## Authority (read from the locked method, not from check-batches.py)

PROTOCOL.md §7.17 and §8.1; check-records.py `part` / `src_of` and `derive` (lines 1009-1016, 1061-1068).
Relations are stored on the record that carries them (`relations` of the origin).

| Relation | Stored on | Pattern derived | On which endpoint | Earlier-part change needed when | XD obligation that may authorize it |
|---|---|---|---|---|---|
| depends-on | origin (consumer) | dependent-decisions | origin only | origin is in an earlier part: relation write + pattern | the recorded row origin → target, target in the declaring part |
| follows | origin (follow-up) | conditional-follow-up | origin only | origin is in an earlier part: relation write + pattern | same |
| alternative-to | origin (alternative) | alternative-recommendations | both endpoints | origin earlier: relation write + pattern on origin; target earlier: pattern only on the target | the recorded row; the other endpoint is in the declaring part |
| conflicts-with | one endpoint (stored once) | conflicting-recommendations | both endpoints | as alternative-to | same |
| shares-evidence-with | one endpoint (stored once) | shared-evidence | both endpoints | as alternative-to | same |
| restates, refines, exception-to | origin | none | — | origin earlier: relation write only | the recorded row, target in the declaring part |
| about | omission → record | none | — | never cross-part (omissions are not records) | — |

A pattern is never added because the declaring part wants it: the unchanged accepted checker must derive it
(see R2). A relation is never written on an earlier record that is not its origin.

## Fixtures

- **L21**: lifecycle 21, `parts(1, "in-review")` with `prv`, `AGG_EX` — K1b.7a accepted, K1b.7b submitted.
- **P2**: `parts(2, "in-review")` — K1b.7a, K1b.7b accepted, K1b.7c submitted with C-7c-01 (R001 depends-on
  R340) and C-7c-02 (dependent-decisions on R001), both via XD-7a-01.
- **T(rel, pat)** on L21: R230's only relation becomes `rel` R001 and its own pattern `pat`; XD-7b-01's Relation
  becomes `rel`; `pat` is added to R001 and declared as C-7b-01 | XD-7b-01 | HDP-R001 | patterns.
- Accepted parts keep their **historical** ledger digest (computed before the mutation); only the submitting
  part's own digest is refreshed, as its executor does at submission.
- Each R1/R2 control runs the ordinary check, `--partial` of the submitting part, and (where it names an earlier
  part) the acceptance digest of that part.

## Error categories (the phrase each control matches)

| Tag | Phrase in the error |
|---|---|
| pinned | `records: accepted checker: E-PATTERN` |
| not-endpoint | `is not an endpoint of` |
| origin-only | `derives no pattern on its target` |
| wrong-part | `may not complete it` |
| write-on-target | `its relation does not belong on` |
| wrong-obligation | `(wrong obligation)` |
| existing | `(an existing value declared as new)` |
| not-derived | `(unrelated or incorrect pattern)` |
| analyst | `is not a derived pattern` |
| twice | `the same addition is declared twice` |
| reversed | `or reversed` |
| digest | `preserve: K1b.7a (accepted) region SHA-256` |

## R1 — patterns on earlier targets

| # | Case | Expected |
|---|---|---|
| R1-1 | T(alternative-to, alternative-recommendations) | pass; K1b.7a digest = historical ledger |
| R1-2 | T(conflicts-with, conflicting-recommendations) | pass; digest = ledger |
| R1-3 | T(shares-evidence-with, shared-evidence) | pass; digest = ledger |
| R1-4 | P2 unchanged (earlier-origin relation + pattern) | pass |
| R1-5 | T(alternative-to) without the pattern on R001 or C-7b-01 | pinned |
| R1-6 | T(alternative-to) but R001 gets and declares conflicting-recommendations | not-derived |
| R1-7 | the pattern added to R002 instead, declared on R002 against XD-7b-01 | not-endpoint |
| R1-8 | P2 with T(alternative-to) in K1b.7b but the declaration made by K1b.7c | wrong-part |
| R1-9 | T(alternative-to) with XD-7b-01 recorded as R001 → R230 (reversed) | reversed |
| R1-10 | L21 unchanged (R230 depends-on R001) + dependent-decisions declared on R001 | origin-only and digest |
| R1-11 | T(alternative-to) + analyst `repeated-assessment` on R001 declared C-7b-02 | analyst |
| R1-12 | K1b.7a already has R002 alternative-to R001 (pattern on R001 since K1b.7a) + T + C-7b-01 | existing |
| R1-13 | as R1-12 without C-7b-01 (no new pattern needed) | pass; digest = ledger |
| R1-14 | T(alternative-to) valid + R001 statement edited | digest |
| R1-15 | T(alternative-to) valid: `--digest K1b.7a` | exit 0, stdout = historical ledger value exactly |
| R1-16 | relation write declared on the target (C-7b-01 relations on R001 for XD-7b-01) | write-on-target |

## R2 — exact obligation attribution

| # | Case | Expected |
|---|---|---|
| R2-1 | P2 unchanged | pass |
| R2-2 | P2 + R001 depends-on R341 (XD-7c-01, C-7c-03), one pattern declaration (C-7c-02 → XD-7a-01) | pass |
| R2-3 | P2 + R001 follows R341 (XD-7c-01, C-7c-03) + conditional-follow-up C-7c-04 → XD-7c-01 | pass |
| R2-4 | P2 + R001 refines R341 (XD-7c-01, C-7c-03), C-7c-02 → XD-7c-01 (re-review counterexample) | wrong-obligation, ordinary and partial |
| R2-5 | as R2-3 but C-7c-04 (conditional-follow-up) → XD-7a-01 (depends-on) | wrong-obligation |
| R2-6 | T(alternative-to) + R001 refines R231 (XD-7b-02, C-7b-02); C-7b-01 → XD-7b-02 | wrong-obligation |
| R2-7 | T(alternative-to) + R231 conflicts-with R001 (XD-7b-02) + its pattern on R001 (C-7b-02); XD cells of C-7b-01 and C-7b-02 swapped | wrong-obligation |
| R2-8 | P2 + R002 depends-on R341 (XD-7c-01, C-7c-03, C-7c-04); C-7c-02 (on R001) → XD-7c-01 | not-endpoint |
| R2-9 | P2 with C-7c-02 → XD-7b-01 (R230 → R001, other endpoint in K1b.7b) | wrong-part |
| R2-10 | P2 where K1b.7a already had R001 depends-on R002 (pattern since K1b.7a) and C-7c-02 still declared | existing |
| R2-11 | P2 + C-7c-03 identical to C-7c-02 | twice |
| R2-12 | P2 with a note on R001 depends-on R340 (file and declared value) | pass |
| R2-13 | R2-2 and R2-4 with R001's relations in reverse order | pass / wrong-obligation |
| R2-14 | R2-2 and R2-4 with the Earlier-part changes rows in reverse order | pass / wrong-obligation |
| R2-15 | R2-7 with correct XD cells (two participation relations on one earlier target) | pass |
| R2-16 | combined: P2 + R341 alternative-to R001 (XD-7c-01; pattern on R341 and, declared C-7c-03, on R001) | pass |
| R2-17 | R2-16 with the XD cells of C-7c-02 and C-7c-03 swapped | wrong-obligation (both) |

## O1 — authoritative `--digest`

Each runs the fixture's checker as a subprocess; the control checks the exit code, stdout and stderr.

| # | Case | Exit | stdout | stderr |
|---|---|---|---|---|
| O1-1 | L21 `--digest K1b.7b` | 0 | one 64-hex line = ledger | empty |
| O1-2 | schema k1-records/2 | 1 | empty | `ERROR: identity: schema` |
| O1-3 | protocol changed | 1 | empty | `ERROR: identity: protocol` |
| O1-4 | prefix XXX with every ID rewritten consistently | 1 | empty | `ERROR: identity: idPrefix` |
| O1-5 | source file changed | 1 | empty | `ERROR: identity: source` |
| O1-6 | source hash changed | 1 | empty | `ERROR: identity: source` |
| O1-7 | P2, C-7c-02 field `statement` | 1 | empty | `ERROR: changes:` |
| O1-8 | R2-4, `--digest K1b.7a` | 1 | empty | `(wrong obligation)` |
| O1-9 | lifecycle 24 + an update row whose old target is still present | 1 | empty | `ERROR: updates:` |
| O1-10 | lifecycle 24 (K1b.7b reopened, later content retained) `--digest K1b.7b` | 0 | one 64-hex line | empty |
| O1-11 | K1b.7a in progress with content, ledger `—`: `--digest K1b.7a` | 0 | one 64-hex line | empty |
| O1-12 | O1-2 fixture `--digest K1b.7b --raw` | 0 | one 64-hex line (diagnostic) | empty |

## End-to-end (synthetic, no HDP extraction data)

1. K1b.7a submitted, then provisionally accepted; its digest is recorded.
2. K1b.7b adds R230 alternative-to R001, the pattern on R230, and declares alternative-recommendations on R001.
3. Ordinary check and `--partial K1b.7b` pass; the accepted checker reports nothing but the extent E-COVER.
4. K1b.7a's digest is unchanged.
5. K1b.7b accepted; K1b.7c adds R340 conflicts-with R001 and R001 depends-on R341, with the conflict pattern and
   dependent-decisions declared against their own rows: pass.
6. Borrowed attribution (XD cells of the two pattern declarations swapped): wrong-obligation.
7. Restored: pass, K1b.7a digest unchanged.
8. K1b.7d adds R610 alternative-to R001 with no declaration (the pattern already exists): pass, digest unchanged;
   with a redundant declaration: twice.
9. K1b.7e final reconciliation and the aggregate: the complete cumulative file passes with no excused diagnostic.

## Faults (on disposable copies, `-I` and `-I -O`)

| Fault | Deliberately broken | Detecting control | Category |
|---|---|---|---|
| F01 | restore the origin-only rule for pattern declarations | R1-1 | pass becomes write-on-target |
| F02 | accept any declared target pattern (skip endpoint and proof) | R1-6 | not-derived missing |
| F03 | drop the origin-only endpoint check for target patterns | R1-10 | origin-only missing |
| F04 | drop the exact-relation attribution run (B) | R2-4 | wrong-obligation missing |
| F05 | restore the collective-only proof (remove all of the record's additions together) | R2-4 | wrong-obligation missing |
| F06 | require that removing the cited relation alone eliminates the pattern | R2-2 | pass becomes error |
| F07 | drop the before-additions run (A) | R2-10 | existing missing |
| F08 | accept any XD on the same record without attribution | R2-7 | wrong-obligation missing |
| F09 | strip every declared pattern from the digest view, authorized or not | R1-10 (also expects digest) | digest missing |
| F10 | `--digest` exits 0 on an identity error | O1-2 | exit code |
| F11 | `--digest` prints the digest despite the error | O1-2 | stdout |
| F12 | `--digest` withholds when the ledger digest of the part is not yet written | O1-11 | pass becomes withheld |
