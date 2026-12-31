## Encounter check: settled and deferred decisions

Review of b8eb6fe settled these:

1. **EncounterRef syntax** (contract §2.4, cases 105–107): nonempty, not whitespace-only, never trimmed. On a record a violation is `Invalid`; in a known evaluation encounter it is a configuration error. Before this, `encounter: ""` against `Known(N1)` was `DoesNotMatch`. EA-105 and EA-106a/b fail against the earlier rule.
2. **Accumulating record and context findings** within the rule is confirmed.
3. **One snapshot** (contract §2): enforced by the boundary above.

**Since settled:** how several admissibility rules combine, including one rule’s mismatch beside another’s unresolved outcome (contract §2.7; “combined admissibility” above).

