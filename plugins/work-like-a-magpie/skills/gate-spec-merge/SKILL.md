---
name: gate-spec-merge
description: Gate blueprint adoption, external seams, six contracts, hard invariants, SKILL.md semantics or >= 2 same-issue reworks. Seal ΔSpec; reconcile blind ΔObs; rule HOLD/READY/MERGED.
---

# Prove the Spec Delta

work-like-a-magpie · 0.10.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Caps**: `<= 3` main sessions (default Main + 1 Observer; Full MAY add 1 bounded precheck seat), `<= 3` blind rounds. Stop & diagnose at 3 if unclosed; MUST NOT auto-promote.
- **Isolation**: Before `ΔObs` seals, MUST NOT share `Spec₀`, `ΔSpec`, Git history or prechecks/reviews/conclusions with observer. Observer emits ONLY A & stops—no `Pass`, `HOLD`, `READY`, `MERGED`.
- **Spec boundary**: `Spec₀`/`ΔSpec` MUST lock ONLY external seams, six contracts, and hard invariants. MUST NOT waive behavioral defects with minor labels or add out-of-`ΔSpec` rules in `HOLD`.
- **Archive**: Fresh/pre-bound auth required `(Spec₀@ver, ΔSpec@rev, branch)`. After `READY`, check same candidate, unmoved `Spec₀`, clean main tree; mark `MERGED` only after readback passes (else `HOLD`).

## Skip & Spike

Skip zero-semantic edits or contract-preserving code unless rework triggers. For authorized reversible isolated Spikes, read Step 1; MAY defer sealing. Verify each iteration; seal before commitment; never merge directly.

## Steps

1. **Mode & seal**: Read [rules](references/delta-reconciliation.md). *Lite* ONLY for unchanged triggers, required reads & duties; relocation, compression, redlines/6 contracts or doubt require *Full*. Before formal edits seal timestamped `ΔSpec@rev` off-repo outside observer files/context.
2. **Freeze**: SHOULD use `delta/<topic>` worktree. Strip history/specs/answers (no `.git`); pass format/tests/isolation/bilingual syntax checks first.
3. **Review**: Run `1` fresh history-free read-only observer; cheap precheck SHOULD be in-session (frozen Full MAY parallelize). No cross-sharing before `ΔObs` seals. With both results unseal `Spec₀` then `ΔSpec` & reconcile.
4. **Repair**: MAY skip a round ONLY for minor fixes proven zero-semantic with exact diff checked. Re-observe material scope; rule per ref.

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
