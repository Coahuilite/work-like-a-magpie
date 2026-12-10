# Seven-Line Interrupted Handoff Record

Use this compact record to pass an unfinished complex investigation across sessions. Place it in your reply or (when external issue writes are authorized) paste it directly into the original issue—**MUST NOT create a separate global handoff database detached from issues**. Final permanent verification still belongs in the Git commit body.

The sender fills the first three lines (`Delivery` / `Start` / `Materials`); the next session fills the last four (`Intake` / `Run` / `Stop` / `Return`). For **normal interrupted handoffs**, include ruled-out hypotheses, counter-evidence, and the next discriminating step in `Materials` so the next session never repeats dead ends. For **cold-start evaluations**, omit ruled-out hypotheses and next discriminating steps from `Materials` so the taker is not spoiled.

**Parallel claim & worktree discipline**: When taking over a stale claim (> 1 day idle without an active long job), record the prior owner's stoppoint explicitly. Each parallel editing session uses its own `git worktree`, un-truncated log file, and dedicated commit-message file—and MUST NOT switch branches, commit, or clean directories inside another session's worktree.

```text
Delivery  | issue/reporter (disclosable ID), user symptom, and exact reproduction surface:
Start     | handoff / cold-start eval; issue claim status, target branch & base commit SHA (or artifact version), normal repo entry, available rulings or old notes; authority: read-only trace / fix & verify (list allowed commands):
Materials | [handoff only] ruled-out hypotheses & counter-evidence, next discriminating check; Git-safe sources, disclosable link to full logs, public replay input; local-only findings & permitted audience:

Intake    | receiving session, entry -> authoritative clause/ruling; if an old note conflicts, cite which sentence; expected behavior & unchanged adjacent scenarios:
Run       | same-version call chain, inputs/assertions, observed gap vs. contract; if fixing, record old-red -> candidate-green -> revert-fix-red -> restore-green:
Stop      | last evidenced step (explicitly mark if a suite is still running/queued); first extra hint or intervention ("none" if unassisted), missing resource/permission/ruling:
Return    | untested scope, owning doc/signpost/sample to update; active tracker & owner (or "unknown"), resume condition or permanent commit SHA:
```
