---
name: verify-change
description: Sign off routine code or config, reassess new evidence after conditional approval, and spot fake fixes, false greens from stubs or spec drift. Exercise real entries and distinguish routine review from high-risk blind observation. Not for scoping, wiring gates or merging specs.
---

# Record What Actually Happened Before Judging It

work-like-a-magpie · 0.11.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **Protect the original criterion.** Break the fix only in an isolated copy or worktree. MUST NOT weaken assertions. Fix the implementation to restore a commitment; obtain written approval to change it.
- **Choose roles first.** Routine review uses one session and non-blind receipt B. Escalate only for high risk, serious spec drift disputes or suspected confirmation bias, following [blind review §§1–3](references/blind-observer.md#1-coordinator-vs-observer-split). The observer follows only observer duties in §§1–2, returns A and stops. MUST NOT issue a verdict or report `Pass` as observer. Never disclose private text, paths or credentials.
- **Identify the delivery.** Supplemental evidence after conditional approval MUST return to the original reviewer or a fresh peer of equal standing. The candidate SHA MUST match the delivery. Later changes invalidate the evidence except a receipt-only commit.

## When to skip

For mechanically provable zero-semantic typo, link or formatting fixes, skip deliberate breakage. Still check links and rendering.

## Steps

1. **Set expectations.** As reviewer, pin the candidate SHA, real entry, baseline commitment and approved target. With OpenSpec, distinguish `specs/` from `changes/`. Do not take expectations from the same generator as the output. Before handling private samples read the [redaction rules](references/replayable-events.md#general-relationship-preserving-redaction-rules) and the verification standard that follows.
2. **Run and compare.** Exercise the trigger, adjacent behavior and failure at the real entry and read back as a consumer. Run any suggested command in a copy. Explain separately what changed from baseline and whether the target was met. For blind review, wait for sealed observations before comparing.
3. **Show the check catches the defect.** Choose by authority and existing evidence:
   - **Read-only**: inspect recorded evidence under [§4](references/blind-observer.md#4-read-only-reviewer-branch-no-write-permission) without editing. An unverified counterfactual caps the verdict at `Incomplete Evidence`.
   - **Test-First**: if the same reproduction failed for the right reason before the fix and now passes, no extra revert is required.
   - **Otherwise**: for a cache fix, follow the [cache check](references/cache-review.md#minimal-check-in-your-project). In the copy, revert the fix or disable the new code path. Confirm the same failure, restore and verify success. A config or CLI switch alone cannot prove a new feature. Build, startup and fixture failures do not count. If a stub stays green with the real path off, disqualify it, name the entry, expected failure and evidence owner. MUST NOT sign off.
4. **Handle risks and finish.** For disputes, retirement, suites or PRs, apply the relevant [§5 rules](references/blind-observer.md#5-verification-edge-details-preserved-rules). Run and record local suites. Trial-merge with mainline and rerun before merging a PR. For operations outside your authority, review existing evidence under §4 and report gaps.

## Receipt

### A. Blind Observer (Stop Immediately)
```text
Role | Independent Blind Observation (Observation Only — No Target Verdict)
Observed | candidate=<SHA>; entry=<cmd/exit>; behavior=<observed/inferred/untested>
Bounds | contamination=<step/"none">; untested=<gaps/"none">; disclosure=<level>
```

### B. Adjudication Receipt

Lead with **Single-Session Review (Non-Blind)** or **Sealed Blind**, then **Pass / Incomplete / Fix Impl / Fix Docs / Remove / Adopt / Undetermined** and the impact on users.

Give both comparisons, adjacent results and how the check proved effective. Disclose unverified or invalid probes, untested entries, evidence owners and pending decisions. For base, candidate and applicable trial SHAs, commands and exit codes, you MAY cite an accessible sanitized record of this run instead of copying it. The full receipt remains valid.
