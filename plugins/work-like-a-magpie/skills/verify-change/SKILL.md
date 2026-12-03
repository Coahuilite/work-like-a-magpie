---
name: verify-change
description: Sign off a routine code or configuration change, re-adjudicate, as the original or an equal-standing fresh reviewer, evidence supplemented after a conditional approval, catch fake fixes, or adjudicate spec drift by running real entry points, comparing observed behavior against both baseline and approved target, and proving tests fail when broken on purpose. Escalates to an independent blind observer on high-risk changes, serious spec-drift disputes, or suspected confirmation bias. Do not use for upfront scope triage, building long-term CI gates, or running an end-to-end spec-delta merge gate that reconciles sealed ΔSpec against blind ΔObs before archiving an authoritative spec.
---

# Record What Actually Happened Before Deciding Whether It Is Right

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Authority & Stop Redlines (Check First)

- **Keep the primary working tree clean**: Run every break-on-purpose check, fix-revert test, or fault injection inside a **discardable isolated copy** or dedicated worktree. You MUST NOT mutate the main working tree or clean another session's workspace.
- **Never weaken assertions or silently rewrite specs**: When an actual run fails, you MUST NOT edit the assertion or fall back to checking "file exists" just to make it pass. When runtime behavior conflicts with an active spec, fix the implementation to restore the commitment; changing the spec to bless current behavior requires written maintainer approval.
- **Enforce disclosure boundaries from the first return**: You MUST NOT send raw logs, assertion diffs, **passing stdout, or exported samples** containing private text, credentials, or local paths to an unauthorized audience; deliver only redacted/synthetic replay inputs and safe observation summaries.
- **Separate single-session non-blind review from sealed blind observation**: Routine single-session verification without a separate sealed observer MUST use the Adjudication Receipt with `Single-Session Review (Non-Blind)`. Only on a **high-risk change, serious spec-drift dispute, or suspected confirmation bias**, launch a separate history-free observer using [Two-Session Blind Observer Protocol](references/blind-observer.md). If you are the delegated blind observer, follow that reference directly, return ONLY the Blind Observer Receipt below, and stop—you MUST NOT emit `Pass`, target dispositions, or base SHA comparisons.
- **Conditional approvals: return supplemented evidence to the original or an equal-standing reviewer**: When another reviewer (a human or a separate session) issues a verdict that carries a condition (e.g., "evidence not closed" or "passes once X is added"), the supplemented evidence MUST go back to that reviewer or a fresh reviewer of equal standing for re-adjudication; whoever supplied the evidence MUST NOT accept it themselves and move on. The `candidate` in the final Adjudication Receipt MUST equal the commit about to be delivered (merged, pushed, or released); any later commit on the candidate that changes the verified content (excluding a commit that only records the receipt itself) voids the receipt and MUST be re-verified; record trial-merge commits separately under Step 4. Repositories with gates MAY mechanically check that the final receipt's commit matches the commit being delivered (wiring it requires separate gate-wiring authorization).

## When to Skip

You MAY skip break-on-purpose verification for pure copy edits that alter no program behavior, interface contract, or verification command—verify links and rendering instead.

## Steps

1. **Pin the comparison target and authoritative baseline**
   - Fix the candidate commit/version, affected users, real entry point, and task permissions.
   - List the **baseline commitments** and the **approved target** separately (native project contracts, ADRs, or approved issues; if the project uses OpenSpec, separate main spec requirements from approved change deltas; unapproved drafts count only as candidates).

2. **Observe real execution first, then compare twice**
   - Exercise real entry points, full call paths, and real consumer readback across triggering cases, valid non-triggering adjacent cases, and failure paths. Describe in your own words what the candidate actually did, separating `observed-run`, `source-inferred`, and `untested` (expected output computed by the same generator is NOT an independent oracle).
   - Compare every observation against both **baseline** and **approved target** at the same version, state, and input, recording `vs-baseline` (`match / intended-diff / regression / undetermined`) and `vs-target` (`match / miss / undetermined`). When an old handoff contradicts the active spec while runtime obeys the spec, report stale docs rather than implementation drift; mark `undetermined` when conditions are not comparable or authorities conflict.
   - When an error message suggests a recovery command, reproduce the missing condition in an authorized isolated copy, run the exact suggested command, and read back the result from the real consumer—exit code `0` alone is NOT proof.
   - When all checks match the approved target and adjacent invariants hold, assign `Pass` (subject to the counterfactual cap in Step 3); when non-comparable or conflicting, assign `Undetermined`; otherwise assign one of four corrective dispositions:

| Disposition | Required evidence and owner |
|---|---|
| Fix implementation | Active approved requirement is clear and the real entry violates it under identical conditions. Fix when authorized and record old-red, new-green, and adjacent outcomes. |
| Fix wording, navigation, or assertion | A higher-authority accepted ruling or consumer contract supports the observed behavior. Pinpoint the stale secondary material without changing commitments under the guise of an erratum. |
| Remove | Name the retiring clause, behavior, or test and verify decision, target version, affected consumers, legacy data, and fallback path; MUST defer removal if compatibility evidence or authorization is missing. |
| Adopt into spec | Record useful or relied-upon undocumented behavior as observation first; update specs, navigation, and tests only after the owner approves adoption. |

3. **Break it on purpose (and enforce the verdict cap)**
   - **Fixing existing behavior**: In a discardable copy with identical starting state, input, and original assertion, run **old-red -> candidate-green -> revert-only-the-fix-red -> restore-green** (compile errors, startup crashes, fixture failures, or skips do NOT count; MUST NOT swap in a weaker assertion on revert). Check a valid adjacent path too: when the fix risks adding everyday read or cache overhead, read [Why a Passing Fix Was Still Rejected](references/cache-review.md).
   - **New feature (no legacy entry)**: Run both a triggering input and a valid non-triggering adjacent input. In an authorized isolated copy, **disable the newly added code branch** (not merely toggling a CLI or config flag) to verify the triggering case fails for missing the promised outcome while the adjacent case stays intact, then restore and rerun; record `N/A` for legacy entry.
   - **Verdict cap**: Whenever required counterfactual steps remain untested (whether modifying a copy is unauthorized or the run was not completed) or only investigation was performed, you MUST NOT emit `Pass`—cap the verdict at `Partial (Counterfactual Untested)` or `Investigation Only`.

4. **Enforce completed runs, trial-merge pinning, and safe private-input replay**
   - **Finish before recording; one full suite per machine**: Run only one full test suite at a time on a machine and MUST NOT report `running`, `queued`, or `canceled` counts as passing. Name every pre-existing red test with its tracking issue instead of waving it off as "same on main." Before merging a PR, create a trial merge in a test checkout integrating the PR with current mainline and rerun; when authorized to post external comments and merge, post the reviewed PR head SHA, trial-merged mainline SHA, and results in the PR and lock the merge head (e.g., `gh pr merge --match-head-commit`).
   - **Redacted replay for private inputs**: When others must reproduce a bug driven by private data, replace text, paths, accounts, credentials, and IDs while preserving event order, missing-vs-empty distinctions, and pairing relationships—read [Relationship-Preserving Redaction](references/replayable-events.md). Mark `publicly reproducible` only after the same disclosable redacted input fails on old and passes on candidate (reproducibility does NOT by itself authorize public disclosure).

## Required Receipts (Use the One Matching Your Role)

### A. Blind Observer Observation Receipt (Observer Only — MUST Stop After This)

```text
Role | Independent Blind Observation (Observation Only — No Target Verdict)
Observed | candidate=<commit SHA or artifact version>; env=<env>; entries=<commands & final exit codes>; behaviors=<actual outputs & side effects; observed-run / source-inferred / untested>
Bounds | contamination=<step & clue or "none">; untested=<specific untested environments or "none">; disclosure=<redacted/local-only bounds>
```

### B. Adjudication Receipt (Single-Session Review or Coordinator Unsealing Blind Observation)

```text
Verdict | <Single-Session Review (Non-Blind) / Adjudicated from Sealed Blind Observation> | <Pass / Partial (Counterfactual Untested) / Investigation Only / Fix Impl / Fix Docs or Assertion / Remove / Adopt into Spec / Undetermined>: <one sentence>
Evidence | candidate=<PR head or candidate SHA>; base=<base SHA>; trial-merge=<merged mainline SHA or "N/A">; vs-baseline=<match/intended-diff/regression/undetermined>; vs-target=<match/miss/undetermined>; run=<commands & final exit codes>; broken-by-hand=<revert or branch-disable result or "untested">; adjacent=<result>
Gaps | untested=<specific untested environments or "none">; pending-decision-from-<who>=<disputed item or "none">
```
