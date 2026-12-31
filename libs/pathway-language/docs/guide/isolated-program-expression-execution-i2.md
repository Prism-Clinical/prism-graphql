## Isolated program-expression execution (I2)

This runs the compiled program’s expressions: `ref`, `evidenceValue`, n-ary `all`, Predicate outputs, Finding status and attributes, and preview markers, all with explanation traces. **Every EvidenceQuery result is supplied by the caller.** No query runs (S1–S6), no patient record is read, and no Need is generated. **This is not end-to-end clinical evaluation**, and the API names say so.

```ts
import { experimentalCompile, experimentalExecuteWithSuppliedQueryResults } from '@prism/pathway-language';

const c = experimentalCompile(program);                      // must be 'Compiled'
const r = experimentalExecuteWithSuppliedQueryResults(c.package, new Map([
  ['q.demo', { status: 'Known', value: false, supportingEvidenceIds: ['s1/r2@1'] }],  // supplied, not computed
]));
r.outputs['p.demo'];  // { decision: { value: 'False' }, supportingEvidenceIds: ['s1/r2@1'] }
r.outputs['f.demo'];  // { status:   { value: 'False' }, supportingEvidenceIds: ['s1/r2@1'] }
```

| Supplied `q.demo` (schematic program) | `p.demo` | `f.demo` status |
|---|---|---|
| `Known(true, [s1/r1@1])` | `True` [s1/r1@1] | `True` [s1/r1@1] |
| `Known(false, [s1/r2@1])` | `False` [s1/r2@1] | `False` [s1/r2@1]: only this finding is not established |
| `Unresolved{Missing}` | `Unknown(Missing)` | `Unknown(Missing)` |
| *(absent)* | — | `MISSING_QUERY_RESULT`: an input error, never `Unresolved{Missing}` |

**Boundary.**

- `experimentalExecuteWithSuppliedQueryResults` accepts only an I1 `CompiledPackage`. `experimentalExecutePreviewWithSuppliedQueryResults` accepts only a `PreviewPackage`. A package is accepted only if the I1 compiler produced that exact object in this process, as recorded in a private registry, and as the requested kind. Tags, shape and frozenness are not proof of compilation, so frozen fabrications, copies, relabelled packages and compile failures are all rejected.
- Query results are a `Map` keyed by EvidenceQuery ID, so IDs such as `__proto__` are ordinary keys. Each value is the settled `Evidence<Boolean>` fixture shape: `{status: 'Known', value, supportingEvidenceIds}` or `{status: 'Unresolved', causes (nonempty, Stage A causes), candidateEvidenceIds}`. Arrays are validated element by element: an `undefined` element or a sparse-array hole is malformed.

Evidence IDs use the fixture notation `source/localId@revision[#digest]`. This is the representation **this experimental boundary** supports, not a restriction on underlying record identities.
- Input errors are returned together, as `outcome: 'ExecutionInputError'`, never as patient uncertainty:
  - `INVALID_PACKAGE`;
  - `INVALID_QUERY_RESULTS` (not a `Map`);
  - `MISSING_QUERY_RESULT` (every complete query needs one);
  - `UNEXPECTED_QUERY_RESULT` (unknown or non-query ID);
  - `MALFORMED_QUERY_RESULT`;
  - `RESULT_FOR_HOLED_QUERY`: a result can never fill an authoring hole.

**Semantics** (contract §3, §7).

- `evidenceValue`: `Known(true|false, ids)` becomes `True|False` with those supporting IDs, and `Unresolved(C, ids)` becomes `Unknown(C)` with those candidate IDs.
- `all` (n-ary Kleene):
  - any `False` gives `False`, supported by the union of the False operands’ supports;
  - otherwise any `Unknown` gives `Unknown`, with the union of those operands’ causes and candidates;
  - otherwise `True`, supported by every operand;
  - `all()` is `True` with empty support.
- Every operand is evaluated and traced, even after a decisive one.
- IDs are deduplicated and ordered by `(source, localId, revision, digest)`; causes follow Stage A order.
- **Preview:** outputs that depend on a hole are markers (`{marker: {holes}}`), never `Unknown`. A marker survives an otherwise decisive `False`. An urgency hole marks only `urgency`. A holed query, whole-contract or criterion hole, outputs `{marker, stagesRun: []}`; no evidence stage runs in this isolated execution (S1–S4 and the sibling criterion run only in `experimentalEvaluatePreviewQuery`). Unmarked outputs evaluate normally. `publication: 'Blocked'`, the compiler’s `markers` and the `inspectable` attributes are carried through, and the computed markers are cross-checked against the compiler’s static markers.

**Result.** `{outcome: 'Executed', mode, scope: 'program-expressions-with-supplied-query-results', packageId, outputs, findingAttributes, trace}`.

- `outputs` is keyed by declaration ID. A query output is `{evidence, origin: 'supplied'}`, or a marker.
- Each `trace` entry has `output` (`<id>`, or `<id>.status` / `<id>.urgency` for a Finding), the authored `source` field pointer, `result`, `because`, and `steps`. Each step records `source`, `form`, `result`, the outputs, holes or supplied results it `uses`, and `because`.
- Results are detached and deep-frozen, like compiler results. Later edits to the supplied map, the evidence objects or the source never change a completed result.

**GERD preview (PPL-04).** It needs no patient evidence. The outputs are:

- `applicability` is `Marker[H-SCOPE]`;
- `q.pd` is `Marker[H-EVIDENCE]`, with no stage run;
- `p.alarm` is `Marker[H-EVIDENCE]`;
- `f.alarm` status is `Marker[H-EVIDENCE, H-SCOPE]`, and its urgency is `Marker[H-URGENCY]`.

The label, heading and citation stay inspectable, and publication is blocked. No clinical question is answered.

