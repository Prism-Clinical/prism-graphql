## README rows to apply [SF]

Only the coordinator edits the README table. These are the rows it needs for plans in several files and shared files (owner, 2027-01-01). They come after the rows [FX].

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P6.26 | Several files: the words are read. Changes the grammar | P2.12 | R | locked |
| P6.27 | One plan in several files | P6.26 | R | locked |
| P6.28 | Shared files: definitions, by name and exact version | P6.27 | R | locked |
| P6.29 | The list and the fingerprint of a plan's files | P6.28 | R | locked |
| P6.30 | Cases, the try tool and the plan that must never change | P3.17, P6.28, P6.29 | R | locked |

P6.26 changes `Ppl.g4`, so it runs alone among the cards that do. The five are one chain and change no result of a plan in one file. They do not wait for P6.8. The card that builds `enum`, `period`, `reading`, `event` or `known` after P6.28 finds its row in `src/text/shareable.ts` and adds a test that it works from a shared file.
