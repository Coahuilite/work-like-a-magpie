---
name: scope-change
description: Scope feedback, bugs, proposals, patches or disputed PRs into testable commitments, experiments and pending decisions. Native contracts or OpenSpec. Not for coding, tracing, sign-off or spec gating.
---

# Turn "Make It Better" into a Testable Scope

work-like-a-magpie · 0.11.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Scope only.** Deliver scenarios, boundaries and drafts. MUST NOT edit implementation code. For read-only or scoping-only work, reply in the thread; MUST NOT write to the repo.
- **Check the repo, siblings and rules first.** Stop only for conflicting authority, an external or irreversible action, or a change lacking written approval to defaults, billing/cost, compatibility, success semantics, deletion or a migration users cannot undo. When one of these six changes lacks written approval, give at most three options with consequences.
- **Before running outside code**, read the full diff or source and follow [intake §1](references/external-intake.md#1-harm-first-check-before-running-code). MUST NOT run it with real credentials without clearance. For project intake policies, porting issue patches or considering bans, read §2.
- **Before sharing samples, logs or screenshots**, classify them as public, repo Git only or local only. This includes external model prompts. For local evidence, name the authorized observer and allowed summary.

## When to skip

Skip mechanically provable zero-semantic edits. With write access and a failing reproduction test, you MAY directly fix and verify an undisputed small bug within the active contract.

## Steps

1. **Reconstruct the report.** Read through the last comment. Stop if paused; review existing patches first. Pin the exact GUI, TUI or CLI, OS, version, state and raw input bytes. Record missing input. A guess is a lead, not evidence.
2. **Separate obligations from permission.** Find contracts, ADRs and approved issues on the target ref. If the project uses OpenSpec, read `openspec/specs/` and `openspec/changes/`; MUST NOT initialize it. Neither closure, code nor passing tests grant approval.
3. **Describe outcomes.** Give the starting state, action, previously expected result and new expectation. Name at least one adjacent behavior that must stay unchanged and what is out of scope. Do not substitute implementation steps for outcomes.
4. **Decide per behavior.** Use the [scope filter and edge rules](references/split-a-proposal.md#scoping-edge-rules-preserved-details). For mixed requests read [how to split](references/split-a-proposal.md#how-to-apply-this-in-your-issue); for trials or adoption read [blueprint boundaries](references/split-a-proposal.md#blueprint-or-amendment). Mark each item approved, exploration only or pending a named owner, with affected docs. Flag a spec amendment only for new or changed commitments at external seams, the six contracts or hard invariants. Seal amendments off-repo before formal edits; read-only work only flags them.

## Receipt

Lead with **Scoped Ready / Split Approved / Stopped** and explain what can proceed and what is excluded. Give the base ref, active clause and separate approval (identify missing authority), the protected scenario, amendment decision per item and disclosure boundary. For open decisions give the owner and options.

You MAY cite accessible, shareable evidence from this revision once. Skip irrelevant fields, not missing evidence. The full receipt remains valid.
