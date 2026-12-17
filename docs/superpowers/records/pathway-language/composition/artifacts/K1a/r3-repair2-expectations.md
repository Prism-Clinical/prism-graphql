# K1a r3 repair round 2: reproduction and expectations (2026-12-17, prediction-first)

Written and committed **before** any fix. It covers the four blocking findings of the [r3 review](../../reviews/K1a.md) (2026-12-17, `0d69f26`) against implementation `433b4cc`. Claim `283d83a`. The r3 representations (existence readings, negated prerequisite, polarity and cue rules) are preserved. This file predicts outcomes and is not edited after its commit. Deviations are recorded in the K1a artifact.

## 1. Reproduction at `433b4cc`

Command, from the repository root (`P=docs/superpowers/records/pathway-language`):

```
A=$(mktemp -d); B=$(mktemp -d)
git archive 433b4cc $P | tar -x -C "$A"; git archive 33036ef9 $P | tar -x -C "$B"
python3 -I $P/composition/artifacts/K1a/reproduce-r3-review.py "$A/$P/composition" "$B/$P/composition"
```

| Finding | Counterexample (temporary copies only) | Expected | Actual at `433b4cc` |
|---|---|---|---|
| F1 | NEU-G02: R024's ambiguity copied to R022 and R023 without markers; R023's readings reversed; R024/R025 unchanged | E-AMBIG (the marked construct requires identical readings across the whole matching set) | exit 0, no diagnostics (positive variant with R023 in order: exit 0, correct) |
| F2 | NEU-R024.ambiguities[0].kind = `[]`; then `{}` | E-TYPE at `…requirements[23].ambiguities[0].kind`, failed summary, exit 1, no traceback | exit 1 with `TypeError: unhashable type: 'list'` / `'dict'`, no diagnostics, no summary |
| F3A | uti-recovery.py, R135 broad reading `c1 and not c2` → `c1 or not c2` after migration | recovery verification fails | exit 0, RESULT pass |
| F3B | neutral fixture, logic of NEU-R012 and NEU-R013 swapped | semantic assertions report R012 and R013 | checker exit 0; semantic violations `[]` |
| F4 | compat.py with a revised-checker wrapper exiting 17 on every `k1-records/3` input | compat.py fails | four dry runs "exit 17; 0 problem(s)", compat.py exit 0, RESULT pass |
| F4 (header) | base checker copied alone to `<tmp>/base.py` | documented procedure works | exit 1, `IndexError: 2` (the checker reads `HERE.parents[2]`) |

## 2. Repairs (design fixed here)

- **F1.** In `check_cross`, for each group, collect every ambiguity that passes the index validity test (§2 F2), keyed by (kind, normalized description). If any member of a key's set carries a valid `absent` or `unconditional` marker:
  - When the marked members agree on their normalized reading texts, report E-AMBIG at `<record>.ambiguities` for every member whose texts differ from theirs.
  - When the marked members disagree among themselves, report E-AMBIG at every member of the set.

  The diagnostics depend only on set membership, so they are independent of record and member order. Logic is never compared, and sets without markers are not constrained. `/2` documents never index ambiguities.
- **F2.** An ambiguity enters the index only if:
  - it is an object;
  - `kind` is a string in the kind enum;
  - `description` is a non-blank string;
  - `readings` is a list of at least two objects, each with a non-blank string `text`;
  - every marker present is exactly `true`.

  Otherwise it is left out of the index; its own field diagnostics come from the existing validation. Valid members are still compared among themselves. No exception handler is added.
- **F3.** A new independent module `K1a/logic_oracle.py` provides:
  - a bounded parser for the locked grammar (identifiers, `and`, `or`, `not`, parentheses), returning a tree, without `eval`;
  - rejection, as unverifiable, of unparenthesized mixing of `and` and `or`;
  - truth tables;
  - a classification for each reading and patient state:
    - `absent`;
    - `out-of-scope`: the expression is false for every assignment of the prerequisite variables;
    - `met` / `unmet`: in scope, with the expression true / false;
    - `applies`: unconditional, or in scope with no prerequisites.

  Records are mapped from condition ids to concepts by condition text, so id spelling does not matter. Expected expressions are written from the source wording over concepts. `semantic-controls.py` compares per reading: existence, truth-table equivalence, roles, modality and cue. `uti-recovery.py` checks R133–R136 against the 8-state matrix (trimester × alternatives × reading) plus patterns, through the oracle. No Python `assert` is used for verification, and nothing is `eval`'d.
- **F4.** `compat.py` classifies every run, and every inconsistency fails:
  - process start, signal, traceback;
  - exit status, summary line and problem count;
  - diagnostic set.

  The rules:
  - `/2`: the base checker sha256 equals the pre-r3 pin `154e834a…`; both runs are valid, exit 0 and pass, with byte-identical stdout.
  - `/3` dry runs: GBS, THY and GDM pass; UTI fails with exactly {(E-CUE, `<copy>.requirements[134].modalityCue`), (E-CUE, `…[135].modalityCue`)}, and those indexes hold UTI-R135 and UTI-R136.
  - The record inventory is exactly the four files.

  The final result is the conjunction of these checks. A new `K1a/compat-controls.py` runs compat.py against wrapper checkers in temporary directories. The header gives a tested `git archive` base procedure.

## 3. Predicted checker self-test controls (all new controls in `check-records.py --self-test`)

Notation: R022=idx21 … R025=idx24 (NEU-G02); construct C = qualifier-scope, `scope21`, texts [t1 "it governs P and Q", t2 "it governs Q only"]. M = marked [t1 unconditional, t2 absent] (as R024); Mr = marked reversed; U = unmarked [t1, t2]; X = unmarked [t2, t1]; "–" = no ambiguity. Default: R024=M, R025=M. "pass" = exit 0; otherwise exactly the listed (code, path) pairs.

| Control | Set-up | Prediction |
|---|---|---|
| G1 | R022=U, R023=U | pass |
| G1b | R022=M, R023=M | pass |
| G2 marked first | R022=M, R023=X, R024=–, R025=– | E-AMBIG at [22].ambiguities |
| G3a marked last | R022=X, R024=–, R025=M | E-AMBIG at [21] |
| G3b review case | R022=U, R023=X | E-AMBIG at [22] |
| G4 marked middle | R022=X, R023=M, R024=U, R025=– | E-AMBIG at [21] |
| G5a several marked | R022=X | E-AMBIG at [21] |
| G5b marked disagree | R025=Mr | E-AMBIG at [23] and [24] |
| G6 none marked | R022=U, R023=X, R024=U, R025=– | pass |
| G7 other description | R022=X with another description | pass |
| G8 other group | NEU-R027 (G03) = X | pass |
| G9a whitespace, same order | R022=U with doubled spaces/newline in description and texts | pass |
| G9b whitespace, reversed | as G9a, reversed | E-AMBIG at [21] |
| G10 same labels, other order (marked) | R022=Mr | E-AMBIG at [21], [23], [24] |
| G11a extra reading | R022=U + third reading "it governs P only" | E-AMBIG at [21] |
| G11b missing reading | R019 three readings (positive control r3 9); R018 text-only with the first two labels | E-AMBIG at [17] |
| G12a different logic, matching labels | R018 text-only with R019's two labels (record logic `c1 and not c2`) | pass |
| G12b | R027 text-only with R026's labels (R026: `c1` / unconditional) | pass |
| G-perm | slots R022–R025: one M and one X in distinct slots, others U (12) | E-AMBIG exactly at the X slot |
| G-perm+ | one M in each slot, others U (4) | pass |
| K-kind (10) | NEU-R024.ambiguities[0].kind = `[]`, `[1]`, `{}`, `{"a":1}`, `null`, `true`, `3`, missing, `"vague"`, `""` | E-TYPE at `.kind` (arrays, objects, null, boolean, number); missing: E-FIELD and E-TYPE at `.kind`; unknown and blank string: E-ENUM at `.kind` |
| K-desc (4) | description `[]`, `{}`, `null`, `""` | E-TYPE at `.description`; blank: E-AMBIG |
| K-readings (2) | readings `"x"`, `[]` | E-AMBIG at `.readings` |
| K-text (3) | readings[0].text `[]`, `{}`, `""` | E-TYPE at `.readings[0].text`; blank: E-AMBIG |
| K-marker (2) | readings[1].absent `[]`, `{}` | E-TYPE at `.readings[1].absent` |
| K-S1 | R024 kind `[]`; R022=X | E-TYPE at R024 kind; E-AMBIG at [21] (R025 still marked) |
| K-S2 | R025 description `{}`; R022=X | E-TYPE at R025 description; E-AMBIG at [21] |
| K-S3 | R024 readings[0].text `[]`; R022=X | E-TYPE at R024 text; E-AMBIG at [21] |
| K-S4 | R024 readings[1].absent `[]`; R022=X | E-TYPE at R024 marker; E-AMBIG at [21] |
| r2 L4 | `/2` DEMO-R002/R003 (DEMO-G01): one text-only ambiguity, reversed on R003 | pass (r2 rules unchanged) |
| r2 L5 | `/2` DEMO-R002 ambiguity kind `[]` | E-TYPE at that kind, no traceback |

The existing 119 controls stay unchanged and passing.

## 4. Predicted fault results

- `faults.py` keeps its 10 faults. It adds:
  - **F1-revert** (first-member comparison restored), detected by G3b, G3a, G4 and G5a;
  - **F2-revert** (raw kind entering the index), detected by K-kind `[]`. Here the intended effect is a traceback, so the control fails with TRACEBACK.

  Detection also requires that the named control's failure is not a traceback, except where the fault declares one.
- Semantic layer (`semantic-controls.py`), on the neutral fixture:

  | Mutation | Checker | Semantic |
  |---|---|---|
  | AND→OR (R012) | pass | detect |
  | OR→AND (R013) | pass | detect |
  | parentheses moved (R011 → `c1 or (c2 and c3)`) | pass | detect |
  | negation moved (R015 → `not c1 and c2`) | E-POLARITY | detect |
  | negation removed (R010 → `c1 and c2`) | pass | detect |
  | prerequisite→trigger (R001, patterns adjusted) | pass | detect |
  | trigger→prerequisite (R002, patterns [PR]) | pass | detect |
  | absent→present reading (R019 readings[1] → `c1`) | pass | detect |
  | unconditional→absent (R026 readings[1]) | pass | detect |
  | permission introduced (R018 → permitted, cue "use") | pass | detect |
  | F3B swap (R012↔R013) | pass | detect |

  The existing semantic cases (22, 24, 25, 30b, H, F, 23, 30a) remain detected, and the unmodified fixture passes both layers.
- `semantic-controls.py` also self-tests the oracle on the ten contrast pairs. Each must be distinguished by some assignment or state, with the assignment printed. Positive controls are formatting (`(X)and  Y` ≡ `Y and X`) and equivalence (`not (X and Y)` ≡ `not X or not Y`), plus malformed expressions rejected without traceback.
- `uti-recovery.py`: the unmodified copy passes both checker and oracle. The mutations R135 AND→OR, R136 AND→OR, R135 absent→present (narrow `c1`), R135 c2 prerequisite→exclusion, and R136 instructed→permitted each fail, for a reason naming that record.
- `compat-controls.py` runs the 15 controls of the round-2 prompt §5. Control 1 makes compat.py exit 0 with RESULT pass; every other control makes it exit 1 with RESULT fail, and the expected check is reported FAIL.
- Reversions:
  - `reproduce-r3-review.py` on the repaired working tree reports every defect absent; on `433b4cc` it reports them present (above).
  - `compat-controls.py` against the `433b4cc` compat.py: at least controls 2–11 do not fail, which is the defect.

## 5. Unchanged

PROTOCOL.md, records.schema.md, the method-lock table and hashes, K1b/TRACKER, reviews, all four record files, corpus, classification, `reproduce.py` and `r3-expectations.md`.
