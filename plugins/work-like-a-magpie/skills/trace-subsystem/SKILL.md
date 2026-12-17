---
name: trace-subsystem
description: Onboarding, suspected misrouting or multi-state debugging? Trace a real action to the live path, siblings, derivatives and checks. Not for scope or release sign-off.
---

# Find the Path This Request Actually Runs

work-like-a-magpie · 0.10.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Tracing != write clearance**: Sharing paths in chat needs no write permission (obey disclosure bounds). Editing repo signposts/comments or posting public issue claims/handoffs MUST be authorized.
- **Command & network bounds**: Verify command authorization and external fetches before running probes; out-of-bounds runs MUST NOT count as evidence.
- **Observed vs. inferred**: Unexecuted hops MUST be labeled `source-inferred`, never observed fact. Escalate product trade-offs to the maintainer.

## When to Skip

Single-file logic with one entry point and no migration state, routing branches, or cross-module derivatives MAY skip full tracing.

## Steps

1. **Pick isolation mode first**: For blind takeover tests, stop before reading history/threads and follow [cold-start-eval.md](references/cold-start-eval.md). Otherwise check recent mainline commits and read the thread to its last comment; claim publicly before parallel edits if authorized (confirm stale claims > 1 day are idle).
2. **Trace the real path**: Lock action, version/SHA, and routing state; follow `entry -> dispatch -> active symbol -> side effect -> consumer readback` (matching names are candidates, not proof). When old/new paths coexist, read [migration-ownership.md](references/migration-ownership.md). Label hops `observed-run / source-inferred / unverified` and preserve many-to-many branches.
3. **Run three sweeps**: Check **siblings** (adapters, guards, errors), **downstream derivatives** (caches, indexes, assertions, breakpoints), and **first-hand external facts** (or write `Not tried against <target>`).
4. **Leave signposts & isolate parallel work**: When authorized, update the owning page (`clause <-> state -> caller -> active symbol -> verify & untested`) showing state owner, failure behavior and what ordinary vs. privileged paths prove; add reverse signposts in misleading legacy files; keep parallel edits in separate worktrees with full logs.
5. **Hand off if interrupted**: State ruled-out causes, counter-evidence, and next check; for cross-session handoff read [handoff.md](references/handoff.md) and fill the 3 sender lines.

## Receipt

Summarize in plain language, ending with:

```text
Verdict | <Path Located / Signposts Updated / Blocked>: <owner & routing split>
Path | version=<SHA>; chain=<entry -> dispatch -> active -> readback>
Sweeps | siblings_derivatives=<hits/"none">; runs=<cmd & exit/"inferred">
Untested | gaps=<Not tried against.../"none">; next=<check/"none">
```
