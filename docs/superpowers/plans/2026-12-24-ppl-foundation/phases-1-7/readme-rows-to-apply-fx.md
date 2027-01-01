## README rows to apply [FX]

Only the coordinator edits the README table. These are the rows it needs for the defaults that a care plan can change (owner, 2027-01-01). They come after the rows [DF].

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P3.11d | What a care plan asks for: the list, and the test whether a record may be on it | P3.11b | R | locked |
| P3.1h | Only what the care plans ask for is requested from Epic and kept. Outside the library | P3.1b, P3.1c, P3.11d | R | locked |
| P6.18 | How long a provider's answer holds | P6.7c, P6.7e, P6.7i, P6.7j, P6.7p, P6.7x | R | locked |
| P6.19 | A missing status, and diagnoses recorded at a visit | P6.7m | R | locked |
| P6.20 | The reaction of an allergy | P6.7t, P6.19 | R | locked |
| P6.21 | A medication, in the plan's own words | P3.0b, P6.8 | R | locked |
| P6.22 | The allergy check, as a default that a plan can change | P6.11, P6.16, P6.20, P6.21 | R | locked |
| P6.23 | How a pregnancy ended | P3.1g, P6.7t | R | locked |
| P6.24 | A care plan says what happens when records disagree | P6.7c, P6.7k, P6.7o, P6.7x, P6.11, P6.16 | R | locked |
| P6.25 | Information that is withheld: no recommendation that it could change, and a notice | P3.11d, P6.9, P6.10, P6.11, P6.16, P6.24 | R | locked |

P3.1d now needs P3.1c and P3.1h, and P3.1e needs P3.1h too. P6.5, P6.7 and P6.7b no longer wait for any point of R-FIX-4. P3.11b and P3.1e have two more fields for an allergy. The line of the README that says "No medications or doses before then" stays true.

