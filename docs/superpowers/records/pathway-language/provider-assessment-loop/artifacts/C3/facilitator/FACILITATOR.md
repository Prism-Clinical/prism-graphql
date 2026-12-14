# C3 facilitator instructions

**Purpose:** find out whether a person who did not implement this language can predict and explain its supported behavior **without reading interpreter code**. This is a nonclinical usability observation on synthetic examples. It is not clinical approval, language acceptance or a general claim about usability.

## Files

| File | Who reads it | When |
|---|---|---|
| `../participant/INSTRUCTIONS.md` | Participant | From the start |
| `../participant/WORKSHEET.md` | Participant (you fill in "About you" together) | From the start; they hand it back at the end |
| `../participant/chart-start.json` | Participant | Task 3 |
| `ANSWER-KEY.md` | **Facilitator only** | During the session, and for the debrief afterwards |
| `dry-run.js`, `dry-run-output.txt` | Facilitator | Before the session (agent preparation, not participant results) |

Keep the answer key, `artifacts/C2*`, `artifacts/C1*` and this folder out of the participant's initial reading list. The instructions also ask participants not to open the two trial READMEs or `src/`, because they contain solved results or the interpreter.

## Choosing a participant

- **Prefer someone who:**
  - did **not** implement or review this work;
  - has **not** read C2, its results, the two trial READMEs' result tables, `gerd-trial.test.ts`, or the A2/A3/B2b walkthroughs.
- Someone who has seen some of these can still take part. Record the exposure on the worksheet: prior exposure changes what their predictions show, because a learned answer is not unaided prediction.
- Basic command-line and JSON reading are assumed. Clinical knowledge is not needed, and should not be relied on: the examples are synthetic.
- Record the participant's own description of their background. Ask before publishing a name; a pseudonym is fine.

## Setup (before the session)

1. Use the commit recorded in `../../C3.md`, or a later one in which these files are unchanged. Run `npm install` in `libs/pathway-language`.
2. Run `node docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C3/facilitator/dry-run.js` from `prism-graphql`. Every line must read `PASS`. If any line reads `FAIL`, do not run the session: record the failure in `C3.md` as a preparation defect.
3. Give the participant a terminal in `libs/pathway-language`, the two participant files, and an editor. Note the Node version (`node --version`).

## Running the session

**Opening script (read as written):**

> "This is an exercise about an experimental pathway language. We're testing whether the language and its tools are understandable, not testing you. Everything is synthetic and nonclinical. Please write each prediction on the worksheet before running the commands that follow it, and don't change it afterwards. Corrections go in the 'after running' space. Think aloud if you're comfortable; I'll take notes. You can ask me for help at any time, and I'll note what help I gave. Please don't open the files the instructions list as off-limits; if you feel you need one, tell me, and note it."

**Neutrality:**
- Do not hint at answers, praise or correct predictions, or react to output.
- Answer only questions about **mechanics**: how to run a command, where a file is, what a JSON edit means syntactically, terminal problems. Answer them briefly, and record each one.
- **Do not** explain semantics, such as what a field means for the result, or why an output is what it is, **before the participant's explanation for that task is written**. If they are stuck for more than about 5 minutes on one task, offer, in this order:
  1. "Would you like to move on and come back?"
  2. A pointer to the relevant part of the program file ("look at `q.demo`'s `refutes`"), without its meaning.
  3. Only then, an explanation.

  Record every level of help given, with the time and the task.
- If the participant opens an off-limits file or interpreter code, don't stop them. Record what they opened and why.

**Preserving predictions:**
- Before the participant runs the first command after each **Predict** step, look at the worksheet and note that the prediction is written, with the time.
- If you can, save a copy or photo of the worksheet after each prediction.
- Never rewrite a prediction.
- Later corrections go only in the "Corrections" fields.

**Your notes**, kept separate from the worksheet: timestamps, think-aloud quotes (verbatim, marked as quotes), help given, files opened, and anything that looked confusing. Mark your **interpretations** separately from **observations**.

## After the session

1. Debrief, if the participant wishes: you may now go through `ANSWER-KEY.md` with them. Record anything they say in the debrief as **post-debrief**, separate from the worksheet answers.
2. Ask them to classify each discrepancy (SA / SF / MD / ID / O). Record your own classification separately if it differs.
3. Add the participant's worksheet (with their permission) and your notes to `artifacts/C3/sessions/<date>-<pseudonym>/`. Summarize in `../../C3.md` under "Human observations":
   - where predictions agreed or differed with the key;
   - what helped resolve differences;
   - time spent;
   - help given;
   - whether interpreter code was consulted or needed;
   - discrepancies by class.

   Keep the summary's observed evidence separate from your interpretation. **Do not infer** missing answers, timings or understanding.
4. If a discrepancy looks like an **implementation defect**, preserve a minimal reproduction (the exact command and input) and propose a bounded repair in `C3.md`. Do not change programs, expectations or this packet to make the exercise "pass".
5. Set C3 to `in-review` in `TRACKER.md` only once genuine observations are recorded.
