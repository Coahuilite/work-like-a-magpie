---
name: verify-change
description: Sign off a code or configuration change, catch fake fixes, or adjudicate spec drift by running real entry points, comparing observed behavior against both the baseline and approved target, and proving tests fail when broken on purpose. Escalates to an independent blind observer on high-risk disputes. Do not use for upfront scope triage or building long-term CI gates.
---

# Record What Actually Happened Before Deciding Whether It Is Right

## When to Skip

Skip break-on-purpose verification for pure copy edits that alter no program behavior, interface contract, or verification command—just verify links and rendering.

## Authority & Stop Redlines (Check First)

- **Keep the primary working tree clean**: Run every break-on-purpose check, fix-revert test, or fault injection inside a **discardable isolated copy** or dedicated worktree. Never mutate the main working tree or clean another session's workspace.
- **Never weaken assertions or silently rewrite specs**: When an actual run fails, never edit the assertion or fall back to checking "file exists" just to make it pass. When runtime behavior conflicts with an active spec, fix the implementation to restore the commitment; changing the spec to bless current behavior requires maintainer approval.
- **Enforce disclosure boundaries from the first return**: Never send raw logs, assertion diffs, **passing stdout, or exported samples** containing private text, credentials, or local paths to an unauthorized audience; deliver only redacted/synthetic replay inputs and safe observation summaries.
- **Default single-session review must be labeled non-blind**: Any routine single-session verification without a separate sealed observer must carry the verdict header `Single-Session Review (Non-Blind)`. Only for high-risk disputes, major spec drift, or suspected confirmation bias, launch a separate history-free observer using [Two-Session Blind Observer Protocol](references/blind-observer.md) (if you are the delegated blind observer, follow that reference directly and stop after returning your observation record).

## Steps

1. **Pin the comparison target and authoritative baseline**
   - Fix the candidate commit/version, affected users, real entry point, and task permissions.
   - List the **baseline commitments** and the **approved target** separately (native project contracts, ADRs, or approved issues; if the project uses OpenSpec, separate main spec requirements from approved change deltas; unapproved drafts count only as candidates).

2. **Observe real execution first, then compare twice**
   - Exercise real entry points, full call paths, and real consumer readback across triggering cases, valid non-triggering adjacent cases, and failure paths. Describe in your own words what the candidate actually did, separating `observed-run`, `source-inferred`, and `untested` (expected output computed by the same generator is not an independent oracle).
   - Compare every observation against both **baseline** and **approved target** at the same version, state, and input. If an old handoff contradicts the active spec while runtime obeys the spec, report stale docs rather than implementation drift; mark `undetermined` when conditions are not comparable or authorities conflict.
   - If an error message suggests a recovery command, reproduce the missing condition in an authorized isolated copy, run the exact suggested command, and read back the result from the real consumer—exit code `0` alone is not proof. Assign each item one of four dispositions:

| Disposition | Required evidence and owner |
|---|---|
| Fix implementation | Active approved requirement is clear and the real entry violates it under identical conditions. Fix when authorized and record old-red, new-green, and adjacent outcomes. |
| Fix wording, navigation, or assertion | A higher-authority accepted ruling or consumer contract supports the observed behavior. Pinpoint the stale secondary material without changing commitments under the guise of an erratum. |
| Remove | Name the retiring clause, behavior, or test and verify decision, legacy data, and fallback path; defer if compatibility evidence or authorization is missing. |
| Adopt into spec | Record useful undocumented or relied-upon behavior as observation first; update specs, navigation, and tests only after the owner approves adoption. |

3. **Break it on purpose**
   - **Fixing existing behavior**: In a discardable copy with identical starting state, input, and original assertion, run **old-red -> candidate-green -> revert-only-the-fix-red -> restore-green** (compile errors, startup crashes, or skips do not count; never swap in a weaker assertion on revert; if modifying an isolated copy is unauthorized, record the revert step as untested). Check a valid adjacent path too: if the fix may add everyday read or cache overhead, read [Why a Passing Fix Was Still Rejected](references/cache-review.md).
   - **New feature (no legacy entry)**: Run both a triggering input and a valid non-triggering adjacent input. In an authorized isolated copy, **disable the newly added code branch** (not merely toggling a CLI/config flag) to verify the triggering case fails for missing the promised outcome while the adjacent case stays intact, then restore and rerun. Record `N/A` for legacy entry; if modifying a copy is unauthorized, record that counterfactual step as untested.

4. **Enforce completed runs and safe private-input replay**
   - **Finish before recording; one full suite per machine**: Run only one full test suite at a time on a machine and never report `running`, `queued`, or `canceled` counts as passing. Name every pre-existing red test with its tracking issue instead of waving it off as "same on main." Before merging a PR, create a trial merge integrating the PR with current mainline, rerun, post the reviewed head commit SHA and results, and lock the merge head (e.g., `gh pr merge --match-head-commit`).
   - **Redacted replay for private inputs**: When others must reproduce a bug driven by private data, replace text, paths, accounts, credentials, and IDs while preserving event order, missing-vs-empty distinctions, and pairing relationships—read [Relationship-Preserving Redaction](references/replayable-events.md). Mark `publicly reproducible` only after the same redacted input fails on old and passes on candidate.

## Required Receipt

```text
Verdict | <Single-Session Review (Non-Blind) / Independent Blind Observation> | <Pass / Fix Impl / Fix Docs or Assertion / Remove / Adopt into Spec / Undetermined>: <one sentence>
Evidence | version=<candidate & base SHA>; run=<commands & final exit codes>; broken-by-hand=<revert or branch-disable result>; adjacent=<result>
Gaps | untested=<specific untested environments or "none">; pending-decision-from-<who>=<disputed item or "none">
```
