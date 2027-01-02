### Conditional language demonstration: GERD progressive-dysphagia alarm

> **Not an approved clinical requirement.** This shows only how the check *would* behave **if** a pathway author required the dysphagia assessment to come from the evaluation encounter. Nobody has decided that. Every encounter identifier and record below is a synthetic test value. None comes from the user-supplied GERD source document or from patient data.

The [interpretation draft](../../../../docs/superpowers/records/pathway-language/gerd-progressive-dysphagia-interpretation-draft.md), not clinically adjudicated, cites source lines 340, 343 and 582: alarm-symptom screening at the initial visit, at 2–4 weeks, and “at EACH encounter”. It leaves open which encounters count (A2) and whether an earlier assessment counts later (Q5).

Suppose an author did write `admissible.encounter` as above for the alarm-assessment query, with evaluation encounter `Known(N-visit-2)`. The synthetic records would then behave like this:

| Synthetic record | Encounter check |
|---|---|
| Assessment documented at `N-visit-2` | `Matches`, which says nothing about whether the assessment is admissible on other rules or what it establishes |
| Assessment documented at `N-visit-1` | `DoesNotMatch`. Under this hypothetical rule it is out of scope; the rule would make it inadmissible, not a negative |
| Assessment with no encounter recorded | `Unresolved{Missing}`, which is not treated as current-visit evidence |
| Evaluation encounter itself unresolved | `Unresolved` with the context’s causes for every assessment |

This demonstration decides none of the following:

- whether the GERD pathway requires same-encounter evidence (A2);
- whether earlier assessments remain usable (Q5);
- what establishes *progressive* dysphagia (Q1–Q3);
- any other open question or approval in the draft.

A pathway that accepted earlier assessments would author a different rule, which this slice does not implement.

