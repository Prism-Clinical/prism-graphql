## 15. Changes this would need in SPEC and PLAN

Proposals only. Approving this design did not apply them: apart from two cells of the PLAN README table (row 7), no other document was edited, and each change to another approved document still needs the owner's permission.

| # | Where | Proposal | State |
|---|---|---|---|
| 1 | SPEC 5 | A way for a program to state which source lines it covers | **Done** by IMPROVE R-VIEW-2 (`covers`) |
| 2 | SPEC R-FIX-7 | No change to compilation. Note that a review does not start while a recommendation has no citation (R-HOLE-1) | Proposed |
| 3 | SPEC 5.3 | Note that an answer to an undecided item is recorded outside the program | Proposed |
| 4 | SPEC 4.4 | A case states a run date; optionally, a one-line plain description of the patient | Run date **done** (VOCAB R-CASE-V1). The description line is still proposed |
| 5 | SPEC 4.1 | Say whether the question log and approval record are "parts of PPL" under the no-JSON rule | Proposed. Section 12.1 gives my reading |
| 6 | SPEC 2 | "Screens" and "storage" stay out of SPEC; name this document as where the review screen and its stored records are specified | Proposed |
| 7 | PLAN README, the table of what no slice covers | Point its cells at this design once accepted | **Done** 2026-12-31 for the two rows this design specifies, with the owner's permission |
| 8 | PLAN, new slices after phase 6 | Review model; patient generator; result words; the three lists; fingerprints and comparison; service storage; screen | Proposed. No slice covers any of them |
| 9 | PLAN `phases-1-7.md` P6.16 | The blocker list takes the confirmed items as an input (R-APP-10). Approval stays a separate gate after it (R-APP-11) | Proposed |
| 10 | PLAN global constraints | Lift "No medications, doses, numbers, units or dates" | **Done** on 2026-12-30, in three steps (VOCAB section 8) |
| 11 | DIS R-DIS-14 and P6.16, "Where a confirmation is recorded belongs to the clinician-review design, which is not approved yet" | Point both at sections 8.2 and 11 of this document | Not yet applied. Needs the owner's permission for that document |
| 12 | IMPROVE R-KNOWN-5; PLAN card P6.16 | An unconfirmed "not known" rule blocks publication (R-NK-4) | Decided 2026-12-31. Not yet written into either |
| 13 | IMPROVE R-VIEW-4, R-VIEW-5 | Add the second table of R-PAT-13, and the new sentences of section 4, R-NK-2a and R-DATE-2 | Not yet applied. Needs the owner's permission for that document |
| 14 | DIS R-DIS-14; TIME section 9.1 | Say that every `admit episode earlier` item is on the list (R-DATE-2a) | Decided 2026-12-31. Not yet written into either |

