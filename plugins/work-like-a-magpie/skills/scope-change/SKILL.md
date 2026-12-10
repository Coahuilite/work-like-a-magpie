---
name: scope-change
description: Turn feedback, bug reports, proposals, external patches, or disputed PRs into an actionable, testable scope separating commitments, approvals, invariants, and trade-offs. Supports native contracts and OpenSpec. Not for coding, tracing, sign-off, or spec-merge gating.
---

# Turn "Make It Better" into a Testable Scope

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Scope only, no code edits**: Deliver scope, scenarios, and drafts only; MUST NOT edit code. Read-only/scoping tasks reply in-thread and MUST NOT write repo files.
- **Check locally before asking**: Inspect repo/sibling files and rules first. Stop ONLY on the six contracts (**defaults, billing/cost, compatibility, success semantics, deletion, user-irreversible migration**) lacking written approval (<= 3 options + impact), authority conflicts, or external/irreversible actions.
- **External code safety**: Read full diff/source of non-internal code before running; MUST NOT run untrusted code with real credentials without clearance—read [external-intake.md](references/external-intake.md).
- **Disclosure bounds**: Classify samples/logs/screenshots as public, repo-Git, or local-only before sharing (external model prompts count); name local observer when local-only.

## When to Skip

With write permission on an undisputed small bug within active contracts plus a failing repro test, MAY fix directly; mechanically provable zero-semantic edits skip scoping.

## Steps

1. **Verify raw facts**: Read the thread to its last comment (stop if paused; review existing patches first). Lock surface (GUI/TUI/CLI, OS, version, state) and raw input bytes; treat guesses as clues.
2. **Separate commitment vs. approval**: Find active clauses on target ref (contracts, ADRs, approved issues; if OpenSpec is used, read `openspec/specs/` and `openspec/changes/`—MUST NOT initialize it). Closed issues, code, and green tests never grant approval.
3. **Write observable scenarios**: State `pre-state -> action -> prior -> new`, >= 1 adjacent invariant, and exclusions (never algorithm steps).
4. **Split & filter spec scope**: Read [split-a-proposal.md](references/split-a-proposal.md) for mixed proposals & `Spec₀` filter. Mark items `approved/spike-only/pending <owner>`, list docs, flag `spec_amendment` ONLY for external seams, six contracts, or hard invariants (exclude internal paths/code/libs/plans/tweaks; seal off-repo pre-edit; read-only only flags).

## Receipt

Summarize in plain language, ending with:

```text
Verdict | <Scoped Ready / Split Approved / Stopped>: <scope & exclusions>
Authority | base=<ref>; active=<clause/"none">; approval=<ref/"none">
Spec | invariants=<cases>; spec_amendment=<yes/no per item>
Bounds | disclosure=<public/git/local>; pending=<owner & options/"none">
```
