## Overview

**What PPL is.** PPL is a small language for writing clinical pathway logic as explicit, inspectable rules, plus an engine that evaluates those rules against patient evidence. A pathway author writes a **program**: today, a JSON document (`*.ppl.json`). The compiler checks it, and the evaluator runs the compiled program against **runtime evidence**: fictional patient records, the encounter and episode context, and statements about which sources were completely read. The same evaluator runs every program. Nothing in the engine is specific to a diagnosis.

**The engineering problem.** Pathway logic is usually spread across application code, so it is hard to answer questions like "why did this fire?", "what if the record is missing?" or "what else does this edit change?". PPL keeps the logic in one authored artifact, and the engine reports every result together with its reason:

- **Evidence rules are declared, not implied.** Each `EvidenceQuery` names the record type, sources and value set it reads, which records are admissible, and which record content **establishes** or **refutes** its question.
- **Missing is not negative.** Absence of evidence is never treated as explicit negative evidence. With no relevant record at all and complete coverage, the answer is `Unknown(Missing)`, never False. A relevant record that fails an admissibility rule gives `Unknown(Inadmissible)` instead. False needs an explicit, admissible refuting record, such as a documented denial ([details](evidence-and-uncertainty.md#evidence-and-uncertainty)).
- **Unfinished authoring is not patient uncertainty.** A rule the author has not decided yet is an **authoring hole**. It stays a visible *marker* through evaluation and can never be filled by patient data or a provider answer.
- **Results are traceable.** Each output names the records that support it (or the candidate records and causes when it is unresolved), and the program trace points to the JSON location that produced each value.
- **Changes can be checked against predictions.** Because results come only from the authored program and the evidence, an engineer can predict the effect of an edit before running it, then compare. The accepted trials did this ([Changing PPL safely](changing-ppl-safely.md#changing-ppl-safely)).

**What it does not claim.** PPL does not guarantee clinical correctness. The current subset cannot express every pathway, and not every edit is local. Passing the automated tests shows that the engine meets its engineering contracts, not that any rule is clinically valid. The GERD and UTI examples are synthetic exercises built from pinned source documents. They are not approved care plans.

