---
name: gate-spec-merge
description: Before adopting a blueprint, changing an external commitment, a high-risk contract, a hard invariant or SKILL.md behavior, or continuing after >= 2 same-issue reworks, decide what to seal and reconcile against blind observations.
---

# Prove the Spec Delta

work-like-a-magpie · 0.11.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Bound sessions and rounds.** Default to the main session and one ephemeral blind observer. If splitting off implementation, follow §4 and use at most three main sessions. Only Full mode MAY add one time-boxed precheck seat. If unresolved after three rounds, stop and diagnose. MUST NOT auto-promote.
- **Protect the blind review.** Before the observation record `ΔObs` is sealed, MUST NOT share the baseline `Spec₀`, approved delta `ΔSpec`, Git history, prechecks or review conclusions with the observer. The observer returns only A and stops. MUST NOT issue `Pass`, `HOLD`, `READY` or `MERGED` as observer.
- **Keep the spec narrow.** Admit only external seams, the six high-risk contracts and hard invariants. MUST NOT waive behavioral defects as minor or add rules outside the approved delta during `HOLD`.
- **Readiness does not authorize merging.** Archiving requires separate approval or advance authorization bound to the baseline version, delta revision and target branch.

## Decide whether to enter

Skip zero-semantic edits and routine code within the contract. After `>= 2` reworks of the same routine failure, enter even if the contract is unchanged. Comparing alternatives is not rework.

Before exploring, read [blueprint to commitment](references/delta-reconciliation.md#from-blueprint-to-commitment). Only authorized, reversible, isolated trials without downstream reliance or changes to existing promises or protected boundaries MAY defer sealing. Check the real entry and at-risk neighbors every iteration. Extract changes from approved goals before adoption. Never merge the experiment directly. With no spec delta or other trigger, use routine verification.

## Steps

1. **Seal before formal edits.** Read [§0 on admission](references/delta-reconciliation.md#0-spec₀-admission-filter-entry--hold-gate) and §2.5. Use Lite only if triggers, required reading and duties stay unchanged. Relocation, compression, redlines, the six contracts or uncertainty require Full. Seal timestamped `ΔSpec@rev` off-repo, outside the files and context given to the observer.
2. **Implement and freeze.** You SHOULD use a separate `delta/<topic>` worktree. Under §2.5 prepare an independent copy without history, specs, answers or `.git`. Freeze one candidate after format, actual tests, isolation and bilingual syntax checks succeed.
3. **Observe before comparing.** Start one fresh history-free read-only observer. The cheap precheck is mandatory and SHOULD run in-session. Full mode MAY parallelize after freeze. Neither side sees the other's conclusions before sealing. With both results, open baseline then delta. Use [§§1–2](references/delta-reconciliation.md#1-bidirectional-classification-matrix-δspec-vs-δobs) to check for omissions and extras.
4. **Handle differences.** Minor repairs MAY skip another blind round only after proving zero semantic change, verifying the exact diff and rerunning affected checks. After material fixes freeze again and re-observe affected behavior and adjacent invariants blind.
5. **Archive only when authorized.** After `READY` check in order that the candidate is unchanged, the baseline has not moved and the main tree is clean. For partial merges read §3 first. Mark `MERGED` only after consumer readback succeeds. On failed checks or readback return to `HOLD`.

## Receipt

### A. Blind Observer (Stop)
```text
Role | Ephemeral Blind Observer (ΔObs Sealed — No Target or Merge Verdict)
Observed | snap=<id>; entry=<cmd/exit>; delta_obs=<observed/inferred/untested>
Bounds | contam=<step/"none">; untested=<gaps/"none">; disclosure=<level>
```

### B. Coordinator

Lead with **HOLD / READY / MERGED**, why, next action and archive authority. Give the match count and identify actual missing, untested, unapproved, regressed or conflicting items by ID.

Record candidate, baseline, delta revision and timestamp, mode, round, sessions and precheck roles, and worktree location. You MAY cite an accessible sanitized record for the same candidate instead of copying facts. Include fallback location and reason if a worktree was unavailable. A precheck never decides the verdict. The full receipt remains valid.
