---
name: curate-project-memory
description: Reflect at milestones or corrections. Match lessons (LESSONS.md) before acting, trace decisions, sync docs, tier commits and promote lessons. Not for scope, verification or spec gating.
---

# Let the Next Clean Checkout Answer "Why"

work-like-a-magpie · 0.10.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Proceed on local reversible work**: Read-only gives text only. Within write scope, sync docs and update lessons; within local-commit scope, split and commit locally; gate wiring, push, or spec archiving MUST be authorized.
- **No unadjudicated lessons or silent shifts**: Never log unapproved feedback. Repeating misses only protect commitments—changing **defaults, cost, compatibility, success semantics, deletion, or irreversible migration** MUST get written approval ([decisions-and-history.md](references/decisions-and-history.md#from-postmortems-to-rules)).
- **No smuggling, silent reverts, or fake checks**: Check diffs and untracked files first; stop on unrelated edits or unintended test deletions (MUST NOT silently revert). MUST NOT bundle distinct changes, use vague subjects, hide strict gaps, or fake runs.

## Skip

Throwaway drafts never entering Git, issues, or docs MAY skip.

## Steps

1. **Pin ref**: No forced folders/external memory. Contracts=promises, code+runs=facts, issues=status, Git=why, lessons=pitfalls. Before implementation, commit, push, release or handoff, match every lesson and apply hits.
2. **Reflect**: At milestones, corrections, rework or takeover gaps, read [decision rules](references/decisions-and-history.md#reflect-on-the-work); look for goal drift, missed checks and wasted effort in the evidence. No finding, no extra report.
3. **Sync**: When contracts (duties, interfaces, CLI, compatibility), states, failures or check entries change, read [consumer access and current rationale](references/decisions-and-history.md#consumer-access) and update owning docs in the same change; skip pure internal refactors.
4. **Commit**: Follow all [commit rules](references/commit-hygiene.md#when-splitting-is-mandatory), including gaps and rewrites. Log breaches in the fix commit. At cross-day `Seen >= 2`, promote or route to a gate (else say why); shrink with provenance.
5. **Audit**: Check staged, branch diff and untracked. Keep [private data](references/decisions-and-history.md#private-measurements-that-can-only-be-audited) local. Unfinished: fill 5 `Sent Handoff` slots (base, landed/run, dirty/local, pending docs/gates, next).

## Receipt (Plain + 4 Lines)

```text
Verdict | <Synced / Promoted / Suggested>: <summary>
Diff | range=<SHA/range>; chain=<clause -> ruling -> commit>
Memory | action=<append/promote/shrink/zero-doc>; lessons=<hits/no-hit/no-carrier/N/A>
Bounds | local_only=<items/"none">; pending=<auth/decision/"none">
```
