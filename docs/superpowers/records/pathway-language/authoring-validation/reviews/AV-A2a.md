# AV-A2a independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: a906dc274fb067beb2d4136cbd2d030c2d2796f8
Claim base: 681aa3f2ada2cecdd4739458c1c789831faadd3a

2026-12-21. Confirmed in-review on the fetched branch, unchanged A2a outputs at 6da668b783d4850b5acc7cdaf4fc61aae908e317. Expectations d6b57180 precede the submitted checks. Reviewed the grammar, examples, derivation, coverage tables, compiler and types, tracker and D-AV-02. The other changes from the base are the concurrent A3 claim and predictions. D-AV-02 remains proposed.

## F1 — blocking — Quoted text can be read as a name-introducing keyword

AVC-L11, prompt required work 2 and 9, AV-A2a.md §§5.2–5.3, §11 row 5 and appendix gcheck.py at lines 980–988. L8 compares prior token values without checking their kinds. The candidate text can be rejected solely because a quoted STRING contains a word such as predicate. The source specification says keyword-like text inside a string is only text.

After extracting the appendix scripts as in §14, call gcheck.check on A-schematic-finding.ppl bytes with just b'"Draft"' replaced by b'"predicate"'. The result is ('L','L8'). The same happens with "reference" and "recommendation". "always" passes. The minimal program below also fails. The existing compiler accepts the A JSON counterpart with package.state set to "predicate" without diagnostics.

~~~
language ppl-1
capabilities ppl-core-v0
package demo state "predicate" end package
program scope s holds when always end program scope
~~~

Expect derivability in all four variants under package ::= ... state STRING. Compare typed tokens for the full introducing phrase and its exceptions. Add controls for quoted keyword values, escaped equivalents, and actual reserved words in name positions. Keep negative L8 coverage. The proposal need not change its keywords.

## O1 — optional — Wide lists in the evidence checker

In the minimal program replace the state with "Draft" and always with all( followed by 1,200 comma-separated always operands and a closing parenthesis. The 8,528-byte input at depth one passes E1 and N1 limits but gcheck.check raises RecursionError on Python 3.10.5. This is an appendix tool, not the shipped parser. Document the limit or make repeated elements iterative. Include a wide-list test for future parser work.

## O2 — optional — Clarify contract completeness and Need identity

In §§8, 10 and 11 row 36 distinguish an explicit contract with a criterion hole from a whole-contract hole. Adding C's assessment to G's q.alt gives no preview diagnostics and UNRESOLVED_AUTHORING_HOLE normally. The EBNF permits this, but “only after a complete contract” could suggest otherwise. Also qualify §10's Need-key shorthand. Alongside package, query and digest, identity.ts includes subject, episode and, where consulted, encounter.

## Evidence

check-pack.py and git diff --check passed at the target and on the merged files. Replayed §14 scripts from the merged checkout, Node 24.12.0 and Python 3.10.5. The table covers the core declaration and expression families including H and I. Obtained 41 reachable productions, no LL(1) conflicts, nine derivable examples, 20 accepted variants, 76 expected rejections, 13 caught faults, 64 compiler predictions, O1–O8 and 24 surveyed programs. The compiler observations concern JSON. No native parser or physician testing took place. Keep AV-A2b and AV-B1a queued.

Verdict: changes-requested

## Re-review 1

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: dfc0e1a7526521251cec93d74d8d857927723177
Claim base: 50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd

2026-12-21. Claim ff73b98e, expectations 978fa52d before the repair. Verified in-review at target, three authorized paths, unchanged expectations and identical A2a work products at merged 4843c8c0156527d9eb0a28edcc7fa3c2836e28bc. Reviewed the construct table amendments against compile.ts, identity.ts and the proposal. No change to grammar.ebnf, original examples, decisions or compiler.

- F1 resolved. Independently ran the minimal example above with predicate, reference and recommendation as package state strings. Each gives L8 in the original and parses in the replacement. The phrase, predecessor and exception tests now all require word tokens. The reserved-name controls still reject.
- O1 resolved. My 8,528-byte, 1,200-operand example reproduces RecursionError before and succeeds after. Nesting 17 levels still gives N1. Explicit stacks cover both parsing and depth counting.
- O2 resolved. The table and prose distinguish an explicit contract with a criterion hole from a whole-contract hole, including the preview assessment boundary. The runtime key includes the query identity, digest, subject, episode and only the consulted encounter.

Python 3.10.5, Node 24.12.0. Ran check-pack.py --base 50d708c3 in a clean target clone and on the merged branch, plus default pack and git diff --check. All passed. Ran the Repair 1 reproduction block on the identical merged files. r1-run.py with and without ORIGINAL=1 reproduced the predictions. AVC-L11 has 41 reachable productions, zero LL(1) conflicts, 9/9 examples, 20/20 accepted variants, 76/76 rejections, 36/36 lexical, 21/21 width/depth, 4/4 native, 1,428/1,428 strings and 940/940 names. r1-differential.py agreed on 2,175/2,175. r1-compile-check.cjs 75/75, r1-identity.cjs 11/11 plus 4/4 relations. r1-faults.py caught 24/24 including the token and recursion reversions. Original faults.py 13/13. observe.cjs and survey.py reproduced O1–O8 and 24 program files.

No remaining blocking finding. This accepts specification evidence only. No shipped parser, full library rerun or physician validation. D-AV-02 remains proposed. AV-A2b may start, and AV-B1a may start provisionally under its acceptance gate.

Verdict: accepted
