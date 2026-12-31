# Record storage: two decisions for card P3.1

Written 2026-12-31 on branch `docs/ppl-record-storage-options`, from `docs/ppl-gap-analysis` at `efb22121`. Nothing here is decided. Both choices are the owner's. No code, card, spec or README table was changed.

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

## Decision 2: a list or object where one value was expected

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

## What I need from you

1. **Very long numbers:** A (today's rule), B (exact, no ceiling) or C (exact, up to CQL's ceiling)? I recommend C.
2. **Lists and objects PPL cannot read:** A (keep what arrived, written one fixed way) or B (keep no content, only a fingerprint)? I recommend A.

Once you choose, the chosen rule and its tests are added to card P3.1 and to R-REC-2, with your permission for that edit.
