# Independent reviews

Create `<ID>.md` with the exact reviewed commit and verdict using the parent review protocol. Use `PLAN.md` for the initial work-pack review. Reviews so far: [PLAN](PLAN.md) (`changes-requested` at `3631619`, then `accepted` at `8ece0af`). [A0](A0.md) (`accepted` at `38bc0ab`). [A1](A1.md) (`accepted` at `c39662a`). [A2](A2.md) (`accepted` at `d891bd1`). [A3](A3.md) (`accepted` at `23f0651`). [A4](A4.md) (`accepted` at `72a1df9`). [B1](B1.md) (`accepted` at `926c610`). [B2a](B2a.md) (`changes-requested` at `17aecd5`, then `accepted` at `03275a3`). [B2b](B2b.md) (`changes-requested` at `5563564`, then `accepted` at `3c5cccd`). [B3a](B3a.md) (`accepted` at `84768e4`). [B3b](B3b.md) (`skipped` at `68d3a04`, existing evaluator capability verified). [B4](B4.md) (`changes-requested` at `a00d389`, then `accepted` at `2def1ee`; F1 fixed). [B5](B5.md) (`accepted` at `874454d`). [B6](B6.md) (`changes-requested` at `490722c`; re-review `91b4402`: F1 fixed, F2 requested; accepted at `456e68d`). [B7](B7.md) (`accepted` at `b6ff04d`).

[B8](B8.md): changes-requested at `37ef3b6` (rollback ownership, exact replay, mandatory root harness coverage).

B8 re-review at `196356a`: F1–F3 fixed; changes-requested for F4 (partial-write rollback). See [B8](B8.md).

[B8](B8.md) accepted on re-review at `4f9706c`; F1–F4 fixed. C1 ready, unexecuted.

[C1](C1.md): changes-requested at `2f77996` for F1 (failed build can report passing stale output).

[C1](C1.md) accepted on re-review at `ee56a00`; F1 fixed. C2 ready, unexecuted.

[C2](C2.md) accepted at `ff828aa`; C3 ready for packet preparation, no human observations recorded.

[C3](C3.md) preparation reviewed at `c7687f3`: packet ready, verdict `awaiting-human-review`. No participant observations; C4 remains queued.

[C4](C4.md) accepted for planning at `081b253` by an independent reviewer; R1 ready, unexecuted. C3 remains awaiting-human-review.

[R1](R1.md): changes-requested at `f7b2a47` (contract `9d39692` plus owner approval record); two bounded wording/expectation corrections. D-R1-1..7 remain approved. R2 unstarted.

[R1](R1.md) accepted on re-review at `e5c7596`: F1/F2 fixed. R2 compiler-only prompt preparation is next; implementation unstarted. C3 remains awaiting-human-review.

[R2](R2.md) accepted at `10c44fc`: Recommendation compiler support and whole-program refusal, no evaluation. Next: bounded reducer-slice prompt.

[R3](R3.md) accepted at `f84be12`: standalone typed-input Recommendation reducer. Program integration remains unimplemented.

[R4](R4.md) accepted at `ada97e0`: normal-mode Recommendation integration, with preview still refused. Next: bounded preview-integration prompt.

[R5](R5.md) accepted at `829e1de`: bounded Recommendation preview integration; zero-query raw support still deferred. C3 remains awaiting-human-review.

[R6](R6.md) accepted at `37acc0f` per the existing review.

[R7](R7.md) changes-requested at `dd52d3e`: origin encounter binding, case 159 source scope and transition reevaluation. R8 unstarted.

[R7 re-review](R7.md) accepted at `bfb0a61` on 2026-12-13. F1–F3 resolved. R8a ready; implementation not started.

[R8a](R8a.md) changes requested at `4db7077` on 2026-12-14. F1 and F2 require re-review.

[R8a independent re-review](R8a.md) accepted at `4882a7b` on 2026-12-15. F1 and F2 resolved.

[R8b](R8b.md) accepted at `9c44f63` on 2026-12-15. No blocking findings or new owner decisions.

[R9](R9.md) changes requested at `c543e64` on 2026-12-15. F1–F3 require re-review.

[R9 independent re-review](R9.md) accepted at `b4c36fa` on 2026-12-15. F1–F3 resolved.
