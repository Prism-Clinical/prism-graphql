## 16. Decisions by the owner, 2026-12-31

**Answered on 2026-12-31: "yes to all recommendations".** The ten were put to the owner in the project chat, each with the recommendation below, and the owner took every one. The answer covered these ten.

| # | Decision | Decided, as recommended |
|---|---|---|
| 1 | The approved rule says a **clinician** confirms every fact decided by date. You also decided that, for now, the **author alone** approves. Does the author's confirmation count? | Yes, for now. The record states the role as "author", so it can be told apart later. Requiring a named clinician waits for login (decision 6) |
| 2 | A rule that acts on a fact that is **not known** must be confirmed by the clinician. Should an unconfirmed one **block publication**, as an unconfirmed "decided by date" item already does? | Yes. The two lists guard the same kind of risk, and one rule for both is simpler to explain |
| 3 | Should a recommendation with **no source line** block the start of a review (O4)? Steps with no source line would not block; each is listed and ticked by hand | Yes |
| 4 | Should each outcome show a read-only table of **every combination** of conditions and its result (O2)? | Yes, read-only. It is the only view of two conditions going wrong together, and it adds nothing to confirm |
| 5 | Should the clinician be **made to open "why?"** once for every rule before confirming its part (O3)? | No. It adds reading to every part, against your aim of not overwhelming clinicians |
| 6 | With no login in the admin dashboard, how is the approver identified? | A typed name, marked "identity not verified", for trials only. No plan is published for clinical use on such a record. Real approval waits for login |
| 7 | After a change, must **unchanged** parts and list items be confirmed again? | No. They are shown as "unchanged since approval of <date>", and the one signature still covers the whole new version |
| 8 | Does a failing **meaning check** block approval? | Not by itself. Every finding must get a recorded answer from the approver. The trial showed the check is not reliable enough to be a hard gate, and too useful to ignore |
| 9 | May the **agent** ever make the example patients? | Never. A fixed tool makes them. An agent may suggest patients, which count only once the clinician adds them |
| 10 | Which **service** hosts the review and stores the records? | Decide when the building slices are written. It changes nothing in this design. I lean to a small service of its own, since `pathway-service` runs the engine PPL replaces |

**Decision 11 and the approval, 2026-12-31: "Yes to all".** After the separate review the owner was asked three things in the project chat: decision 11 below; whether they approve the whole design, including the ten calls of section 17; and whether it may be added to the main plan. The owner's words: "Yes to all".

| # | Decision | Decided, as recommended |
|---|---|---|
| 11 | A fact taken from **earlier episodes of care** treats a yes in one episode and a no in another as two facts, and never asks the provider about them. Should every such fact be on the "decided by date" list for the clinician to confirm, even when the plan otherwise says "ask the provider"? The approved wording lists only facts that say "use the latest" or "use the first" | Yes. Otherwise a difference is settled without the provider and no clinician is ever shown it (R-DATE-2a) |

Left for later, as the owner said: the expectation document, its format, and how its patients relate to generated ones (section 6.3).

Not yet known:

- Whether clinicians notice wrong results shown this way. GAPS asks for a trial with planted mistakes and at least two doctors (GAPS:194).
- Whether 12 patients to a part is the right size (R-PART-4), now that the approved designs add many patients to each outcome.
- Whether fixed-template English is readable enough (R-WHY-2).
- Whether a clinician can judge a "decided by date" sentence from its words and two patients.

Clinical questions met while writing this are **listed, not settled**, in the one document that holds all clinician questions. From the first version: the six in GAPS:65–72; whether "42 weeks" in UTI lines 176 and 205 is a limit, and what applies after it; whether "Preferred First-Line" (UTI line 165) means an order between drugs. From the approved designs: DIS section 12, TIME section 10 and VOCAB section 12.

