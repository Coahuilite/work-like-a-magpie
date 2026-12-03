---
name: scope-change
description: Turn user feedback, bug reports, feature proposals, external patches, or disputed PRs into an actionable, testable change scope by separating current commitments, task authorization, adjacent non-regression scenarios, and unresolved trade-offs. Works with native project contracts and OpenSpec. Do not use for writing implementation code, pure code-path tracing, final verification sign-off, or end-to-end spec-delta merge gating.
---

# Turn a Wish for Improvement into a Decidable, Testable Change

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Authority & Stop Redlines (Check First)

- **Scope only—MUST NOT edit implementation code**: This skill delivers scoping conclusions, testable scenarios, and reviewable drafts. You MUST NOT edit implementation code while running this skill. If the task is read-only or scoping-only, deliver conclusions in the issue or reply and MUST NOT write to repository files.
- **Apply source-based harm checks to external code (without assuming a repo closes PRs)**: For any code not authored internally by the project (external PRs, diffs or branches posted in issues, third-party scripts, or plugins), inspect the full diff or source before executing any of that code. Check for changes reaching past the stated goal into build/release scripts, new network destinations, credential/config files, unapproved new dependencies, or opaque/encoded payloads. You MUST NOT run external code on a machine with real accounts, live configs, or secrets before a maintainer grants explicit execution clearance; clearance to continue code review does NOT authorize running untrusted code with real credentials. When handling external submissions, read [External Intake Triage](references/external-intake.md).
- **Stop on six contract-changing categories without written approval**: Without an explicit written approval reference (issue ID, commit SHA, or active spec clause), you MUST stop on any behavior that alters **defaults, billing/cost, compatibility, success semantics, deletion behavior, or irreversible user migrations**, and present at most three options with their consequences for the maintainer to decide. In a mixed proposal, you MUST halt the unapproved behaviors while you MAY split out separately approved, independently deliverable items.
- **Set disclosure boundaries before sharing materials**: Before handing samples, logs, or screenshots to another session or audience, separate what MAY be publicly replayed (synthetic or redacted inputs), what belongs only in project Git, and what MUST stay on an authorized local machine. Sending private raw text to an external model counts as disclosure. When required evidence is private and cannot leave the machine, name the local authorized observer and permitted summary scope in the receipt.

## When to Skip

Only when you already hold write authorization for the task AND the report is an undisputed small bug inside an existing contract with a direct failing unit test reproducing it, you MAY skip standalone scoping and fix and verify it directly. If the task is read-only or scoping-only, you MUST NOT edit code even when a failing unit test exists.

## Steps

1. **Read the report with three ground-truth rules**
   - **Read to the very last comment**: Read the entire issue or thread before scoping. Stop if the reporter or maintainer asked to pause, and inspect any existing patch or branch before proposing a rewrite.
   - **Lock onto the reporter's exact surface**: Pin the actual GUI/TUI/CLI surface, OS, upstream version, and runtime state so you never dismiss a bug that only fails on that surface.
   - **Use the reporter's literal bytes**: When the reporter supplies a raw payload, build reproduction inputs from those exact bytes; otherwise record the missing input gap. Treat the reporter's guess about root cause or fix as a clue, not a verdict.

2. **Separate "current commitment" from "this task's authorization"**
   - On the target branch or commit, check the project's approval conventions and locate the authoritative source (subsystem contract, product spec, ADR, or approved issue), recording who approved it and which version it governs. When two accepted sources conflict, resolve by the project's stated precedence first; if no precedence exists or conflict remains, stop for maintainer ruling.
   - **OpenSpec compatibility**: Only when the target project already uses OpenSpec, read the requirement in `openspec/specs/<capability>/spec.md`, then check `openspec/changes/<id>/` for the proposal, spec delta, and approval record (`design` and `tasks` explain how to build, not whether it is approved). When the project does not use OpenSpec, follow its native records—MUST NOT initialize OpenSpec or copy rules into a parallel spec.
   - Closed issues, current code behavior, and green tests do NOT approve product trade-offs; list important intent mentioned only in old chats for maintainer confirmation. When no clause exists and the maintainer explicitly requests a draft, deliver a pending draft in the project's existing proposal carrier and MUST NOT write it as an active commitment before approval.

3. **Write the scope as distinguishable, observable scenarios**
   - State each target behavior as `precondition -> user action -> previous expected result -> new expected result`.
   - Add at least one high-risk **adjacent invariant scenario** (who MUST continue getting the original result), explicit exclusions, and observable criteria (including required side effects, error messages, or consumer readback). MUST NOT substitute a proposed implementation algorithm for the expected outcome.

4. **Split mixed proposals and flag docs that will go stale**
   - When one proposal mixes straightforward work with items that change billing/cost or system responsibility, read [Splitting a Mixed Proposal](references/split-a-proposal.md).
   - Mark each behavior separately as **approved to implement**, **exploration only (with boundaries)**, or **deferred pending decision by `<owner>`**. Identify which existing contracts, navigation docs, or verification guides will become stale; cite unchanged commitments without rewriting them.
   - Mark for each behavior whether it amends an authoritative spec or the current contract: implementation of an amending behavior MUST NOT start until the approved delta, itemized by behavior, has been sealed outside the repository together with its baseline version and sealing timestamp; this skill only marks the behavior and states this prerequisite in the receipt, does not proceed into implementation itself, and read-only or scoping-only tasks do not write the sealed file. A non-amending behavior is implemented under the current contract.

## Required Receipt

Append this three-line receipt to the issue or reply (leave no field blank):

```text
Verdict | <Scoped & Ready / Split Partial Approval / Blocked Pending Decision>: <one-sentence core scope and exclusions>
Evidence | base=<branch or commit SHA>; active-clause=<spec clause or "none">; written-approval=<issue/SHA/ruling or "none">; adjacent-invariant=<scenario that must stay unchanged>; spec-amendment=<yes/no per behavior; any "yes" means seal the delta before implementation starts>
Gaps | disclosure=<public/git-only/local-only>; local-observer=<authorized owner & summary scope or "N/A">; pending-decision-from-<who>=<concrete options or "none">
```
