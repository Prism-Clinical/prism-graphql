# P0.4: UTI draft as text

To rebuild: build the library, then in `trial/` run `npm run build` and `node dist/uti.test.js`. Synthetic patients only; nothing here is clinical advice.

**Result:** the text and JSON forms give equal results for all 16 patients, both in preview mode, and both match 41 of 45 expected results. The four misses are the same: `nitro` and `tmpsmx` for P01 and P16 show `UNDECIDED` where `NO` is expected. That is today's rule for undecided items (R-FIX-5).

`toToday` gives an object equal to the whole JSON draft, except that `f.ceph` and `f.amox` hold the item itself instead of a one-item `all`. `to-today.ts` was not changed.

The first version of `uti.ppl` was written out from the JSON by a throwaway script, then read through. So this slice shows that the text can hold the draft, not how easy it is to write by hand.

## Size

| | Lines | Characters |
|---|---|---|
| Text | 303 | 12,556 |
| JSON as stored | 1,737 | 29,713 |
| JSON with no spacing | 1 | 18,870 |

Of the 303 lines, 132 are the 11 full evidence rules (12 lines each) and 44 are the one citation.

## What was awkward

1. **The 11 evidence rules are nearly the same.** Only the name, code, question, encounter rule and direction change. The one difference that matters, `encounter any` instead of `same`, is easy to miss.
2. **A single code takes three statements:** `valueset`, `expansion` and `evidence`, plus a `define` to read it.
3. **An undecided condition takes three statements:** `undecided`, `evidence` and `define`, four times. The spec allows two (`undecided` and `define`), or one if the item is used directly inside a condition, but today's compiler rejects both of those forms.
4. **`"applicability"` is repeated in all 13 findings** (R-LANG-8). Forgetting it gives no error.
5. **One gestational age is four yes/no questions** (`t1`, `t2`, `t3early`, `term`). Nothing says that only one can be true.
6. **Every item cites the whole range, 161 to 210.** That is the draft's choice. Text allows one citation for each line, as in spec 5.3.

## What was lost

- Nothing that affects a result. `capabilityProfileVersion` and `obligations` are fixed values that the converter adds back.
- The other way round, the text's library version, `'0'`, has no place in today's input. The converter drops it.

## Which of the 13 findings would be shorter with `or` and `not`

**`not`: four findings use a mirrored item, but the saving is elsewhere.** `f.nitro-t1`, `f.nitro-t2`, `f.nitro-t2-alt` and `f.nitro-t3` would write `not "p.g6pd"` for `"p.not-g6pd"`, and `f.nitro-t2-alt` also `not "p.noalt"`. The findings stay about the same length. The program loses two evidence rules and two `define`s, 26 lines of code, and two questions that repeat another question word for word.

**`or`: two pairs could each become one finding.**

| Pair | As one condition | Cost |
|---|---|---|
| `f.nitro-t1`, `f.nitro-t2` | `… and ("p.t1" or "p.t2") and "p.noalt" and not "p.g6pd"` | The label must cover both trimesters |
| `f.avoid-nitro-term`, `f.avoid-nitro-g6pd` | `… and ("p.term" or "p.g6pd")` | The label no longer says which reason applies |

The other nine gain nothing from `or`: `f.ceph`, `f.amox`, `f.fosfo`, `f.nitro-t2-alt`, `f.nitro-t3`, `f.tmp-t1`, `f.tmp-t2`, `f.tmp-t3`, `f.avoid-tmp-term`. The undecided ones wait on different decisions. This was worked out on paper, because today's engine has neither operator.

## What the spec leaves open or gets wrong

1. **A mirrored evidence rule escapes R-FIX-4.** Without `not`, "no G6PD deficiency" is a second rule that is *established* by `Denied`. R-FIX-4 makes Denied with Indeterminate unknown, but keeps "established with Indeterminate" established. So for the same two records `q.g6pd` would become unknown while `q.not-g6pd` stays true, and nitrofurantoin could still be offered. Today both read the pair as "no deficiency" (run on the built library). The version 1 result is read from the spec, not run. Possible answers: convert mirrored rules to `not` before P6.8, or have the compiler report two rules that differ only in direction. P0.9's template also teaches mirrored rules.
2. **Mirrored rules are two questions to the provider.** `q.g6pd` and `q.not-g6pd` have different contract digests and question identities (run). The spec does not say that an answer to one serves the other.
3. **R-FIX-7 would not notice a wrong line number in `explains`.** See below.

## Mistakes in the draft, kept as they are

- `H-NITRO-T2` and `H-TMP-T2` say "line 200 says all standard agents are acceptable". The draft's own citation has that sentence on line **199**. Line 200 is "Continue to prefer cephalexin as first-line".
