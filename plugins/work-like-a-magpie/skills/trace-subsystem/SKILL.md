---
name: trace-subsystem
description: When onboarding, taking over work, investigating a suspected wrong path or debugging multi-state routing, trace a real action to its active implementation, siblings, derivatives and checks. Leave two-way signposts or a handoff. Not for product scope rulings or final sign-off.
---

# Find the Path This Request Actually Runs

work-like-a-magpie · 0.11.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Tracing does not grant write access.** Sharing a call chain in chat needs no write access within disclosure limits. Editing repo navigation or comments, claiming an external issue or posting a handoff MUST have current authorization.
- **Check command effects first.** Before probes or verification, confirm permission and automatic network access. Out-of-bounds runs MUST NOT count as evidence.
- **Separate observation from inference.** For hops not run on the real host, label source evidence `source-inferred` and missing evidence `unverified`. Never present either as a run. Leave product trade-offs to the maintainer.

## When to skip

For single-file logic with one entry and no migration state, routing split or cross-module derivatives, you MAY skip full tracing.

## Steps

1. **Decide on isolation first.** For a blind takeover evaluation, do not open history or issues. Start with [cold-start isolation](references/cold-start-eval.md). Otherwise check recent mainline changes and read through the last issue comment. For parallel edits with external write approval, claim first. Before taking over a claim older than a day, confirm work has stalled and no long job is running.
2. **Start at the user action.** Pin the revision and routing state. Record the entry, dispatcher, active symbol, side effect and what the consumer reads back. Matching names are leads only. Preserve many-to-many paths and mark each hop `observed-run / source-inferred / unverified`. When old and new implementations coexist, read [migration contrast](references/migration-ownership.md#how-to-run-this-contrast-in-your-project) and the following per-hop verification rules.
3. **Look for omissions.** Check sibling adapters, guards and errors. Follow downstream caches, indexes, assertions and breakpoints. Verify external facts first-hand or write `Not tried against <target>`.
4. **When authorized, leave two-way signposts.** On the owning page connect the clause to the subsystem and state, then to callers, active symbols, verification and gaps. Show who owns state, what fails and what ordinary and privileged paths each prove. Point misleading old files back to the live entry. Use separate worktrees and full logs for parallel edits.
5. **When interrupted**, give exclusions, counter-evidence and the next discriminating check for routine handoffs. Never reveal answers in blind takeover evaluations. For cross-session handoffs fill the three sender lines in the [seven-line record](references/handoff.md).

## Receipt

Lead with **Path Located / Signposts Updated / Blocked**, who handles the request and what changes the route. Give the revision, full chain, sibling and derivative findings, commands and exit codes. Say when evidence is inference only. Identify any missing hop and the next check.

You MAY cite accessible sanitized evidence from this revision. Skip repetition and irrelevant fields, never gaps. The full receipt remains valid.
