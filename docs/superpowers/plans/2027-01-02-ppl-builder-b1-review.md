# What the page must know, from the review of B1.1 to B1.6 together

A fresh reviewer played the page with all six cards on 2027-01-02 (223fea45) and found it safe to build on. No card said these points yet.

1. **Mistakes.** `partsOf` has only mistakes of reading and of clauses. Names that mean nothing, two things with one name, wrong types, loops and "not available yet" come only from the compiler. It gives them only while every part can be read and no clause is missing. So "no mistake in the parts" is not "sound".
2. **Mistakes in no part:** a definitions section that is not closed, empty or there twice, a text without a header, and an empty file. They are only in the list of the whole text.
3. **Place a mistake by the list that it came in,** not by its span. After a quote that is never closed, a mistake can begin one column behind its part.
4. **Above 100 mistakes,** the line "N more" of a part and that of the file differ, so both stay when doubles are removed.
5. **"Nothing uses this" does not mean "has no effect".** Nothing names the applicability, a finding or a route, and each of them works. The claim itself is not allowed while a part has a mistake, while the plan has other files or is a part file, or for a name that two parts have.
6. **Columns** count characters, not the units of a JavaScript string. A leading byte-order mark is not counted, and a line ends at `\n` or `\r\n`.
7. **Renaming:** the span of a name holds its quote marks. The name of the header and of a broken part has no span.
8. **Definitions section:** nothing gives its place. An empty one is a mistake, so removing the last definition also removes the section.
9. **Comments:** replacing a clause by its span loses a comment inside it. A moved `//` comment needs a line break behind it.
10. **`to: null` of a use** means that no part has the name, that it is a name of a shared file, or that it is a step or an option. Only the compiler tells them apart.
11. **Size:** one evidence under 5,000 names, in a file of 128 KB, takes 5.6 seconds and 1.4 GB. 200 ordinary facts take 0.2 seconds.
