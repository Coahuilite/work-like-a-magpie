---
name: scope-change
description: Turn user feedback, bug reports, feature proposals, external patches, or disputed PRs into an actionable, testable change scope by separating current commitments, task authorization, adjacent non-regression scenarios, and unresolved trade-offs. Works with native project contracts and OpenSpec. Do not use for writing implementation code, pure code-path tracing, or final verification sign-off.
---

# Turn a Wish for Improvement into a Decidable, Testable Change

## When to Skip

Skip standalone scoping when the report is an undisputed small bug inside an existing contract and already has a failing unit test reproducing it—fix and verify it directly.

## Authority & Stop Redlines (Check First)

- **Scope only—do not edit implementation code**: This skill delivers scoping conclusions, testable scenarios, and reviewable drafts; never edit implementation code while running this skill. If the task says read-only or scoping-only, deliver conclusions in the issue or reply without writing to repository files.
- **Apply source-based harm checks to external code (without assuming a repo closes PRs)**: For any code not authored internally by the project (external PRs, diffs or branches posted in issues, third-party scripts, or plugins), inspect the full diff or source before executing any of that code. Check for changes reaching past the stated goal into build/release scripts, new network destinations, credential/config files, new dependencies, or obfuscated payloads. Never run external code on a machine with real accounts or secrets before a maintainer clears it. For open-source close-unreviewed rules or contributor risk tiers, read [External Intake Triage](references/external-intake.md) only when handling external submissions.
- **Stop on six contract-changing categories without written approval**: Without an explicit written approval reference (issue ID, commit SHA, or active spec clause), stop immediately if the change alters **defaults, billing/cost, compatibility, success semantics, deletion behavior, or irreversible user migrations**. Present at most three options with their consequences for the maintainer to decide.
- **Set disclosure boundaries before sharing materials**: Before handing samples, logs, or screenshots to another session or audience, separate what may be publicly replayed (synthetic or redacted inputs), what belongs only in project Git, and what must stay on an authorized local machine. Sending private raw text to an external model counts as disclosure.

## Steps

1. **Read the report with three ground-truth rules**
   - **Read to the very last comment**: Check the entire issue or thread before scoping—hold off if the reporter or maintainer asked to pause, and inspect any existing patch or branch before proposing a rewrite.
   - **Lock onto the reporter's exact surface**: Pin the actual UI/CLI/TUI surface, OS, upstream version, and runtime state so you never dismiss a bug that only fails on that surface.
   - **Use the reporter's literal bytes**: Build reproduction inputs from the reporter's actual payload whenever possible; treat the reporter's guess about root cause or fix as a clue, not a verdict.

2. **Separate "current commitment" from "this task's authorization"**
   - On the target branch or commit, check the project's approval conventions and locate the authoritative source (subsystem contract, product spec, ADR, or approved issue), recording who approved it and which version it governs.
   - **OpenSpec compatibility**: Only when the target project already uses OpenSpec, read the requirement in `openspec/specs/<capability>/spec.md`, then check `openspec/changes/<id>/` for the proposal, spec delta, and approval record (`design` and `tasks` explain how to build, not whether it is approved). If the project does not use OpenSpec, follow its native records—never initialize OpenSpec or copy rules into a parallel spec.
   - Closed issues, current code behavior, and green tests do not themselves approve product trade-offs; important intent mentioned only in old chats must be listed for maintainer confirmation. If no clause exists and the maintainer explicitly asks for a draft, deliver a pending draft in the project's existing proposal carrier without writing it as an active commitment before approval.

3. **Write the scope as distinguishable, observable scenarios**
   - State each target behavior as `precondition -> user action -> previous expected result -> new expected result`.
   - Add at least one high-risk **adjacent invariant scenario** (who must continue getting the original result), explicit exclusions, and observable criteria (including required side effects, error messages, or consumer readback). Never substitute a proposed implementation algorithm for the expected outcome.

4. **Split mixed proposals and flag docs that will go stale**
   - If one proposal mixes straightforward work with items that change cost, billing, or system responsibility, read [Splitting a Mixed Proposal](references/split-a-proposal.md).
   - Mark each behavior separately as **approved to implement**, **exploration only (with boundaries)**, or **deferred pending decision by `<owner>`**. Identify which existing contracts, navigation docs, or verification guides will become stale; cite unchanged commitments without rewriting them.

## Required Receipt

Append this three-line receipt to the issue or reply (leave no field blank):

```text
Verdict | <Scoped & Ready / Split Partial Approval / Blocked Pending Decision>: <one-sentence core scope and exclusions>
Evidence | base=<branch or commit SHA>; authority=<spec clause or issue path>; adjacent-invariant=<scenario that must stay unchanged>
Gaps | disclosure=<public/git-only/local-only>; pending-decision-from-<who>=<concrete options or "none">
```
