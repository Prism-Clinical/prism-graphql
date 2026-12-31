## 13. Who the approver is

The admin dashboard has no login. (Verified on 2026-12-27: on `master` of `prism-admin-dashboard`, no file under `src/` mentions authorization, a sign-in or a login library, and `src/lib/apollo-client.ts` builds its link with no credentials in the lines I read, 1–30. The workspace notes also say resolvers do not receive the signed-in user. Not read again for this revision.)

An approval record that names a person is worth little if anyone can type any name. The options were:

| Option | Effect |
|---|---|
| Wait for login in the admin dashboard before any approval is recorded | Approval is delayed by unrelated work |
| Record a typed name, marked "identity not verified", for trials only | Usable now; not acceptable for clinical use |
| A per-reviewer link or code issued by an operator | Small to build; weak, but better than a typed name |

Decided by the owner on 2026-12-31:

- **R-WHO-1** The approver types their name. The record marks every signature and confirmation made this way "identity not verified". (Decision 6.)
- **R-WHO-2** A version whose approval holds any signature or confirmation marked "identity not verified" is for trials only. It is never published for clinical use: R-APP-12 marks the record and the publication gate of R-APP-11 refuses it. Real approval waits for login in the admin dashboard. (Decision 6.)
- **R-WHO-3** DIS R-DIS-14 says "a clinician confirms each one", and the owner's Q2 says the approver is the author alone, for now. The author's confirmation counts, for both lists of sections 8.1 and 8.2. The record states the role as "author", so such confirmations can be told apart later. Nothing checks that the author is a clinician; requiring a named clinician waits for login. (Decision 1.)

Still open: who may see a review, and how a second signature (R-APP-1) would be invited.

