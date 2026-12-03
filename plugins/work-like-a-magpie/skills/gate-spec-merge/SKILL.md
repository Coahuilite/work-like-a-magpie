---
name: gate-spec-merge
description: 'Start using this when about to amend an authoritative spec (including plugin or skill rule files), before the first edit rather than waiting until the change is finished and awaiting merge, to run a transactional spec-delta merge gate: seal the approved spec delta (ΔSpec) outside the repo before implementing it, then collect an isolated blind observation (ΔObs), reconcile both missing approved changes (ΔSpec \ ΔObs) and unapproved side effects (ΔObs \ ΔSpec), and decide HOLD, READY, or MERGED under a <=3-session agent cap before merging back into the baseline authoritative spec (Spec₀). Do not use for routine single-change code verification, upfront scope triage, or ordinary commit and lesson maintenance.'
---

# Prove Spec Deltas Round-Trip Before Archiving Them into Spec₀

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Authority, Topology Cap & Stop Redlines (Check First)

- **Cap active topology at `<= 3` main agent sessions (skills are not agents)**: Separate logical powers without multiplying permanent agents. Default to **2 sessions (+ human maintainer)**: `Main Agent` (seals `Spec₀ + ΔSpec`, implements, packages sanitized inputs, unseals and reconciles, and archives when authorized) + `1 Ephemeral Blind Observer` (fresh read-only session that exits immediately after returning `ΔObs`). Escalate to at most **3 sessions (+ human maintainer)**: `Coordinator/Reconciler` + `Implementer` + `1 Ephemeral Blind Observer`. You MUST NOT spawn separate permanent agents for Sealer, Dispatcher, Reconciler, or Archiver—they share the same `knows Spec₀ + ΔSpec` boundary and belong to one Coordinator.
- **Maintain a strict blind barrier (no self-grading)**: Before the Blind Observer returns its sealed `ΔObs`, you MUST NOT expose `Spec₀`, `ΔSpec`, Git commit history, PR reviews, or author conclusions to the observer. If you are the delegated Blind Observer, you MUST return ONLY the Blind Observer Observation Receipt and stop immediately—you MUST NOT emit `Pass`, `HOLD`, `READY`, `MERGED`, or target-clause verdicts.
- **Separate `READY` from `MERGED` (archive authorization required)**: Closing all reconciliation gaps proves `READY` only. Writing `ΔSpec` into the authoritative spec and marking `MERGED` MUST hold separate explicit archive authorization and verify that `Spec₀` has not moved since sealing.
- **Exclude unapproved drafts and guard six contract categories**: Unapproved drafts MUST NOT enter sealed `ΔSpec`. If blind observation reveals any unapproved change to **defaults, billing/cost, compatibility, success semantics, deletion behavior, or irreversible user migrations**, you MUST issue `HOLD` and escalate to the maintainer.

## When to Skip

You MAY skip this transactional spec-merge gate for routine bug fixes inside an existing contract, behavior-preserving internal refactors, or pure copy edits that do not amend an authoritative specification.

## Steps

1. **Seal baseline `Spec₀@ver` and approved `ΔSpec@rev` BEFORE any edit**
   - Pin the exact baseline authoritative spec version (`Spec₀@ver`) and compile only written-approved change deltas (`ΔSpec@rev`), itemized by observable behavior (`D1..Dn`, not file count). List protected adjacent invariants separately and exclude every unapproved draft.
   - Before the first edit to any target file, write the sealed `ΔSpec` with its sealing timestamp to a location outside the repository and outside any directory or context that the Blind Observer will ever receive. A delta written after the fact, or agreement reached only in chat, does not count as sealed in advance; you MUST NOT edit target files until sealing is complete. For partial merges, include ONLY sub-deltas that are separately approved and independently deliverable.
   - Repositories with commit gates MAY add one light check (wiring it requires separate gate-wiring authorization): a commit touching authoritative spec paths must cite the sealed `ΔSpec` revision and sealing timestamp in its body.

2. **Implement the candidate (SHOULD use a dedicated delta worktree) and build a physically blinded handoff**
   - You SHOULD open a dedicated `delta/<topic>` worktree from the clean baseline commit to hold every change, keeping the main working tree parked on `Spec₀`. Heavy repositories (large build caches, submodules) or environments that forbid freely adding or removing worktrees MAY fall back to a separate branch or isolated copy, recording the reason in the receipt. The candidate MUST pass deterministic local checks.
   - A worktree's `.git` still points back to the main repository history: before dispatching to the observer, you MUST copy the candidate into a fresh directory and strip it there, and MUST NOT hand over the worktree itself. Physically strip `sealed ΔSpec`, `Spec₀` authoritative docs, Git history/remotes, review notes, and author explanations. Provide ONLY the candidate artifacts (or pre-change and candidate black-box snapshots), real entry points, runtime environment, permitted inputs, and disclosure bounds.

3. **Collect and lock the sealed Blind Observation (`ΔObs`)**
   - Launch `1 Ephemeral Blind Observer` in a fresh history-free read-only session against the blinded package. The observer exercises permitted entry points and records observed behaviors, side effects, untested bounds, and evidence tiers (`observed-run`, `source-inferred`, `untested`) in its own words, then returns the Blind Observer Observation Receipt and exits.
   - If reading candidate symbols or comments accidentally leaks intent, the observer MUST mark the exact step and clue of contamination and downgrade subsequent clue-dependent checks to `Informed Review`. Lock `ΔObs` unchanged before any unsealing.

4. **Unseal in order and run bidirectional reconciliation (`ΔSpec` vs. `ΔObs`)**
   - After `ΔObs` is locked, unseal baseline `Spec₀` first and approved `ΔSpec` second so retired behaviors are never misclassified as regressions.
   - Read [Delta Reconciliation Rules](references/delta-reconciliation.md) and classify every item across BOTH set differences:
     - **`ΔSpec \ ΔObs`** (approved in `ΔSpec`, absent from `ΔObs`): distinguish **missing implementation** from **untested / unexercised**;
     - **`ΔObs \ ΔSpec`** (observed in `ΔObs`, absent from `ΔSpec`): check `Spec₀` baseline and other accepted rulings first before classifying as **unapproved extra change** or **regression**;
     - Also record **`Matched`**, **`Conflict`**, and **`Undetermined`**.

5. **Issue the Merge-Gate decision (`HOLD`, `READY`, or `MERGED`)**
   - **Issue `HOLD`**: Mandatory whenever any `ΔSpec \ ΔObs [Missing Impl]` item, any unwaived required `ΔSpec \ ΔObs [Untested]` item, any unapproved `ΔObs \ ΔSpec` item, any `Conflict`, any `Undetermined` item, any broken adjacent invariant, or a failed pre-`MERGED` main-working-tree check remains open; list every blocker explicitly. Fix or obtain written maintainer ruling (re-sealing `ΔSpec@rev+1` if approved scope changed), then re-run blind observation on the updated candidate.
   - **Issue `READY`**: Permitted only when `Missing Impl`, unwaived required `Untested`, and unapproved `ΔObs \ ΔSpec` are all zero (any written maintainer scope waiver for an untested item MUST be recorded with its approval ID), zero conflicts or undetermined items remain, and adjacent invariants hold.
   - **Issue `MERGED`**: Permitted only from `READY` AND with separate explicit archive authorization. Verify `Spec₀@ver` has not drifted since Step 1; also verify the main working tree has no uncommitted change other than this candidate (`git status --porcelain` lists only the candidate's files, and is empty when implementing in a worktree or copy). If not satisfied, revert to `HOLD`; you MUST NOT clean up or revert others' changes yourself. Then write the merged authoritative spec, and read back the active spec text from the consumer view to confirm accuracy (if readback fails or `Spec₀` moved, revert to `HOLD` and do NOT mark `MERGED`).

## Required Receipts (Two Separate Formats)

### A. Ephemeral Blind Observer Receipt (Observer Only — MUST Stop After This)

```text
Role | Ephemeral Blind Observer (ΔObs Sealed — No Target or Merge Verdict)
Observed | candidate=<artifact/snapshot ID>; env=<env>; entries=<commands & final exit codes>; delta-obs=<itemized actual behaviors & side effects; observed-run / source-inferred / untested>
Bounds | contamination=<step & clue or "none">; untested=<unexercised paths/envs or "none">; disclosure=<redacted/local-only bounds>
```

### B. Coordinator Merge-Gate Adjudication Receipt (Reconciler Only — After Locking ΔObs)

```text
Verdict | <2-Session / 3-Session> | <HOLD / READY / MERGED>: <one-sentence merge-gate decision>
Reconciliation | spec0=<Spec₀@ver>; dspec=<ΔSpec@rev & sealing timestamp>; matched=<count>; dspec-minus-dobs=<missing-impl / untested / written-waiver counts & IDs>; dobs-minus-dspec=<baseline-or-other-ruling / unapproved / regression counts & IDs>; conflicts-or-undetermined=<IDs or "none">
Gate | workspace=<delta worktree / other location (separate branch, isolated copy, or main working tree) & reason>; invariants=<intact or broken item>; archive-status=<pending / granted-unwritten / written-and-readback-verified / readback-failed-HOLD / N/A>; blockers-and-next=<owner & action or "none">
```
