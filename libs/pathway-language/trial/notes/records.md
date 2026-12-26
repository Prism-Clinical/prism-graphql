# P0.6: records and one case as text

To rebuild: build the library, then in `trial/` run `npm run build` and `node dist/records.test.js`.

**Result:** the rules in R-REC-2 and R-REC-3 give the same groups of equal records as all five fixtures (CAN-04, 05, 08, 09, 10), and report the same unrecognized fields. The conflicting case turns back into exactly today's scenario, with equal outputs. A number and a left-out `assertion` each give Unknown (`Invalid` and `Missing`).

## Text forms chosen

| Bad or extra value | Text |
|---|---|
| Left out | The field is not written |
| `null` | `assertion: malformed null` |
| A number | `assertion: malformed number '1.0'` |
| True or false | `assertion: malformed boolean 'true'` |
| Text that is not allowed there | `assertion: malformed text 'Maybe'` |
| A list or object | `assertion: malformed structure '…'` (reader only; no source fixture for this slice has one) |
| A field the model does not have | `label: unrecognized 'x'`, also inside `concept` or `author` |

- A bad choice without `malformed` is an error, and so is `malformed text 'Affirmed'`. A typing mistake in a field name is an error, not an unrecognized field.
- **Number normal form:** digits without outer zeros, then `e` and an exponent unless it is 0. `100` is `1e2`; `-0.0` is `0`.
- A list is `{ 's1', 's2' }`, as in CQL. Coverage is `coverage Tuple { … }`.

## Size

A full record is 8 lines and 412 characters. As JSON it is 25 lines, or 356 characters with no spacing. The whole case is 34 lines against 97, with two expectations that the JSON does not have.

Most of a record is the same in every case: record type, subject, episode, encounter, author and provenance. A shared default would shorten it but would break "nothing is defaulted" (R-CASE-1).

## What the spec leaves open or contradicts

1. **"Exact decimal value" does not keep today's rule for long numbers.** R-REC-2 says it does. Today numbers are compared as 64-bit floating point, so `9007199254740993` and `9007199254740992` are one record, and so are `0.1` and `0.1000000000000000055` (Verified on the built library). By exact decimal value they are two. This follows the spec. No fixture has such a pair. Two copies that today are one would become a conflict.
2. **`malformed '…'` has no kind** in R-CASE-1 and in card P3.3. R-REC-2 needs one. The forms above add it.
3. **The plan's `Field` type does not match R-REC-2.** The plan README has `malformed` with `text` and `reason`; R-REC-2 has `kind` and `text`.
4. **`structure` has no normal form.** Today `{a: 1, b: 2}` and `{b: 2, a: 1}` in a field are equal (Verified). Compared as text they would differ.
5. **Is a disallowed choice, such as `'Maybe'`, malformed or present?** R-REC-2 describes `text` as "text where another kind was expected". This treats a choice as another kind, so `'Maybe'` is malformed.
6. **`Unrecognized(name, text)` has no kind either.** An unrecognized number or object is only reported as text.
7. **`source` and `localId` are fields of the record** in the spec's example, but one `key` object today. A `key` that is itself text or `null` has no text form. Today it makes the record a rejected item.
8. **No `failure`, `retraction` or `rejected` statement means none.** Today's scenario must write `[]`. Leaving out a failure by mistake is then silent. Case files may need `failures none`.
9. **The program's version** is required in a case, but JSON programs have none. The case says `'0'` and nothing checks it.

Not tried: retractions, failures, rejected items, and an unknown episode or encounter in the context. These are P3.3 and P3.4.
