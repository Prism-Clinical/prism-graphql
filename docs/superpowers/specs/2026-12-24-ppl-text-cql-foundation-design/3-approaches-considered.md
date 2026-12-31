## 3. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| Keep JSON, with a stricter reader | Smallest change. Rules stay hard to read, and JSON remains the foundation | Rejected by the owner |
| Finish the custom text syntax (D-AV-02 proposal) | Designed and reviewed, but reinvents spelling CQL already defines | Replaced by this specification |
| Adopt full CQL and its engine | Least to build. An empty chart becomes "no", and reasons for unknown are lost (Verified) | Rejected; the RFC also rejects two engines (line 148) |
| **CQL subset + Datalog structure + small Prism layer, on PPL's engine** | We own a grammar and must stay faithful to CQL | **Chosen** |

