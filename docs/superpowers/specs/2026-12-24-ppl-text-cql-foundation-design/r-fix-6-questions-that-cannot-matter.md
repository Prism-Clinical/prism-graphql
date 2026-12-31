### R-FIX-6 Questions that cannot matter

**Today:** a question is raised even when the recommendation already does not apply.

**Rule:** ask only if the evidence matters, as defined in R-FIX-5, to a recommendation or finding for this patient. The one exception is a disagreement question (R-FIX-4): it is asked whether or not the evidence matters (owner, 2026-12-29).

A question for a missing date (R-FIX-1) follows the rule, and has one condition more: some date must be able to give the evidence a value, or a cause that a `known` over it counts as false. If no date could, it is not asked (owner, 2026-12-31: ask only when it could change that patient's result).

