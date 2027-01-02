# PPL clinical vocabulary: medications, gestational age, time and allergy checks

Date: 2026-12-27. **Revised 2026-12-30** on branch `docs/ppl-language-improvements`; section 16 lists every change. Status: **approved by the owner on 2026-12-30. Nothing here is built.** It extends the text foundation ([`2026-12-24-ppl-text-cql-foundation-design.md`](../2026-12-24-ppl-text-cql-foundation-design.md), called SPEC below). The first version placed this work after the foundation's phase 7. This version brings it forward (section 8), which the owner agreed to on 2026-12-30. It is extended by the [time addendum](../2026-12-30-ppl-time-addendum-design.md), approved the same day, whose section 9.1 lists the rules here that it changes. Its companion is [`2026-12-30-ppl-language-improvements-design.md`](../2026-12-30-ppl-language-improvements-design.md), called IMPROVE below. It closes gaps G03, G04, G05 and G07 of the [gap analysis](../../records/pathway-language/gap-analysis/README.md) (GAPS).

Labels: **Verified** (run on 2026-12-27, or on 2026-12-30 where it says so, or read in the cited file), **Reported** (stated elsewhere, not confirmed here), **Judgement** (a design call the owner can change). CQL results marked Verified were run with the compiler `@cqframework/cql` 5.9.0 and the engine `cql-execution` 3.3.2, with the run date set to 2026-12-27. Section 13 lists what could not be checked.

All examples are synthetic. Every number in an example is copied from the care plan text or invented to show syntax. **Nothing here is clinical advice, and no clinical question is settled here.** Section 12 lists them for a clinician.

Short names for sources, all under `docs/superpowers/records/pathway-language/corpus/`: **UTI** = `UTI_Pregnancy_Care_Pathway.txt`, **GBS** = `GBS-Pregnancy-Care-Plan.docx.txt`, **CHTN** = `Chronic_Hypertension_Pregnancy_Care_Pathway.txt`. **STAGE-A** = `docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md`.

