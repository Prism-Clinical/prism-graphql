# B1.5 The choices of each setting, and the common code systems

Lane: the builder. Needs: nothing. Frees: the forms of a fact and a recommendation (B4, B5), and B1.6. Can run beside B1.2, B1.3 and B1.4.

**The behavior.** The library lists every choice that a setting of a fact or a recommendation has, and says which of them work today. It also lists the common code systems with their exact addresses. So a form offers a new choice as soon as the language has it.

**Rules to read, and no others:** R-BLD-9, 10, 12 and 27 and section 5.4 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/choices.ts`. Change `src/index.ts` by one export line. In `src/text/lower-evidence.ts`, only export the constants for the policy's name and versions, so that the list takes them from there.

```ts
export interface SettingChoice {
  readonly statement: 'evidence' | 'recommendation';
  /** The clause that it belongs to, by its name in `CLAUSES`. `settles` is inside `ask`. */
  readonly clause: string;
  /** The choice as PPL writes it, such as `encounter any`. For `ask` and `action`, the author's own words are left out. */
  readonly text: string;
  /** False: the language has the words, and a plan that uses them does not compile yet. */
  readonly available: boolean;
  /** The `text` of another choice that the same evidence must have as well. */
  readonly onlyWith?: string;
}
export const SETTING_CHOICES: readonly SettingChoice[];

/** `address` is exactly what records carry. */
export const CODE_SYSTEMS: readonly { readonly name: string; readonly address: string }[];
```

**The choices**

| Clause | Available | Not yet |
|---|---|---|
| `policy` | `policy 'explicit-assertion'`, version `'0'` and version `'1'` | |
| `records` | the demo type | every other type in `RECORD_MODELS` |
| `sources` | `'s-assess'`, the provider's answers (`RESPONSE_SOURCE`) | |
| `corrections` | the one rule (`DEMO_AUTHORITY_RULE`) | |
| `admit` | `episode same`, `encounter same`, `encounter any`, `kind none`, and `kind` with each kind of the demo type | `episode any` and `episode earlier`, both only with `encounter any` |
| `established when`, `refuted when` | `assertion =` each value of the demo type | |
| `ask` | `answers 'Affirmed', 'Denied'`, only with `kind 'ClinicianDocumented'` | |
| `settles` | each of `SETTLED_CAUSES`, only with policy version `'1'` | |
| `use` | `use agreed`, only with policy version `'1'` | `use latest`, `use first` |
| `action` | `action education` | `action medication` |
| `direction` | `direction for` | `direction against` |
| `strength` | `strength none` | |
| `safety` | the one statement (`NO_SAFETY_CHECKS`) | `safety none` |
| `review` | `review clinician` | `review clinician with patient` |

**The code systems,** in this order: SNOMED CT `http://snomed.info/sct`, LOINC `http://loinc.org`, ICD-10-CM `http://hl7.org/fhir/sid/icd-10-cm`, RxNorm `http://www.nlm.nih.gov/research/umls/rxnorm`, NDC `http://hl7.org/fhir/sid/ndc`, CVX `http://hl7.org/fhir/sid/cvx`, CPT `http://www.ama-assn.org/go/cpt`. They are the addresses of release 4 of the interchange standard, from [its list](https://hl7.org/fhir/R4/terminologies-systems.html) and [its page on ICD](https://hl7.org/fhir/R4/icd.html), read on 2027-01-02. Copy them to the character: they have no `https` and no `/` at the end.

**Build**

- Take every name, version, kind and value from the constant that the compiler uses. Write out only the words of the grammar.
- The list has no default and no advice. What a new fact starts with belongs to the form.
- What an author words freely is not a choice: another source, a quoted strength, conditions, an open question. A comment says so.
- Clauses that do not work at all yet, such as `current within`, are not choices. B1.6 counts them.

**Examples the tests must hold**

| Case | Result |
|---|---|
| Each available choice, put into a small sound program together with its `onlyWith` | It compiles |
| Each choice that is not available, put in the same way | `NOT_AVAILABLE_YET` is among its errors |
| Each choice with an `onlyWith`, without it | It does not compile |
| `established when assertion = 'Denied'`, with `refuted when` as `'Affirmed'` | It compiles. The test gives the other clause a different value, because equal ones are refused |
| Every row of `RECORD_MODELS` | It is in the list once |
| Every `onlyWith` | It is the `text` of an available choice |
| The code systems | Exactly the seven pairs above. No name and no address is there twice |

**Planted mistake.** Mark `direction against` as available. A test must fail.

**Not in this card.** The words on the page, looking a code up, whether a typed address is right, and the check that no clause is forgotten (B1.6).

*Tried on `feat/ppl-builder-parts` (dca742c4) in a throwaway copy, on 2027-01-02: each choice was compiled in a small program, with and without its `onlyWith`, and gave this result. Policy version `'1'`, `settles` and `use agreed` also ran with a made-up patient. The list of code systems was not built.*

**Settled while it was built: how `text` is written.** A clause that holds a list (`admit`, `sources`, `settles`) gives one item of the list: `encounter any`, `'s-assess'`, `missing`. Every other clause gives the whole clause with its own words: `policy 'explicit-assertion' version '0'`, `records '…' version '…'`, `corrections '…' version '…'`, `established when assertion = 'Affirmed'`, `ask clinician answers 'Affirmed', 'Denied'`, `use agreed`, `action education`, `direction for`, `strength none`, `safety '…' version '…'`, `review clinician`. `onlyWith` is such a text, for example `policy 'explicit-assertion' version '1'`. The compiler's constant for the two answers may be exported too, and nothing else in `lower-evidence.ts` changes.

**What the list can't say.** A `settles` also needs a question, and so `kind 'ClinicianDocumented'`. A question under policy version `'1'` needs a `settles`. The form must know both. `use latest` and `use first` are not available under either version, so they have no `onlyWith`. The export line gives the type `SettingChoice` too.

**What a form must know besides, found in review.**

- Kinds combine in one `kind`, as in `kind 'ClinicianDocumented', 'PatientReport'`. Two `kind` items in one `admit` are refused. `kind none` stands alone. So an `onlyWith` that names a kind means "is among the kinds", and a form never compares it as a whole text.
- A question also needs a code list with exactly one code today.
- Two texts can mean the same: the answers in the other order, or a line break inside a clause. A form compares the values of the tree. A setting that matches no choice is shown as it is written, and is never an error.
- `requires none`, `excluded when none` and `indicated by routes` also compile, and are not in this list. B1.6 must expect that.
