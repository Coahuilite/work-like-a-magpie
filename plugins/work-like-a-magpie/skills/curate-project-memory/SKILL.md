---
name: curate-project-memory
description: Prepare tiered Git commits, match lessons (LESSONS.md) before acting, trace decisions, sync owning docs, or metabolize recurring incidents. Not for scoping, verification, or spec-merge gating.
---

# Let the Next Clean Checkout Answer "Why"

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Proceed on local reversible work**: Read-only gives text only. Within write scope, sync docs and update lessons; within local-commit scope, split and commit locally; gate wiring, push, or spec archiving MUST be authorized.
- **No unadjudicated lessons or silent shifts**: Never log unapproved feedback. Repeating misses only protect commitments—changing **defaults, cost, compatibility, success semantics, deletion, or irreversible migration** MUST get written approval ([decisions-and-history.md](references/decisions-and-history.md#from-postmortems-to-rules)).
- **No smuggling, silent reverts, or fake checks**: Check diffs and untracked files first; stop on unrelated edits or deleted tests (MUST NOT silently revert). MUST NOT bundle distinct changes, use vague subjects, hide strict gaps, or fake runs.

## Skip

Throwaway drafts never entering Git, issues, or docs MAY skip.

## Steps

1. **Locate truth & match lessons**: Pin ref (no forced folders/external memory): contracts=commitments, code+runs=reality, issues=status, Git=rationale, lessons=pitfalls. Before implementing, committing, pushing, releasing, or handing off, match every lesson's condition and execute hits.
2. **Sync docs on contract/entry change**: Update owning docs in the same change when contracts, states, failures, or verify entries change; skip on pure internal refactors ([decisions-and-history.md](references/decisions-and-history.md#current-rationale-vs-past-decisions)).
3. **Tiered commits & lessons**: Follow [commit-hygiene.md](references/commit-hygiene.md#when-splitting-is-mandatory) (subject-only for non-strict docs/chore/style; strict 4 sections for code/spec/gates; no-test logs `gap+owner+backfill`; rewrite `fixup!`). Append breach lessons in the fix commit; at `Seen >= 2` across days, promote or route to a gate (or note why not) and shrink with provenance pointer.
4. **Audit tree & handoff**: Check staged, branch diff, and untracked files; keep private data local ([decisions-and-history.md](references/decisions-and-history.md#private-measurements-that-can-only-be-audited)). Unfinished handoffs fill 5 `Sent Handoff` slots (base, landed/run, dirty/local, pending docs/gates, next).

## Receipt (Plain Language + 4 Lines)

```text
Verdict | <Synced / Promoted & Shrunk / Suggested>: <summary>
Diff | range=<SHA/range>; chain=<clause -> ruling -> commit>
Memory | action=<append/promote/shrink/zero-doc>; lessons=<hits/no-hit/no-carrier/N/A>
Bounds | local_only=<items/"none">; pending=<auth/decision/"none">
```
