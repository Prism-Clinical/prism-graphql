## 2. Scope

**Primary objective** (owner, 2026-12-26)

> A clinical author can write a care plan in English, have an agent translate it into executable PPL, independently verify that the translation preserves the intended clinical meaning, and evaluate its behavior against known patient scenarios.

This measures the language, the compiler, the translation agent and the testing environment together. This specification covers the language and the compiler. The goals below serve the objective and do not replace it. The trial tries the translation, the meaning check and the patient run once, on one care plan section (slice P0.9). No clinical author takes part in it.

**Goals**

- No JSON in any part of PPL that section 4 lists.
- Every problem in a source file is reported with a line, a column and the rule's name.
- Anything that looks like CQL means what it means in CQL.
- Unknown always keeps its reasons, and undecided always blocks publication.
- Existing programs give the same results after conversion, except where section 8 changes a rule on purpose.

**Not in this specification**

- Medications, doses and repeating schedules. Numbers, units and dates were left out here too; since 2026-12-30 they are specified in the clinical vocabulary design (section 15).
- Different rules for different authors. The language is judged by what it can express and check, and it is equally strict whether a person or an agent wrote the program. How well an agent translates is a separate question, and it does count: it is measured against the primary objective, never by relaxing a check.
- The design of the translation agent and of the meaning check. Slice P0.9 tries both. If the trial passes, they need their own specification.
- Patient-record connections, storage, login and screens.
- The current live pathway engine and its JSON authoring format in `pathway-service` and `prism-admin-dashboard`. That is a separate system, and PPL does not use it.

**What would make this a failure**

- JSON survives under another name, such as an untyped tree passed between stages.
- Syntax that looks like CQL but behaves differently.
- Unknown becomes "no" anywhere.

