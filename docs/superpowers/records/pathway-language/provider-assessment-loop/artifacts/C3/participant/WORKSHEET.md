# Pathway language review exercise: worksheet

Fill this in as you go. **Write each prediction before running the commands that follow it, and do not edit it afterwards.** Put corrections in the "after running" fields. Blank fields are fine; please don't guess a time you didn't record.

## About you (filled in with the facilitator)

| Field | Answer |
|---|---|
| Name or pseudonym (and whether it may be published) | |
| Role and relevant background (programming, clinical, data/JSON, decision rules) | |
| Did you implement or review any part of this language or provider-assessment work? Which? | |
| Before today, had you read any of these? `C2.md` or its results; `try/gerd/README.md`; `try/assess/README.md`; `src/__tests__/gerd-trial.test.ts`; the provider-assessment work pack (A2/A3/B2b walkthroughs) | |
| Date; start time; end time; total time actually spent | |
| Setup problems (and how long they took) | |

## Task 1: Unfinished rule or missing patient data

**Start time:**

**1a. Prediction (before running):** for each of the three commands, will it produce a Finding? What will it show? Why?

>

**Commands actually run, and any changes you made to them:**

>

**Observed (after running):**

>

**1b. Explanation (after running):** how does the "unknown" in the first output differ from the second and third runs? Could a provider's answer change either?

>

**Corrections to your prediction, and what helped you resolve them:**

>

**End time:** | **Help received (what, when):**

## Task 2: Recorded assertion and Finding

**Start time:**

**2a. Prediction (before `respond`):** accepted? Recorded assertion? `f.demo` afterwards? Why?

>

**Commands and edits actually made:**

>

**Observed:**

>

**2b. Explanation:** the difference between the recorded assertion and the Finding:

>

**Corrections, and what helped:**

>

**End time:** | **Help received:**

## Task 3: A provider answer and an existing chart record

**Start time:**

**3a. Prediction (before `respond`):** accepted? Recorded assertion? `f.demo` afterwards? Why?

>

**Commands and edits actually made:**

>

**Observed:**

>

**3b. Explanation:** why this result? What would have to change for it to become True or False?

>

**Corrections, and what helped:**

>

**End time:** | **Help received:**

## Task 4: A valid authored change

**Start time:**

**Exact edit you made** (copy the changed lines):

>

**4a. Prediction (before running the edited program):**

| Scenario | Original program (observed) | Edited program (predicted) | Why |
|---|---|---|---|
| affirmed | | | |
| denied | | | |
| patient-report | | | |
| other-encounter | | | |

**Which scenarios do you expect to be unaffected by the edit, and why?**

>

**Observed (edited program):**

| Scenario | Observed |
|---|---|
| affirmed | |
| denied | |
| patient-report | |
| other-encounter | |

**4b. Explanation:** what changed, what stayed the same, and why? Was every unchanged scenario unchanged for the same reason?

>

**Corrections, and what helped:**

>

**End time:** | **Help received:**

## Task 5: An overlapping edit

**Start time:**

**Exact edit you made:**

>

**5a. Prediction (before running):** what will happen? If an error: what will it say and where will it point?

>

**Observed:**

>

**5b. Explanation:** what does the message mean? Where does it point, and is that where you would look? How would you fix it?

>

**Corrections, and what helped:**

>

**End time:** | **Help received:**

## After the exercise

**Did you open the interpreter code (`src/`) or any file on the "please do not open" list? Which, why, and did it help?**

>

**Would you have needed interpreter code to answer any task? Which, and why?**

>

**Anything confusing:** syntax, field names, labels, output wording, compiler messages or these instructions. Please be specific (file, line or message).

>

**Discrepancies.** For each place where the tool's behavior surprised you, describe what happened, then classify it, together with the facilitator if you like:
- **SA**, source ambiguity: the program or instructions could reasonably mean two things.
- **SF**, syntax friction: you knew what you wanted but the notation made it hard.
- **MD**, misleading diagnostic: an error or output message pointed you in the wrong direction.
- **ID**, implementation defect: the tool did something it should not.
- **O**, other: describe it.

| Task | What happened | Class (SA / SF / MD / ID / O) | Your explanation |
|---|---|---|---|
| | | | |

**Anything else you want the language authors to know:**

>
