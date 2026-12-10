---
name: gate-spec-merge
description: Start BEFORE editing when amending specs, SKILL.md, or public schemas (outside zero-semantic edits), hitting six contracts, or after >= 2 same-issue reworks. Seals ΔSpec off-repo, runs blind ΔObs (<= 3 sessions/rounds), and rules HOLD/READY/MERGED.
---

# Prove the Spec Delta Round-Trips Before Archiving

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Session & round caps**: Keep **`<= 3` main sessions** (default 2: Main + 1 Ephemeral Blind Observer) and **`<= 3` blind rounds** (stop if Round 3 fails; MUST NOT auto-promote to `READY`).
- **Blind isolation**: Never expose `Spec₀`, `ΔSpec`, Git history, reviews, or conclusions before locking `ΔObs`. Observers emit ONLY Receipt A and stop—MUST NOT emit `Pass`, `HOLD`, `READY`, or `MERGED`.
- **Behavioral `HOLD` & no creep**: `HOLD` blocks ONLY on behavioral defects (missing impl, unapproved deltas, regressions, conflicts, EN/ZH flips, unwaived untested; no minor-label waivers); wording -> backlog. MUST NOT add out-of-`ΔSpec` rules in `HOLD`.
- **`READY` vs. `MERGED`**: Archiving needs fresh or pre-bound auth tied to `(Spec₀@ver, ΔSpec@rev, branch)`—valid on `READY` ONLY if candidate unchanged, `Spec₀` unmoved, tree clean, and readback passes (else `HOLD`).

## Skip & Spike

Skip zero-semantic edits (links, format, tree sync) or contract-preserving code. Spikes MAY iterate on isolated branches without editing specs; seal `ΔSpec` once converged (MUST NOT direct-merge).

## Steps

1. **Mode & pre-edit seal**: Use *Lite* ONLY if triggers, mandatory reads, and obligations stay unchanged; relocations, compression, redlines/6 contracts, or uncertain cases MUST run *Full*. Store timestamped `ΔSpec@rev` outside repo and outside any directory/context the observer will receive before editing.
2. **Implement & blind-pack**: SHOULD use `delta/<topic>` worktree. Pass preflight, strip `.git`/specs/history/docs (`0` `.git`), diff via `git -c core.autocrlf=false diff --no-index`, separate `-o` from report.
3. **Observe & rule**: Run `1` ephemeral history-free observer, lock `ΔObs`, unseal `Spec₀` then `ΔSpec`, reconcile via [delta-reconciliation.md](references/delta-reconciliation.md), and rule.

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
