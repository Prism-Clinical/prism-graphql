# Lab values that can be a range

The owner chose "Yes, exact numbers and ranges" on 2027-01-02: a plan acts on a range only if every number in it gives the same answer, and otherwise the provider is asked. The reasons, with a patient example for every place a number is used, are in the [design note](https://claude.ai/artifact/GBGXGk9GLworN2SNqv1Rck). Nothing is built. The cards are P6.73, P6.100 to P6.107, P6.120 and P6.121 in the [list for the UTI section](../plans/2027-01-02-uti-section-road/README.md).

Clinical words and limits in the examples are made up. Nothing in the library may name one.

## Rules

- **R-RNG-1, the value.** A measured value is an exact number with a unit, or a range with a unit. A range has a low end, a high end, or both. Each end is a number that is included or left out. Low is below high. An end that isn't there is "no end", never zero.
- **R-RNG-2, where it comes from.** Only from a number that the source sends with one of the signs `<`, `<=`, `>`, `>=`, or from two numbers that the source sends as a range (both included). Any other sign is unreadable. Text such as `50,000-100,000` stays text. Nothing reads numbers out of it.
- **R-RNG-3, kept apart.** A range by itself is never changed into an exact number (two values together can leave one number, R-RNG-6), and has its own type, so code written for exact numbers can't take one by mistake. `>100000` and `100000` have different identities. The identity of an exact value stays what it is today.
- **R-RNG-4, against a limit.** True if every number in the range meets the limit. False if none does. Otherwise unknown. Ends are compared as exact numbers and never moved to the next step, so `>0.5` against `>= 0.51` is unknown. A limit that no number can meet is false.
- **R-RNG-5, choosing by date.** `use latest` and `use first` look at dates only. A range is never passed over for an exact value of another day.
- **R-RNG-6, values that fit together.** Where values must be the same (`use agreed`, or two at one latest time), they fit if at least one number lies in all of them. The value is then the part they share. If they share nothing, they differ, as in R-READ-4. This follows R-PDATE-7 for dates.
- **R-RNG-7, not exact enough.** When a limit is unknown because of a range, the cause is Unknown(Invalid) with the new reason "result not exact enough", as R-PDATE-5 does for dates. By default the provider is asked whether a more exact result is available, only where the answer could change a result. The question never says which number would tip it. A plan's own `ask` that settles `invalid` takes its place.
- **R-RNG-8, the plan's choice.** Using ranges when they are certain is the default. A plan may say, for one reading, that the provider settles every range, or that nothing is asked. The words for this are not chosen yet.
- **R-RNG-9, shown.** A range is shown with its sign and the places the source sent. The reason says that every number in it meets, or fails, the limit.
- **R-RNG-10, before any patient.** For each end of each limit, the compiler can say what `<`, `<=`, `>` and `>=` at that number would give.
- **R-RNG-11, below zero.** A range with an end below zero is unreadable, as a negative value is. `<5` has no low end and is readable.
- **R-RNG-12, the lowest number a reading can have.** A reading refuses negative values, so a range without a low end is compared from zero up: `<5` meets `in Interval[0, 10]`, and `<0` is unreadable. The range is still kept and shown as `<5`. The lowest number is stated once, where a reading refuses a value below it, and the comparison and the author's table take it from there. If a reading may one day be negative, all of them change together. (Coordinator, 2027-01-02, from R-READ-4.)
- **R-RNG-13, a reading that may be negative.** R-READ-4 makes every negative value unreadable. That stays the default. A plan may say on one reading that its values can be below zero, such as a bone density score of -2.5. That reading then has no lowest number, for an exact value, for a range and for the author's table alike, and R-RNG-11 doesn't apply to it. Cards P6.120 and P6.121.

## Changes to other rules

The texts of these rules are not edited yet, except R-FIX-1. Until they are, this document holds.

- **R-EPIC-22 and card P3.1e** (Epic service, not built): a number with one of the four signs, and a range of two numbers, becomes a range. Today the card makes both unreadable.
- **R-READ-4**, row "give different values": add R-RNG-6. So R-FIX-4 and R-READ-9, which always ask about records that differ, don't apply to values that fit together.
- **R-FIX-1 and card P6.5:** a question exists today only if the plan's `ask` lists the cause. R-RNG-7 is an exception for the one reason "result not exact enough", as R-FIX-4 is for records that disagree. Its text says so since 2027-01-02; the card doesn't yet.
- **A range under `advances daily`**: unreadable until the work on dates and gestational age says otherwise.
- P6.31 and P6.32 don't change.

## Still to settle, before P6.73 is written

1. **Different units in one reading.** A reading held in days accepts `'d'` and `'wk'`. P6.104 takes values of one unit only and throws for any other. So its caller must convert first, because patient data never stops a run.
2. **Choosing among records.** `chosenValue` of P6.37 compares exact steps only. P6.73 widens it, and R-RNG-6 then decides where it says `Conflicting` today.
3. **The words of R-RNG-8** (P6.106).

## Checked

The numbers thread tried the examples of P6.101 and P6.103 in a throwaway model, and they came out as written. The model agreed with trying many numbers one by one for 14,280 pairs of range and limit. In 25,643 sets of three ranges where each two overlapped, all three shared a number.

On 2027-01-02 the grammar of P6.102 was added to a throwaway copy of `feat/ppl-record-selection` (aa6f5290). It reads, and the 1,721 tests of programs and case files still pass. In the same copy the record fields of P6.100 were widened, and the type check found no place that needs a change. So it can't be relied on to find them, and the card names them.
