## 13. What could not be verified

- CQL was run with compiler 5.9.0 and `cql-execution` 3.3.2, not against the 1.5.3 grammar commit the foundation will pin. Results for the adopted forms should be rerun there.
- The compiler was given a unit checker that accepts any unit text. So which UCUM units are valid, and what an invalid unit does, is **not verified**. With the invalid unit `'frobs'` the engine threw an error.
- The result for a low-above-high interval and for `months` came from one engine. The CQL specification text was not consulted, so whether another engine agrees is **Reported** at best.
- How `Today()` treats time zones was not tested. R-TIME-1 avoids the question by taking a date from the caller.
- No PPL code was run. No test in section 15 exists yet.
- The check script is not in the repository. It can be rebuilt from the expressions quoted in this document.

