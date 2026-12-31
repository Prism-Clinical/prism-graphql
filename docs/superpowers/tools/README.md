# Split documents

`split_doc.py` splits a long Markdown document into parts, so that a reader can open one section or one card. The document's own path stays and becomes a short list of its parts. The parts are in a folder beside it with the same name.

The parts hold the original text. Only relative links change, because a part is one folder deeper. `join` undoes that and gives the original file back, byte for byte.

```bash
python3 docs/superpowers/tools/split_doc.py split <list>   # refresh a list after editing its parts
python3 docs/superpowers/tools/split_doc.py join <list>    # print the whole document
python3 docs/superpowers/tools/split_doc.py check          # what CI runs: fails if a list is out of date
```

Run them from the repository root. `check` also refreshes any list that is out of date, so after a failure, commit the result.

## Where a part begins

- At every `## ` heading.
- At every `### ` heading, inside a `## ` section over 6,000 bytes.
- At every card line (`**P1.4 Title** …`). Card lines on consecutive lines stay together with the steps they share.

A part is named after its heading or its card number. Text before the first heading is in `0-intro.md`.

## A branch that changed the whole document before the split

Such a branch still has the whole document at the path that is now a list. Git cannot move its changes into the parts. Do this on that branch:

1. Merge the split branch. Git reports a conflict on each document that both changed.
2. For each such file, take the branch's own whole document: `git checkout --ours -- <path>`.
3. Run `python3 docs/superpowers/tools/split_doc.py split <path>`. This writes the list and the parts again from the branch's text.
4. `git add <path> <folder of parts>`, then finish the merge.

This is right only if the branch already contains everything the split branch was made from. If it does not, merge that first, and resolve it as whole documents, before step 1. A document that the branch did not change needs nothing.

To check the result, compare `split_doc.py join <path>` with the whole document the branch had before the merge. They must be the same.
