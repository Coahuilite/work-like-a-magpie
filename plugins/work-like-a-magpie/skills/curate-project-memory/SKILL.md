---
name: curate-project-memory
description: Trace past decisions, correct stale handoffs, decide which docs must update alongside a change, or distill incidents into lasting lessons, standards, and structured commit records. Covers single-source-of-truth lookup, event-driven memory hygiene, and pre-commit diff audits. Do not use for upfront scope triage or break-on-purpose verification.
---

# Make the Next Clean Checkout Answer "Why"

## When to Skip

Skip memory curation for pure scratch explorations that will not enter Git, issues, or project documentation.

## Authority & Stop Redlines (Check First)

- **Separate file edits, local commits, and remote pushes**: Read-only tasks deliver suggested text and target paths only. Within task authorization, you may update owning docs, record lessons, and commit locally, but **`git push` and spec archiving require separate explicit authorization**.
- **Unruled feedback stays out of long-term rules regardless of count**: Whether the same feedback appears once or many times, keep it in the issue or open tracker until a maintainer makes a written ruling—never turn unruled requests into lessons or long-term standards.
- **Repeated incidents never auto-authorize contract changes**: Recurring failures can only strengthen protection for **existing commitments**. Any proposal to change **defaults, billing/cost, compatibility, success semantics, deletion behavior, or irreversible user migrations** requires fresh written maintainer approval no matter how often it recurs; if unsure which category applies, read [From Postmortems to Rules](references/decisions-and-history.md#from-postmortems-to-rules).
- **Never bundle unrelated changes or revert others' work silently**: Inspect the actual diff before committing or handing off. If you spot bundled fixes, accidentally dropped tests from prior commits, or unplanned default changes, stop and report the exact diff to the owner—neither claim it as your change nor revert it unilaterally.

## Steps

1. **Locate the single source of truth by question (no parallel checklists)**
   Pin the target branch or commit first (without Git history, use locatable project rulings or artifacts and note what cannot be reconstructed). Never force a project to initialize new folders or external memory services:

| Question the next session must answer | Best home |
|---|---|
| What does this version promise? | Active spec, subsystem contract, or approved issue for that version (if using OpenSpec, requirements and approved deltas). Top-level entries (e.g., `AGENTS.md` or README) link there without copying rules. |
| What does this version actually do? | Active code path and actual run records at that commit; keep both evidences if runtime diverges from the spec. |
| Who is working on it and how far along? | Original issue thread or project tracker; mark `unknown` if absent—neither the approver nor the last committer is automatically the active owner. |
| Why was this decided? | Linked issue, PR, and Git commit body (a commit existing does not mean a release shipped). |
| When should future work watch out or obey a rule? | The project's existing lessons file (e.g., `LESSONS.md`). If none exists yet, keep it in the issue or existing standards doc; creating a new lessons file requires authorization. |

   Personal memory, old chats, and historical summaries are search clues only. When they conflict with current project files, name the exact obsolete claim and cite the active clause and version.

2. **Decide whether documentation updates with this change**
   - When responsibilities, interfaces, state transitions, compatibility, failure semantics, or verification entry points change, update the owning file in the **same change**.
   - For pure internal refactors, or fixes restoring an already-documented commitment with unchanged external contracts and verification entry points, leave docs untouched.
   - Keep active rules in owning files and historical rationale in Git; if code comments have grown into a changelog, read [Current Rationale vs. Past Decisions](references/decisions-and-history.md#current-rationale-vs-past-decisions).

3. **Run event-driven memory hygiene (tied to commits, not calendars)**
   - **Commit body as permanent memory**: Keep one commit to one goal with four fields—trigger source, change & trade-off rationale, commands run & break-on-purpose results, and untested scope. When squashing or merging, write a clean record of what was actually tested rather than inheriting hundreds of lines of prior commit noise.
   - **Record lessons and shrink upon promotion**: For rework, overreach, fake-green, or missed-check incidents, append a concise entry to the project's existing lessons file in the fixing commit (with applicability, commit SHA, and a `Seen` counter). When the same failure recurs across multiple distinct commit days and protects an existing commitment, promote the rule into the owning standard or mechanical gate in the same commit, and shrink the old lesson to a one-line pointer (retaining commit SHAs and the new home) or retire it so old and new rules never conflict.

4. **Audit tree integrity, classify evidence, and include a self-contained handoff slot**
   - Inspect `git diff --cached` before committing and `git show --stat HEAD` plus actual base ancestry after committing to verify the tree equals the current target base branch (e.g., `origin/main`) plus only your change (preventing stale worktrees from wiping prior merged work).
   - Walk the decision chain `clause -> ruling -> incident/commit diff -> verification receipt` and verify key files at relative paths in a clean checkout.
   - Classify evidence by disclosure tier: required takeover evidence and old-red/new-green redacted samples go into Git; raw private text, account folders, per-user details, and redaction maps stay strictly on the authorized local machine. For local-only private measurements that cannot be independently recomputed, read [Private Measurements That Can Only Be Audited](references/decisions-and-history.md#private-measurements-that-can-only-be-audited).
   - When handing off unfinished work, append five compact fields directly in your reply or issue (no external template required): target & base SHA / landed edits & runs / unstaged edits or local clues / docs or gates pending sync / next step & open decisions.

## Required Receipt

```text
Verdict | <Docs & Memory Synced / Promoted & Shrunk Old Lesson / Text-Only Proposal>: <one sentence>
Evidence | base-and-diff=<commit SHA or diff range>; decision-chain=<clause->ruling->commit>; hygiene=<added/promoted/shrunk/no-doc-change>
Gaps | local-only=<items or "none">; pending-auth-or-decision-from-<who>=<e.g. push/new-file/contract-change or "none">
```
