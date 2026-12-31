### R-FIX-7 Citations that are never checked

**Today:** the compiler does not open cited files.

**Rule:** `compile` takes the cited documents as text, supplied by the caller, and checks the SHA-256, the line range and that each quote appears on its stated line, inside that range. A mismatch is an error. A document that was not supplied gives `CITATION_NOT_CHECKED`, which blocks publication. A finding whose `label` or `heading` does not appear in the lines it quotes gives a warning. Repository checks do this today for the programs under `docs/`. A recommendation with no citation gives a warning. A citation's `file` is the name under which the caller supplies the document; it is never read as a path. Line numbers written inside `explains` or `rationale` prose are not checked; a reference that must be checked belongs in `cites`. The check shows that the text exists, not that it supports the rule.

