# Reading full Epic records into the pathway language

Date: 2026-12-31. Status: **approved by the owner 2027-01-01, all five decisions as recommended. Changed by the owner later that day: only the records that a care plan asks for are read and kept (section 5.1). Nothing is built.** Branch `docs/ppl-epic-full-records`, from `docs/ppl-clinic-date-cards` at f5489a2c. Short name: EPIC. Rules: R-EPIC.

**Verified** means run or read for this design. **Judgement** means my view.

## 1. Summary

- Every number can be kept exactly as Epic sent it, with a newer version of Node and no added library.
- Epic gives no version number for a record, so Prism has to work one out from the record's content.
- Prism reads and keeps only the records that a care plan asks for, and keeps each of those whole. A care plan sees a small set of named fields taken from it.
- A care plan is given only what Epic says now. Earlier versions stay in Prism's store.
- A reading that is not complete is marked so. It never looks like "nothing found".

No earlier decision of the owner changes. One approved card does: P3.1 gave a record one code, and Epic sends up to 43 for one fact (section 6).

The owner approved the five decisions of section 10 on 2027-01-01. The cards are listed in section 11.

## 2. What Epic sends

Verified on 2026-12-31 with read-only requests to Epic's public test system, for three test patients: 786 records and 897 numbers. Test data is tidier than a real chart, so these are the least that can go wrong.

| Finding | Evidence | Effect |
|---|---|---|
| Numbers carry meaningful zeros | `15.0`, `4.80`, `5.10` and five others lose them in the reader used today | Read numbers as text |
| No record has a version number | 0 of 786. Epic's own statement of abilities offers no history for any record type read here | Prism makes the version |
| The date of last change is often missing | Present on labs, reports, encounters and 9 of 63 problems. Absent on vital signs, allergies and medication orders | It cannot serve as the version |
| Two reads of one unchanged record can differ | 37 of 42 medication orders: a field called `dateAsserted` holds the moment of the request | Leave that field out of the version |
| A corrected record replaces the old one | One height is marked `amended`, with nothing about the earlier value | Only Prism's store can show what changed |
| One fact has many codes | Up to 43 on an allergy, 5 to 7 on each vital sign, 2 to 4 on a problem | Keep them all |
| Half the lab results are text, not numbers | 20 of 38. 19 of those are a plain number, such as `13.9`, sent as text with no unit | Section 6 |
| Some units have no standard code | 4 of 18 numeric labs: three have a display unit only, one has none | Such a value cannot be compared |
| Blood pressure is one record with two numbers | 131 of 131 records with parts | A record type of its own |
| Epic can send part of an answer | One reply held 54 problems and the warning "Could not load Condition record" | A known gap, never silence |
| Long lists come in pages, and `total` is the count of one page | Asked for 20 at a time, 99 vital signs came in 5 pages, each with its own `total` | Follow the link to the next page until there is none |
| Most visit diagnoses have no status | 52 of 63 problems have no "confirmed" or similar mark | The field is absent, and stays so |

## 3. The path

```
Epic's reply, as text
  1. reply reader    pages, warnings, numbers as text
     only what the plans ask for goes on (section 5.1)
  2. record store    each version once, whole, with the time first stored
  3. record reader   named fields, each present, absent or unreadable
  4. the engine      records, rejected items, and how complete the read was
```

Steps 1 to 3 are in the Epic service. Step 3 is the module of card P3.1b, and it uses the time and number modules. The language library still holds no Epic code and no JSON. It holds only the list of fields of each record type, because the compiler checks a program against it.

- **R-EPIC-1** A care plan's records come from the store, never straight from a reply. A run names the read it used, so it can be repeated.
- **R-EPIC-2** The live tables, `transforms.ts` and `database.ts` are not used and not changed.

## 4. Numbers exactly as sent

| Option | For | Against |
|---|---|---|
| **A. Newer Node, built-in reader** (recommended) | Gives each number's own text. No added code to trust. | The service must move from Node 18 to 24 |
| B. An added package, or a small reader of our own | Works on Node 18 | One more thing to maintain, on a Node version that ended support in April 2025 |

Verified: Node 22.24 and 24.24 both give back the text of all 897 numbers unchanged, and `9007199254740993`, `1e400` and `7.0` too. Node 20 does not without an experimental switch. Node 22 support ends in April 2027 and Node 24 in April 2028, so 24 is the better target.

- **R-EPIC-3** The reply is taken as text. Axios must not read it first, because it has already rounded by then.
- **R-EPIC-4** Each number's text goes to the number module (P3.0b). The 28-digit limit, the unknown above it and the shown `7.0` apply as decided.
- Known limit: if one object in a reply names the same member twice, the built-in reader keeps the last without a warning. FHIR does not allow such a reply, and none was seen.

This closes open point 1 of card P3.1b. It touches only the Epic service, which is not on the live site.

## 5. Storing a record, and its version

**What is stored**

| Option | For | Against |
|---|---|---|
| **A. The whole record** (recommended) | Nothing is lost. A field added to the model later can be read from records already stored | Holds names and notes, so it must be protected |
| B. Only the fields the model uses | Smaller, less private data | What was not kept cannot be shown or checked later |

**What makes a version**

| Option | For | Against |
|---|---|---|
| Epic's version number | Would be the standard way | Epic does not send one |
| Epic's date of last change | Simple | Missing on most record types |
| **A fingerprint of the content** (recommended) | Works for every record. The same content always gives the same version | A change that does not matter clinically also makes a new version |

The weakness is on the safe side. A provider's supplied date belongs to one version of a record, so a new version asks the provider again. The opposite mistake would attach an old answer to changed facts.

- **R-EPIC-5** The stored text is the record with its names in one fixed order, its lists in the order sent, and its numbers as sent.
- **R-EPIC-6** The version is a SHA-256 fingerprint of that text, without the fields on a short closed list. Today the list has one entry: `dateAsserted` in a medication order's adherence extension. Verified: without it all 786 records had one fingerprint in three reads over about four minutes; with it 37 differed. A longer gap was not tested.
- **R-EPIC-7** The store has one row for each version: the Epic server, patient, record type, Epic's ID, version, text, and `storedAt`. A row is added once and never changed. Reading the same version again adds nothing, so `storedAt` stays the first time.
- **R-EPIC-8** A second table holds each read: what was asked, when, whether it was complete, and which versions it returned.
- **R-EPIC-9** The text is encrypted at rest and is never written to a log, as `docs/PHI_CLASSIFICATION.md` requires for names and diagnoses.

This fills the gap in today's clinical snapshots, which know when they were read and not when a record first arrived. The snapshots stay as they are, for the screens, until the rebuild of the services. They hold whole parts of a chart whether or not a plan asks for them, and the rebuild ends that (FLEX section 8.4). Records already in them are not copied across, because their first time is not known.

### 5.1 Only what a care plan asks for

**The owner, 2027-01-01:** "if there are records that are not specifically asked for in a given care plan that's written up, then we don't care about it, right? But if they are, then we do. And that depends on the authorship. So really, it's not a call that we need to make at all because the authorship will be asking for it. Not us." And: "it's not that we want to keep the data, it's that we want to make the recommendation and have all of the necessary information."

This holds for every kind of record. It has no exception for pregnancy or for anything else, and no list of sensitive subjects.

- **R-EPIC-28 What a plan asks for.** Every item of a plan that selects records asks for a source, a record type and the codes of its value sets. Prism requests the kinds of record that the plans ask for and no others. Of what arrives it keeps the records that an item asks for, and drops the rest before anything is stored. What is dropped is in no table, result or log. The read says only how many were dropped.
- **R-EPIC-29 When it is not certain, the record is kept.** A record is dropped only when the engine would certainly have put it aside as being about something else. That is the engine's own step for matching codes, and not a second rule beside it. A record with no code, an unreadable one, or one only in code systems that the plan's list does not cover is kept, because it may be what the plan asks for. So dropping a record never changes an answer.
- The search itself is not narrowed by code. Otherwise a record whose code is missing would stay out without a word, and the read would look complete. *(Judgement)*
- **R-EPIC-30 Several plans, and a plan added later.** One read serves all the plans that run together: it asks for everything that any of them asks for, so that all see the chart at one moment. Each plan is given only the records that it asks for itself. A plan may use an earlier read only if that read asked for everything the plan asks for, with the same value sets. Otherwise Epic is read again before the plan runs. A record dropped earlier is found then, because Epic still has it.
- **R-EPIC-31 What could not be read.** If something that a plan asks for could not be read, or was never asked for by the read in use, that plan is told. Its items on that kind of record are not known, with "could not be read" or "was not read" as the cause, and never "nothing on file". Other plans and other kinds of record are not affected.
- A record that an item asks for is kept whole, as decision 1 says. Its other fields stay in the encrypted text. No plan, result or screen shows one that no plan names.
- A record that was kept earlier and whose codes have changed, so that no plan asks for it now, is not given to a run. The new version is not kept. The read names its ID as "now about something else", and not as withdrawn.

**Which versions reach a care plan**

| Option | For | Against |
|---|---|---|
| **A. Only the versions in the read the run uses** (recommended) | Matches Epic, where a correction replaces the old record | The replaced version is seen in the store and not in the run |
| B. Every version, linked as corrections | The run shows the history | Prism would have to invent who made the correction and by what right. Without that, the engine takes two versions as records that disagree |

- **R-EPIC-10** Two versions of one Epic record are never both given to a run.
- **R-EPIC-11** A record that a later complete read, which asked for it, no longer returns is not given to a run. The store keeps it and shows when it was last seen. If the read was not complete, a missing record is not taken as withdrawn, and the run knows the read has a gap (section 7).

## 6. The record model

| Option | For | Against |
|---|---|---|
| **A. A few record types with named fields** (recommended) | An author writes `value` or `systolic`. The compiler catches a wrong name. | Each new kind of record is a small piece of work |
| B. Epic's whole structure, open to authors | Nothing to design | Care plans depend on Epic's layout. "Any value" is what R-REC-4 forbids |
| C. One general record for everything | One type | Fields that make no sense for a record can be named, and mistakes are found late |

First record types, in this order. The names are proposals.

| Type | From Epic | Its own fields | `observed` | `recorded` |
|---|---|---|---|---|
| `epic/Measurement` | Labs and vital signs | `value`, `valueText`, `status` | `effectiveDateTime` | `issued` |
| `epic/BloodPressure` | Vital signs with the two standard parts | `systolic`, `diastolic`, `status` | `effectiveDateTime` | `issued` |
| `epic/ProblemListEntry` | Problems on the problem list | `clinicalStatus`, `verificationStatus`, `resolved` | `onsetDateTime` | `recordedDate` |
| `epic/VisitDiagnosis` | Visit diagnoses | The same three | `onsetDateTime` | `recordedDate` |
| `epic/Allergy` | Allergies | `clinicalStatus`, `verificationStatus`, `criticality`, `reaction`, `severity` ([FLEX](2027-01-01-ppl-plan-defaults-design.md) R-FLEX-8) | `onsetDateTime` | `recordedDate` |

*(Changed by the owner on 2027-01-01: problems and visit diagnoses were one type, `epic/Problem`, with a field `category`. See [EUSE](2027-01-01-ppl-epic-use-design.md) R-EUSE-7.)*

Later: medication orders, whose drug code is in a second Epic record that must be read as well; then procedures and visits.

**Fields that every type has**

- **R-EPIC-12** `source` is one name for each Epic server. The local ID is Epic's type and ID, such as `Condition/abc`. The revision is the version of R-EPIC-6. The subject must be the patient who was asked for; otherwise the record is a rejected item.
- **R-EPIC-13** The patient is Epic's patient ID. If two Prism patients carry the same one, nothing is read and the caller is told.
- **R-EPIC-14** `storedAt` comes from the store. `observed`, `recorded` and `storedAt` never stand in for each other.
- **R-EPIC-15** A date is read by the time module, from Epic's own text. A year (`2019`) or a year and month (`2026-12`) is passed on exactly as sent and is never filled out to a full date. What it means is the [partial dates design](2026-12-31-ppl-partial-dates-design.md) (R-PDATE-1 to 3), approved on 2027-01-01 (cards P3.0c and P6.7f).
- **R-EPIC-16** An onset sent another way is not a date. An age or a period is kept as an unreadable structure, and a sentence as unreadable text. No date is worked out from it. None of the 63 problems had one.
- **R-EPIC-17** Epic's status words are kept as Epic's. The model does not turn "confirmed" into "yes"; the care plan says what establishes a fact.
- **R-EPIC-18** The people named on a record stay in the stored text. They are not matched to a Prism provider, and no author's permission is invented.
- **R-EPIC-19** `admit` asks what kind of statement a record is. Problems and allergies are `ClinicianDocumented`, or `PatientReport` where Epic names the patient as the one who said it. Measurements need a new kind, `Measured`, because neither of today's two fits. *(Judgement)*
- **R-EPIC-20** Any other member of Epic's record is listed as unrecognized by its name. Its content is in the store.

**Codes: a change to card P3.1**

| Option | For | Against |
|---|---|---|
| Take the first code | What the service does today | The first code on a vital sign is Epic's own local number |
| Pick one by a preferred system | Keeps one code for each record | Needs a list of preferences, and drops the code a care plan may use |
| **Keep every code; a record matches if any is in the care plan's list** (recommended) | Nothing is dropped or guessed | `concept` becomes a list, which changes P3.1 and the matching step |

- **R-EPIC-21** Codes are matched exactly, with Epic's address for the code system. One code without a system does not spoil the others; it is reported.
- A caution for authors: every vital sign also carries the general code for "Vital signs" (LOINC 8716-3). A list with that code would match them all.

**Values**

- **R-EPIC-22** `value` is present only for a number with a standard unit code (UCUM) and no "less than" or "greater than" sign. In any other case the whole value is kept as it arrived and is unreadable, and the provider settles it. So `<0.5` is never read as `0.5`.
- **R-EPIC-23** A result sent as text goes into `valueText`. It is not turned into a number, even when it looks like one, because the unit is missing. `value` is then unreadable and shows the text.
- **R-EPIC-24** A record marked entered in error, or cancelled, is set aside and listed with that reason. A result that is not final yet makes the fact unknown. *(Judgement for the first. The second is the default for a plan that says nothing, and the provider is asked (owner, 2027-01-01; [WORDS](2027-01-01-ppl-results-in-words-design.md) R-RES-13).)* This needs two new reasons in R-FIX-3.

## 7. When a read is not complete

- **R-EPIC-25** A read of one record type is complete only when every page arrived and nothing in it was an error or an unknown warning. `total` is never used as proof. *Added by the owner on 2027-01-01:* labs are complete only when every result that a lab report names has been read as well, because Epic's search for labs can leave results out without a warning ([WORDS](2027-01-01-ppl-results-in-words-design.md) R-RES-8).
- **R-EPIC-26** "Resource request returns no results" on a finished read means complete and empty.
- **R-EPIC-27** A record Epic says it could not load becomes a rejected item. A request that failed becomes a failure. Both leave the facts that need that record type unknown, by the rules already approved.

## 8. How it fits what is decided

| Decision | Fit |
|---|---|
| Numbers never rounded; limit of 28 digits; shown as reported | Kept (R-EPIC-3, 4) |
| Unreadable lists or objects kept, and the provider settles them | Kept, and used for values with a sign or no unit code (R-EPIC-22) |
| A year or month passed on as sent (partial dates) | Fits (R-EPIC-15). No conflict |
| Three times kept apart | Kept. Section 5 supplies the missing first-stored time |
| The Epic reader is one of four contained modules | Kept. The store and the reply reader sit beside it in the service |
| A record needs a readable revision (R-REC-5) | Kept, but Prism works it out, because Epic sends none |
| P3.1: a record has one code | **Changed** to a list (decision 3; SPEC R-REC-7) |
| Kinds of statement, and reasons for setting a record aside (R-FIX-3) | Adds one kind (R-EPIC-19) and two reasons (R-EPIC-24). Nothing existing changes |

## 9. What this does not solve

- **Pregnancy.** Epic's records do not say which pregnancy they belong to, so `episode` is always absent. A care plan that asks for `episode same` gets unknown for every Epic record. Only `episode any` works. The test system has no pregnancy records to learn from. This needs its own design before a pregnancy care plan can run on Epic data.
- Where each clinic's time zone is kept, and who supplies "today". Both are still open in P3.1a.
- How long stored records are kept, and who may see them.
- Test data is not a real chart. Outside records, real partial dates and long charts were not seen.

**Faults found in today's service.** Not changed, by reading the code:

- A failed search is saved in a clinical snapshot as an empty list, so a failed allergy request looks like no allergies (`apps/epic-api-service/src/index.ts`, `createClinicalSnapshot`).
- Epic's warning about a problem it could not load is saved as a diagnosis named "Unknown" (`transformConditions`).
- Only the first page of a reply is read.
- The date a problem was recorded is passed on as its onset (`patient-clinical-mappers.ts:115`).

## 10. Decisions, approved by the owner on 2027-01-01

The owner answered "yes to all" to these five, each as recommended.

1. **Keep each Epic record whole?** *(Since later that day: each record that a care plan asks for. The rest is not kept, section 5.1.)* Recommended: yes, encrypted. The other choice keeps only the fields in use, and cannot recover the rest later.
2. **Give a care plan only Epic's current version of a record?** Recommended: yes, with earlier versions kept in the store. Prism makes the version number itself.
3. **Keep every code on a record, and match if any one fits?** Recommended: yes. This changes approved card P3.1.
4. **Leave a lab result sent as text, such as "13.9" with no unit, unread, and ask the provider?** Recommended: yes. It was half the lab results in the test data, so it means more questions. The other choice is to borrow a unit from elsewhere in the record, which is a guess.
5. **Start with measurements, blood pressure, problems and allergies?** Recommended: yes, with medication orders next.

## 11. Build cards

Written on 2027-01-01 in phase 3 of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md). All are locked. Nothing is built.

| Card | Delivers | Needs |
|---|---|---|
| P3.1, changed | A record has a list of codes | As before |
| P3.1c Epic reply reader | Node 24, numbers as text, pages, warnings, the fingerprint | Nothing |
| P3.11d What a care plan asks for (new, 2027-01-01) | The list of a plan, and the test whether a record may be on it, in the library | P3.11b |
| P3.1h Only what the plans ask for (new, 2027-01-01) | Requests and keeps only that, in the Epic service | P3.1b, P3.1c, P3.11d |
| P3.1d Epic record store | The two tables, encryption, first-stored time | P3.1c, P3.1h |
| P3.11a A record with several codes | The engine carries and matches them all | P3.11 |
| P3.11b Epic record types | The lists of fields, in the library | P3.1, P3.11a |
| P3.1e Epic records built | Whole records from a stored read, in the Epic service | P3.1b, P3.1d, P3.11b |

The fourth card first planned here became two, P3.11b and P3.1e, because the library is moving to a repository of its own and the Epic service is not.

**What is still missing after them.** Epic records reach the engine, but no care plan can use one. That needs `admit episode any`, comparing a status field, a corrections rule for Epic, and readings with limits. Phase 2 reads these forms and refuses them. Cards P6.7g to P6.7m give them their effect ([EUSE](2027-01-01-ppl-epic-use-design.md), approved by the owner on 2027-01-01).

**Noted and left out.** Pregnancy (section 9) needs its own design. The failed allergy request (section 9) waits for the rebuild of the Epic service.

## Sources

- FHIR R4: [decimal precision](https://hl7.org/fhir/R4/datatypes.html), [JSON and trailing zeros](https://hl7.org/fhir/R4/json.html), [record versions](https://hl7.org/fhir/R4/resource.html).
- Epic's [statement of abilities](https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4/metadata), version November 2026.
- Node [release schedule](https://github.com/nodejs/Release).
- [Epic sandbox record dates](https://claude.ai/artifact/QqZ9oiwpM7Px3p9ixgghBt), [Contained modules](https://claude.ai/artifact/4Av6GQoHs7iBCXScQmrWsC), [Epic sync options](https://claude.ai/artifact/BYck9C9c8tSuyJDdABBx4j).
