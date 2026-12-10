---
name: gate-spec-merge
description: Start BEFORE editing external seams, six contracts, hard invariants, or SKILL.md (outside zero-semantic edits), or after >= 2 same-issue reworks. Seals ΔSpec off-repo, runs blind ΔObs (<= 3 sessions/rounds), and rules HOLD/READY/MERGED.
---

# Prove the Spec Delta Round-Trips Before Archiving

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Session & round caps**: Keep **`<= 3` main sessions** (default 2: Main + 1 Ephemeral Blind Observer) and **`<= 3` blind rounds** (target 1-pass; stop if Round 3 fails, MUST NOT auto-promote).
- **Blind isolation**: Never expose `Spec₀`, `ΔSpec`, Git history, reviews, or conclusions before locking `ΔObs`. Observers emit ONLY Receipt A and stop—MUST NOT emit `Pass`, `HOLD`, `READY`, or `MERGED`.
- **`Spec₀` filter & `HOLD`**: `Spec₀`/`ΔSpec` MUST lock ONLY external seams, six contracts, and hard invariants—MUST NOT lock internal paths/code/libs/plans/tweaks ([delta-reconciliation.md](references/delta-reconciliation.md)). `HOLD` blocks ONLY behavioral defects in admitted items (no minor-label waivers); internal/wording -> backlog. MUST NOT add out-of-`ΔSpec` rules in `HOLD`.
- **`READY` vs. `MERGED`**: Archiving needs fresh or pre-bound auth for `(Spec₀@ver, ΔSpec@rev, branch)`—valid from `READY` ONLY if pre-write guards (same candidate, unmoved `Spec₀`, clean tree) and post-write readback pass (else `HOLD`).

## Skip & Spike

Skip zero-semantic edits or contract-preserving code. Spikes MAY run on isolated branches without editing specs; seal `ΔSpec` once converged (MUST NOT direct-merge).

## Steps

1. **Mode & seal pre-edit**: *Lite* ONLY if triggers, mandatory reads, and obligations hold; relocations, compression, redlines/6 contracts, or uncertain cases MUST run *Full*. Store timestamped `ΔSpec@rev` outside repo and observer dirs/context pre-edit.
2. **Implement, preflight & pack**: SHOULD use `delta/<topic>` worktree. Pass cross-OS & bilingual preflight; strip history/specs/answers (`0` `.git`), diff cleanly, separate tool summaries from reports.
3. **Observe & rule**: Run `1` ephemeral history-free observer, lock `ΔObs`, unseal `Spec₀` then `ΔSpec`, reconcile per ref, and rule.

## Receipt (Plain Language + A/B)

### A. Blind Observer (Stop)
```text
Role | Ephemeral Blind Observer (ΔObs Sealed — No Target or Merge Verdict)
Observed | snap=<id>; entry=<cmd/exit>; delta_obs=<observed/inferred/untested>
Bounds | contam=<step/"none">; untested=<gaps/"none">; disclosure=<level>
```

### B. Coordinator Verdict
```text
Verdict | <2/3-Session> | <HOLD/READY/MERGED>: <summary>
Delta | base=<Spec₀>; dspec=<rev+ts>; mode=<Lite/Full>; round=<1-3/3>
Diff | matched=<n>; missing=<IDs>; unapproved=<IDs>; conflicts=<IDs/"none">
Archive | ws=<wt/fallback>; auth=<status>; next=<action/"none">
```
