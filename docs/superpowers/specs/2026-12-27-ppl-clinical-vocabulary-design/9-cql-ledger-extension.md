## 9. CQL ledger extension

Baseline as SPEC 6: CQL 1.5.3. R-CQL-1, R-CQL-2 and R-CQL-4 apply to every adopted row.

| CQL feature | Was | Now | Reason |
|---|---|---|---|
| Quantity literal with `days`, `weeks`, `hours`, `minutes` | Reserved | Adopt | Limits, ages, durations |
| Quantity literal with a UCUM unit from R-MED-3 or R-READ-2 | Reserved | Adopt, in action fields and records | Doses |
| `<`, `<=`, `>`, `>=` | Not adopted | Adopt only between a reading or an event and a quantity literal | R-LIM-1 |
| `Interval[a, b]` with `[`, `]`, `(`, `)` and `in` | Reserved | Adopt with literal ends of one unit, low not above high | Ranges |
| Date literal `@YYYY-MM-DD` | Reserved | Adopt in case files only, with the date-and-time form for `now` and `observed` | R-CASE-V2 |
| `Today()`, `Now()` | Left out | Still left out. The run date is CQL's `Today()` by definition (R-TIME-2) | No author need |
| `+`, `-`, `*`, `/`, `difference in … between` | Reserved | Still reserved. `advances daily` and `elapsed days` are defined by `difference in days between`, and `elapsed hours` by comparing moments (R-EVT-5), and are tested against CQL | Owner, Q5; R-EVT-3, R-EVT-5 |
| A bare number compared with a quantity | Valid CQL, gives null | Reject | R-LIM-4 |
| `months`, `years` | Reserved | Reject | R-LIM-4 |
| Ratio `a : b` | Reserved | Still reserved | R-MED-4 |
| `=` and `between` on quantities, comparing two readings, Time literals, other interval operators, `Count` | Reserved | Still reserved | No need in UTI treatment |

