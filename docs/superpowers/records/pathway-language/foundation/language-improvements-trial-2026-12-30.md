# Trying the language improvements by hand, and checking the rules

Date: 2026-12-30. Status: record of a throwaway trial. Nonclinical; every patient is synthetic. **No clinician has read these translations, and nothing here says how a patient should be treated.** Design: [`2026-12-30-ppl-language-improvements-design.md`](../../../specs/2026-12-30-ppl-language-improvements-design.md).

## 1. What was tried

Source: `corpus/GBS-Pregnancy-Care-Plan.docx.txt`, lines 13–16, 22, 76–82 and 122–125. None of these lines is in the sections kept for the second translation trial (P0.10: lines 23–43 and 248–251). I wrote the section twice, as flat rules and as routes, in the proposed syntax. There is no parser for it, so both forms were copied by hand into a small model and compared there. A mistake in the copying would not be noticed.

`evidence` statements, codes and citations are left out below. The drug itself is a text action, because medications are outside this trial.

### Facts and definitions, used by both forms

```
define "In screening window": "Gestational age".quantity in Interval[36 weeks, 38 weeks)
define "Preterm": "Gestational age".quantity < 37 weeks
define "Ruptured 18 hours or more": "Membrane rupture".elapsed >= 18 hours
define "Temperature 38 or more": "Maternal temperature".quantity >= 38 'Cel'

known "GBS status is known": "GBS culture" false when missing, inadmissible     // culture: current within 5 weeks
known "NAAT result is known": "Intrapartum NAAT" false when missing

define "GBS positive": "GBS culture".value
define "NAAT positive": "NAAT result is known" and "Intrapartum NAAT".value
define "Prophylaxis without screening": "GBS bacteriuria".value or "Earlier affected infant".value
define "Has a risk factor":
  "Preterm" or "Ruptured 18 hours or more" or "Temperature 38 or more" or "NAAT positive"

undecided "Earlier colonization alone": Boolean
  explains 'Line 81 is in a list headed "administer IAP if ANY" and also says "consider via shared decision-making".'
```

### Flat

```
recommendation "Screen for GBS"          direction for      strength none
  indicated when "In screening window"
  excluded when "Prophylaxis without screening"

recommendation "Give prophylaxis"        direction for      strength none
  indicated when "In labor" and (
    "Prophylaxis without screening"
    or ("GBS status is known" and "GBS positive")
    or (not "GBS status is known" and "Has a risk factor")
    or (not "GBS status is known" and "Colonized in earlier pregnancy" and undecided "Earlier colonization alone"))
  overrides "No prophylaxis", "Observe", "Point-of-care PCR", "Discuss prophylaxis"

recommendation "No prophylaxis"          direction against  strength none
  indicated when "In labor" and "GBS status is known" and not "GBS positive"
  excluded when "Has chorioamnionitis"

recommendation "Observe"                 direction for      strength 'reasonable'
  indicated when "In labor" and not "GBS status is known" and not "Has a risk factor"

recommendation "Point-of-care PCR"       direction for      strength 'may be considered'
  indicated when "In labor" and not "GBS status is known" and not "Has a risk factor"
    and not "NAAT result is known"

recommendation "Discuss prophylaxis"     direction for      strength 'consider'
  indicated when "In labor" and not "GBS status is known" and "Colonized in earlier pregnancy"
  review clinician with patient
```

### Routes

```
root "At 36 weeks" when "In screening window" {
  stop when "Prophylaxis without screening"
  recommend "Screen for GBS"
}
root "In labor" when "In labor" {
  step "No screening was needed" when "Prophylaxis without screening" { recommend "Give prophylaxis" }
  step "Status known" when "GBS status is known" {
    step "Positive" when "GBS positive" { recommend "Give prophylaxis" }
    step "Negative" when not "GBS positive" { recommend "No prophylaxis" }
  }
  step "Status not known" when not "GBS status is known" {
    step "Risk factor" when "Has a risk factor" { recommend "Give prophylaxis" }
    step "No risk factor" when not "Has a risk factor" {
      recommend "Observe"
      step "No NAAT yet" when not "NAAT result is known" { recommend "Point-of-care PCR" }
    }
    step "Earlier colonization" when "Colonized in earlier pregnancy" {
      recommend "Discuss prophylaxis"
      step "Enough alone" when undecided "Earlier colonization alone" { recommend "Give prophylaxis" }
    }
  }
}
```

The exclusion and the `overrides` line stay on the recommendations.

## 2. What it showed

1. **Routes read closer to the source.** The branches of lines 122 to 125 are visible, and each condition is written once. In the flat form `"In labor"` appears five times and `not "GBS status is known"` five times.
2. **Both forms gave the same result** for five of six recommendations in all 174,960 patient states. The sixth, screening, was never proposed by one form and not the other. It differed in the word shown in 58,320 states: a stop says "does not apply" where an exclusion says "withheld".
3. **Overrides were necessary.** A patient with a negative culture *and* GBS bacteriuria met both "do not give" and "give". Without `overrides`, contradictory pairs were proposed together in 2,880 states, and in 1,752 more one of them was proposed while "give" was still undecided. With it, neither happened.
4. **My first idea for unknown facts failed.** With only a test for "is unknown", `"GBS positive"` stayed unknown beside it, so "give" was stuck at "cannot tell" for every patient with no culture. Pairing the fact with `known` fixed it. The pairing is easy to forget, but forgetting it gives "cannot tell", never "no".
5. **The same pairing was needed for NAAT.** "No risk factor" is false-or-unknown while no NAAT has been done, so a patient with nothing recorded could never be told that observation is reasonable.
6. **Nothing needed `restate`, `all of` or `any of`.**
7. **Three features carried it:** a time in hours, an age limit on a result, and `known`. Under today's rules none can be written, so lines 78, 122 and 125 could only be yes/no questions to the provider.

Example patients, all in labor. Only the outcomes that are not "does not apply" are listed.

| Patient | Result |
|---|---|
| At term, no culture, no NAAT, no risk factor | Observe and point-of-care PCR proposed. Both questions, culture and NAAT, stay open |
| Same, membranes ruptured 18 hours | Give prophylaxis proposed. The culture question stays open, because a negative result would change it |
| Same as the first, but culture records disagree | Give, do not give, observe and PCR all "cannot tell". The provider is asked |
| Same as the first, colonized in an earlier pregnancy | Held by the undecided item. This plan could not be published |
| Culture negative, GBS bacteriuria | Give prophylaxis proposed. "Do not give" withheld, overridden |
| Culture negative | "Do not give" proposed: shown as "Advised against" |

## 3. The checks

**The rules.** `node language-improvements-check.mjs`, in this folder. No dependencies; fixed random seed. Exit 0. Output on 2026-12-30:

```
C1  settled results stay settled when a plain unknown is filled in: 11069 fill-ins, 0 undone
C2  new method agrees with trying everything on 5000 random rules; today's yes/no method wrongly says "never" for 356
C3  of 14168 questions that could change a result, the new rule misses 0 (and lists 1295 extra); today's rule misses 3166
C4  159009 proposals with a missing fact the rule does not read as "not known": 0 depend on it being missing (12518 do where the rule says so)
C5  74494 proposals of an overridden rule: 0 while the overriding rule applies or might. Controls: ignoring an undecided override would propose 32906; letting a defeated override lapse would bring back 986
C6  one value per stretch between limits agrees with trying every day, 2000 rules; treating limits as separate yes/no facts misses 164 rules that can never apply
C7  "latest" stays unknown while a record has no date: 2799 settled values, 0 wrong; skipping undated records would be wrong in 964
C8  group B strep, 174960 patient states: flat and routes give the same result for 5 of 6 recommendations.
    Screening differs in 58320 states, never on what is proposed: a stop says "does not apply" where an exclusion says "withheld".
    Without overrides, "give" and "do not give" (or "observe") are proposed together in 2880 states, and one is proposed while "give" is undecided in 1752. With them: 0 and 0.
    Rules that may act because a fact is not known: screen: none; iap: culture; noIap: none; observe: culture, naat; pcr: culture, naat; discuss: culture
      term, nothing recorded for culture or NAAT: screen NotApplicable, iap NotApplicable, noIap NotApplicable, observe Proposed, pcr Proposed, discuss NotApplicable; questions still open for "give": culture, naat
      same, membranes ruptured 18 hours: screen NotApplicable, iap Proposed, noIap NotApplicable, observe NotApplicable, pcr NotApplicable, discuss NotApplicable; questions still open for "give": culture
      same, culture records disagree: screen NotApplicable, iap Unresolved, noIap Unresolved, observe Unresolved, pcr Unresolved, discuss NotApplicable; questions still open for "give": culture, naat
      same, earlier colonization: screen NotApplicable, iap Unresolved, noIap NotApplicable, observe Unresolved, pcr Unresolved, discuss Unresolved; questions still open for "give": culture, naat, undecided
      culture negative, bacteriuria: screen NotApplicable, iap Proposed, noIap Withheld, observe NotApplicable, pcr NotApplicable, discuss NotApplicable; questions still open for "give": none
      culture negative: screen NotApplicable, iap NotApplicable, noIap Proposed, observe NotApplicable, pcr NotApplicable, discuss NotApplicable; questions still open for "give": none
```

In C3, "today's rule" means today's rule left unchanged after `known` is added. It is not a fault in the present design. In C2 likewise.

**Dates.** `language-improvements-cql-check.mjs`, run with the official CQL compiler 5.9.0 and `cql-execution` 3.3.2. Its first lines say how to set it up. All 16 results were as expected. The useful one: for 00:59 to 18:01, CQL's `difference in hours between` gives 18 and `hours between` gives 17. The second counts hours that have really passed, so the design uses it.

**Not checked:** the engine, a parser, hours across a clock change, whether unit spellings such as `'Cel'` are valid to CQL, and the safety rule R-DIR-4. `only one` was not modeled.

## 4. Questions the source leaves open

For a clinical author or a clinician. None is answered here.

1. Line 81: does colonization in an earlier pregnancy alone mean "give", or "discuss"?
2. Line 124: with a negative culture, does a temperature of 38 °C count as chorioamnionitis, or are the risk factors of lines 77 to 80 ignored?
3. Line 22 says a negative rapid PCR does not override risk factors that develop. Does the same hold for a negative culture?
4. Line 124: a negative culture and GBS bacteriuria in this pregnancy. The trial lets bacteriuria win, from line 15.
5. Line 82: does "without risk factors" mean each one was checked and is absent, or that none is recorded? The trial requires each to be recorded, except NAAT.
6. Line 13: is a patient first seen after 37 weeks 6 days still screened?
