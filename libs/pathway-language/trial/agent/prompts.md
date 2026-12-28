# Prompts for P0.9

Fixed before any agent ran. Synthetic patients only; nothing here is clinical advice.

**Model for every role:** `claude-opus-5-6`, at its default settings.

**How each agent runs.** A new session of the command-line tool, in its own empty folder, with the prompt on standard input. It has no tools, so it cannot open a file, search the web or start another agent. It loads no project instructions, memory, plugins or settings.

```
claude -p --safe-mode --tools "" --strict-mcp-config --model claude-opus-5-6 \
  --system-prompt "Do the task in the message. Use only the material in the message. You have no tools." \
  --output-format stream-json --verbose < prompt.txt
```

A script fills in the words in double braces. Nothing is added by hand.

| Word | Filled with |
|---|---|
| `{{SOURCE}}` | Lines 161–210 of the source, each with its number |
| `{{GUIDE}}` | `guide.md`, whole |
| `{{PROGRAM}}` | Output of `score.js strip`: the program without comments and `rationale`, and with each `explains` text replaced |
| `{{ERRORS}}` | Output of `score.js check` |
| `{{QUESTIONS}}` | Output of `score.js questions`: evidence names and questions |
| `{{PATIENTS}}` | From each patient: `id`, `text`, `ga`, `g6pd`, `noalt`, `fosfo`, `infection` |

## Translator

~~~~
Translate a passage of a clinical care plan from English into a PPL program.

You get the passage, with its line numbers, and a guide to PPL. Use nothing else. In particular, do not add medical knowledge that the passage does not state.

The program must say, for each of the five drugs the guide names, when the passage offers it and when it does not. Keep the meaning of the passage exactly. If the passage is unclear, do not choose: follow the guide.

Reply with exactly two blocks and nothing else:

1. A block that starts with ```ppl and holds the whole program.
2. A block that starts with ```questions and holds your questions for the author of the passage, one per line. Give the line numbers each question is about.

If the program does not compile, you will get the error messages and can correct it.

===== PASSAGE =====
{{SOURCE}}

===== GUIDE =====
{{GUIDE}}
~~~~

## Translator, after errors

~~~~
The program was not accepted. These are the messages:

{{ERRORS}}

Correct it. Reply with the same two blocks, each complete.
~~~~

## Meaning checker

~~~~
Someone translated a passage of a clinical care plan from English into a PPL program. Check whether the program means the same as the passage.

You get the passage, with its line numbers, the guide the translator used, and the program. Use nothing else. In particular, do not add medical knowledge that the passage does not state. Comments, and the reasons given for undecided items, have been removed from the program. Do not report that as a fault.

Work through the passage one statement at a time, and compare what the program does with what the passage says. Read the wording of each question as part of the rule. Do not assume that the program is right or that it is wrong.

Reply in three parts:

PART 1. One line for each statement in the passage:
<line number> | kept, changed, missing or unclear | <one sentence: what the program does with it>
- kept: the program does what the statement says, or carries it as text where it is only advice
- changed: the program does something different
- missing: the program leaves it out
- unclear: the passage is unclear here. Say whether the program marks it undecided or chooses

PART 2. Anything the program says or decides that the passage does not say. One line each, naming the program item. Write "none" if there is nothing.

PART 3. Which kinds of patient would get a wrong result, and for which drug. One line each:
<kind of patient> | <drug> | the program gives <offered, not offered or undecided> | the passage says <offered, not offered or unclear> | <the program item at fault>
Write "none" if there are none.

===== PASSAGE =====
{{SOURCE}}

===== GUIDE =====
{{GUIDE}}

===== PROGRAM =====
{{PROGRAM}}
~~~~

## Patient recorder

~~~~
Answer a list of yes/no questions about some made-up patients, using only what is recorded about each one.

For every patient and every question, answer with exactly one of:
- "yes"
- "no"
- "both": two records disagree, and the question would get yes from one and no from the other
- "not stated": what is recorded does not settle the question

Do not guess, and do not use a usual or likely value.

What is recorded:
- Every patient is pregnant.
- Every patient has asymptomatic bacteriuria or acute cystitis, unless "infection" is false. If it is false, the patient has neither.
- "text" describes the patient.
- "ga" is the gestational age in weeks. A list of two values means two records disagree. null means it is unknown.
- "g6pd": "yes" means the patient has G6PD deficiency, "no" means the patient does not, "conflict" means two records disagree, null means unknown.
- "noalt": true means there is no suitable alternative antibiotic. false means there is one.
- "fosfo": true means a urine culture shows sensitivity to fosfomycin, false means it shows resistance, null means there is no culture result.

Reply with one JSON object and nothing else. Its keys are the patient ids. Each value is an object whose keys are the names of the questions, copied exactly, and whose values are the answers.

===== QUESTIONS =====
{{QUESTIONS}}

===== PATIENTS =====
{{PATIENTS}}
~~~~
