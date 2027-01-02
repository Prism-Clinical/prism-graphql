### R-FIX-3 Evidence set aside without a trace

**Today:** some records are left out of the printed result, an unauthorized amendment appears nowhere in the query result, and unrecognized record fields are ignored.

**Rule:** for each evidence item, every supplied record appears exactly once: **used**, **contributed to unknown** (for example, conflicting or malformed), or **set aside** with a reason. Set-aside reasons include: wrong episode or encounter, kind not admitted, source not declared, code not in the value set, amended, retracted, unauthorized amendment, indeterminate, says no about only part of the list (P6.116), settled by an answer, not the latest, not the first (DIS R-DIS-6), too early, before the event, not from before this episode (TIME section 9.1), entered in error, cancelled (EPIC R-EPIC-24; owner, 2027-01-01). Unrecognized fields are listed with their record. The default printed output shows this.

