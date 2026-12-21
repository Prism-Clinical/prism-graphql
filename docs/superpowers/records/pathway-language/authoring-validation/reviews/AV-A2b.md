# AV-A2b independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 6c3294dd52ada6546d7fba336a5c9c7ce9cf6aa0
Claim base: e5627e689b7c7fbca57fece2d603156027d18954

2026-12-21. In-review on fetched branch. Claim cf76f4ac, predictions 649a4691 and 6fe9875f precede submission. Inspected diff including concurrent A4 history. A2b work products unchanged on a1c1846c. D-AV-01 remains proposed.

## F1 — blocking — Diagnostic spans are undefined for errors without tokens

AVC-L12, R-SEM-5, prompt items 2–3. Artifact §§5.2 P4, P7–8 and 6.2 require token spans for L/V, forbid endpoints in comments or whitespace and call EOF the only zero-width form. An invalid character can be inside a comment, a header line can be absent, and an invalid escape can prevent a token from existing. The rules cannot locate these diagnostics consistently. P8 also requires point:true for E1, while the concurrent lexer's Span has no point flag.

I ran lexNative on the header 'language ppl-1' LF 'capabilities ppl-core-v0' LF followed by a hash, space and literal U+200B. Actual L3 is 3:3 in a comment. Just 'language ppl-1' plus LF gives V3 at 2:1 on a missing line. Both have identical start and end and no point field. An oversized file gives E1 at 1:1 without a flag. The first is one character, the others need explicit point semantics. An inclusive-end conversion adding one to all three would highlight a nonexistent character.

Restrict token-endpoint rules to the relevant constructs. Specify spans for malformed tokens, comments, missing/empty lines, escapes, EOF and encoding errors, point representation and editor conversion. State how raw lexer codes/spans become native diagnostics. Add exact contrasting examples including a supplementary character and align with the B1a conventions or identify the needed follow-up. Do not change the lexer in this specification repair.

## Other checks

The enclosing declaration fallback plus nearest ancestor metadata satisfies R-SEM-5. Preserve this distinction for B3. Reviewed the production mapping, identity projections, normal and preview behavior and B4 criteria. Python 3.10.5, Node 24.12.0. check-pack.py --base e5627e68 in clean target clone, default on merged tree and git diff --check passed. Ran §10.4 on identical merged artifacts. verify.cjs 47/47, spans.py 107/107, faults.py VF1–VF7 caught. Both historical comparisons and three GERD hole locations reproduced. These checks use hand lowerings. No implemented native compiler or human trial was tested.

Verdict: changes-requested
