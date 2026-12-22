# AV-B1a independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 49bb98e4e03914d6d737a01d22801a8a793c8eb5
Claim base: e5627e689b7c7fbca57fece2d603156027d18954

2026-12-21. Confirmed in-review on feat/ppl-av-b1a. Main 6a7be52c, claim 4db4a683, predictions b4c8fad0. Five authorized paths. W19 correction retained the original and the arithmetic reproduces 36,020. Provisional on D-AV-02, still proposed.

## F1 — blocking — Callers can change the vocabulary for subsequent calls

AVC-L07, prompt item 4, src/native/lexer.ts:21 and :323. ReadonlySet is a TypeScript type. The exported live Set controls word recognition. From libs/pathway-language after build I reproduced in a disposable Node process:

~~~js
const m = require('./dist/native/lexer')
const b = Buffer.from('language ppl-1\ncapabilities ppl-core-v0\npredicate policy')
console.log(m.lexNative(b, 'f').diagnostics.map(d => d.code))
m.RESERVED_WORDS.delete('policy')
console.log(m.lexNative(b, 'f').diagnostics.map(d => d.code))
~~~

Actual [L8] then []. Expected [L8] twice for identical bytes and file. Keep lookup state private, expose only a detached or genuinely immutable inventory if needed. Freezing a Set alone does not disable delete. Add consumer-level regression tests for removing and adding words, verifying stable token kinds and diagnostics.

## Integration observations

The three reported precedence differences all reject. I support the prose-based L2 for a lone CR and L7 at the first missing separator. Pin the header whitespace interpretation and these contrasts alongside A2b's diagnostic repair. A2b needs to distinguish raw inclusive spans from public zero-width points, including E1 and missing header lines. Avoid changing the cross-slice contract unilaterally.

## Checks

Node 24.12.0. npm ci --offline, npm run typecheck, npm run build and npm test -- --runInBand on the fresh baseline yielded 1,939 tests in 45 suites. Rebuilt at target, focused native/lexer 61/61 and full 2,000/2,000 in 46 suites. Replayed the embedded fault runner in the isolated clone, all 14 caught, clean after restoration. Pack, explicit --base e5627e68 and git diff --check passed. No Node 22 rerun or human test. No parser, lowering or index changes. No syntax approval granted. After repair, acceptance still requires D-AV-02.

Verdict: changes-requested

## Re-review 1

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: cf30b42d86c39f4b93d52c5f8c2d60f7a0e5ec0e
Claim base: 58e36610a2709e104740e7b289a9b0afde6fb727

2026-12-22. Verified in-review. Claim f4b84a46, expectations 2562d924. The four changed paths are authorized. The test file is unchanged since expectations.

**F1 resolved.** Recognition and the byte limit now use private values. In the built module, deleting policy throws TypeError on the frozen array. After catching it and replacing both exports, identical inputs still produced L8 and E1. The inspection array is internal to this module's consumers. No package index change. The lone CR, missing separator and header whitespace contrasts are pinned. The A2b diagnostic harness passed 125/125 against this build.

Node 24.12.0. Typecheck and build passed, 2,017/2,017 tests in 46 suites. Extracted Appendix R1.B and reran all 22 faults in the isolated checkout. All caught with 78/78 controls before and after and source restored. Pack and whitespace checks passed. No Node 22 or human trial.

No technical blocker remains. D-AV-02 is still proposed. EXECUTE §4 and DECISIONS require owner syntax approval before acceptance. No parser work released.

Verdict: awaiting-decision
