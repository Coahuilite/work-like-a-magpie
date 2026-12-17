---
name: build-regression-gate
description: Build a regression gate or a pre-release leak check for reproducible failures, recurring regressions, repeatable false greens, missing probes or bypasses. Verify it with four runs. Not for scoping, starting a project without tests or reviewing specs.
---

# Stop the Next Regression, Not Just This One

work-like-a-magpie · 0.11.0

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Redlines

- **A fix does not authorize wiring.** In read-only mode deliver only the miss analysis and plan. Within write scope verify directly in an isolated copy. Making a check mandatory in a daily command or CI MUST have separate explicit approval.
- **Respect project boundaries.** For restrictions such as no new unit tests or locked workflows, deliver a plan or request an exemption. Changing remote branch protection or keys, or pushing, MUST have separate authorization.
- **Protect credentials and samples.** Ordinary gates, export checks and external code MUST NOT access real secrets or private samples. Never echo a matched secret.

## When to skip

You MAY skip mechanical gates for sporadic host glitches that resist reproduction or undecided product preferences.

## Steps

1. **Define what to catch.** Tie a reproducible failure or recurring gap to a commitment. Explain which constraint the bad input violates and which legal near-match MUST pass. Stabilize the reproduction first.
2. **Find an independent judge.** Reuse validators or read back the functional result as a consumer. MUST NOT generate expectations from the implementation under test. Derive allowlists from source and fail on stale derived indexes. For derived artifacts, cross-project claims or private checks, read [additional rules](references/where-the-check-runs.md#additional-gate--outlet-discipline-preserved-rules).
3. **Locate the daily entry.** Read [how to pick the wiring point](references/where-the-check-runs.md#how-to-pick-the-wiring-point-in-your-project). Trace command and CI filters and exit propagation. Move late checks earlier. For commit checks read the commit-message section there. For repeated stub false greens read the permanent probe section and use a minimal real or headless probe crossing the affected boundary.
4. **Verify within authority.** In read-only mode give the obligation, miss point, wiring plan, cost and blind spots. When authorized to implement, run four comparisons through the real entry in an isolated copy:
   - A valid input passes.
   - The bad input fails with a nonzero exit and names the target defect.
   - With the guard temporarily disabled, the bad input passes. For twin local guards, identify the first outer guard that intercepted it.
   - Restore the guard. Run any suggested repair command verbatim at the original failure site. Otherwise apply the standard fix and mark `no hint`. Read back the recovery as a consumer.
5. **When outbound content, audience or channel changes**, follow the [outlet rules](references/where-the-check-runs.md#additional-gate--outlet-discipline-preserved-rules). Inventory every outlet, including diffs, PRs, logs, archives, audio and video. With implementation approval, use a synthetic secret in a temp directory: require a nonzero exit, abort and no echo, then verify recovery on the same fixture. List uncovered outlets.

## Receipt

Lead with what the gate catches and where. Claim only the observed layer: **Read-Only / Local Gate / CI Verified / CI & Protection**. Give the commitment source, command or workflow, cost, blind spots and retirement condition.

For implementation, report the four exit codes and consumer readback. You MAY cite accessible sanitized records from that version. Never invent results for read-only work or omit gaps. The full receipt remains valid.
