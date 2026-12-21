# AV-A4 expectations, committed before any execution

Written 2026-12-21, before any engine probe, comparison run or accounting script. Nothing in this file or in `examples/` comes from running the engine, a comparator or an accounting step. Two kinds of content sit here:

- **Inputs.** Cases, predictions, bindings and one configuration. They are assembled by `build-examples.py` from AV-A3's accepted documents and checked with AV-A3's own `check-formats.py` functions (input validity only).
- **Hand-written predictions.** Every actual-result document (`AR-*.json`) and every report (`R-*.json`) is typed by hand in `build-examples.py` from the contracts in `AV-A4.md` §§5–8. The script adds only fingerprints, which are document identities, never outcomes. No function in it decides a match, a class, a status or a verdict.

These are synthetic dry-run documents for fictional people. No physician wrote or checked them. No production executor, comparator or report step exists.

If a later run disagrees with anything here, this file is not edited. The disagreement is recorded in `AV-A4.md` §16 as an observed deviation, with an explanation.

## 1. How to rebuild the documents

```
python3 docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A4/build-examples.py --check
```

Expected output (committed now): the 27 input checks below, each `ok`, then `inputs valid as intended: True; files equal to this script: True`, then the fingerprints of §2, and exit 0.

| Input | AV-A3 check expected |
|---|---|
| cases-S, cases-M, cases-V, cases-H, cases-V0, configuration-both | valid |
| P-01, P-02, P-04, P-05, P-06, P-09, P-10, P-11, P-12 | valid (structure, in-document, commitment) |
| P-08 | refused `structural /provenance`: a baseline cannot be `generated-from-actual` (AV-A3 N15) |
| B-01, B-02, B-04, B-05, B-06, B-07, B-08, B-10, B-11, B-12 | valid (structure, in-document, cross-document against the program each one names) |
| B-09 | refused `in-document F-MAP-DUPLICATE` (two targets bound to one declaration) |

B-07 and B-12 are valid against the program and cases *they name*. They are stale only against the execution that is later compared with them. That is the point of EX-07 and EX-12.

## 2. Identities

Each SHA-256 is printed by `build-examples.py`.

| Document | Fingerprint (sha256) |
|---|---|
| P-01 | 347108e0f9985b541424dfe23e9a7930f92bf8d2ec369ea397fcd6457ca13184 |
| P-02 | 67a22677ea9a364988bf2591de861ac43d4d69e2c443363eadc39d3b137dc46d |
| P-04 | a2b223bf3c264fa090aad40dd6d0fb0f9faa48aadf260771df43c1356bb43485 |
| P-05 | a76b6338a0adc8f40192b751aa189b7f6e8cc1d0d7dbff434dfd2c609c9c7c87 |
| P-06 | b0158c713aefef9e63eeeb42c349d61da6964f8261a2e54e721a3bc68305f9c9 |
| P-08 | 99a46189927f408b39053f650bfbf33f155b66746a646e0130483014b750c929 |
| P-09 | d14b10590b97ff0e1754d2b911d522bb6c4eedf68fca1e3f801c09fbed5a291f |
| P-10 | b7342c375fe905c257a583bd232577ef9d0e9f16181f02865cf23451c8bf5ee7 |
| P-11 | eee5844e57d74e45e1f957161c915c40edbd9bb2449187c8b6ea0b185d398c03 |
| P-12 | bddfba962991e6286f774e11876d7e0ed0f45a34df9b779cefc1c7bb9037d7be |
| B-01 | 565906dbff384c661dbba5247c207235c060b2bc82c02cc631eaa2275f4b7b90 |
| B-02 | 54ca7fe370974cecc627e304b49bae4890f808e9cc579d11eabbef3bce4edeb0 |
| B-04 | b96a5f6345adf245ce8c8c78f6b4f02950c68d9569e43dc8f87b06ef058082b9 |
| B-05 | 73cc9655ab30b2501423c7eb784750d1976a7adf9f0cb025256f02f6036e90ae |
| B-06 | e7093118573d197add9b0a1e647e3a694a9b46da1f91902835195109cba62704 |
| B-07 | c0e5ce3f5255979b629ebd7dc6870c0a660c2074765f49e3bacd4f43688bccdc |
| B-08 | 92e98d5d3bb2ab6ce3a274c1b1e4e9e85fa7fba1d3f988030846da2f328001dd |
| B-09 | 002842e270e13826003edf7414cf7427f3eccd8d23070632363ebf3a26d60078 |
| B-10 | 71555328201d3c47967f39df85350aa94b7e110dbadb168b63f56a0938b99713 |
| B-11 | 5202f356dd1d8dee072dc7142e5f6a2fa0f2c4d089948a02edfc38739e57ba16 |
| B-12 | 6d661bd404818bdfb49da6edf54ea18e073bde08cb1a4de7c37edb8f234bc67c |

| Actual-result document | Executor inputs | Execution fingerprint `ppl-av-execution/1` (sha256) |
|---|---|---|
| AR-S | schematic.ppl.json + cases-S + configuration (AV-A3 worked) | 60136a6bf83db3d4a24b7328b76594d506c12384132ca019ce72292dc47ac5b9 |
| AR-F (constructed, see EX-03) | same as AR-S | 60136a6bf83db3d4a24b7328b76594d506c12384132ca019ce72292dc47ac5b9 |
| AR-M | AV-A3 program-2.json + cases-M + configuration | 417c01a0b1e28c802fc2238a63a5fb41d16b4bca8e9c0312c11a649d3820b72c |
| AR-V | program-2.json + cases-V + configuration | f603b34e22feaa54125f8ae79d344b931637f99a26c6feb386f6f31c804c5997 |
| AR-H | schematic-preview.ppl.json + cases-H + configuration-both | cff155c6f61c0f3ca512a3dfbcd60bf341d9706915f216849349828b8a1983fd |

AR-S and AR-F have the same execution fingerprint because they have the same executor inputs (AV-A4.md §5.9). Their results differ because AR-F is constructed to show an engine defect, which by definition is not a function of the inputs. That is why every failed-execution verdict says "not reproducible from the fingerprint alone" (§5.6).

## 3. Worked examples: predicted verdicts

All verdicts and statuses below come by hand from AV-A4.md §§6–7. They are recorded in full in `examples/R-*.json`.

| Ex | Required example | Binding, predictions, actual | Case verdicts (hand) | Submission verdict and reasons (hand) |
|---|---|---|---|---|
| EX-01 | **passed**; **patient Unknown** | B-01, P-01, AR-S | established passed; missing passed (Unknown{Missing} expected and returned: patient Unknown is an *outcome*, not a gap) | **passed**, reasons [] |
| EX-02 | **mismatch**: a matching Finding beside a mismatching Recommendation; a missing target | B-02, P-02, AR-M | all-met mismatch [MISMATCHED, MISSING-TARGET]. f.veltry-step matched; `leaflet` → r.walking-leaflet mismatched at /disposition/reason and /disposition/value; f.reading-check-done missing-target | **mismatch** [MISMATCHED, MISSING-TARGET] |
| EX-03 | **failed execution** beside a successful case | B-01, P-01, AR-F | established passed; missing failed-execution [ENGINE-DEFECT], four items not-evaluated | **failed-execution** [ENGINE-DEFECT] |
| EX-04 | **invalid submission**; malformed case beside valid cases; **missing output** | B-04, P-04, AR-V | all-met passed; snapshot-incomplete invalid-submission [INVALID-CASE, NO-EXPECTATIONS]; visit-malformed mismatch [MISSING-OUTPUT] (configuration-error expected and matched; f.veltry-step expected True, no output) | **invalid-submission** [INVALID-CASE, MISSING-OUTPUT, NO-EXPECTATIONS] |
| EX-05 | **incomplete expectation** (omitted expectation, R-TEST-5) | B-05, P-05, AR-M | all-met incomplete [UNTESTED-OUTPUT]: p.reading-check and r.walking-leaflet untested NO-EXPECTATION, 7 items matched | **incomplete** [RECOMMENDATION-NOT-EXPECTED, UNTESTED-OUTPUT] |
| EX-06 | **unsupported comparison** beside supported items | B-06, P-06, AR-S | established passed; missing incomplete [UNSUPPORTED] (4 matched + repeat-check unsupported) | **incomplete** [UNSUPPORTED] |
| EX-07 | **stale fingerprint** with otherwise matching outcomes | B-07 (names schematic-earlier.ppl.json: same JSON value, other bytes), P-01, AR-S | both cases incompatible [PROGRAM-STALE]; every item not-compared; no field compared, although every value would match | **incompatible** [PROGRAM-STALE] |
| EX-08 | **generated-from-actual** provenance with matching outcomes | B-08, P-08, AR-S | both cases invalid-submission [GENERATED-FROM-ACTUAL]; items not-compared | **invalid-submission** [GENERATED-FROM-ACTUAL] |
| EX-09 | **duplicate/ambiguous target** | B-09, P-09, AR-M | all-met invalid-submission [MAPPING-DUPLICATE]; both items not-compared | **invalid-submission** [MAPPING-DUPLICATE] |
| EX-10 | **authoring hole** (preview); compile failure alongside valid cases | B-10, P-10, AR-H | unfinished-rule-normal incomplete [AUTHORING-INCOMPLETE] (CompileFailure + UNRESOLVED_AUTHORING_HOLE expected and matched); unfinished-rule-preview incomplete [AUTHORING-INCOMPLETE], all 8 items matched (markers H-ALT-EST matched as values) | **incomplete** [AUTHORING-INCOMPLETE] |
| EX-11 | unexpected compile failure alongside valid cases | B-11, P-11, AR-H | unfinished-rule-normal invalid-submission [AUTHORING-INCOMPLETE, PROGRAM-REFUSED] (f.demo expected; program refused; item not-evaluated); preview case as EX-10 | **invalid-submission** [AUTHORING-INCOMPLETE, PROGRAM-REFUSED] |
| EX-12 | **mixed submission with competing verdicts**: a stale case with otherwise matching outcomes, a malformed case, a passing case | B-12 (bound to cases-V0, where visit-malformed had `{"known":"N1"}`), P-12, AR-V | all-met passed; snapshot-incomplete invalid-submission [INVALID-CASE, NO-EXPECTATIONS]; visit-malformed incompatible [CASE-STALE] | **incompatible** [CASE-STALE, COLLECTION-DIFFERS, INVALID-CASE, NO-EXPECTATIONS] (incompatible outranks a case-level invalid-submission: AV-A4.md §7.3 rule order) |
| EX-13 | **revised expectation passes without improving original accuracy** (AVC-C32) | AV-A3 worked chronology (binding-1/2, baseline, B1, C1, C2, run-1.txt, run-2.txt) | see §4 | see §4 |

Report lines. Each `R-*.json` lists, per case, every bound item with its status and every compared field, sorted by path. Values are written for matched fields too, so a reader sees what agreed. Each also lists the untested outputs. Case-level outputs with no expectation (`case:compile`, `case:execution`) are listed as untested `CASE-LEVEL-IMPLIED` and do not block passed (AV-A4.md §6.5, flagged for review as J3).

## 4. Accounting predictions (EX-13, AVC-C32)

Source: the AV-A3 worked chronology. Its baseline has 17 items. Its history is `verified` under AV-A3's checker using fictional records (AV-A3 M01). Hand-computed from AV-A4.md §9 and the probe lines in AV-A3 `worked/run-1.txt` and `run-2.txt`:

| Measure | Run | Numerator / denominator | Non-matching baseline items with status |
|---|---|---|---|
| 1. Original independent agreement | run 1, program 1 (first execution of first bound program) | **11/17** | rash-present/leaflet mismatched; rash-other-visit/leaflet mismatched; reading-check-not-done/leaflet mismatched; step-not-recorded/q.veltry-step mismatched; all-met/f.reading-check-done missing-target; all-met/repeat-reading-check unsupported |
| 2. After-correction agreement | run 2, program 2 | **12/17** (series for program revision 2); measure 1 stays 11/17 | as run 1, except rash-present/leaflet now matched |
| 3. Revised-expectation agreement | run 1, revised track = [B1] | **1/1** (B1 reading-check-not-done/leaflet matched, category B); exploratory | — |
| 3. Revised-expectation agreement | run 2, revised track = [B1, C1, C2] | **3/3** (B1 cat. B, C1 cat. C, C2 cat. C, all matched); 1 withdrawal listed, not scored (all-met/repeat-reading-check, withdrawn from the revised track only); exploratory | — |
| 4. Execution history | runs 1 and 2 | no ratio: per run, per program revision, the item statuses above | — |

AVC-C32 illustration: reading-check-not-done/leaflet. Baseline Withheld/EXCLUSION_ESTABLISHED; actual NotApplicable/PREREQUISITE_UNSATISFIED in both runs. B1 matches in measure 3. Measure 1 stays 11/17 and the mismatch stays listed.

Correction made while writing this file, before any run. My design notes proposed measure 3 as a composed set: the latest item per (case, target), baseline items included, giving 12/17 and 15/16. SPEC §6.10's worked example scores only revised-track items ("3. Revised: E1 vs P3/k1 … k2 —"). So measure 3 here is 1/1 and 3/3. The composed view is offered in D-AV-08 only as a derived presentation (option D8-E). It is not recommended.

## 5. Planned checks after this commit, with predicted output

`check-a4.py` (written after this commit). It is an evidence helper only: it is not the executor, comparator or report step. It will print exactly these named results:

| Check | What it does | Predicted result |
|---|---|---|
| A1 build | `build-examples.py --check` | 27/27 inputs as intended; files equal |
| A2 engine projection | runs the built library in one Node process per document (compile + execute + queryNeed per query, as AV-A4.md §5.4), projects per §5.7, compares `compile` and `cases[].outputs` and `class` with AR-S, AR-M, AR-V, AR-H | equal for all 4 documents (AR-F is constructed, not probed) |
| A3 execution identity | recomputes each AR execution fingerprint from its inputs; then changes P-01's rationale, B-01's approvedBy and the source attachment bytes (in memory) and recomputes | 5 fingerprints equal the table in §2; all unchanged after the three changes |
| A4 reference comparison | an independent re-implementation of policy v1 (AV-A4.md §7), written after this commit, applied to EX-01..EX-12 | 12/12 reports byte-equal to `R-*.json` (canonical RFC 8785) |
| A5 measures | the §9 rules applied to the AV-A3 worked chronology | m1 11/17, m2 12/17, m3 1/1 (run 1), m3 3/3 (run 2) |
| A6 faults | each mutation below applied to the reference comparator or the measures, with a check that it applied | 8/8 detected as intended |

Faults and their intended failures:

| Fault | Mutation | Intended failure, and nothing else |
|---|---|---|
| K1 | untested NO-EXPECTATION does not block passed | R-05 case all-met verdict becomes passed (submission stays incomplete through RECOMMENDATION-NOT-EXPECTED); only R-05 differs |
| K2 | a missing-output item is dropped | R-04 visit-malformed becomes passed; only R-04 differs |
| K3 | invalid-submission (case-level) ranked above incompatible | R-12 submission verdict becomes invalid-submission; only R-12 differs |
| K4 | generated-from-actual accepted | R-08 becomes passed; only R-08 differs |
| K5 | a holed preview package not marked incomplete | R-10 and R-11 preview case becomes passed; R-10 submission becomes incomplete only through the normal case, so R-10 and R-11 differ |
| K6 | the execution fingerprint also covers the predictions | A3 property "unchanged after changing P-01's rationale" fails |
| K7 | measure 1 uses the latest revised item where one exists | m1 becomes 12/17 |
| K8 | unsupported items leave the denominator | m1 becomes 11/16 |

Known limitation, stated now: every set-valued array in these examples has at most one element. A fault that compared sets as sequences would therefore go undetected by A4. AV-A4.md §11 records this as a gap for AV-B9, not as a control.

Node: only Node 20 is installed. A2 runs on Node 20 only. The Node 22 and 24 runs are not performed.
