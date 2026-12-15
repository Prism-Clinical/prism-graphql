# R9 walkthrough: one question, two scopes

EXPERIMENTAL, NONCLINICAL. Synthetic patient P1, pregnancy episode E1, visits (encounters) N1 and N2. Every value below is copied from [`results.json`](results.json), produced by [`trial.js`](trial.js). Values shown for GERD are identical for UTI (`sameEngineBehavior` is true for every case, loop and edit).

## 1. What changed, and what did not

The R6 GERD companion asks one question: "does a clinician report GERD for this patient?" (query `q.gerd.clinician-reported`). Its evidence contract admits a record only if all of these hold:

| Rule | R6 companion ("same") | R9 copy ("eo") |
|---|---|---|
| episode | the current pregnancy episode | unchanged |
| encounter | **the current visit** | **any visit of the current episode** (`{"anyInEpisode": true}`) |
| assertion kind | `ClinicianDocumented` | unchanged |
| sources | `s1`, `s2`, `s-assess` | unchanged |

That is the only executable difference ([`derive.js`](derive.js) checks it). The question wording and the rationale still say "this episode **and encounter**". That text is now wrong for the copy, and was kept on purpose ([mapping §2](mapping.md)).

## 2. Why evidence from another visit now counts

R6 case C5b: the evaluation context is visit N1 of pregnancy episode E1. The only record, s1/r1 (a clinician documented GERD, Affirmed), belongs to visit N2 of the same episode. N1 and N2 are different encounters of one episode. The identifiers carry no order, so nothing here says which visit came first. Loop LA (§4) is the genuine case of an answer reused at a later evaluation.

| | R6 companion | Episode-only copy |
|---|---|---|
| Record s1/r1 (encounter rule) | `DoesNotMatch` (OtherEncounter) | `NotConsulted` |
| Record s1/r1 (admissibility) | Inadmissible [OtherEncounter] | Selected |
| Query | Unresolved(Inadmissible) | Known(true), supported by s1/r1@1 |
| Need | evidence[Inadmissible], key includes `encounter:N1` (the evaluation context)… | none |
| Recommendation | Unresolved / ELIGIBILITY_UNRESOLVED | Proposed / ELIGIBLE |

The rule rows come from a separate public `experimentalSelectForQuery` call over the same input. That is a trial-layer re-derivation, not the execution trace (G6). The execution trace still says only `Inadmissible / S6 / InadmissibleSeen` for the left column.

## 3. What still stops evidence counting

Only the encounter rule was relaxed. Every other gate behaves as before, in both arms:

| Case | Input | Episode-only result | Why |
|---|---|---|---|
| N3 | Clinician record from another **episode** | Unresolved(Inadmissible), a request is issued | episode rule `DoesNotMatch` (OtherEpisode) |
| C5a | **Patient-reported** record, same visit | Unresolved(Inadmissible), a request is issued | assertionKind rule rejects `PatientReport` |
| N12 | Record from an **undeclared source** | Unresolved(Missing), a request is issued | outside the query's sources (assumption A-ENV) |
| LB | Answer recorded but the chart's coverage is not attested | Unresolved(InsufficientEvidence) | coverage, not scope |
| N10 | Evaluated at N1. s2/r2 at N1 says no GERD (Denied); s1/r1 at N2 says GERD (Affirmed) | Unresolved(**Conflicting**), candidates s1/r1@1 and s2/r2@1 | two admissible records disagree; neither visit wins (D-R7-4) |
| N7 | Episode itself unknown | no request: deferred[episode] | the episode is still consulted |

N10 is the clearest contrast. The evaluation context is N1. The R6 companion admits only the N1 record, s2/r2 (Denied). The N2 record s1/r1 is Inadmissible [OtherEncounter]. So it reports **Known(false)** from s2/r2@1: GERD is not indicated, NOT_INDICATED. The episode-only copy admits both records and reports Unresolved(Conflicting) for a provider to resolve.

Where the encounter itself is missing or broken, the episode-only copy no longer cares:

| Case | Input | R6 companion | Episode-only copy |
|---|---|---|---|
| N4 | Record with no encounter | Unresolved(Missing), asks | Known(true), no request |
| N5 | Record with malformed encounter `7` | Unresolved(Invalid), asks | Known(true), no request |
| N6a | Current visit unknown, record present | Unresolved(Conflicting); no request: deferred[encounter] | Known(true), no request |
| N6b | Current visit unknown, no record | no request: deferred[encounter] | **asks**; the request records origin `{"unknown":["Conflicting"]}` |

## 4. When a provider answers, and at a later evaluation

Loop LA: at visit N1 nothing is documented. Both arms ask; the provider answers "affirmed".

| Step | R6 companion | Episode-only copy |
|---|---|---|
| Need key at N1 | `{query, contractDigest, subject:P1, episode:E1, encounter:N1}` | `{query, contractDigest, subject:P1, episode:E1}` |
| Request origin | (none: the key holds the encounter) | `{"known":"N1"}` |
| Answer record | s-assess, Affirmed, ClinicianDocumented, episode E1, **encounter N1**, author synthetic-provider-1, acquisition = request id, sourceRecordRef = response id | identical, byte for byte |
| Immediately after | Known(true), Proposed / ELIGIBLE | same |
| Same response again | duplicate; state files byte-identical | same |
| Later evaluation at **N2** (ordinary evaluation of the answered snapshot) | answer Inadmissible [OtherEncounter]; an evidence **Need** exists: evidence[Inadmissible] keyed to N2 | answer Selected; Known(true); **no Need** |
| Follow-up `request` attempt from that answered snapshot at N2 | **refused**, exit 3 (B2b-P7 root snapshot); no request issued | **refused**, exit 3 (B2b-P7 root snapshot); no request issued |
| Evaluated at **E2/N2** (new pregnancy) | Inadmissible [OtherEncounter, OtherEpisode] | Inadmissible [OtherEpisode]; new key for E2 |

The record keeps encounter N1 through every later evaluation: where an answer was given is never rewritten.

A Need existing is not the same as a question being asked. At N2 the same-encounter reader has an evidence Need, so a provider *could* be asked again. The episode-only reader has none. But in this trial no follow-up question was issued in either arm. The runner's `request` command refuses to start from a snapshot that already holds an answer: a request state must start from a snapshot without answers (B2b-P7), and both attempts exited 3. The trial had predicted a request in the same arm and a no-request in the episode-only arm. That prediction was wrong and stays recorded (six pinned entries in [`deviations.json`](deviations.json)). The Need and the result at N2 were observed through the plain runner and the public Need API, and matched the prediction.

A provider's answer is accepted only in the visit where it was asked (D-R7-5(a), loop LD):

| Asked at | Answered at | Episode-only | R6 companion |
|---|---|---|---|
| N1 | N1 | accepted; record encounter N1 | accepted; record encounter N1 |
| N1 | N2 | rejected **OriginEncounterChanged**; nothing written | rejected NoCurrentNeed |
| N1 | unknown | rejected OriginEncounterChanged | rejected NoCurrentNeed |
| unknown | N2 | rejected OriginEncounterChanged | — |
| unknown | unknown | accepted; record has **no** encounter (none invented) | — |
| N2, fresh request | N2 | accepted; same Need key as N1, new request id; record encounter N2 | — |

## 5. Tracing a wrong outcome

1. Find the query in the Recommendation's indication: `indication` → `p.gerd.clinician-reported` → `q.gerd.clinician-reported`.
2. Read the query result and its causes (`Known`, or `Unresolved` with `Missing`, `Inadmissible`, `Invalid`, `Conflicting`, `InsufficientEvidence`).
3. For `Inadmissible`, run `experimentalSelectForQuery` on the same input. Each record lists which rule rejected it: `encounter`, `episode` or `assertionKind`, with a reason. A rejected rule points to the authored contract (`/nodes/0/contract/admissible/...`). A result contradicting the authored rule points to the interpreter.
4. For `Conflicting`, both sides are listed as candidates; the cause is the data, not the program.
5. To test a suspected rule, change one authored value on a copy and rerun (edits X1, X2 in [`results.md`](results.md)). For example, admitting `PatientReport` (X2) changes only C5a (to Known(true)) and the digest in the Need keys.

## 6. What this does not show

No clinical validity: the indication rests on assumption A-IND from R6, and UTI's "current" UTI over a whole pregnancy needs clinical review. Visits have no order, so "earlier" and "later" are labels, not data. Both examples share one template, so their identical behavior shows the engine is generic, not that the pattern fits other questions.
