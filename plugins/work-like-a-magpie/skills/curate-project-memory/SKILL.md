---
name: curate-project-memory
description: Prepare, split, and author structured Git commit messages, or check the applicability conditions of the project's existing lessons (e.g., LESSONS.md) before implementing, committing, pushing, releasing, or closing out a handoff; also use to trace past decisions, correct stale handoffs, decide which docs must update alongside a change, or distill incidents into lasting lessons and standards. Covers pre-action lesson matching, single-source-of-truth lookup, commit splitting and message hygiene, event-driven memory hygiene, and pre-commit diff audits. Do not use for upfront scope triage, break-on-purpose verification, sealing a spec delta before amending an authoritative spec, or running an end-to-end blind spec-delta merge gate.
---

# Make the Next Clean Checkout Answer "Why"

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Authority & Stop Redlines (Check First)

- **Separate file edits, local commits, gate wiring, and remote pushes**: Read-only tasks MUST deliver suggested text and target paths only. Within task authorization, you MAY update owning docs, record lessons, and commit locally, but **wiring mechanical gates, running `git push`, and archiving authoritative specs each require separate explicit authorization**.
- **Unruled feedback stays out of long-term rules regardless of count**: Whether the same feedback appears once or many times, keep it in the issue or open tracker until a maintainer makes a written ruling—you MUST NOT turn unruled requests into lessons or long-term standards, nor relabel an unruled feature request as an "incident".
- **Repeated incidents never auto-authorize contract changes**: Recurring failures can only strengthen protection for **existing commitments**. Any proposal to change **defaults, billing/cost, compatibility, success semantics, deletion behavior, or irreversible user migrations** requires fresh written maintainer approval no matter how often it recurs; when unsure which category applies, read [From Postmortems to Rules](references/decisions-and-history.md#from-postmortems-to-rules).
- **Never bundle unrelated changes or revert others' work silently**: Inspect the actual diff and untracked files before committing or handing off. If you spot bundled fixes, accidentally dropped tests from prior commits, or unplanned default changes, stop immediately and report the exact diff to the owner—you MUST NOT claim it as your change or revert it unilaterally.
- **Keep commits atomic and explicit; never bundle or fabricate**: You MUST NOT bundle distinct change categories (e.g., mechanical renames/moves, behavior changes or legacy removals, gate/script fixes, doc/lesson updates) into one vague commit; when compilation or tight coupling truly requires an atomic commit, you MUST explain why it cannot be split in the commit body. You MUST NOT use vague subjects (e.g., `update files`, `fix issues`), silently omit required body sections, or fabricate unexecuted verification commands or results.

## When to Skip

You MAY skip memory curation for pure scratch explorations that will not enter Git, issues, or project documentation.

## Steps

1. **Locate the single source of truth by question (no parallel checklists)**
   Pin the target branch or commit first (without Git history, use locatable project rulings or artifact versions and note what cannot be reconstructed). You MUST NOT force a project to initialize new folders or external memory services:

| Question the next session must answer | Best home |
|---|---|
| What does this version promise? | Active spec, subsystem contract, or approved issue for that version (if using OpenSpec, requirements and approved deltas). Top-level entries (e.g., `AGENTS.md` or README) link there without copying rules. |
| What does this version actually do? | Active code path and actual run records at that commit; keep both evidences if runtime diverges from the spec. |
| Who is working on it and how far along? | Original issue thread or project tracker; mark `unknown` if absent—neither the approver nor the last committer is automatically the active owner. |
| Why was this decided? | Linked issue, PR, and Git commit body (a commit existing does not mean a release shipped). |
| When should future work watch out or obey a rule? | The project's existing lessons file (e.g., `LESSONS.md`). When none exists yet, keep it in the issue or existing standards doc; creating a new lessons file requires authorization. |

   Personal memory, old chats, and historical summaries are search clues only. When they conflict with current project files, name the exact obsolete claim and cite the active clause and version.

   **Match lessons before acting**: Before entering implementation, commit, push, release, or handoff closeout, open the project's existing lessons file and compare each lesson's applicability condition against this action one by one; you MUST follow every matched lesson and record the matched entries in the receipt's `lessons-matched` field, or write `none-matched` (or `no-lessons-file` when the target repository has none; write `N/A` when this run only traces history or otherwise takes no action). You MUST NOT substitute a blanket "already read" claim for the item-by-item comparison.

2. **Decide whether documentation updates with this change**
   - When responsibilities, interfaces, state transitions, compatibility, failure semantics, or verification entry points change, update the owning file in the **same change**.
   - For pure internal refactors, or fixes restoring an already-documented commitment with unchanged external contracts and verification entry points, leave docs untouched (`no-doc-change`).
   - Keep active rules in owning files and historical rationale in Git; when code comments have grown into a changelog, read [Current Rationale vs. Past Decisions](references/decisions-and-history.md#current-rationale-vs-past-decisions).

3. **Run event-driven memory hygiene (tied to commits, not calendars)**
   - **Commit body as permanent memory**: Keep one commit to one goal; read [Commit Splitting and Bad-vs-Good Examples](references/commit-hygiene.md#when-splitting-is-mandatory) for split criteria and examples. When the target repository defines its own commit format, follow that format first while still preserving all four traceability facts; otherwise use `<type>(<scope>): <concise summary>` (with `!` for breaking changes), match the target repository's existing commit history language by default, and keep four fixed body sections (write `none` explicitly when empty; never drop a section silently):
     - `Trigger`: issue, ruling, or reporter;
     - `Rationale`: before -> after behavior, key trade-offs, and why an atomic commit could not be split when applicable;
     - `Verification`: exact commands run, exit codes, and key outcomes (including break-on-purpose and restore results, or note if omitted);
     - `Untested`: uncovered environments, scenarios, or residual risks.
     When squashing, merging, or amending, rewrite the body to reflect what was actually tested rather than inheriting prior commit noise.
   - **Record lessons and shrink upon promotion**: For confirmed rework, overreach, fake-green, or missed-check incidents that violated an existing approved commitment, append a concise entry to the project's existing lessons file in the fixing commit (recording applicability, prior incident SHA or issue/PR reference—since a commit cannot embed its own final hash while being authored—and a `Seen` counter). When the same failure mode recurs across multiple distinct commit days and protects an existing commitment, promote the rule into the owning standard in the same commit (if wiring a mechanical gate is needed, do so ONLY with separate gate-wiring authorization while respecting target repo test/CI restrictions—otherwise record it as a pending gate item), and shrink or retire the old lesson while **retaining its provenance pointer** (original commit SHA or artifact ruling + new home) so old and new rules never conflict.

4. **Audit tree integrity, classify evidence, and include a self-contained handoff slot**
   - Inspect `git diff --cached` and `git status --porcelain=v1 --untracked-files=all` before committing; after committing, inspect `git diff <base>..HEAD` (not `--stat` alone), `git merge-base --is-ancestor <base> HEAD`, and untracked status to prove the tree equals the current target base branch (e.g., `origin/main`) plus only your change.
   - Walk the decision chain `clause -> ruling -> incident/commit diff -> verification receipt` and verify key files at relative paths in a clean checkout.
   - Classify evidence by disclosure tier: required takeover evidence and old-red/new-green redacted samples go into Git; raw private text, account folders, per-user details, and redaction maps MUST stay on the authorized local machine (when required evidence is private, record its authorized owner and local acquisition procedure without exposing private absolute paths). For local-only private measurements that cannot be independently recomputed, read [Private Measurements That Can Only Be Audited](references/decisions-and-history.md#private-measurements-that-can-only-be-audited).
   - When handing off unfinished work, append five compact sender fields in your reply or issue: target & base SHA (or artifact version) / landed edits & runs / unstaged edits, untracked files, or local clues / docs or gates pending sync / next step & open decisions. Mark these explicitly as `handoff-sent`—the receiving session MUST independently verify and record what it actually read and ran (`received/used`).

## Required Receipt

```text
Verdict | <Docs & Memory Synced / Promoted & Shrunk Old Lesson / Text-Only Proposal>: <one sentence>
Evidence | base-and-diff=<commit SHA, diff range, or artifact version>; decision-chain=<clause->ruling->commit>; hygiene=<added/promoted/shrunk/retired-with-pointer/no-doc-change>; lessons-matched=<matched entries / none-matched / no-lessons-file / N/A (no action taken this time)>
Gaps | local-only=<items & authorized acquisition procedure or "none">; pending-auth-or-decision-from-<who>=<e.g. gate-wiring/push/new-file/contract-change or "none">
```
