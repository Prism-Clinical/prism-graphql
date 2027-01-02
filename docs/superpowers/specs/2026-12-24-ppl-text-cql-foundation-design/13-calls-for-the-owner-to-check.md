## 13. Calls for the owner to check

Approving this document approves these unless you change them:

1. Contradictory recommendations are errors, not warnings (R-FIX-2).
2. Records that disagree make the evidence unknown and go to the provider, unless the care plan says otherwise for that item (R-FIX-4, point g). PPL never picks a winner itself (R-FIX-4). Decided by the owner on 2026-12-27; the first version covered only Denied with Indeterminate. Decided further on 2026-12-29: "go to the provider" means the provider is asked to decide, always, and whether or not the evidence matters to what is recommended. A notice alone is not enough. Changed on 2027-01-01: that is the default, and the care plan may say otherwise ([FLEX](../2027-01-01-ppl-plan-defaults-design.md) section 9).
3. A provider answer can settle a conflict, but only for the records it was asked about. For causes other than a disagreement, it does so only if the rule allows it; a disagreement is put to the provider unless the plan says otherwise (call 2). It never makes up for an incomplete or failed source (R-FIX-1). **Open question from the review:** may an answer also settle `invalid` records? Today an added answer already resolves missing, inadmissible and indeterminate evidence, but not conflicting or invalid (Verified). Each rule must list what it settles, so nothing but a disagreement is settled by default. *Answered in part on 2026-12-31:* a provider may supply a missing date, and that needs no word in `settles` (R-FIX-1). Unreadable values stay open.
4. An undecided item no longer shows as the result for patients it cannot affect. It still blocks publication (R-FIX-5).
5. Identities move to deterministic CBOR (R-ID-1).
6. JSON stays only in the outside systems and JavaScript tool files listed in 4.5.

R-FIX-1 and R-FIX-4 change how evidence is judged. A clinician should confirm both before any clinical use.

