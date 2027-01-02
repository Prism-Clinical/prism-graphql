# Pathway language review exercise: participant instructions

**What this is.** A short exercise, about 45–60 minutes, on an experimental pathway language. We want to learn whether someone who did not build it can predict and explain what it does. **We are testing the language and its tools, not you.** Wrong predictions are useful: please write them down as they are.

**Everything here is synthetic and nonclinical.** The patient (`P1`), records and "provider" are fictional. No result is a clinical recommendation, and none of the programs is clinically approved.

## Rules

1. **Predict before you run.** For each step marked **Predict**, write your prediction and reasoning on the worksheet (`WORKSHEET.md`) *before* running the next command. Do not change a prediction afterwards. Put corrections in the separate "after running" space.
2. **What you may read:**
   - this file and the worksheet;
   - the program files and scenario/input files named in the commands;
   - the command output.
3. **Please do not open:**
   - the `facilitator/` folder;
   - anything else under `docs/superpowers/records/pathway-language/`;
   - `libs/pathway-language/try/gerd/README.md`;
   - `libs/pathway-language/try/assess/README.md`;
   - `libs/pathway-language/src/`, including its tests.

   These contain answers or the interpreter's code. If you need one of them to make progress, you may open it, but note on the worksheet what you opened and why. That is useful information, not a failure.
4. **Help.** Ask the facilitator if you are stuck. They will record what help was given.
5. **Timing.** Note the start and end time of each task.

## Setup

Run once, from `libs/pathway-language` in the repository checkout the facilitator gives you:

```bash
npm install
X=../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C3/participant
UTI=../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json
WORK=$(mktemp -d); echo "work folder: $WORK"
```

Use the same terminal for all tasks, so that `X`, `UTI` and `WORK` stay set. Every command prints an `exit=` line; the exit code is part of the result.

**Background, in brief:**
- A *program* contains:
  - an `EvidenceQuery` (`q.demo`), which says which records count as evidence and what they establish or refute;
  - a `Predicate` (`p.demo`);
  - a `Finding` (`f.demo`).
- A *scenario* is a snapshot of patient records, together with statements about how complete the record sources are.
- In the request/response tasks, a synthetic provider answers a question. The tool then records that answer and evaluates the program again.

## Task 1: An unfinished rule, or missing patient data?

Two programs are evaluated against the same scenario, `missing.json`. It has no records, and its sources are stated to be complete.
- **`try/gerd/synthetic.ppl.json`:** a small synthetic program.
- **`try/gerd/source-preview.ppl.json`:** a draft of a clinical rule.

Skim both program files.

**Predict (worksheet 1a):** for each of the three commands below, will it produce a Finding? If so, what will `f.demo` / `f.alarm` show, and why?

```bash
npm run -s try:ppl -- --program try/gerd/synthetic.ppl.json --scenario try/gerd/scenarios/missing.json; echo "exit=$?"
npm run -s try:ppl -- --program try/gerd/source-preview.ppl.json --scenario try/gerd/scenarios/missing.json; echo "exit=$?"
npm run -s try:ppl -- --program try/gerd/source-preview.ppl.json --scenario try/gerd/scenarios/missing.json --preview; echo "exit=$?"
```

**Explain (worksheet 1b):** what is the difference between the "unknown" in the first output and the situation in the second and third? Could a provider's answer change either one?

## Task 2: What the provider said, and what the Finding says

This task uses the UTI synthetic program (`$UTI`). Read its `q.demo` contract, its `assessment` member and its Finding.

Issue a request (this starts a trial state):

```bash
npm run -s try:ppl -- request --program "$UTI" --scenario try/assess/start.json --query q.demo --request-id req-h-1 --state "$WORK/uti"; echo "exit=$?"
```

The provider will answer **`affirmed`**. **Predict (worksheet 2a):** will the response be accepted? What will be recorded as the provider's assertion? What will `f.demo` be afterwards, and why?

```bash
node -e "const f=process.argv[1],fs=require('fs'),j=JSON.parse(fs.readFileSync(f,'utf8'));j.answer='affirmed';fs.writeFileSync(f,JSON.stringify(j,null,2))" "$WORK/uti/response.json"
npm run -s try:ppl -- respond --program "$UTI" --state "$WORK/uti" --response "$WORK/uti/response.json" --actor try/assess/actor.json --next-snapshot snap-2 --chart-statements try/assess/chart-snap-2.json; echo "exit=$?"
```

**Explain (worksheet 2b):** in your own words, what is the difference between the recorded assertion and the Finding?

## Task 3: A provider answer and an existing chart record

This task uses the GERD synthetic program. The starting snapshot `$X/chart-start.json` already holds one chart record; read it.

```bash
npm run -s try:ppl -- request --program try/gerd/synthetic.ppl.json --scenario "$X/chart-start.json" --query q.demo --request-id req-g-1 --state "$WORK/chart"; echo "exit=$?"
```

The provider will answer **`denied`**. The chart adapter will now state that its sources are complete (`chart-snap-2.json`). **Predict (worksheet 3a):** accepted or rejected? Recorded assertion? `f.demo` afterwards? Why?

```bash
node -e "const f=process.argv[1],fs=require('fs'),j=JSON.parse(fs.readFileSync(f,'utf8'));j.answer='denied';fs.writeFileSync(f,JSON.stringify(j,null,2))" "$WORK/chart/response.json"
npm run -s try:ppl -- respond --program try/gerd/synthetic.ppl.json --state "$WORK/chart" --response "$WORK/chart/response.json" --actor try/assess/actor.json --next-snapshot snap-2 --chart-statements try/assess/chart-snap-2.json; echo "exit=$?"
```

**Explain (worksheet 3b):** why is the result what it is? What, if anything, would have to change for it to become True or False?

## Task 4: Predict a valid authored change

First, observe the GERD synthetic program on four scenarios. Read each scenario file's record.

```bash
for s in affirmed denied patient-report other-encounter; do echo "== $s"; npm run -s try:ppl -- --program try/gerd/synthetic.ppl.json --scenario try/gerd/scenarios/$s.json; echo "exit=$?"; done
```

Make your own copy of the program:

```bash
cp try/gerd/synthetic.ppl.json "$WORK/gerd-kind.ppl.json"; echo "exit=$?"
```

<!-- dry-run-edit: kind -->
**Edit** `$WORK/gerd-kind.ppl.json` in any editor: change `q.demo`'s admissibility so that **only `ClinicianDocumented`** assertions are allowed. Change nothing else. Note on the worksheet exactly what you changed.

**Predict (worksheet 4a):** for each of the four scenarios, the edited program's `f.demo`, and why. **Which scenarios do you expect to be unaffected by the edit?**

```bash
for s in affirmed denied patient-report other-encounter; do echo "== $s"; npm run -s try:ppl -- --program "$WORK/gerd-kind.ppl.json" --scenario try/gerd/scenarios/$s.json; echo "exit=$?"; done
```

**Explain (worksheet 4b):** what changed, what stayed the same, and why? For any unchanged scenario, was it unchanged for the same reason as the others?

## Task 5: An overlapping edit

Make another copy:

```bash
cp try/gerd/synthetic.ppl.json "$WORK/gerd-overlap.ppl.json"; echo "exit=$?"
```

<!-- dry-run-edit: overlap -->
**Edit** `$WORK/gerd-overlap.ppl.json`: change `q.demo`'s `refutes` criterion so that it tests **`Affirmed`** instead of `Denied`. Change nothing else.

**Predict (worksheet 5a):** what happens when you run it? If you expect an error, what will it say, and where will it point?

```bash
npm run -s try:ppl -- --program "$WORK/gerd-overlap.ppl.json" --scenario try/gerd/scenarios/affirmed.json; echo "exit=$?"
```

**Explain (worksheet 5b):** what does the message mean? Where in the file does it point, and is that where you would look? How would you fix the program?

## Finish

Complete the last section of the worksheet: confusing points, whether you needed interpreter code, and any discrepancies. Then return the worksheet to the facilitator. You can delete `$WORK` afterwards.
