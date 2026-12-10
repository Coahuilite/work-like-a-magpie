---
name: verify-change
description: Sign off routine code/config changes, re-adjudicate post-condition evidence, catch fake fixes or stub false greens, or rule on spec drift via real entries and break-on-purpose proof. Not for scoping, CI wiring, or spec-merge gating.
---

# Record What Actually Happened Before Judging It

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Zero main-tree pollution**: Run break-on-purpose in a disposable copy/worktree. MUST NOT weaken assertions; fix code to restore commitments, get written approval to change them.
- **Disclosure & role split**: Never leak private text, paths, or secrets. Single-session reviews MUST use Receipt B (`Single-Session Review (Non-Blind)`). Escalate via [blind-observer.md](references/blind-observer.md) only on high risk, severe drift, or bias; blind observers emit ONLY Receipt A and stop—MUST NOT emit `Pass` or verdicts.
- **Re-adjudication & SHA pin**: Post-condition evidence MUST return to the original or equal-standing fresh reviewer. Receipt `candidate` MUST match delivered SHA; later edits invalidate it.

## Skip

Mechanically provable zero-semantic edits (typos, links, formatting) skip break-on-purpose.

## Steps

1. **Lock baseline & target**: Pin candidate SHA, real entries, baseline commitment, and target (OpenSpec: `specs/` vs. `changes/`).
2. **Run & compare twice**: Run trigger, adjacent, and failure paths with readback (verify hinted commands in a copy); compare `vs. baseline` and `vs. target`.
3. **Prove falsifiability**:
   - *Test-First*: Write/observe failing repro -> pass waives extra revert.
   - *Break-on-purpose*: In a copy, revert/disable the fix from the real entry ([cache-review.md](references/cache-review.md) for cache). If a stub stays green, disqualify it and log `(entry, failure, owner)` instead of `Pass`.
   - *Read-Only*: Follow [blind-observer.md](references/blind-observer.md); cap unverified counterfactuals at `Incomplete Evidence`.
4. **Finish & sanitize**: Run local suites; trial-merge & re-run before PR merge; sanitize samples via [replayable-events.md](references/replayable-events.md).

## Receipt (Plain Language + A/B)

### A. Blind Observer (Stop Immediately)
```text
Role | Independent Blind Observation (Observation Only — No Target Verdict)
Observed | candidate=<SHA>; entry=<cmd/exit>; behavior=<observed/inferred/untested>
Bounds | contamination=<step/"none">; untested=<gaps/"none">; disclosure=<level>
```

### B. Adjudication
```text
Verdict | <Single-Session Review (Non-Blind) / Sealed Blind> | <Pass/Incomplete/Fix Impl/Fix Docs/Remove/Adopt/Undetermined>: <summary>
Refs | base=<SHA>; candidate=<SHA>; trial=<SHA/"N/A">; base/target=<status>
Proof | runs=<cmd/exit>; proof=<Test-First/break-restore/stub-disqualified/untested>; adj=<res>
Untested | gaps=<entry+owner/"none">; pending=<item/"none">
```
