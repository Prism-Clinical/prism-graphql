# Clinician question: which date is the date of diagnosis?

Date: 2026-12-31. Status: **draft, not answered.** For a clinician. Nothing here is settled or is clinical advice. It belongs with the other open clinical questions (VOCAB section 12, TIME section 10).

## The question

Some care plans depend on when a condition was diagnosed. A chart can hold several dates for one condition. **Which of them should the care plan use as the date of diagnosis, and what should happen when that one is missing?**

## Why it matters

Two hypertension care plans separate chronic hypertension from the forms that begin later in pregnancy by a cut-off at 20 weeks. Their wording uses two different tests:

| Source line | Wording |
|---|---|
| HDP:60, definition | "Hypertension diagnosed before pregnancy OR before 20 weeks' gestation, persisting >12 weeks postpartum" |
| HDP:63, criteria | "BP ≥140/90 mmHg documented before pregnancy or <20 weeks" |
| CHTN:14, definition | "documented on at least two occasions at least 4 hours apart, either documented before pregnancy or diagnosed before 20 weeks of gestation" |

One asks when the diagnosis was made. The other asks when a high blood pressure was recorded. CHTN:14 uses both.

**An invented patient.** Her blood pressure is 146/94 at 18 weeks and again at 19 weeks. A doctor makes the diagnosis at 21 weeks and notes that it began at 18 weeks. A nurse adds it to the problem list at 23 weeks. Counted from the readings or the noted start, it falls before 20 weeks. Counted from the diagnosis or the problem list, it falls after.

## The dates a chart may hold

| Date | What it says | Note |
|---|---|---|
| Start of the condition ("onset") | When the condition is believed to have begun | Often missing: 53 of 72 problems in the Epic test data have none (Reported, sandbox check of 2026-12-31). May be only a year |
| The visit at which it was first diagnosed | When a clinician made the diagnosis | Has to be found from visit records |
| The first measurement that met the criteria | When the evidence first existed | The hypertension criteria read this way. It depends on what counts as meeting them |
| The date it was entered on the problem list | When someone typed it in | May be much later. PPL never uses it unless a care plan names it (VOCAB R-TIME-3) |

## What we need answered

1. For the 20-week cut-off, which of these dates counts?
2. If that date is missing, may another be used in its place? Which, and in what order? Or should the provider be asked?
3. When two of these dates fall on opposite sides of 20 weeks, which decides, or should the provider?
4. An old diagnosis is often known only as "2019", or as "before the pregnancy". Is that enough to place it before 20 weeks?
5. If the measurements count, CHTN:14 asks for two at least 4 hours apart, and HDP:63 does not say. Does the two-reading rule hold for both plans, and is the date that of the first reading or the second?
6. Is the answer the same for other conditions in the care plans, or does each need its own?

## What each answer changes

- **Questions 1 and 6:** the author names the date in the care plan (`dated by`). The language has no built-in choice and needs none.
- **Questions 2 and 3:** falling back from one date to another cannot be written today. If it is needed, it is a new design for the owner to approve.
- **Question 4:** a date known only to the year is unreadable today (TIME section 12). If a year or "before the pregnancy" is enough, that too needs a design.
- **Question 5:** counting readings a set time apart cannot be written today either (TIME section 12).
