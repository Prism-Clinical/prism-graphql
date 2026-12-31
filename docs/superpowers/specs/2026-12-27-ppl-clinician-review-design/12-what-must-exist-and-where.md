## 12. What must exist, and where

### 12.1 The PPL library provides

Typed values only. The library reads no files and holds no JSON, as today.

1. **A review model** for a compiled or preview program and its source documents: the parts; for each outcome its rules and routes in fixed English with their cited lines; every limit, from the compiler's limit table (VOCAB R-LIM-7); the three lists of section 8; every reading-only item; every undecided item; every rule and step with no citation.
2. **Generated patients** as case values, following section 6.2.
3. **Result words** for each case and outcome (section 4), with the "why" content for each (section 7.1).
4. **Fingerprints** for a part, a list item and a whole review (sections 8 and 11).
5. **A comparison** of two review models, giving the marks in R-CHG-2.
6. **The publication check** with confirmed items as an input (R-APP-10).

How I read SPEC's JSON rule here. SPEC removes JSON from the parts of PPL it lists (SPEC:69–84) and allows systems around PPL to use JSON by their own standards, converting before they call PPL (R-EDGE-1, SPEC:131). So: the library returns typed values; the service that hosts the review turns them into GraphQL types; GraphQL's own wire format is the service's business. The library gains no "to JSON" function, and no library type means "any value" (R-REC-4, SPEC:94). (Judgement on a rule SPEC does not state for new parts.)

### 12.2 A service stores

Requirements, not a schema.

- Program source, case files, source documents and addenda as **text** (R-EDGE-2, SPEC:132), each findable by its SHA-256.
- The question log, part confirmations, list confirmations, disputes and approval records, each never changed after it is written.
- Enough to rebuild any past review exactly: the library version that produced it is part of the record.
- Nothing about real patients. Every patient in a review is synthetic.

Facts that make this new work:

- No backend service imports the PPL library today (Verified in SPEC:21). The first one to do so is created by this design.
- SPEC puts storage, login and screens outside itself (SPEC:46), so no slice in PLAN builds any of this.
- Which service hosts it is decided when the building slices are written (owner, 2026-12-31, decision 10). `pathway-service` is what the admin dashboard talks to today, but it runs the separate live engine that PPL does not use (SPEC:47).

### 12.3 The screen

- Lives in the admin dashboard (repository `prism-admin-dashboard`, default branch `master`), as a new area beside the existing pathway pages. It does not reuse the JSON pathway editor.
- Shows the parts in section 5, the "why" view, the lists, the questions, the reading items and the approval summary. It computes nothing: every word, result and mark comes from the service.
- Records: agree or dispute for each result; a part confirmation; an answer for each list item; an answer for each question; a tick for each reading item; the approval.
- Shows on every page that the patients are synthetic.

