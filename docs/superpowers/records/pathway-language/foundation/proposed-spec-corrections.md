# Proposed corrections to the PPL foundation spec

2026-12-27. This page proposes. **It changes nothing.** SPEC and PLAN are not edited. The owner decides what goes in.

It collects what the trial found that the spec leaves open or gets wrong, from slices P0.1, P0.2, P0.6 and P0.7, and from the review of those slices (section D). Section E is left open for later findings.

## How to read this page

**Kind**

| Kind | Meaning |
|---|---|
| **SPEC wrong** | The spec says something that is false, or two of its lines disagree |
| **PLAN wrong** | The same, for the plan |
| **SPEC open** | The spec does not say, and two builders could choose differently |
| **Already answered** | The current spec settles it. The line is cited and no wording is proposed |

**Labels.** *Verified*: I read it at the place cited, or ran it. *Reported*: the trial's statement, which I did not check. *Judgement*: my opinion. Every proposed wording is a Judgement.

**Owner must decide** is "Yes" where there is a real choice with different results. "No" means the wording only states what the spec already implies, or picks the stricter reading. All wording still needs the owner's approval before SPEC is edited.

**Sources**

| Short name | File | Branch on `origin` | Commit |
|---|---|---|---|
| SPEC | `docs/superpowers/specs/2026-12-24-ppl-text-cql-foundation-design.md` | `docs/ppl-gap-analysis` | `bbda74f3` |
| CARDS | `docs/superpowers/plans/2026-12-24-ppl-foundation/phases-1-7.md` | same | same |
| README | `docs/superpowers/plans/2026-12-24-ppl-foundation/README.md` | same | same |
| NOTES | `libs/pathway-language/trial/NOTES.md` | `spike/ppl-foundation-trial` | `1ae19d21` |
| RECORDS | `libs/pathway-language/trial/notes/records.md` | same | same |
| LIB | `libs/pathway-language/src/` | same | same |
| G4 | `libs/pathway-language/trial/Ppl.g4` | same | same |
| EFFECT | `docs/superpowers/records/pathway-language/foundation/effect-on-other-plans.md` | `docs/ppl-foundation-effect` | `402daa4d` |

A citation is `NAME:line`.

**Two things this page does not assume**

- **SPEC section 14 is not yet confirmed by the owner** (SPEC:511). Findings A1, A3, A4, A5 and A9 are "already answered" only by section 14 text (R-LANG-10 to 13, R-UND-7 to 9). If the owner does not confirm it, they reopen.
- **Whether a provider answer may settle an unreadable record** (SPEC:502) is open. Finding B5 touches it and says where.

## Summary

| Kind | Count | Findings |
|---|---|---|
| SPEC wrong | 8 | A6, A21, A22, B1, B2, C1, D1, D3 |
| PLAN wrong | 1 | B3 |
| SPEC open | 36 | A2, A7, A8, A10, A11, A12, A13, A14, A15, A17, A18, A19, A23, A25, A26, A27, A28, B4 to B9, C2 to C9, D2, D4, D5, D6, D7 |
| Already answered | 10 | A1, A3, A4, A5, A9, A16, A20, A24, C10, C11 |
| **Total** | **55** | |

Section D was added after the slice review. D1, D2, D4 and D7 extend B1, A8, A27 and C5; D3 extends A22. They are counted, but they add no new owner decision.

**The owner must decide nine**

| Finding | Question |
|---|---|
| B1, D1 | Long numbers and numbers outside the 64-bit range: keep today's rule, or exact decimals and accept a listed change? |
| B4 | How is an unreadable list or object kept, without JSON coming back under another name? |
| C1 | Composition K4 to K7: rewrite for text after phase 3, or run on the old JSON engine as research? |
| C2 | Does the spec replace OD-3, OD-5, R-PROD-3, D-AV-09 and R-SEM-1? |
| C3 | The new wording for OD-1, OD-2 and OD-9, which the primary objective reverses |
| C4 | Retire seven AV slices when P0.8 is accepted? (The pause of AV-A4, AV-B1a and C3 is already made: README:91-99) |
| C6 | May one case file hold both the patient and the expected results? |
| C7 | May foundation work change the engine before the Composition study ends (OG-K9)? |
| C8 | Is new research JSON under `docs/` allowed, or only historical JSON? |

---

## A. From the grammar and conversion notes (P0.1, P0.2)

### A1. R-LANG-4 contradicts the 5.1 example
- **Kind:** Already answered
- **Problem:** `codesystem "Demo": 'demo-cs'` has no `version`, and nothing called it optional (NOTES:34). Reported.
- **Answer:** "`version` is optional on `codesystem` and `valueset`, as in CQL" (SPEC:216). Verified. The library `version` stays required; the trial grammar lets it be left out (G4:39, Verified), so a later check must reject that. See A2.

### A2. The optional clauses are listed in three places, and `settles` in none
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** R-LANG-4 says every clause is required unless called optional (SPEC:210). The optional ones are spread over R-LANG-5 (SPEC:211), R-LANG-11 (SPEC:216) and 5.4, which adds `heading` and `urgency` (SPEC:245). `settles` is "required" in R-FIX-1 (SPEC:318) but rejected under policy version `0` (SPEC:336). The trial had to guess that a question may leave it out (NOTES:45). Verified for the spec lines.
- **Proposed wording** (replace R-LANG-5):
  > **R-LANG-5** This is the full list of optional clauses: `nonclinical`; a `rationale` on the library or any declaration; `cites`; `quote`; `ask`; `version` on `codesystem` and `valueset`; `heading` and `urgency` on a finding. `quote line N '…'` may repeat, once for each line. `settles` is not optional: under policy version `'0'` it is an error, and under version `'1'` every `ask` must have it. Every other clause is required, including `version` on `library`.
- **Cards:** P1.4, P1.7, P1.8 (`MISSING_CLAUSE` tests), P6.4.

### A3. `requires undecided "X"` has two readings
- **Kind:** Already answered
- **Problem:** One undecided condition, or the whole list (NOTES:35). Reported.
- **Answer:** R-UND-7, `undecided list "X"` (SPEC:234). The trial grammar has it (G4:272). Verified.

### A4. `finding` urgency has no decided form
- **Kind:** Already answered
- **Problem:** NOTES:36. Today's compiler accepts only an undecided urgency (LIB:compile/compile.ts:927, Verified).
- **Answer:** R-UND-9 (SPEC:236). Verified.

### A5. CQL words and PPL words used as unquoted names
- **Kind:** Already answered
- **Problem:** Without CQL's `reservedWord` rule, `define "A": null` reads `null` as a name (NOTES:20). CQL keywords such as `implies` were accepted as names (NOTES:29). PPL's own words are now rejected as names (NOTES:28). Reported.
- **Answer:** R-LANG-12 (SPEC:217). P0.2 copied CQL's `keywordIdentifier` rule (NOTES:64; G4:356, Verified).

### A6. "Keep the licence notice": there is none to keep
- **Kind:** SPEC wrong · **Owner must decide:** No
- **Problem:** SPEC 6.4 says to keep the licence notice (SPEC:280). `cql.g4` has no notice of its own (NOTES:21, Reported; I did not open the upstream file).
- **Proposed wording** (SPEC 6.4, replace "Keep the licence notice and record what was removed or added"):
  > `cql.g4` carries no licence notice of its own. Name its source, tag and commit in the grammar file, include the Apache 2.0 licence text beside it, and record what was removed or added.
- **Cards:** P1.1 (`NOTICE.md`, CARDS:13).

### A7. CQL's `concept` and `code` statements are not in the ledger
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** `concept` starts a statement in CQL and is a clause inside `evidence` in PPL (NOTES:25). R-LANG-1 covers only words that start a statement (SPEC:207), so it is not broken, but ledger 6.2 has no row for CQL's `concept` or `code` definitions (SPEC:260-272, Verified). A builder does not know which error they give. Other clause words reuse CQL words in a new place: `version`, `in`, `from`, `to`, `when`, `same` (NOTES:27).
- **Proposed wording** (ledger 6.2, add to the "Leave out" row): `concept` and `code` definitions. And add to R-LANG-1:
  > A clause inside a Prism statement may reuse a CQL word. `concept` at the start of a statement is CQL's concept definition and is rejected by R-CQL-2.
- **Cards:** P1.6 (one more T3 test).

### A8. Record field names that are keywords
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** Case files share the PPL lexer (SPEC:107). `episode`, `encounter`, `kind` and `concept` are keywords there, and the record model has fields with those names (NOTES:30; LIB:s1/payload.ts:19-32, Verified). R-LANG-12 says PPL's words cannot be unquoted names (SPEC:217). So `episode: 'E1'` inside a record needs a stated exception.
- **Proposed wording** (4.4, new rule):
  > **R-CASE-7** Inside `Tuple { … }` a field name may be any word, including a PPL or CQL keyword. R-LANG-12 does not apply to field names.
- **Cards:** P3.3, P3.4.
- **See also:** D2, which confirms this with the trial lexer and adds `code` and `sources`.

### A9. List separators, `none`, free order, where `rationale` and `cites` go
- **Kind:** Already answered
- **Problem:** Four guesses (NOTES:40-43). Reported.
- **Answer:** R-LANG-11 (SPEC:216). Verified. Two small points remain: A10 and A11.

### A10. Where the library's `nonclinical` and `rationale` go
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** R-LANG-11 makes order free after the `library` line and lets `rationale` follow any declaration (SPEC:216). With free order, a `rationale` after a late `nonclinical` could belong to the library or to the declaration before it. The trial fixed the order: `nonclinical`, then `rationale`, then declarations (NOTES:42; G4:18, Verified).
- **Proposed wording** (add to R-LANG-11):
  > `nonclinical` and the library's `rationale` come directly after the `library` line, in that order, before any declaration. Any other `rationale` or `cites` belongs to the declaration it directly follows.
- **Cards:** P1.4.

### A11. How an empty expansion is written
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** `EVIDENCE_NEVER_MATCHES` needs an empty value set (SPEC:347). R-LANG-11 says `none` writes an empty list (SPEC:216). The trial grammar writes it `codes { }` (NOTES:43; G4:160, Verified). Two spellings for one thing.
- **Proposed wording** (add to R-LANG-11):
  > An expansion with no codes is written `codes none`. `codes { }` is an error that suggests it.
- **Cards:** P1.4, P6.13.

### A12. Commas in `admit` separate both the rules and the kinds
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** `admit episode same, encounter same, kind 'A', 'B'` (SPEC:177) parses, but reads oddly (NOTES:44). Reported; Judgement on readability.
- **Proposed wording:** none. It is not ambiguous to the parser. If the clinician review design finds that readers misread it, give `kind` its own clause then.
- **Cards:** P1.7 only if changed.

### A13. Mistakes the grammar accepts and no card rejects
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** The trial grammar accepts `lines 1.5 to 2`, `ppl 7`, `"X".anything` and a citation that cites something, "for later checks to reject" (NOTES:49). P1.4 tests `ppl 3` but names no code (CARDS:31). No card tests the other three, and SPEC 6.5 has no code for an unsupported `ppl` number (SPEC:285-292). Verified.
- **Proposed wording** (5.2, new rule):
  > **R-LANG-14** The number after `ppl` must be one this compiler supports; otherwise `UNSUPPORTED_LANGUAGE_VERSION`, and nothing else is read. Line numbers are whole numbers of 1 or more, and `lines A to B` needs A ≤ B. Only `.value` may follow a name (R-CQL-3). `cites` on a citation is an error (R-LANG-11).
- **Cards:** P1.4 (line numbers, `cites` on a citation, the code name), P2.2 (`"X".other`).

### A14. A syntax error is reported on the wrong line
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** For `define "A": "B" and` the error lands on the first word of the next line, and the next `define` gets a false second error (NOTES:53). R-FIX-8 requires a position but does not say which (SPEC:413). Reported.
- **Proposed wording** (add to R-FIX-8):
  > When a statement ends too early, the error is placed at the end of that statement, not at the start of the next, and the next statement is read normally.
- **Cards:** P1.3 (add this case to its tests).

### A15. A missing closing quote swallows the rest of the file
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** CQL strings may span lines, so a missing quote takes in text up to the next quote or the end of the file (NOTES:54). Reported. One typing mistake can then hide whole declarations, including an exclusion, behind one error.
- **Proposed wording** (5.2, new rule; a rejection, which R-CQL-2 allows):
  > **R-LANG-15** A string or quoted name may not contain a raw line break. Write `\n`. A line that ends inside one gives one error at the opening quote, and reading continues on the next line.
- **Cards:** P1.3, P1.4, P1.9. P3.16 already tests line breaks in written cases (CARDS:208).

### A16. Parser messages are token lists, not sentences
- **Kind:** Already answered
- **Problem:** NOTES:55. Reported.
- **Answer:** R-FIX-8 "plain message" (SPEC:413) and P1.3 (CARDS:24). Verified.

### A17. The library version has no place today, and a case does not check it
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** Text requires `library X version '…'`. Today's input has only `package.id` and `state` (LIB:compile/compile.ts:727, Verified), so the trial drops the version (NOTES:71). A case names `program X version '…'` (SPEC:111) and nothing checks it; the trial wrote `'0'` (RECORDS:39). The spec does not say what version a converted program gets, whether a case's version must match, or whether the version enters any identity.
- **Proposed wording** (add to R-LANG-9):
  > Conversion adds one thing JSON lacks: the library `version`. A converted program gets `'0'` unless its history gives a better one. The library version is not part of a contract identity (R-ID-5).

  And in 4.4:
  > **R-CASE-8** The `program` line must name the library and version of the program the case runs against. A mismatch is an error, not a pass.
- **Cards:** P2.9, P2.10, P3.3, P3.5, P4.2.

### A18. `codesystem … version` has no meaning yet
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** R-LANG-11 allows the version (SPEC:216). Today a code carries only a system name, so the trial refuses it (NOTES:72), but only when an expansion uses that code system (`trial/to-today.ts:79-81` on the trial branch, Verified). An unused versioned code system converts with no error and vanishes (D4). A version that is written but never used looks like a limit and is not one.
- **Proposed wording** (add to R-LANG-11):
  > Until a later specification says how a code system version takes part in matching, `codesystem … version` parses and is then rejected with "not available yet", whether or not anything uses that code system.
- **Cards:** P1.4, P2.6.

### A19. Does `rationale` affect identity?
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** `rationale` may sit on any declaration (SPEC:211). Today's input cannot hold it on a code system, value set, expansion, citation or undecided item (NOTES:73, Reported). R-ID-6 lists spacing, comments and order as never affecting a contract identity (SPEC:103), and does not mention `rationale`.
- **Proposed wording** (add to R-ID-6):
  > Nor does `rationale` text, on the library or any declaration.

  Not checked: whether today's identity of any declaration includes its `rationale`. If it does, R-ID-5 wins and this wording needs an exception; P4.2's table will show it.
- **Cards:** P2.6, P4.2.

### A20. An undecided item that nothing uses
- **Kind:** Already answered
- **Problem:** The trial refuses it, because dropping it would drop the publication block (NOTES:74). Reported.
- **Answer:** R-UND-2 (SPEC:239) and P2.7: "still reported, and still blocks publication" (CARDS:99). Verified.

### A21. The list of new forms in steps 1–5 is incomplete
- **Kind:** SPEC wrong · **Owner must decide:** No
- **Problem:** Section 9 says steps 1–5 add `or`, `not` and "undecided items inside a condition" (SPEC:438). Two more forms are also new. Today's compiler rejects `define "X": undecided "Y"`, which is the spec's own 5.3 example (SPEC:228), because a hole is allowed only in listed positions (LIB:compile/compile.ts:262, Verified). It rejects one item used twice with `duplicate hole identifier` (LIB:compile/compile.ts:943, Verified; R-UND-8). NOTES:79-83. P2.7 already calls all three "new abilities" (CARDS:100), so only the spec sentence is short. R-UND-5's "these cover every undecided position the compiler accepts today" (SPEC:233) is true, but reads as if 5.3 worked today.
- **Proposed wording** (replace the second sentence of SPEC:438):
  > They do add forms the engine did not accept: `or`, `not`, an undecided item inside a condition or as a whole `define`, and one undecided item used in several places. No JSON result exists to compare these with.
- **Cards:** none change. P0.4 should know that the UTI draft cannot use these forms through `toToday`.

### A22. R-LANG-9's list of fields that conversion removes is incomplete
- **Kind:** SPEC wrong · **Owner must decide:** No
- **Problem:** R-LANG-9 names the fixed-value fields `subject`, `output` and `answerType`, and says any other field with no text form is a defect to raise (SPEC:214). The trial found three more (NOTES:87-89):
  - `ppl.capabilityProfileVersion`, always `ppl-core-v0` (LIB:compile/compile.ts:720, Verified).
  - `contract.obligations`, always the one `disjoint(establishes, refutes)` pair (LIB:compile/compile.ts:464-484, Verified).
  - `nonclinical: false`, which text writes by leaving the word out (LIB:compile/compile.ts:727, optional member, Verified).
- **Proposed wording** (R-LANG-9, replace the last list item):
  > and fields with one fixed value (`subject`, `output`, `answerType`, `ppl.capabilityProfileVersion`, and `contract.obligations`, which is always the one `disjoint` pair). `ppl.languageVersion` becomes the `ppl` line. `nonclinical: false` becomes leaving the word out. A one-item `all` becomes the item itself (T1).
- **Cards:** P2.9 ("a field with no text form throws", CARDS:110), P2.5.
- **See also:** D3, which adds the one-item `all` and one more shape.

### A23. An action whose citations differ from its recommendation's
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** R-LANG-9 covers only the equal case (SPEC:214; NOTES:88). Text has no place for an action's own citations. Verified: in the 16 `.ppl.json` files on the trial branch, 6 recommendations carry citations and none differ from their action's.
- **Proposed wording** (add to R-LANG-9):
  > A recommendation has one citation list. A JSON program whose action cites something else cannot be converted and is reported; none exists today.
- **Cards:** P2.9, P2.10.

### A24. `true`, flat `and` chains and parentheses
- **Kind:** Already answered
- **Problem:** Two guesses (NOTES:93-94). Reported.
- **Answer:** P2.4: `true` is an empty `all`, one chain is one `all`, parentheses stay nested (CARDS:83-84). T1: a one-item `all` becomes the item itself (SPEC:446). Verified.

### A25. A value set with no version, and `@` inside an ID
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** IDs join as `id@version` (CARDS:89). The trial guessed that no version gives an ID with no `@` (NOTES:95, Reported). Then `'a@1'` with no version and `'a' version '1'` are the same ID from two different texts.
- **Proposed wording** (add to R-LANG-11):
  > An ID written with a separate `version` must not contain `@`. With no version, the ID is used as written.
- **Cards:** P2.5, P2.6.

### A26. An escape CQL does not define, such as `'\q'`
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** The copied CQL token accepts it and the spec does not say what it means (NOTES:96, Reported). R-LANG-13 covers only escapes that give invalid Unicode (SPEC:218). The trial made it an error.
- **Proposed wording** (add to R-LANG-13):
  > An escape that CQL does not define, such as `\q`, is also an error at the escape.

  P0.5 should record what the official CQL tools do with `'\q'` (see E).
- **Cards:** P1.4 ("escapes inside strings match CQL's rules", CARDS:31).

### A27. Unused `codesystem` and `valueset`
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** The trial does not report them (NOTES:97). `UNUSED_DECLARATION` is "no recommendation or finding depends on it" (SPEC:350), which does not say whether it covers code systems, value sets, expansions and citations.
- **Proposed wording** (R-FIX-2 table, `UNUSED_DECLARATION` row):
  > No recommendation or finding depends on it. This covers every kind of declaration, including `codesystem`, `valueset`, `expansion` and `citation`.
- **Cards:** P6.14.
- **See also:** D4.

### A28. Names that begin with `ctx.`
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** Today's compiler reserves them (LIB:compile/compile.ts:822-823, Verified). The spec does not mention it, and text has no context references (NOTES:98). Table 6.5 maps `INVALID_DECLARATION_ID` only to duplicates and badly formed names (SPEC:289).
- **Proposed wording** (6.5, `INVALID_DECLARATION_ID` row, add):
  > For the reserved `ctx.` prefix: none. Text has no context references, so a quoted name may begin with `ctx.`.
- **Cards:** P3.7 (list any example that tests the prefix as "text cannot express").

---

## B. From the records and case notes (P0.6)

### B1. "Exact decimal value" does not keep today's rule for long numbers
- **Kind:** SPEC wrong · **Owner must decide:** Yes
- **Problem:** R-REC-2 says exact decimal value "keeps today's rules" (SPEC:91). Today numbers are held as 64-bit floating point (LIB:s1/payload.ts:76, Verified by reading), so `9007199254740993` and `9007199254740992` are one record, and so are `0.1` and `0.1000000000000000055` (RECORDS:31; the trial ran this, I did not). By exact decimal they are two. Two copies that are one today would become a conflict. No fixture has such a pair. Steps 1–5 must not change any result (SPEC:438), and P3.10 requires unchanged digests (CARDS:177).
- **Proposed wording.** Two options.
  - **Option 1, recommended (Judgement):** keep today's rule.
    > A number's `text` is the shortest decimal that reads back as the same 64-bit floating-point value, so 1, 1.0 and 1E0 are the same, 0 and -0.0 are the same, and two numbers that differ only beyond that precision are the same. This keeps today's rules (fixtures CAN-08 to CAN-10).
  - **Option 2:** keep "exact decimal value", replace "This keeps today's rules" with "This keeps today's rules for every number that 64-bit floating point holds exactly. Numbers that differ only beyond that are one value today and two here", and list it in section 9 as a deliberate change.
  - Why option 1: the field is unreadable either way and the result stays Unknown, so nothing is gained by splitting, and steps 1–5 stay free of changes. When PPL gets real numbers (6.3), that design chooses again.
- **Cards:** P3.1 (CARDS:130), P3.10, P4.2.
- **See also:** D1. Numbers outside the 64-bit range make the same point more sharply, and each option needs one more sentence, given there.

### B2. `malformed '…'` has no kind in the case format
- **Kind:** SPEC wrong · **Owner must decide:** No
- **Problem:** R-CASE-1 writes `malformed '…'` (SPEC:122). R-REC-2 requires a kind (SPEC:90). Card P3.3 says both "use the text forms the trial chose" and `malformed '…'` (CARDS:140). RECORDS:32. Verified.
- **Proposed wording** (replace R-CASE-1):
  > **R-CASE-1** An omitted field is `Absent`. A bad value is written on purpose, with its kind: `malformed null`, `malformed number '1.0'`, `malformed boolean 'true'`, `malformed text 'Maybe'`, `malformed structure '…'`. A value that is not allowed in its field and is written without `malformed` is an error, and so is `malformed` on a value that is allowed. Nothing is defaulted.
- **Cards:** P3.3, P3.16.

### B3. The plan's `Field` type does not match R-REC-2
- **Kind:** PLAN wrong · **Owner must decide:** No
- **Problem:** The plan has `malformed` with `text` and `reason` (README:230). R-REC-2 has `kind` and `text` (SPEC:89-90). RECORDS:33. Verified.
- **Proposed wording** (README:230):
  > `| { readonly state: 'malformed'; readonly kind: 'null' | 'number' | 'boolean' | 'text' | 'structure'; readonly text: string }`
- **Cards:** P3.1, P3.2 (CARDS:135 already names the five kinds), P3.12.

### B4. An unreadable list or object has no normal form
- **Kind:** SPEC open · **Owner must decide:** Yes
- **Problem:** R-REC-2 gives a normal form for numbers only (SPEC:91). Today `{a: 1, b: 2}` and `{b: 2, a: 1}` in a field are equal (RECORDS:34), because records are compared in a form that sorts keys (LIB:s1/payload.ts:49, RFC 8785; Verified by reading). Compared as plain text they would differ. The harder point: the `text` of a `structure` is a nested value written as text. Without a rule, it will be JSON, which is the failure the spec names: "JSON survives under another name" (SPEC:51).
- **Proposed wording.** Two options (add to R-REC-2).
  - **Option 1, recommended (Judgement):**
    > A structure's `text` uses CQL's spelling (`Tuple { … }` and `{ … }`), with names in code-point order, no spacing, and numbers in the number normal form. It is only compared and shown. No part of PPL reads inside it.
  - **Option 2:** keep no content, only the kind and a fingerprint supplied by the service. Smaller, but P3.10 needs the original value back to keep today's digests (CARDS:178), so it cannot start before phase 4.
- **Cards:** P3.1, P3.2, P3.10, P3.16. Affects B6 and B7.

### B5. Is a choice that is not allowed, such as `'Maybe'`, malformed or present?
- **Kind:** SPEC open · **Owner must decide:** No, but see the note
- **Problem:** R-REC-2 describes kind `text` as "text where another kind was expected" (SPEC:90). A choice field expects text, so `'Maybe'` does not fit that description. The trial treats it as malformed (RECORDS:35). The spec's "a bad string" in "absent, `null` and a bad string stay three different things" (SPEC:91) points the same way. Reported; I did not check how today's engine classes such a value.
- **Proposed wording** (R-REC-2, replace the `text` description):
  > `text` (text that is not allowed there: text where another kind was expected, or a value outside the closed list of choices that the record model gives the field)

  The list is the record model's, not the evidence rule's. `'Indeterminate'` is an allowed choice even where a rule neither establishes nor refutes on it.
- **Note:** this makes `'Maybe'` an `invalid` cause under R-FIX-1 (SPEC:324). Whether a provider answer may settle `invalid` records is the owner's open call (SPEC:502). This finding does not assume an answer.
- **Cards:** P3.1, P3.3, P3.12.

### B6. Unrecognized fields: no kind, and the card disagrees with the trial
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** `Unrecognized(name, text)` has no kind, so an unrecognized number or object is only text (RECORDS:36; SPEC:92). And the trial writes an unrecognized field on purpose, `label: unrecognized 'x'`, and treats an unknown field name without it as an error, so a typing mistake is caught (RECORDS:17, 19). Card P3.3 tests the opposite: "an unknown field name is kept as unrecognized" (CARDS:141). R-CASE-1 is silent. Verified for the lines.
- **Proposed wording** (add to R-REC-3):
  > Its `text` uses the normal forms of R-REC-2. No kind is kept, because the field is only reported.

  And in 4.4:
  > **R-CASE-9** A field the record model does not have is written on purpose: `name: unrecognized '…'`. Without `unrecognized`, an unknown field name is an error.
- **Cards:** P3.3 (change its last test), P3.1.

### B7. A record key that cannot be read
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** The spec's example gives `source` and `localId` as fields of the record (SPEC:114). Today they are one `key` object (LIB:s1/payload.ts:20, Verified). A `key` that is itself text or `null` has no text form (RECORDS:37). Today such a record is set aside as unidentified, "missing or malformed key/revision" (LIB:s1/resolve.ts:172-176, Verified); that it then counts as a rejected item is Reported.
- **Proposed wording** (add to R-REC-5):
  > A record needs a readable source, local ID and revision. If any is missing or malformed, no record can be built; the service passes a rejected item, and a case writes a `rejected` statement.
- **Cards:** P3.1, P3.4, P3.8 (fixtures with a bad key become rejected items; the 169 count must still hold), P3.10.

### B8. Leaving out `failure`, `retraction` or `rejected` means "none", silently
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** Today's scenario must write `[]`. In a case, no statement means none, so forgetting a failure is silent (RECORDS:38). A missing failure makes a result look more settled, which is the unsafe direction. R-LANG-4 already uses `none` for "deliberately empty" in programs (SPEC:210).
- **Proposed wording** (4.4, new rule):
  > **R-CASE-10** A case states its failures, retractions and rejected items, or writes `failures none`, `retractions none` and `rejected none`. Leaving one out is an error.
- **Cards:** P3.4, P3.6 (the converter writes `none`), P3.16.

### B9. A full record is long, and most of it repeats
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** A full record is 8 lines and 412 characters; record type, subject, episode, encounter, author and provenance repeat in every record of a case (RECORDS:25-27). A shared default would shorten it but break "nothing is defaulted" (SPEC:122). Reported.
- **Proposed wording:** none. Keep R-CASE-1. If the clinician review design needs shorter cases, an explicit `defaults Tuple { … }` statement at the top of a case, shown expanded in every report, is the form to consider then.
- **Cards:** none now.

---

## C. From the page on other plans (P0.7)

Section 11 of the spec says "I read the slice lists and decisions, not every slice in full" (SPEC:484). EFFECT read further. Its facts are Reported here unless marked; I checked one citation on the Composition branch and the gap-analysis lines.

### C1. The Composition study is not "unaffected"
- **Kind:** SPEC wrong · **Owner must decide:** Yes
- **Problem:** Section 11 says the study's records "are not architecture and are unaffected" (SPEC:482). Slices K4 to K7 write and run JSON programs (EFFECT:140-143, 147). Verified for K4: its prompt names `*.companion.ppl.json` files (`origin/feat/ppl-composition-workstream`, `composition/prompts/K4.md:15`).
- **Proposed wording** (section 11, replace the Composition row):
  > | Composition study | Its extraction and research records (K1b to K3, K8, K9) are unaffected. K4 to K7 write and run JSON programs and are re-planned: *[owner's choice: written in text after step 3, or run on the last JSON engine as research only]* |
- **Owner:** the choice in brackets (EFFECT:33, 207-212).
- **Cards:** none in this plan.

### C2. Section 11 does not replace the approved directions that keep JSON
- **Kind:** SPEC open · **Owner must decide:** Yes
- **Problem:** OD-3, OD-5, R-PROD-3, D-AV-09 and R-SEM-1 in the authoring-validation plan still say JSON stays or digests are preserved (EFFECT:189-195). Section 11 names none of them (SPEC:470-482, Verified). An agent working in that plan will treat them as in force.
- **Proposed wording** (section 11, new rows, if the owner agrees):
  > | OD-3, R-PROD-3, D-AV-09: JSON is phased out slowly, or stays as the internal form | Replaced by 4.1. JSON is removed |
  > | OD-5: cases and results may stay structured files | Replaced by 4.4 |
  > | R-SEM-1 (from OD-6): identities and digests are preserved | Replaced by R-ID-4 and R-ID-5: digests change, and what shares an identity does not |
- **Cards:** P7.2.

### C3. Section 11 does not mention the decisions that people write PPL
- **Kind:** SPEC open · **Owner must decide:** Yes
- **Problem:** OD-1, OD-2 and OD-9 have people write PPL and keep AI out (EFFECT:199; gap analysis README:126-127, Verified). The primary objective in section 2 reverses them (SPEC:29). Section 11 does not list them, and the gap analysis says their new wording "is still to be written" (gap analysis README:221, Verified).
- **Proposed wording** (section 11, new row; the replacement text is the owner's):
  > | OD-1, OD-2, OD-9 and R-PROD-1, R-PROD-2: people write PPL and no AI decides meaning | Replaced by the primary objective in section 2. New wording: *[owner]* |
- **Cards:** P7.2.

### C4. Section 11 gives no verdict for many AV slices
- **Kind:** SPEC open · **Owner must decide:** Yes
- **Problem:** It covers AV-B1a to B10 and AV-A4 only, and for AV-B5 to B10 says only "check for JSON assumptions" (SPEC:480-481). AV-A5b, A6 and every C and D slice are missing (EFFECT:76). EFFECT gives a verdict for each of the 28 unfinished slices (EFFECT:78-107).
- **Proposed wording** (section 11, replace the two AV rows at SPEC:480-481):
  > | AV-A4 to AV-D6, unfinished | Slice by slice in `records/pathway-language/foundation/effect-on-other-plans.md`, section 3.1. *[owner: which to pause now, and which to retire when the trial is accepted]* |
- **Owner:** retiring seven slices when P0.8 is accepted (EFFECT:31). The other half is done: the owner paused AV-A4, AV-B1a and C3 on 2026-12-27 (README:91-99, Verified), so the bracket in the wording above needs only the retire part.
- **Cards:** P7.2.

### C5. "The unmerged lexer is reused only if the trial shows it fits"
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** SPEC:480. The trial generates its own reader and no later card mentions AV-B1a's (EFFECT:81). Reported.
- **Proposed wording:** wait for P0.8. If its report agrees, replace the sentence with "The unmerged lexer is not reused; its 131,072-byte limit is kept (R-LANG-7)."
- **Cards:** none.
- **See also:** D7: no trial slice tests the fit, and P0.8 does not ask.

### C6. Expected results and patient data share one file
- **Kind:** SPEC open · **Owner must decide:** Yes
- **Problem:** 4.4 says "one text format covers patients and expected results" (SPEC:107). Section 11 says the rules that keep expected results independent stay (SPEC:478). P3.5's runner takes the whole case (CARDS:150, Verified). The AV rule says the runner must not receive expectations (EFFECT:216-221, Reported).
- **Proposed wording** (4.4, new rule, if the owner accepts one file):
  > **R-CASE-11** The engine receives only the patient part of a case. `expect` lines are read only by the comparison, after the run. A test proves that changing an `expect` line changes no result.
- **Owner:** one file with this rule, or two files (EFFECT:35).
- **Cards:** P3.5 (split the function; add the test), P3.3.

### C7. Engine changes before the Composition study ends
- **Kind:** SPEC open · **Owner must decide:** Yes
- **Problem:** The study's rules put engine changes after its last decision, OG-K9 (EFFECT:34, 214). The foundation changes the engine from P2.3 on (CARDS:75-78). The spec gives no exception. Its guard script also fails once files are added under the library source (EFFECT:209). Reported.
- **Proposed wording** (section 11, new row, if the owner grants it):
  > | Composition rule that engine changes wait for OG-K9 | Foundation slices are excepted. The study records which engine commit each of its results used |
- **Cards:** none in this plan.

### C8. R-EDGE-4 covers only historical JSON under `docs/`
- **Kind:** SPEC open · **Owner must decide:** Yes
- **Problem:** R-EDGE-4 says "historical JSON in `docs/` records stays as history" (SPEC:134). Composition K3 will write new JSON study records there. EFFECT reads that as allowed and says the owner may read it otherwise (EFFECT:213).
- **Proposed wording** (replace R-EDGE-4, if the owner allows it):
  > **R-EDGE-4** JSON under `docs/` records is not part of PPL, whether it is history or new research data. The library and its tests must not read it.
- **Cards:** P5.11 (the guard already searches only `src/` and `try/`, CARDS:293).

### C9. Step 7 must search every plan, but card P7.2 names four documents
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** The spec says step 7 "must search all plan documents for remaining JSON assumptions" (SPEC:484). P7.2 edits only the RFC, two contracts and Stage A (CARDS:395). EFFECT section 4 already holds the list of places (EFFECT:159-171), and notes that D-AV-01 and D-AV-02 are still marked "proposed" (EFFECT:197).
- **Proposed wording** (CARDS, P7.2 "Files", a plan change):
  > …and every place listed in section 4 of `effect-on-other-plans.md`, or a dated note at the top of each plan that names this spec.
- **Cards:** P7.2.

### C10. A JSON reader inside the library (AV-A5a's design)
- **Kind:** Already answered
- **Problem:** EFFECT:97. Reported.
- **Answer:** R-EDGE-1: the service converts, and "the PPL library contains no JSON adapter" (SPEC:131). Verified.

### C11. The new objective is not written anywhere
- **Kind:** Already answered
- **Problem:** EFFECT:70 calls it Reported, "not in any document".
- **Answer:** It was added to section 2 on 2026-12-27 (SPEC:27-31, 525). Verified. What remains is C3.

---

## D. From the review of the trial slices

Added 2026-12-27, from the review of P0.2, P0.6 and P0.7 (all three passed). The reviewer's facts are **Reported (slice review, verified there by probe)** unless a line says Verified, which means I read it myself at the place cited. `TRIAL` is `libs/pathway-language/trial/` on `origin/spike/ppl-foundation-trial` at `1ae19d21`.

### D1. Numbers outside the 64-bit range
- **Kind:** SPEC wrong · **Owner must decide:** Yes, with B1 (one decision, not two)
- **Extends:** B1.
- **Problem:** Today `1e400` is refused as a "non-finite number" (LIB:s1/payload.ts:126, Verified by reading) and `1e-400` equals `0` (Reported). "Exact decimal value" (SPEC:91) makes both ordinary, distinct values, and the trial test asserts `1e999999999` as a valid normal form (TRIAL:records.test.ts:93, Verified). So "this keeps today's rules" is false here too, and the spec does not say what a number beyond the range is.
- **Proposed wording.** One more sentence for each option in B1.
  - **With B1 option 1 (recommended, Judgement):**
    > A number too large for 64-bit floating point cannot be held as a field value. The service passes a rejected item (R-REC-5), as today, and a case writes a `rejected` statement. A number too small for it is 0.
  - **With B1 option 2:**
    > Numbers of any size are held exactly. Today `1e400` is refused and `1e-400` equals 0; both become ordinary values. This is a deliberate change, listed in section 9.
- **Cards:** P3.1, P3.3 (`malformed number` beyond the range is an error under option 1), P3.10, P4.2.

### D2. Field names inside `Tuple { }` that are keywords
- **Kind:** SPEC open · **Owner must decide:** No
- **Extends:** A8. Same gap; this adds evidence.
- **Problem:** With the real trial lexer, `episode`, `encounter`, `concept`, `code` and `sources` are keyword tokens, and so are `evidence`, `finding`, `case` and `version`. Several are record or coverage field names. The spec's own example writes `episode 'e1' encounter 'n1'` as clauses (SPEC:112) and a full record needs `concept:` as a field. The reviewer lexed both trial case files to confirm it.
- **Proposed wording:** R-CASE-7 in A8, unchanged: field names may be keywords. The other choice, quoting such names, would make every full record quote `"episode"`, `"encounter"` and `"concept"`; I do not recommend it. (Judgement)
- **Cards:** P3.3, P3.4 (coverage fields such as `sources`).

### D3. Two more JSON shapes with no text form
- **Kind:** SPEC wrong · **Owner must decide:** No
- **Extends:** A22.
- **Problem:** R-LANG-9 says conversion removes "only these" fields (SPEC:214).
  - (a) A one-item `{"all": [x]}`. T1 already says it "has no text form and becomes the item itself" (SPEC:446), but R-LANG-9 does not list it. The UTI draft has two (Verified: counted in `gap-analysis/uti-treatment/uti.ppl.json`).
  - (b) An `assessment` on evidence whose whole contract is undecided. `evidence "X": undecided "Y"` (SPEC:231) has no place for `ask` (G4:183, Verified). The reviewer did not check today's compiler. I did: it rejects that JSON, "an assessment needs an authored query contract" (LIB:compile/compile.ts:574, Verified by reading). So no program that compiles today is lost, but the spec should say it.
- **Proposed wording:** (a) is now in A22's wording. For (b), add to 5.3 after SPEC:231:
  > Such evidence takes no `ask`. A question needs a written evidence rule, as today.
- **Cards:** P2.9 (the one-item `all` must not throw), P2.10, P1.7.

### D4. Unused code declarations, and a versioned code system that vanishes
- **Kind:** SPEC open · **Owner must decide:** No
- **Extends:** A27 (severity) and A18 (the version).
- **Problem:** The spec does not say whether an unused `codesystem`, `valueset` or `expansion` is an error, a warning or silent. In the trial, `codesystem "Z": 'z' version '1'` with nothing using it converts with no error and disappears, because the refusal sits where an expansion looks the system up (TRIAL:to-today.ts:79-81, Verified). NOTES:72 says it is refused, which is true only when it is used.
- **Proposed wording:** none new. A27's wording makes every unused declaration a warning, `UNUSED_DECLARATION`. A18's wording, now changed, rejects a versioned code system "whether or not anything uses that code system".
- **Cards:** P6.14, P2.6 (test: an unused versioned code system is still rejected).

### D5. CQL's two-word tokens: `or after`, `or before`, `or less`, `or more`
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** `"a" or after1` is a syntax error, and so is any unquoted name starting `before`, `less` or `more` after `or`. Those four are single tokens in CQL's keyword list (G4:386-389, Verified) and win the longest match. R-LANG-12 (SPEC:217) speaks of keywords as names, not of names that begin with one.
- **Proposed wording** (add to R-LANG-12). Keeping the tokens is recommended (Judgement): R-LANG-2 requires each `define` to be valid CQL (SPEC:208), and if PPL dropped the tokens it would accept text that CQL, on the same grammar, should refuse. That last point is from reading the grammar; P0.5 should confirm it with the official tools (see E).
  > CQL's two-word tokens `or after`, `or before`, `or less` and `or more` are kept. An unquoted name that begins with `after`, `before`, `less` or `more` therefore cannot directly follow `or`. The error says to quote the name.
- **Cards:** P1.5 (one test), P1.6, P1.3 (the message).

### D6. Escape and source rules are stated for programs only
- **Kind:** SPEC open · **Owner must decide:** No
- **Problem:** R-LANG-13 (SPEC:218) and R-LANG-7 (SPEC:219) sit in section 5. Section 4.4 does not say they apply to `.pplcase` text. The two trial readers already differ: the case reader accepts unknown escapes and lone surrogates (TRIAL:records.ts:133, Verified by reading), and `toToday` refuses both.
- **Proposed wording** (4.4, new rule):
  > **R-CASE-12** R-LANG-7 and R-LANG-13 apply to case files exactly as to programs: the same size and nesting limits, the same rejected characters and the same escape rules.

  If A26 is accepted, its rule on undefined escapes comes with R-LANG-13.
- **Cards:** P3.3, P3.16, and P1.2 (`checkSource` runs on case files too).

### D7. Nothing in the trial tests whether AV-B1a's reader fits
- **Kind:** SPEC open · **Owner must decide:** No
- **Extends:** C5.
- **Problem:** Section 11 says the unmerged lexer "is reused only if the trial shows it fits" (SPEC:480). No trial slice tests the fit, and card P0.8's list of questions does not ask (`phase-0-trial.md`, P0.8 step 2, Verified by reading). The condition can never be met or failed as written. AV-B1a is paused until P0.8 (README:97, Verified).
- **Proposed wording.** Either is enough.
  - **Recommended (Judgement), a plan change:** add to P0.8 step 2:
    > Was AV-B1a's reader tried? If no slice tried it, say so and recommend whether to retire it.
  - **Or state the outcome in section 11 now:** replace the sentence with C5's wording, "The unmerged lexer is not reused; its 131,072-byte limit is kept (R-LANG-7)."
- **Cards:** P0.8.

Add later findings here as D8, D9 and so on, in the same form.

---

## E. Waiting for P0.3, P0.4, P0.5 and P0.9

No findings yet. Add them as E1, E2 and so on. Questions already waiting for these slices:

| Slice | Question from above |
|---|---|
| P0.3, P0.4 | Do the GERD and UTI drafts need any JSON field that A22 or A23 does not list? Does the UTI draft need the forms in A21 that today's compiler rejects? |
| P0.5 | What do the official CQL tools do with `'\q'` (A26) and with a string that spans lines (A15)? The pinned grammar's header says CQL 1.5 and the spec's baseline is 1.5.3 (SPEC:249; README:256): does any copied rule differ? Does official CQL also reject `"a" or after1` (D5)? |
| P0.9 | Do the translating agents trip on `admit` commas (A12), on a missing `none` (A2, A11, B8), or on record length (B9)? |

---

## Limits of this page

- **Not run.** I built and ran nothing from the trial. Section D's probes were run by the slice reviewer, not by me, except where a line says Verified. Every "today's engine does X" is from reading the source at the cited line, or is marked Reported.
- **Not checked:** the upstream `cql.g4` licence header (A6); how today's engine classes a choice such as `'Maybe'` (B5); whether any declaration's identity includes `rationale` (A19); EFFECT's citations into the authoring-validation and provider-assessment branches, apart from one line of K4 (section C).
- **Not covered by the trial**, so no findings here: retractions, failures, rejected items, and an unknown episode or encounter in a case (RECORDS:41).
- **Left out on purpose**, because they are not about SPEC or its cards: how to mark a slice retired in the AV tracker (EFFECT:203), the priority of K1b extraction (EFFECT:36), and the size and rule counts in the notes.
- Nothing here is clinical advice. All examples are synthetic.
