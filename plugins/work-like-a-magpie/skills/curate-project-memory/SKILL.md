---
name: curate-project-memory
description: Reflect at milestones or corrections. Match lessons (LESSONS.md) before acting, trace decisions, sync docs, tier commits and promote lessons. Not for scope, verification or spec gating.
---

# Let the Next Clean Checkout Answer "Why"

work-like-a-magpie · 0.11.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Act within authority.** Give advice only in read-only mode. With write access, sync docs and local lessons. With local commit approval, split and commit directly. Wiring gates, pushing or archiving an authoritative spec MUST have separate authorization.
- **Incidents cannot change promises.** Keep unresolved feedback in the issue; MUST NOT log it as a lesson. Recurrence only strengthens existing commitments. Changing defaults, billing or cost, compatibility, success semantics, deletion or irreversible migration MUST have fresh written approval.
- **Keep work attributable.** Before a commit or handoff, inspect staged changes, branch diff and untracked files. Stop on unrelated changes or unintended test deletions; MUST NOT revert them without permission. MUST NOT bundle unrelated changes, use vague subjects, hide gaps or invent runs. MUST NOT commit private original records or private measurements, even in docs.

## When to skip

Throwaway drafts never entering Git, issues or docs MAY skip. Otherwise start at step 1 and follow the branches that apply.

## Steps

1. **Find the current authority.** Pin the revision. Check contracts for promises, code and runs for reality, issues for status and Git for reasons. Do not impose a directory layout or external memory. Before implementation, commit, push, release or handoff, check every existing lesson's conditions and apply each match. For [private measurements](references/decisions-and-history.md#private-measurements-that-can-only-be-audited), follow that section and keep originals local.
2. **Correct gaps.** At a milestone, correction, rework or takeover gap, [reflect](references/decisions-and-history.md#reflect-on-the-work) on goals, runs, missed checks and repeated effort. If nothing surfaces, do not add a report. For a real breach, read [promotion rules](references/decisions-and-history.md#from-postmortems-to-rules) and [lesson fields](references/decisions-and-history.md#ownership-lesson-entries--handoff-intake-preserved-rules), then record it in the fix commit. At `Seen >= 2` across days, promote to a rule or route to a gate, or state why not. Shrink the entry and keep its provenance.
3. **Sync owning docs.** When contracts (including duties, interfaces, CLI and compatibility), states, failures or check entries change, read [consumer access and current rationale](references/decisions-and-history.md#consumer-access) and update docs in the same change. Leave docs alone on contract-preserving internal refactors.
4. **When committing**, read [tiers and verification](references/commit-hygiene.md#tiered-commit-requirements-strict-vs-relaxed). For mixed or ambiguous changes read [splitting rules](references/commit-hygiene.md#when-splitting-is-mandatory); for merges, squashes, amendments or temporary commit cleanup read [rewrite rules](references/commit-hygiene.md#rewrite-discipline-for-squash-merge-and-amend). State material testing gaps. If a check truly cannot run, name the owner and conditions for completing it. The same gap does not earn a new waiver.
5. **For unfinished handoffs**, record all five `Sent Handoff` items: the base, landed work and actual runs, dirty and local-only state, pending docs and gates, and next step. On receipt, or when ownership or old claims are unclear, [verify independently](references/decisions-and-history.md#ownership-lesson-entries--handoff-intake-preserved-rules).

## Receipt

Lead with **Synced / Promoted / Suggested** and the impact. Give the revision range, trace clause to decision and commit, and report lesson matches and actions. Distinguish no match, no carrier and not applicable. Identify any local-only material and pending authority.

You MAY cite accessible, shareable records for facts from this revision. Skip repetition and irrelevant fields, never gaps. The full receipt remains valid.
