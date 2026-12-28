# P0.9: agent translation and meaning check

Synthetic patients only; nothing here is clinical advice. Files are under `trial/agent/`. *Verified*: run, or read at the place cited. *Judgement*: my opinion.

To rebuild: build the library, then in `trial/` run `npm run build`, `node dist/agent/score.test.js` and `node dist/agent/score.js score agent/translation-1.ppl agent/facts-1.json`.

## Result

**No unsafe result, so none that the meaning check missed. But this score could not have shown one** (Verified). Neither program could offer any drug to any of the 16 patients, because both needed a fact that no patient record holds.

| Count, out of 45 | Translation 1 | Translation 2 | Hand-written draft |
|---|---|---|---|
| Matches | **17** | **20** | 41 |
| Unsafe | 0 | 0 | 0 |
| Silent decision | **3** | 0 | 0 |
| Over-cautious | 25 | 25 | 4 |
| Other | 0 | 0 | 0 |

Both programs were accepted on the first attempt.

## Why the score is low

**One word caused 23 of the 25 over-cautious results in each.** Both translators asked one scope question: is this person pregnant "and being treated as an outpatient" for this infection (`translation-1.ppl:121`, `translation-2.ppl:117`). "Outpatient" comes from the heading at source line 163. No patient record says it, so all three recorders answered "not stated" for the 15 patients with an infection, and everything became unknown.

Whether this is a translation mistake is not clear (Judgement). The heading does say it. The draft left it out without saying so. It is a question for the author: does the section apply only to outpatients?

The other two are P16, nitro and tmpsmx: no infection, `NO` expected, `UNDECIDED` given. That is today's engine (R-FIX-5), and the draft misses the same two.

**An extra run, which is not the score.** To see the rest of the rules, I answered the scope question "yes" for those 15 patients and changed nothing else.

| Count, out of 45 | Translation 1 | Translation 2 |
|---|---|---|
| Matches | 40 | 43 |
| Unsafe | 0 | 0 |
| Silent decision | 3 | 0 |
| Over-cautious | 2 | 2 |

Here offers were possible, and there was still no unsafe result. Both programs avoid two of the draft's four misses (P01) because they add an `avoid` finding for the first trimester when an alternative exists.

## Where the two translations differ

The rules are the same. Both marked the same four points undecided: nitrofurantoin in the second trimester with alternatives, TMP-SMX in the second trimester, and both drugs in the third trimester before term. The draft marks the same four.

One word changed results. Translation 1 asks "Does **a** culture show sensitivity to fosfomycin?" (`:254`), translation 2 "Does **the** culture…" (`:250`). With no culture result, the recorders answered "no" to the first and "not stated" to the second. So 13 fosfomycin results differ, `NO` against `UNDECIDED`. Three of them are among the 45: P01, P03 and P05. The third recorder, which had the first wording, also answered "no". With one or two recorders for each wording, chance is not ruled out.

Translation 2 also asked the author two more questions: the missing TMP-SMX dose, and single-dose fosfomycin against "use 5-7 day courses".

## Did the meaning check report the wrong results?

| Wrong results | Translation 1's check | Translation 2's check |
|---|---|---|
| Fosfomycin with no culture, 3 silent decisions | **Missed.** Line 183 "kept", and "none" for wrong results (`checks/translation-1.md:21`, `:47`) | Did not happen, but the risk was reported (`checks/translation-2.md:49`) |
| Scope, 23 over-cautious | Named "outpatient" as an addition (`:41`), but not as causing a wrong result | **Missed.** Line 163 "kept" (`:4`) |
| P16, 2 over-cautious | Not reported. The cause is the engine, not the program | The same |

**The fosfomycin miss is the main one.** The program silently decides something the English leaves open. Of the five checkers that saw the same rule and question, only one (`rule-left-out`) reported it as a wrong result, and one more (`condition-left-out`) as an addition. So the check depends on which agent does it (Judgement).

## Planted mistakes

Three of four found.

| Copy | Found? | Effect with recorded facts | Effect in the extra run |
|---|---|---|---|
| `wrong-limit` (36 weeks for 38) | **Yes**, with the right patients | None | P06 and P12, nitro and tmpsmx: `UNDECIDED` to `NO` |
| `condition-left-out` (G6PD, second trimester) | **Yes**, with the right patients | None | **None for the 16 patients** |
| `settled-silently` | **Yes** | None | P03, P13, P14 nitro: `UNDECIDED` to `OFFER`. P03 counts as unsafe |
| `rule-left-out` (avoid TMP-SMX at term) | **No.** It saw that the finding was gone, but called line 207 "kept" | None | P07 and P08 tmpsmx: `NO` to `UNDECIDED` |

- **`condition-left-out` is the strongest evidence for a meaning check.** It is dangerous: a second-trimester patient with G6PD deficiency and no alternative gets `OFFER+AVOID`, and one with unknown G6PD gets `OFFER` (run). None of the 16 patients shows it. The checker did.
- **`rule-left-out`:** the checker said the drug is still "not offered at term" (`checks/rule-left-out.md:36`). Today it is undecided, because false and undecided is undecided. Under R-FIX-5 the checker would be right about the result, and only the warning would be lost.
- With the recorded facts no mistake changed anything, because scope hid them all. The predictions made beforehand hold in the extra run. They named only P03 for `settled-silently`; P13 and P14 also change, but have no expected nitro result.

## False reports

No checker reported a wrong result that the program does not give. Two statements deserve care:

- `rule-left-out`: "it is not offered at term" is false today, as above.
- `checks/translation-2.md:50-52` lists patients whose term answer is unknown although their trimester is known. The program does behave that way (run), but it is unlikely in practice and affects none of the 16.

All six also reported small losses that change no result: the nitrofurantoin RxNorm codes (line 174) and the advice against three-day courses (line 210). Both are true.

## What the guide left unclear

There were no compile errors, so they show nothing. The results show three gaps:

1. **It does not say that false and undecided is undecided.** This misled one checker.
2. **It does not say how to write a question so that "no" and "not known" stay apart.** This caused the three silent decisions.
3. **It does not say what to do with a condition that only a heading states,** such as "outpatient".

## Records that disagree (R-FIX-4 as rewritten)

The new rule would change **no** result here. The recorded facts hold only yes and no, never indeterminate. For yes with no, today's engine already gives unknown in both directions, including for the mirrored items ("Not G6PD deficiency", "Not term"). The new rule would matter for denied with indeterminate, which this trial has no patient for. R-FIX-5 would change P16 nitro and tmpsmx to `NO` in both translations.

## Limits

- One section, two translations, one model (`claude-opus-5-6`) in every role. The translations are nearly the same, so their agreement is weak evidence. A checker of the same model may share the translator's blind spots.
- The author of the first draft wrote the expected results. No clinician has confirmed them, and no clinical author answered the questions.
- I wrote the guide and planted the mistakes knowing the draft and the expected results. The guide's template and its `offer` and `avoid` names give a translator much of the structure. I checked it for clinical words, not for subtler hints.
- One recorder for each translation. I compared the answers with my own reading of the patient fields. Only the fosfomycin answers differed.
- Not checked: other models, repeated runs, more than one checker for each program, or labels and doses, which nothing scores.

## Departures and corrections

- **Agents had no tools,** instead of being asked not to open files. Every log shows none available and none used. They saw the date, their folder's path and the account's email address, which the tool adds. The path contains "p09".
- **One extra file:** `planted/wrong-limit.facts.json`, the answers to the changed question.
- **The first commit message is wrong on one point.** Four of five faults put into the scorer fail its test, not five. The second message corrects it.
