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

## 2. Why earlier evidence now counts

R6 case C5b: a clinician documented GERD at visit N1; the patient is now seen at visit N2.

| | R6 companion | Episode-only copy |
|---|---|---|
| Record s1/r1 (encounter rule) | `DoesNotMatch` (OtherEncounter) | `NotConsulted` |
| Record s1/r1 (admissibility) | Inadmissible [OtherEncounter] | Selected |
| Query | Unresolved(Inadmissible) | Known(true), supported by s1/r1@1 |
| Need | evidence[Inadmissible], key includes `encounter:N1`… | none |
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
| N10 | N1 says GERD, N2 says no GERD | Unresolved(**Conflicting**), candidates s1/r1@1 and s2/r2@1 | two admissible records disagree; no "latest wins" (D-R7-4) |
| N7 | Episode itself unknown | no request: deferred[episode] | the episode is still consulted |

N10 is the clearest contrast. The R6 companion sees only the N2 record (N1's is inadmissible), so it reports **Known(false)**: GERD is not indicated, NOT_INDICATED. The episode-only copy sees both and reports a conflict for a provider to resolve.

Where the encounter itself is missing or broken, the episode-only copy no longer cares:

| Case | Input | R6 companion | Episode-only copy |
|---|---|---|---|
| N4 | Record with no encounter | Unresolved(Missing), asks | Known(true), no request |
| N5 | Record with malformed encounter `7` | Unresolved(Invalid), asks | Known(true), no request |
| N6a | Current visit unknown, record present | Unresolved(Conflicting); no request: deferred[encounter] | Known(true), no request |
| N6b | Current visit unknown, no record | no request: deferred[encounter] | **asks**; the request records origin `{"unknown":["Conflicting"]}` |

## 4. When a provider answers, and at the next visit

Loop LA: at visit N1 nothing is documented. Both arms ask; the provider answers "affirmed".

| Step | R6 companion | Episode-only copy |
|---|---|---|
| Need key at N1 | `{query, contractDigest, subject:P1, episode:E1, encounter:N1}` | `{query, contractDigest, subject:P1, episode:E1}` |
| Request origin | (none: the key holds the encounter) | `{"known":"N1"}` |
| Answer record | s-assess, Affirmed, ClinicianDocumented, episode E1, **encounter N1**, author synthetic-provider-1, acquisition = request id, sourceRecordRef = response id | identical, byte for byte |
| Immediately after | Known(true), Proposed / ELIGIBLE | same |
| Same response again | duplicate; state files byte-identical | same |
| Evaluated at **N2** | answer Inadmissible [OtherEncounter]; Need evidence[Inadmissible] keyed to N2: **asked again** | answer Selected; Known(true); **no request** |
| Evaluated at **E2/N2** (new pregnancy) | Inadmissible [OtherEncounter, OtherEpisode] | Inadmissible [OtherEpisode]; new key for E2 |

The record keeps encounter N1 through every later evaluation: where an answer was given is never rewritten.

The trial predicted that the runner's `request` command could start from that answered state at N2. It cannot: a request state must start from a snapshot without answers (B2b-P7). Both arms were refused identically. The evaluation at N2 itself was observed through the plain runner and the public Need API. See [`deviations.json`](deviations.json).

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
