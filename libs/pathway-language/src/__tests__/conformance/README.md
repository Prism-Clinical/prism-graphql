# Evidence fixtures

Experimental and nonclinical. 169 small cases, as typed data, that say what each step of the evidence pipeline must find. `fixtures.test.ts` runs them (R-CASE-6).

| File | Fixtures | Holds |
|---|---|---|
| `s1-to-s3`, `s1-to-s4`, `s1-to-s5`, `s1-to-s6` | 30 | Facts of the stages up to the one named, with no decision |
| `evaluation-known` | 36 | Whole evaluations with a Known result |
| `evaluation-s1`, `-s2`, `-s3`, `-s5`, `-s6` | 87 | Whole evaluations that stay unresolved, by the earliest stage that gives a cause |
| `evaluation-gaps` | 11 | The same, when only coverage, failures or rejected items give a cause |
| `preview` | 3 | A query with an undecided part |
| `compilation` | 2 | A query that must not compile. No test runs these two, as before |

Each name ends in `.fixtures.ts`. `model.ts` has the types and the short forms, and says what a record or statement holds when a fixture does not say. `queries.ts` has the seven queries. They are still in the form of today's compiler, so phase 5 has to turn them into text when it removes that form.

To add a fixture, add it to the file of the stage it tests, and change `COUNTS` in `fixtures.test.ts`.

## Where they came from

They were written once, by `support/convert/fixtures-to-ts.ts`, from the JSON in `docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/`. That JSON stays as history. Until P5.9, `support/convert/fixtures.test.ts` checks that each fixture still says what its original says.

Left out, because every fixture had the same value or no test read it: `policy`, `evidenceModel`, `comparison`, `requestedOutputs`, the context's `clock` and `mode`, and `supersedesSnapshot`.

**Two fixtures have a record without a readable key: EA-139 and EA-148.** Such a record cannot be built (R-REC-5), so each has a rejected item in its place. The item's ID is `unidentified:revision#1`, the label that today's engine gives such a record, so every expected fact is unchanged. What is no longer tested here is that S1 itself notices a record without a key: `s1.test.ts` and `s6-gaps.test.ts` test that.

## The 12 canonicalization fixtures

They pin JSON bytes, so they have no typed form. Phase 4 replaces each with a test of the new identities. Until then `support/convert/fixtures.test.ts` runs them from their JSON (75 facts), so nothing goes unchecked.

Each row is a pair, or a group, in the table of card P4.2, `src/__tests__/identity/partition-records.test.ts`. CAN-10, and the pair of CAN-11 past 64 bits, are in its list of numbers that the typed engine refuses today. P4.4 checks the table against the new record identities.

| Fixture | What the identity test must show |
|---|---|
| CAN-01 | The order in which fields are given does not matter: same |
| CAN-02 | Records that differ only in `provenance`: same |
| CAN-03 | `permissions` in another order, or with one repeated: same |
| CAN-04 | `assertion` absent, malformed `null` and malformed text: three different |
| CAN-05 | Records that differ only in unrecognized fields: same |
| CAN-06 | Another `assertion`: different |
| CAN-07 | Malformed `permissions`, kept as they arrived: different from well-formed ones |
| CAN-08 | A malformed number written `1`, `1.0` or `1E0`: same. `2`: different |
| CAN-09 | A malformed number written `0` or `-0.0`: same |
| CAN-10 | `1e21` and `1000000000000000000000`: same. `999999999999999900000`: different |
| CAN-11 | `1e23`, `9.999999999999997e22`, `1` and the text `"1"`: four different |
| CAN-12 | Members named `toJSON` and `__proto__` inside a malformed structure are ordinary names. In another order: same. Another value of `toJSON`: different |
