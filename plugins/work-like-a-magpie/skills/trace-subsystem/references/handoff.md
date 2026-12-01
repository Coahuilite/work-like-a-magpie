# Seven-Line Interrupted Handoff Record

Use this compact record to pass an unfinished complex investigation across sessions. Paste it directly into the original issue or task description—**do not create a separate global handoff database detached from issues**. Final permanent verification still belongs in the Git commit body.

The sender fills the first three lines (`Delivery` / `Start` / `Materials`); the next session fills the last four (`Intake` / `Run` / `Stop` / `Return`). For interrupted handoffs, include ruled-out hypotheses, counter-evidence, and the next discriminating step in `Materials` so the next session never repeats dead ends.

```text
Delivery  | issue/reporter (disclosable ID), user symptom, and exact reproduction surface:
Start     | handoff / cold-start eval; issue claim status, target branch & base commit SHA, normal repo entry, available rulings or old notes; authority: read-only trace / fix & verify (list allowed commands):
Materials | ruled-out hypotheses & counter-evidence, next discriminating check; Git-safe sources, disclosable link to full logs, public replay input; local-only findings & permitted audience:

Intake    | receiving session, entry -> authoritative clause/ruling; if an old note conflicts, cite which sentence; expected behavior & unchanged adjacent scenarios:
Run       | same-version call chain, inputs/assertions, observed gap vs. contract; if fixing, record old-red -> candidate-green -> revert-fix-red -> restore-green:
Stop      | last evidenced step (explicitly mark if a suite is still running/queued); first extra hint or intervention ("none" if unassisted), missing resource/permission/ruling:
Return    | untested scope, owning doc/signpost/sample to update; active tracker & owner (or "unknown"), resume condition or permanent commit SHA:
```
