## 3. Scope

**In.** What UTI lines 161–210 need: gestational-age limits, a run date, record dates and ages, medication proposals with ranges, and an allergy check.

Added on 2026-12-30: the time since an event, in days or hours; taking the latest of several measurements; other measured numbers, such as blood pressure.

**Out**, each with its reason in section 10: any arithmetic except the two counts of elapsed time; counting; repeating schedules; stopping, switching or titrating a treatment; preference order between drugs (G15); checks other than allergy, such as interactions or dose plausibility; lab values; shared libraries.

**What would make this a failure**

- A quantity or range that looks like CQL and gives a different answer from CQL.
- An unknown reading or allergy becoming "no".
- A medication proposed with no allergy check and no visible statement that it was not checked.
- A limit that can only be found by reading wording.

