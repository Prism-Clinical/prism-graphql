# AV-A1 independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 48b25c74c1d3a3adbcfd91be87e6235cd58bf7d1
Claim base: ea30a9c898fb008150186cf14ca594782d7f098d

2026-12-21. The target is in-review and reachable from b03f4cb4. Its 16 paths are the tracker, artifact and seven pairs. The merged tip preserves the artifact and pairs unchanged. Expectations 4e6baef8 precede the final script. The concurrent tracker entries belong to separate claims.

## F1 — blocking — Two coverage rows lack an author example

AV-A1.md:465,477,484,559 and prompt Required work 4. The table says no row lacks a disposition, but the required evidence is the example showing each construct. Neither nested all with a predicate reference nor citations on a hole itself has a paired illustration. X4 tests only a JSON modification. A reader cannot inspect citation attachment or scope in the proposed text.

I used disposable copies in memory. In F, setting nodes[3].expr to {"all":[{"ref":"p.demo"},{"all":[<old expr>]}]} compiles normally without diagnostics. In B, setting applicability.expr.hole.cites to ["src.gerd.l85-86"] yields PreviewPackage without diagnostics. These are existing forms. Show both in paired examples, using labelled derivations to preserve the unchanged controls. Point the table at actual locations and check the nested shape, dependency and citation owner independently of string counts. Commit fresh predictions before running the new examples. Keep the original predictions intact. No parser or grammar change required.

## Evidence

On a clean target with Node 24.4.1 and Python 3.10.5, npm ci --offline --ignore-scripts and npm run build in the package passed. The inline av-a1-verify block passed, including negative examples and silent compiler behaviors. check-pack.py with origin/main and claim base, git diff --check and ppl-whitespace.sh passed. AVC-P02's seven JSON programs compile as labelled. The glossary, 14 principles, explicit scope distinction and open design questions are useful. Native text remains illustrative. No parser, human usability or clinical claim was tested.

Verdict: changes-requested

## Re-review 1

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: bf3cb349d8d1a03252a47f0506fe5a6917fd00af
Claim base: 52adc30deeeaf941ac0d58fe00aa96a93337096d

2026-12-21. F1 resolved. The target is in-review. Expectations 779abb89 precede the repair verifier. The six changed paths are the tracker, artifact and H/I pairs. Both pairs and the report remain unchanged at 818bd238.

H shows the nesting and predicate dependency in both representations. I places the citation on H-SCOPE, separately from declaration citations. I moved the citation to applicability in a disposable copy. Preview still compiled and the value count passed, but the verifier exited 1 and failed I-src, I-hole and I-owner. This is precisely the distinction the earlier review requested.

Clean target, Node 24.12.0 and Python 3.10.5. Offline npm ci --ignore-scripts, npm run build, the inline av-a1-verify script (91 checks including 21 fault cases), check-pack.py and git diff --check from the claim base passed. Repeated the verifier at the merged tip. AVC-P02 is supported for the nine illustrative pairs. Only the JSON counterparts were compiled. Text grammar, human usability and D-AV-01/02 remain open. AV-A2a is eligible.

Verdict: accepted
