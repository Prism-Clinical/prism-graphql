### Typed records in the loop (cards P3.14 and P3.15)

The validator, the snapshot builder and the re-evaluation take typed records, retractions and statements (made by `src/record/build.ts`) as the content of a snapshot, beside the JSON they took before. The accepted answer comes back from `experimentalConvertAcceptedAssessment` as a typed record with no date, and is appended to the child as that record.

What a typed value is in the content digest is said in one function, `snapshotContent` in `src/s1/payload.ts`: its old JSON form, and beside it each of the record's three dates that is stated (`observed`, `recorded`, `storedAt`), each under its own name. With no date stated the content is the old form itself. Card P4.5 changed how content is hashed, so a digest registered under `ppl-snapshot-content/0` no longer matches; no service has stored one. Record identity still uses the observed date alone, so the same record with another stored-at time, in a new snapshot under its own ID, is the same record and a saved answer still counts.

A snapshot sent again under its ID with one of those dates changed or left out is other content, and is refused. Only the digest is registered, so the message cannot name the record; it says that the dates are part of the content and must be sent back as saved. A service saves stored-at with the snapshot. A re-import or a migration makes a new snapshot.

The trial runner (`try:ppl request|respond`) keeps its state as JSON files, so it writes the answer record in its old form (`oldForm`). That, the JSON content the three functions still take, and the `Received` and `ReceivedStatement` types go with card P5.8.
