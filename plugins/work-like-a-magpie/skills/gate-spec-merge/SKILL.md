---
name: gate-spec-merge
description: Before external seam, six-contract, hard-invariant or SKILL.md edits (except zero-semantic), or after >= 2 same-issue reworks. Seal ΔSpec, reconcile blind ΔObs, rule HOLD/READY/MERGED.
---

# Prove the Spec Delta

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Caps**: `<= 3` main sessions (default Main + 1 Observer; Full MAY add 1 bounded precheck seat), `<= 3` blind rounds. Stop & diagnose at 3 if unclosed; MUST NOT auto-promote.
- **Blind isolation**: Before `ΔObs` seals, MUST NOT share `Spec₀`, `ΔSpec`, Git history or prechecks/reviews/conclusions with observer. Observer emits ONLY A & stops—no `Pass`, `HOLD`, `READY`, `MERGED`.
- **Spec boundary**: `Spec₀`/`ΔSpec` MUST lock ONLY external seams, six contracts, and hard invariants. MUST NOT waive behavioral defects with minor labels or add out-of-`ΔSpec` rules in `HOLD`.
- **Archive authority**: Fresh/pre-bound auth required `(Spec₀@ver, ΔSpec@rev, branch)`. After `READY`, check same candidate, unmoved `Spec₀`, clean main tree; mark `MERGED` only after readback passes (else `HOLD`).

## Skip & Spike

Skip zero-semantic edits or contract-preserving code. Isolated Spikes MAY explore without spec edits; seal `ΔSpec` on convergence (MUST NOT direct-merge).

## Steps

1. **Mode & seal**: Read [delta-reconciliation.md](references/delta-reconciliation.md). *Lite* ONLY if triggers, mandatory reads & obligations unchanged; relocation, compression, redlines/6 contracts or uncertainty require *Full*. Pre-edit seal timestamped `ΔSpec@rev` off-repo, outside observer dirs/context.
2. **Implement & freeze**: SHOULD use `delta/<topic>` worktree. Strip history/specs/answers (`0` `.git`); pass format/test/isolation/package parity syntax checks before freeze.
3. **Review**: Run `1` fresh history-free read-only observer; cheap precheck SHOULD be in-session (frozen Full MAY parallelize). No cross-sharing before `ΔObs` seals. With both results unseal `Spec₀` then `ΔSpec` & reconcile.
4. **Repair**: Minor fixes MAY skip a blind round ONLY if proven zero-semantic & exact diff verified; re-observe affected scope of material defects. Rule per ref.

## Receipt (Plain Language + A/B)

### A. Blind Observer (Stop)
```text
Role | Ephemeral Blind Observer (ΔObs Sealed — No Target or Merge Verdict)
Observed | snap=<id>; entry=<cmd/exit>; delta_obs=<observed/inferred/untested>
Bounds | contam=<step/"none">; untested=<gaps/"none">; disclosure=<level>
```

### B. Coordinator
```text
Verdict | <2/3 main sessions + optional precheck> | <HOLD/READY/MERGED>: <summary>
Delta | snap=<id>; base=<Spec₀>; dspec=<rev+ts>; mode=<Lite/Full>; round=<1-3/3>
Diff | matched=<n>; missing/untested=<IDs>; unapproved/regression=<IDs>; conflicts=<IDs/"none">
Archive | ws=<wt/fallback>; auth=<status>; next=<action/"none">
```
