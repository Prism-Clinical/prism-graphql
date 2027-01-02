# Where the PPL grammar comes from

`Ppl.g4` contains rules from the Clinical Quality Language (CQL) grammar. The files in `generated/` are made from `Ppl.g4` and contain the same rules. PPL claims no CQL conformance.

| | |
|---|---|
| Source | https://github.com/cqframework/clinical_quality_language |
| Tag | `v5.9.0` |
| Commit | `c2b72cf83c7754e0efe124e8733df02bd7408fd2` |
| File | `grammar/cql.g4`, SHA-256 `517d9fa780de80f49a2a3f234e56e4b6dda5f04cb22fe31c89e7ee31811dbba1` |
| File | `grammar/fhirpath.g4`, which `cql.g4` imports, SHA-256 `54324384cb009c51379ab0327dbe6dad67a1ee99a6206c8103f74a8359e90627` |
| Licence | Apache License 2.0, in full below |

Neither file has a copyright or licence notice of its own, and the source has no `NOTICE` file at that commit. The header of `cql.g4` says CQL version 1.5.

The grammar has 103 rules: 34 copied, 10 copied and changed, and 59 added. The tests check these lists against `Ppl.g4`.

## Copied from CQL

Same rule text; only spacing and comments differ.

| Rule | File |
|---|---|
| `libraryDefinition` | `cql.g4` |
| `includeDefinition` | `cql.g4` |
| `localIdentifier` | `cql.g4` |
| `codesystemId` | `cql.g4` |
| `valuesetId` | `cql.g4` |
| `versionSpecifier` | `cql.g4` |
| `codeId` | `cql.g4` |
| `qualifiedIdentifier` | `cql.g4` |
| `qualifier` | `cql.g4` |
| `identifier` | `cql.g4` |
| `intervalSelector` | `cql.g4` |
| `quantity` | `fhirpath.g4` |
| `unit` | `fhirpath.g4` |
| `dateTimePrecision` | `cql.g4` |
| `pluralDateTimePrecision` | `cql.g4` |
| `reservedWord` | `cql.g4` |
| `keywordIdentifier` | `cql.g4` |
| `IDENTIFIER` | `fhirpath.g4` |
| `DELIMITEDIDENTIFIER` | `fhirpath.g4` |
| `QUOTEDIDENTIFIER` | `cql.g4` |
| `STRING` | `fhirpath.g4` |
| `NUMBER` | `fhirpath.g4` |
| `WS` | `fhirpath.g4` |
| `COMMENT` | `fhirpath.g4` |
| `LINE_COMMENT` | `fhirpath.g4` |
| `ESC` | `cql.g4` |
| `UNICODE` | `fhirpath.g4` |
| `HEX` | `fhirpath.g4` |
| `DATE` | `fhirpath.g4` |
| `DATETIME` | `cql.g4`, whose rule replaces the one in `fhirpath.g4` |
| `TIME` | `fhirpath.g4` |
| `DATEFORMAT` | `fhirpath.g4` |
| `TIMEFORMAT` | `fhirpath.g4` |
| `TIMEZONEOFFSETFORMAT` | `fhirpath.g4` |

## Copied from CQL and changed

All from `cql.g4`.

| Rule | Removed |
|---|---|
| `codesystemDefinition` | `accessModifier` |
| `valuesetDefinition` | `accessModifier`; the `codesystems` list |
| `expressionDefinition` | `accessModifier` |
| `expression` | Every alternative except the term, `not`, the four comparisons, `in`, `and` and `or`; `xor`, which shares an alternative with `or`; `contains` and the precision, which share an alternative with `in`. **Added:** `undecidedReference`, the one addition to a CQL rule |
| `expressionTerm` | Every alternative except the term and `.` invocation |
| `term` | Every alternative except invocation, literal, the interval selector and parentheses |
| `qualifiedInvocation` | `qualifiedFunction`. Added: `value` and `elapsed`, which are clause words of PPL, are still read after a dot |
| `invocation` | `function`, `$this`, `$index`, `$total` |
| `literal` | Every literal except `true`, `false` and the quantity. A number with no unit is read as a quantity with no unit |
| `referentialIdentifier` | `keywordIdentifier`: CQL keywords cannot be unquoted names (R-LANG-12) |

## Added by PPL

| Rule |
|---|
| `program` |
| `partDefinition` |
| `partsDeclaration` |
| `reference` |
| `definitionsSection` |
| `statement` |
| `annotation` |
| `citesClause` |
| `rationaleClause` |
| `expansionDeclaration` |
| `expansionCode` |
| `coversDeclaration` |
| `notARule` |
| `citationDeclaration` |
| `citationClause` |
| `periodDeclaration` |
| `periodClause` |
| `evidenceDeclaration` |
| `evidenceClause` |
| `admitRule` |
| `caseBinding` |
| `caseDefinition` |
| `caseField` |
| `caseFile` |
| `caseStatement` |
| `caseTuple` |
| `caseValue` |
| `criterion` |
| `settlesClause` |
| `settledCause` |
| `applicabilityDeclaration` |
| `undecidedDeclaration` |
| `undecidedType` |
| `undecidedReference` |
| `findingDeclaration` |
| `findingClause` |
| `recommendationDeclaration` |
| `recommendationClause` |
| `medicationClause` |
| `doseAmount` |
| `dosePart` |
| `frequencyTimes` |
| `conditionList` |
| `rejectedSymbol` |
| `selectionClause` |
| `countsWhenMissing` |
| `usePair` |
| `useClass` |
| `rootDeclaration` |
| `rootGroup` |
| `nodeItem` |
| `optionDeclaration` |
| `sequenceDeclaration` |
| `readingDeclaration` |
| `readingClause` |
| `eventDeclaration` |
| `eventClause` |
| `knownDeclaration` |
| `onlyOneDeclaration` |

## Changed since the trial

The grammar started as the trial grammar, `libs/pathway-language/trial/Ppl.g4` at commit `3aaa59e4`. List here every rule added, removed or changed since.

| Rule | Change |
|---|---|
| `program` | P2.12: takes a `definitionsSection` among its statements. P6.26: begins with a `libraryDefinition` or a `partDefinition`, and takes `partsDeclaration` and `includeDefinition` |
| `partDefinition` | P6.26: new. `part "Name" of Library`, the header of a part of a plan in several files (R-FILE-2). It makes `part` a word of the language |
| `partsDeclaration` | P6.26: new. `parts "A", "B"` (R-FILE-1). It makes `parts` a word of the language |
| `includeDefinition` | P6.26: new, copied (R-FILE-9) |
| `localIdentifier` | P6.26: new, copied |
| `reference` | P6.26: new. A name that refers to a definition, with the short name of a shared file before it if there is one, as in `Obstetrics."At term"` (R-FILE-10). Every rule below that names another definition now takes one |
| `citesClause` | P6.26: takes `reference` |
| `conditionList` | P6.26: takes `reference` |
| `expansionCode` | P6.26: takes `reference` |
| `undecidedReference` | P6.26: takes `reference` |
| `definitionsSection` | P2.12: new. `definitions { … }`, the one place for `codesystem`, `valueset`, `expansion` and `citation` (R-DEF-1). It makes `definitions` a word of the language. P6.7n: also `period`; the rule's text did not change |
| `periodDeclaration` | P6.7n: new. `period "Name"`, a timeframe the care plan describes and names (R-PREG-1) |
| `periodClause` | P6.7n: new. It makes `period`, `each`, `lasts`, `most`, `check` and `visits` words of the language |
| `statement` | P1.4: gains `coversDeclaration`. P1.8a: gains `rootDeclaration`, `rootGroup` and `sequenceDeclaration`. P1.8b: gains `readingDeclaration`, `eventDeclaration`, `knownDeclaration` and `onlyOneDeclaration`. P6.7n: gains `periodDeclaration` |
| `expansionDeclaration` | P1.4: `codes none` writes an expansion with no codes (R-LANG-11). `codes { }` is still read, so that the error can suggest `codes none` |
| `citationDeclaration` | P1.10: `rationale` may stand between the clauses, as in every other statement (R-LANG-11), and no longer only after the last one. `statement` no longer adds the annotations after it |
| `coversDeclaration` | P1.4: new. `covers '<file>' lines A to B`, the source lines the program accounts for |
| `expression` | P1.5: gains the comparisons `<`, `<=`, `>`, `>=` and `in`, for limits (clinical vocabulary design 5.4) |
| `term` | P1.5: gains the interval selector |
| `literal` | P1.5: gains the quantity |
| `intervalSelector` | P1.5: new, copied |
| `quantity` | P1.5: new, copied |
| `unit` | P1.5: new, copied |
| `dateTimePrecision` | P1.5: new, copied |
| `pluralDateTimePrecision` | P1.5: new, copied |
| `evidenceDeclaration` | P1.7: clauses are also read after `: undecided "Name"`, and a declaration with no clause is read, so that the error can name what is wrong or missing |
| `evidenceClause` | P1.7: the clauses that select records moved to `selectionClause` |
| `selectionClause` | P1.7: new. The record-selecting clauses of `evidence`, plus `current within`, `counts from`, `not within` and `use`. It makes `current`, `counts`, `use`, `agreed`, `latest`, `first`, `follows`, `only` and `earlier` words of the language. P6.7n: gains `during`, and makes `through` a word of the language |
| `countsWhenMissing` | P1.7: new |
| `usePair` | P1.7: new |
| `useClass` | P1.7: new |
| `admitRule` | P1.7: `episode` also takes `any` and `earlier` |
| `caseBinding` | P3.3: new, for case files |
| `caseDefinition` | P3.3: new, for case files |
| `caseField` | P3.3: new, for case files |
| `caseFile` | P3.3: new, for case files |
| `caseStatement` | P3.3: new, for case files. P3.4: also `none` after a word |
| `caseTuple` | P3.3: new, for case files |
| `caseValue` | P3.3: new, for case files. P3.16a: a `-` may stand before a quantity; `quantity` itself stays as in CQL |
| `recommendationClause` | P1.8: gains `direction`, `strength`, `overrides`, `indicated by routes`, `safety none` and `review clinician with patient`. It makes `direction`, `for`, `against`, `strength`, `routes`, `overrides` and `patient` words of the language. P6.35: `action` also takes `medication`, a name and `medicationClause` |
| `medicationClause` | P6.35: new. `dose`, `route` and `note` of `action medication`. With the change in `recommendationClause` it makes `medication`, `dose`, `route` and `note` words of the language. P6.39: gains `drug in`, `frequency` and `duration`, and makes `drug`, `frequency` and `once` words of the language. P6.49: a `dose` also takes parts, `500 'mg' of "A", 125 'mg' of "B"` |
| `doseAmount` | P6.35: new. One `quantity`, or `Interval[low, high]` with both ends and square brackets only. P6.39: a `duration` takes one too; the rule's text did not change |
| `dosePart` | P6.49: new. An amount `of` a value set, one part of a `dose`. The first part is in `medicationClause` |
| `frequencyTimes` | P6.39: new. One number, or `Interval[low, high]` of two numbers, with square brackets only |
| `rootDeclaration` | P1.8a: new. `root "Name" when <condition> { … }` (care-plan shape design, section 6). A root, step, option, choice and group take `rationale` and `cites` before the opening brace (owner, 2026-12-30) |
| `rootGroup` | P1.8a: new. `group "Label" { … }` around roots at the top level |
| `nodeItem` | P1.8a: new. `step`, `choice … one of`, `group`, `stop when` and `recommend` inside a node |
| `optionDeclaration` | P1.8a: new |
| `sequenceDeclaration` | P1.8a: new. `sequence "Name": "Event Q" after "Event P"`, or `before`. With the five rules above it makes `root`, `step`, `choice`, `option`, `group`, `stop`, `recommend`, `sequence` and `one` words of the language |
| `qualifiedInvocation` | P1.8b: `value` and `elapsed` became words of the language, and are still read after a dot, as in `"A".value` |
| `readingDeclaration` | P1.8b: new. `reading "Name"` with its clauses, and the short form `reading "N": "Reading" at "Event"` (clinical vocabulary design 5.2; time addendum, R-AT-1) |
| `readingClause` | P1.8b: new. The selecting clauses, `unit … step …`, `value`, `advances daily while` and `reaches … on … while`. `established when` and `refuted when` are read so that the error can name them |
| `eventDeclaration` | P1.8b: new. `event "Name"` with its clauses (clinical vocabulary design 6.2) |
| `eventClause` | P1.8b: new. The selecting clauses, `dated by` and `elapsed days` or `elapsed hours` |
| `knownDeclaration` | P1.8b: new. `known "Name": "Fact" false when <causes>` (language improvements design, section 5) |
| `onlyOneDeclaration` | P1.8b: new. `only one "Name": "A", "B"` (language improvements design, 8.1). With the five rules above it makes `reading`, `event`, `known`, `unit`, `value`, `advances`, `daily`, `while`, `reaches`, `on`, `dated`, `elapsed` and `at` words of the language |
| `rejectedSymbol` | P1.6: new. Used by no rule. It makes `!=`, `~`, `!~`, `+`, `-`, `*`, `/` and `^` tokens, so that rejected CQL is named and not reported one character at a time |
| `DATE` | P1.6: new, copied. Used by no rule of a program: a date in a program is rejected by name. A case file reads it (P3.3) |
| `DATETIME` | P1.6: new, copied. Used by no rule of a program. A case file reads it (P3.3) |
| `TIME` | P1.6: new, copied. Used by no rule |
| `DATEFORMAT` | P1.6: new, copied |
| `TIMEFORMAT` | P1.6: new, copied |
| `TIMEZONEOFFSETFORMAT` | P1.6: new, copied |
| `notARule` | P1.4: new. `not a rule lines A to B '<reason>'` inside `covers`. It makes `a` and `rule` words of the language |

## Licence text

This is `LICENSE` from the commit above, unchanged.

```text
Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "{}"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright {yyyy} {name of copyright owner}

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
```
