## 4. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **A. Typed readings compared with CQL quantities** | New operators and a second evidence-like statement. Limits are visible data | **Chosen by the owner** |
| B. Limits written inside `evidence`; conditions stay yes/no | Smallest change. One record feeds several evidence items, so one bad record is reported several times, and a gap between items is silent | Not chosen. Its one strength, a name for each limit, is kept as R-LIM-2 |
| C. Built-in clinical words, such as `gestational age at least 38 weeks` | Shortest text. Not CQL (SPEC section 2, goals, and 6.3), and trimester would become an engine constant, which STAGE-A:166 forbids | Rejected |

