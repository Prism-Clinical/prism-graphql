## S2 input rules

Review of 4608f95 settled the three interpretations it listed. They are now specified in contract §2.3 (still a proposed draft), with fixtures EA-093 to EA-100:

1. An absent `concept`, `concept.system` or `concept.code` is `Missing`, with reason `FieldAbsent:<path>`. A present malformed component is `Invalid` (`CodeMalformed`). Findings from different components accumulate.
2. Identifier syntax for the fictional model is as above: nonempty, not whitespace-only, never normalized. Before this, `{system: "demo-cs", code: ""}` was classified `OutOfDomain`, with no candidate and no cause. That treated an empty code as established nonmembership. EA-098a/b and EA-099a/b fail against the earlier code.
3. The expansion is bound by the same syntax and raises `S2ConfigurationError` when it violates it. There is no fixture for this, because the fixture format has no configuration-failure kind; the independent tests cover it.

Remaining notes:

- `KeyCandidacy.causes` is a union, not an S6 result. Under contract §4.2 step C, only a material record’s origin causes are attributed.
- Production code-system syntax is out of scope.

