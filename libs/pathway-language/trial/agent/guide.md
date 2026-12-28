# Writing PPL

PPL is a text language for rules. A program asks yes/no questions about one person, and reports findings from the answers. This guide covers only what this task allows.

## Limits

- Every fact is a yes/no question. There are no numbers, dates or calculations. If the English gives a limit, such as an age range, write the limit in the question's wording.
- A condition is one name, or several joined with `and`. There is no `or` and no `not`.
  - For "or", write two findings, or ask one question that covers both cases.
  - For "not", see "When a fact must be false" below.
- Write findings only, not recommendations.
- Text goes in single quotes. Write `\'` for a quote mark inside it. Names go in double quotes. `//` starts a comment.

## A complete example

The English is about a tool library. Its result names use `drill` and `saw`. Yours must use the names under "Result names".

> 12 Members may borrow a drill.
> 13 Members may borrow a saw after the safety class.
> 14 Do not lend a saw to a member with an overdue item.
> 15 Saws may go out for club events.

```
ppl 2
library "tool-library" version '1'
nonclinical

codesystem "facts": 'facts'

valueset "member": 'member' version '0'
valueset "class": 'class' version '0'
valueset "overdue": 'overdue' version '0'
expansion "member" covers "facts" codes { 'member' from "facts" }
expansion "class" covers "facts" codes { 'class' from "facts" }
expansion "overdue" covers "facts" codes { 'overdue' from "facts" }

citation "Lines 12-13"
  file 'tool-library.txt'
  sha256 '0000000000000000000000000000000000000000000000000000000000000000'
  lines 12 to 13
  quote line 12 'Members may borrow a drill.'
  quote line 13 'Members may borrow a saw after the safety class.'
citation "Line 14"
  file 'tool-library.txt'
  sha256 '0000000000000000000000000000000000000000000000000000000000000000'
  lines 14 to 14
  quote line 14 'Do not lend a saw to a member with an overdue item.'
citation "Line 15"
  file 'tool-library.txt'
  sha256 '0000000000000000000000000000000000000000000000000000000000000000'
  lines 15 to 15
  quote line 15 'Saws may go out for club events.'

evidence "Member"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "member"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
  ask clinician 'Is this person a member?'
    answers 'Affirmed', 'Denied'
define "Is member": "Member".value

evidence "Class"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "class"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
  ask clinician 'Has this person taken the safety class?'
    answers 'Affirmed', 'Denied'
define "Took class": "Class".value

evidence "Overdue"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "overdue"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
  ask clinician 'Does this person have an overdue item?'
    answers 'Affirmed', 'Denied'
define "Has overdue item": "Overdue".value

// The same fact, needed as false: same code, same question, answers swapped.
evidence "Not overdue"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "overdue"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented'
  established when assertion = 'Denied'
  refuted when assertion = 'Affirmed'
  ask clinician 'Does this person have an overdue item?'
    answers 'Affirmed', 'Denied'
define "Has no overdue item": "Not overdue".value

undecided "Event loans": Evidence
  explains 'Line 15 does not say whether the safety class is still needed for an event.'
  cites "Line 15"
evidence "Event loan rule": undecided "Event loans"
define "Event loan allowed": "Event loan rule".value

applicability "In scope": "Is member"

finding "offer drill": "In scope"
  label 'Drill'
  cites "Lines 12-13"

finding "offer saw": "In scope" and "Took class" and "Has no overdue item"
  label 'Saw, after the safety class'
  cites "Lines 12-13", "Line 14"

finding "offer saw event": "In scope" and "Has no overdue item" and "Event loan allowed"
  label 'Saw for a club event'
  cites "Line 14", "Line 15"

finding "avoid saw": "In scope" and "Has overdue item"
  label 'No saw: overdue item'
  cites "Line 14"
```

## Evidence

- **Copy the evidence block unchanged.** Change only its name, the question, the value set in `concept in`, and, for a fact that must be false, the two answers. Two sources are listed because records can come from both.
- **One code for each fact.** Each fact needs its own `valueset` and `expansion`, with exactly one code. `ask` is required.
- `Affirmed` is the answer yes. `Denied` is the answer no.
- Evidence is read only in a `define`, as `"Name".value`. Everywhere else, use the name of the `define`.
- A fact with no record, or with records that disagree, is unknown. Unknown never counts as true or false.

**When a fact must be false:** write a second evidence item with the same value set and the same question, word for word. Swap the answers: `established when assertion = 'Denied'` and `refuted when assertion = 'Affirmed'`.

## Applicability

Write exactly one `applicability`. It says who the program is about. **Findings do not check it by themselves**, so put its name in every finding's condition.

## Result names

Name every finding `offer <drug>` or `avoid <drug>`. If a drug has several, add a different suffix to each, such as `offer cephalexin a`. Write the five drugs exactly like this:

| Name | Drug |
|---|---|
| `cephalexin` | Cephalexin |
| `amoxclav` | Amoxicillin-clavulanate |
| `fosfomycin` | Fosfomycin |
| `nitro` | Nitrofurantoin |
| `tmpsmx` | Trimethoprim-sulfamethoxazole |

Put doses and other advice in the finding's `label`.

## How findings are read

For each drug, the first line that fits gives the result:

1. An `offer` is true: the drug is offered. **An `avoid` does not cancel an `offer`.** So every `offer` must itself contain each condition that blocks it.
2. An `avoid` is true: the drug is not offered, even if an `offer` is undecided or unknown.
3. An `offer` is undecided or unknown: the result is undecided.
4. Otherwise: the drug is not offered.

An `avoid` that is undecided or unknown is ignored.

## When the English is unclear

If the English contradicts itself, says nothing about a case it should cover, or can be read in two ways, **do not choose**. Mark that case undecided, and write a question for the author.

Today an undecided item is accepted only in these places:

| Place | Form |
|---|---|
| A whole evidence item | `evidence "X": undecided "Y"`, where "Y" has type `Evidence` |
| One answer inside an evidence item | `established when undecided "Y"`, type `Boolean`. The template does not allow this here |
| A finding's urgency | `urgency undecided "Y"`, type `Urgency`. It does not change the result |
| Parts of a recommendation | Not used here |

So use the first form, then read it with a `define`, as "Event loans" does in the example. Such an evidence item is that one line only, with no `ask`. These are rejected:

- `define "X": undecided "Y"`
- `undecided "Y"` inside a condition, with or without `and`
- one `undecided` item used in two places. Write a separate item for each decision. Several findings may use the same `define`
- an `undecided` item that nothing uses

## Citations

Give the lines each finding comes from. Copy these two lines exactly, and quote the English word for word:

```
  file 'UTI_Pregnancy_Care_Pathway.txt'
  sha256 'f8b6ed55c0b5100bf2f69db9ce7264fa8b3ffc3375551d947fe9add7d4173188'
```
