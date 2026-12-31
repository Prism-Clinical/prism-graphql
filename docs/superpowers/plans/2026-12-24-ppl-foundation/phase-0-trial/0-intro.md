# Phase 0: trial

Throwaway code on branch `spike/ppl-foundation-trial`, never merged. It answers two questions: **does the approved design fit two real drafts, and can an agent's translation of English be made and checked independently?**

Everything lives in `libs/pathway-language/trial/`; paths below are relative to `libs/pathway-language`. Do not edit any file under `src/`. Tests here are small scripts using `node:assert`; a script that exits 0 passes. Keep the code short, because phases 1 and 2 rebuild it properly.

If something does not fit, **write it down, do not work around it**. Those notes are the point of the trial.

Every slice ends with one commit and a push. If any of P0.2 to P0.6 or P0.9 run at the same time, each uses its own worktree and branch (`spike/ppl-foundation-trial-p0-3`, and so on), and the coordinator merges them.

---

