# A question about a fact with several codes

**For the thread that owns the language**, which gives it its card number and builds it. It comes from the review of the [care plan builder](../specs/2027-01-02-ppl-builder-design.md) (finding 4, R-BLD-34).

Needs: P6.35 joined. Wanted before: slice B5 of the builder. The grammar does not change.

**The behavior.** An `evidence` may have `ask clinician` and a value set with two codes or more. The provider's answer then counts for that value set, and for no other.

**Why.** Today this is refused *(tried on `feat/ppl-try-patient`, 0dbcad29; read on `feat/ppl-trial`, a3d2b184)*:

```
NOT_AVAILABLE_YET  A question can be asked only about a value set with exactly one code so far, and "…" has 2.
```

Most diagnoses have several codes, a urinary tract infection too. So an author meets this at the first fact. It is refused because an accepted answer becomes a record, and a record needs a code (`src/assessment-record.ts`).

**Rules to read, and no others:** EUSE R-EUSE-12 (`2027-01-01-ppl-epic-use-design.md`), which says for Epic items that an answer needs no code of its own. Here the same is wanted for the demo type, without the rest of P6.7i.

**What must not happen**

- Prism picks one of the codes. Nobody said that one.
- The answer carries all codes. A "yes" to "any urinary infection" would then also make "kidney infection" yes, if the two lists share a code.

**Proposed way**, free to change if the behavior and the tests hold. With two codes or more, the answer's record names the value set (its pinned ID) in place of a code, under a system that is reserved for answers. `src/s2/identify.ts` puts such a record in the domain of that value set and out of the domain of every other, and accepts it only from the source `s-assess`. With one code everything stays as it is, to the byte.

**Files, an estimate:** change `src/text/lower-declarations.ts` (the refusal), `src/assessment-record.ts` and `src/s2/identify.ts`.

**Tests**

| Case | Result |
|---|---|
| Two codes, answered yes / no | The item is yes / no, and the result names the answer |
| Two codes, not answered, no record | The provider is asked, as with one code |
| Two codes, a chart record with the second code | It counts, and nothing is asked |
| A chart record and an answer that differ | A disagreement, as with one code |
| "Any infection" {A, B} answered yes, beside "kidney infection" {B} | The second stays not known |
| Two items with the same value set | One answer counts for both, as with one code |
| A record with the reserved system from a chart source | It is not an answer. It is treated as a code of a system that is not covered |
| No codes (`codes none`) with a question | Refused as today, with a message that fits |
| Every program with one code | The same identity, digest and result as before |

**Planted mistake.** Let the answer's record carry all codes. The "kidney infection" test must fail.

**Not in this card.** Epic types, answers from another episode (P6.7i), other answers than yes and no, and the builder's form.

**Two things to check while there**

- With a question in the plan and no `'s-assess'` in `sources`, an answer does not seem to count, and nothing warns the author. The made-up knee plan is such a plan. *(Read, not tried.)* If so, a warning is worth a line in the list of small repairs.
- The `NOT_AVAILABLE_YET` of a question without the kind `'ClinicianDocumented'` stays. The builder explains it.
