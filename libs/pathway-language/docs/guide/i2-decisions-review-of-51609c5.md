## I2: decisions (review of 51609c5)

1. **Finding trace naming.** A Finding’s status trace entry is `<id>.status`, and an attribute’s is `<id>.<attribute>`, following the compiler’s marker convention. PPL-01 to PPL-03 now say `f.demo.status`, and the runner asserts those entries like any other.
2. **Known with empty support** is accepted by this isolated typed-result executor. Accepting it does not establish that the evidence-query policy could legitimately produce such a result; under explicit-assertion-v0, S6 never does.
3. **Evidence-ID notation** is this boundary’s supported representation: `source/localId@revision[#64-hex digest]`, with no `/`, `@` or `#` inside a component. It exists so IDs can be ordered by the contract §5.3 tuple. It is not a new restriction on record identities.

