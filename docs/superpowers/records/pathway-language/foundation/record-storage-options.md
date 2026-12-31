# Record storage: two decisions for card P3.1

Written 2026-12-31 on branch `docs/ppl-record-storage-options`, from `docs/ppl-gap-analysis` at `efb22121`. No code, card, spec or README table was changed.

**Owner's answers, 2026-12-31.** Decision 2 is settled: option A, in the owner's words "yes keep what arrived and have provider settle". On decision 1 the owner wrote "We should emphasize precise numbers here", which rules out option A (today's rounding), and asked whether a number should be stored as a whole number plus the position of the decimal point. The answer is yes, and it is in the new section "Decision 1: the exact form". Two small points there are still open.

Card P3.1 (typed records) cannot start until the owner decides two things:

1. How a very long number is stored (trial findings B1 and D1).
2. What is kept of a list or object that arrives where one simple value was expected (trial finding B4).

Each claim below is marked **Verified** (I read or ran it), **Reported** (another document says so) or **Judgement** (my view).

## What is not in question

- An ordinary result such as 7.2, 138 or 0.04 is stored and compared the same way under every option. (Verified for the numbers; Judgement that these cover routine results.)
- A field PPL cannot read always gives Unknown, never yes or no (SPEC R-REC-2). No option changes that.
- 7, 7.0 and 7.00 are one value (SPEC R-REC-2). FHIR treats the extra zero as meaningful for display (Verified, [FHIR R4 data types](https://hl7.org/fhir/R4/datatypes.html)). That was settled earlier and is not reopened here.

## Decision 1: very long numbers

### The problem

Today's engine holds every number in a fixed-size slot, as most software does (Verified, `src/s1/payload.ts`). The slot keeps about 16 digits. Past that, two different numbers become one:

- `6.99999999999999999` is stored as exactly `7` (Verified by running it).
- `4.1000000000000000055` is stored as `4.1` (Verified by running it).
- `1e400` is too large for the slot, and today the whole record is refused (Verified, `payload.ts`). `1e-400` becomes `0` (Verified by running it).

The spec says a number is kept as its "exact decimal value" and also says this "keeps today's rules" (R-REC-2). Both cannot be true for these numbers.

### What changed since the trial recommended "keep today's rule"

The trial's reason was that such a number sits in a field nobody can read, so the result is Unknown either way (finding B1). That was true on 2026-12-27. Since the designs approved on 2026-12-30, a record can carry a quantity that a condition reads, such as a hemoglobin compared with a limit, and P3.1 says this decision also sets how a quantity is stored. So the choice can now reach a patient's result. (Judgement that this weakens the trial's reason; the facts are Verified in card P3.1 and VOCAB R-READ-2.)

### Options

**A. Keep today's rule.** A number is stored in the fixed-size slot. Numbers that differ only past about 16 digits are one number. A number too large for the slot cannot be stored, and the whole record becomes a rejected item. A number too small for it is 0.

**B. Exact, with no ceiling.** A number is stored as written, whatever its length or size.

**C. Exact, up to a ceiling.** As B, but only up to the size every official CQL engine must support: 28 digits in total, with at most 8 after the decimal point (Verified, [CQL reference, Decimal](https://cql.hl7.org/09-b-cqlreference.html)). A number past the ceiling is kept as an unreadable number in that one field. The rest of the record is kept.

### What each means for a patient

Take a plan that says "hemoglobin below 7 g/dL", with hemoglobin measured in steps of 0.1. VOCAB already says a value that is not a whole number of steps is Unknown (R-READ-2).

| What arrives | A. Today's rule | B. Exact, no ceiling | C. Exact, with ceiling |
|---|---|---|---|
| Hemoglobin `6.9` | Below 7: yes | Below 7: yes | Below 7: yes |
| Hemoglobin `6.99999999999999999`, for example from a unit conversion in another system | Stored as 7. Below 7: **no**. Nobody is told the number was changed | Not a whole number of steps. **Unknown**, and the provider is told the value could not be used | Past the ceiling. **Unknown**, and the provider is told the value could not be used |
| The same potassium result sent twice, once as `4.1` and once as `4.1000000000000000055` | One result, 4.1. No question | Two copies that differ. The provider is asked which is right (owner's rule of 2026-12-29) | Same as B |
| A result of `1e400`, which is certainly an error | The whole record is refused, with its other fields. Everything that needed it is Unknown | Stored as an ordinary number | Only that field is unreadable. The rest of the record is used |

The second row is the one that matters. It is the only case where an option gives a firm "no" from a number that was not the one sent. The band is very thin: `6.999999999999999`, with 15 nines, is already a different number under all three options and gives Unknown. (Verified by running it.)

### Costs

| | A | B | C |
|---|---|---|---|
| Changes any result of today's test patients | No | No. No fixture has such a number (Reported, finding B1) | No, for the same reason |
| Must be listed in the spec as a deliberate change from today | No | Yes | Yes |
| Needs the service to pass each number to PPL as written | No | Yes. See below | Yes. See below |
| Official CQL can confirm PPL's answer | Yes | Not past 28 digits | Yes |
| A number's size has a limit | Yes | No | Yes |

**The cost that is easy to miss (B and C).** The service is written in JavaScript, whose standard reader puts every number into the same fixed-size slot before PPL sees it. FHIR's own guidance warns of this and advises a different reader (Verified, [FHIR R4 JSON](https://hl7.org/fhir/R4/json.html)). So B and C protect a patient only if the service that reads Epic's data hands PPL the number as text. If it does not, B and C behave like A, silently. Choosing B or C therefore means adding that duty to the service's card. (Judgement on where the duty goes.)

**One more consequence of B and C.** Until phase 4, typed records are passed to today's engine through a bridge (P3.2). Today's engine can only hold the fixed-size slot. I would have the bridge refuse a number the slot cannot hold exactly, as it already refuses a dated record, so that nothing is rounded silently in between. (Judgement.)

### Recommendation: C

(Judgement.) The rule the whole record design rests on is that bad data gives Unknown, never yes or no. Option A breaks it in one thin band, and the reason for accepting that is gone now that conditions read numbers. C keeps the rule. I prefer C to B because PPL's limits are checked against official CQL, and that check means nothing for a number CQL engines need not support, and because a ceiling stops a single field from being of any size.

A is the smaller build. It is a fair choice if you judge that such numbers will never reach a limit and that the provider should not be asked about two copies that differ in the eighteenth digit.

## Decision 1: the exact form

Added 2026-12-31, after the owner's answer.

### The owner's idea is the right model

A whole number plus the position of the decimal point is how every exact decimal type works, and it is how CQL's own Decimal is defined (Verified, [CQL reference, Decimal](https://cql.hl7.org/09-b-cqlreference.html)). Hemoglobin `6.9` is the whole number 69 with one decimal place. Nothing is rounded, because nothing is ever divided.

Two parts of the design already work this way:

- The trial's record code keeps a number as its digits and an exponent, worked out with whole-number arithmetic (Verified, `trial/records.ts:37-45` on `spike/ppl-foundation-trial`).
- A limit is compared in whole steps. With hemoglobin in steps of 0.1, the limit 7 is 70 steps and the result 6.9 is 69 steps, and 69 is below 70 (Verified, VOCAB R-READ-2 and R-LIM-7).

One condition makes it exact. The whole number must be able to grow past 16 digits. The ordinary number type in JavaScript cannot; the language has a second type for whole numbers of any size, and that one must be used (Verified by running both). No new library is needed. (Judgement: a decimal library holds the same two parts inside and adds a dependency for a few lines of code.)

### Recommended form

(Judgement.) One model, written two ways:

- **Inside the engine**, when a number is compared: the pair. A whole number of any size, and a count of decimal places.
- **Everywhere else** (the record field, a record's identity, case files, what the service sends, the database): the same pair written as plain decimal text in one fixed form, such as `6.9`. No leading zeros, no trailing zeros, no exponent, and never `-0`.

Text is used outside the engine because it is the only form that passes through every layer unrounded, and because the approved design already says an identity holds a quantity as text, not as a number (Verified, VOCAB section 8.1 row 4).

| Question | Answer |
|---|---|
| How are two values compared? | Give both the same count of decimal places, then compare the whole numbers. `6.9` and `7` become 69 and 70. Exact at any length |
| Are 7.0 and 7.00 equal? | Yes, as SPEC R-REC-2 already says. Both become the fixed form `7`. CQL also treats them as equal (Judgement from the CQL reference; the cross-check package of card P2.11 confirms it) |
| Is the precision the lab reported kept? | Not today. It can be, as one extra member: the count of decimal places as sent, used only when the value is shown. See open point 2 |
| JSON between services | As text, `"6.9"`. A JSON number is rounded by JavaScript's standard reader before any of our code runs (Verified, [FHIR R4 JSON](https://hl7.org/fhir/R4/json.html)) |
| GraphQL | As text. GraphQL's built-in decimal type is the same rounding number type (Judgement, from the GraphQL specification) |
| Database | A `numeric` column, which is exact, or text. Never a floating-point column. Our database driver already hands `numeric` back as text: `7.00` comes back as the text `7.00` (Verified by running it) |
| Reading Epic's data | The service must read each number as text, with a reader that does not round. This is the one new duty, and it belongs on the service's card |
| Fit with CQL | Direct. CQL's Decimal is this pair, with at most 28 digits and 8 decimal places |

### Is the ceiling still needed?

Not for exactness. The pair is exact at any size. Some limit is still needed, for two reasons. (Judgement.)

- A number may be sent as `1e999999999`. As a pair, that is a whole number with a billion digits. Without a limit, one bad field could exhaust the service.
- Our answers are checked against official CQL, which is only required to hold 28 digits with 8 decimal places. Past that, nothing confirms we are right.

So I still recommend CQL's ceiling. It never rounds. A number past it is kept as an unreadable number in that one field, the result is Unknown, and the provider is told. It also lets the fixed text form stay plain, such as `6.9`, because an exponent is only needed for numbers far past the ceiling.

### Still open, for the owner

1. **The ceiling.** Keep CQL's ceiling of 28 digits with 8 decimal places (option C, recommended), or allow any length with a much larger safety limit (option B)? Neither rounds.
2. **Reported precision.** Keep the count of decimal places the lab sent, for display only, so that a result reported as `7.0` is shown as `7.0` and not `7`? I recommend yes. FHIR asks for it (Verified, [FHIR R4 data types](https://hl7.org/fhir/R4/datatypes.html)), and it costs one small member. It would not be part of a record's identity, so `7.0` and `7.00` stay one result. When two copies of one result differ only in this, the one with more decimal places is shown, so the outcome does not depend on which arrived first.

## Decision 2: a list or object where one value was expected

**Decided 2026-12-31: option A.** The text below is kept as written.

### The problem

A field is meant to hold one simple thing: a choice, a number with its unit, or a date. Sometimes a list or an object arrives instead. PPL never looks inside it, and anything that needs the field is Unknown, under every option. The question is what is kept, for three uses:

- telling whether two copies of a record are the same;
- showing the provider, or whoever repairs the data feed, what arrived;
- not letting JSON back into PPL under another name, which the spec names as a failure (SPEC section 2).

Today two objects with the same parts in a different order are the same (Verified, `payload.ts` sorts the names). Compared as plain text they would differ.

### Options

**A. Keep what arrived, written one fixed way.** The content is written in the spelling case files already use (`Tuple { … }` for an object, `{ … }` for a list), with names in a fixed order, no spacing, and numbers as decision 1 stores them. It is only compared and shown. No part of PPL reads inside it. Lists keep their order, as today. Today's limit of 32 levels of nesting stays.

**B. Keep no content.** Only the fact that it was a list or object, with a fingerprint the service computes.

Two others I considered and do not offer. Keeping nothing at all would make every unreadable list or object look the same, so two copies that truly differ would merge silently. Refusing the whole record would throw away its readable fields, which today's engine keeps. (Judgement.)

### What each means for a patient

A urine culture result should be one of Positive, Negative or Indeterminate. Instead it arrives as an object: code `POS`, display `Positive`.

Under both options PPL does not guess. "Culture positive" is Unknown, and the provider is told the field could not be read.

| | A. Keep it, one fixed way | B. Keep no content |
|---|---|---|
| What the provider sees | "Could not be read: `Tuple{code:'POS',display:'Positive'}`" | "Could not be read: an object" with a fingerprint such as `3f9a…` |
| A second copy with the two parts in the other order | The same record, as today | The same only if the service fingerprints it the same way |
| A second copy that says `NEG` | A disagreement the provider can see and settle | A disagreement between two fingerprints. The provider must open the chart to learn what they were |
| Patient data inside PPL's reports | The content, whatever it holds | None |

### Costs

| | A | B |
|---|---|---|
| Can start now | Yes | No. Keeping today's results needs the original value until phase 4 (Reported, finding B4) |
| Who decides that two copies are the same | PPL, by one written rule | Each service, by its own fingerprint |
| Risk that JSON returns under another name | Present. Held off by the rule that nothing reads inside, and by using a spelling PPL already has | None |
| Unexpected patient data in reports and logs | Possible, up to the nesting limit | None |
| Depends on decision 1 | Yes, for numbers inside the content | No |

### Recommendation: A

(Judgement.) You decided on 2026-12-29 that every disagreement goes to the provider to settle. A provider cannot settle one between two fingerprints. A also keeps today's rule for when two copies are the same, in one place, and it does not hold up P3.1. Its real cost is that content PPL does not understand travels in its reports. If that worries you, a size limit on the kept text is a small addition, and I would add it when the Epic check shows how large these values are.

## Where the Epic sandbox check could change this

The check has not run. It is about dates, but it will show real Epic results for the first time. (All Judgement.)

- **Decision 1.** I expect no change. Epic's numeric results should have a few digits. If the check shows many results with long tails of digits, the larger problem is the "whole number of steps" rule in the reading design, which would turn routine results into Unknown. That would need its own decision. It would also make A's silent rounding matter more, not less.
- **Decision 2.** This one could move. If Epic routinely sends results as objects or lists, such as a blood pressure in two parts or a titre written as a ratio, they are not rare bad data. The right answer is then a record model that reads them, which is a later design. Until then A matters more, because people need to see what arrived, and so does a size limit. If the values prove large or full of unrelated patient data, B's privacy becomes a stronger argument.

## Decided

All by the owner, on 2026-12-31.

| Point | Decision | Owner's words |
|---|---|---|
| Decision 1 | Numbers are exact, never rounded: a whole number and a count of decimal places inside the engine, plain decimal text everywhere else | "We should emphasize precise numbers here" |
| The ceiling | Kept: CQL's 28 digits with at most 8 decimal places. A number past it becomes Unknown and the provider is told | "yes to both" |
| Reported precision | Kept, for display only. `7.0` and `7.00` are one result | "yes to both" |
| Decision 2 | Option A: keep what arrived, written one fixed way | "yes keep what arrived and have provider settle" |

Written into SPEC R-REC-2, R-CASE-1 and R-EDGE-1, into cards P3.1, P3.2, P3.3, P3.10, P3.16, P4.2 and P5.11 (lines marked [RS]), and into the shared interface in the plan's README. The README table needed no change.

Details I fixed while writing the rules, which the owner was not asked about one by one (Judgement; each is stated in R-REC-2 or on a card):

- The ceiling is read as CQL defines it: at most 20 digits before the point and 8 after, counted after trailing zeros are removed.
- A number past the ceiling keeps an exact text of its own, digits then an exponent, as the trial built it.
- The count of decimal places shown is at most 8, and when two copies of one result differ only in it, the larger is shown.
- Until phase 4, the bridge to today's engine and stage S1 refuse a number that 64 bits do not hold exactly. They never round it. This follows what they already do for a dated record.
- A structure is handed to the record builder as one closed type that is used nowhere else, and the guard of P5.11 enforces that.
- In a case file, `malformed structure` must be written in the fixed form; any other spelling is an error.
- The plan has no card for the service that reads Epic's data. The duty to read numbers as text is in R-EDGE-1, and needs a card when that service is planned.
