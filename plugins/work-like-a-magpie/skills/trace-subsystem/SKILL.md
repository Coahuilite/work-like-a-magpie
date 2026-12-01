---
name: trace-subsystem
description: Trace a real user action through routing state to the active implementation, sibling branches, downstream derived artifacts, and verification entry points when onboarding to a subsystem, suspecting the wrong code path, or debugging multi-state routing. Delivers bidirectional navigation or an interrupted handoff note. Do not use to override product scope decisions or perform final release sign-off.
---

# Find the Path This Request Actually Takes

Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.

## Authority & Stop Redlines (Check First)

- **Write navigation or external comments only when authorized**: Returning call chains and signposts in your reply requires no repo write permission (still subject to disclosure boundaries). Editing repository subsystem pages, module docs, or in-code signpost comments—and posting claims or handoffs to external issues/PRs—requires explicit task authorization; **finding the path does NOT grant write permission**. If the task is read-only or investigation-only, make zero repository edits and zero external writes.
- **Respect offline and command boundaries**: Before running any probe or verification command, confirm it is within task authorization and check whether the tool auto-downloads dependencies or toolchains over the network. Out-of-bounds runs MUST NOT count as valid evidence.
- **Keep facts separate from inference**: Label every hop seen only in source and not executed in the real host or target environment `source-inferred`; you MUST NOT sign it off as runtime-verified. Product trade-offs go to the maintainer and MUST NOT be decided by a call trace.

## When to Skip

You MAY skip full subsystem tracing for self-contained single-file logic with a single entry point and no migration states, routing branches, or cross-module derived artifacts.

## Steps

1. **Select the isolation mode FIRST (before reading history or comments)**
   - **Independent cold-start evaluation**: Only when explicitly testing whether repository navigation lets an uninformed session take over alone, stop here BEFORE reading mainline commits, issue threads, or prior notes, and follow [Cold-Start Takeover Evaluation](references/cold-start-eval.md) in an isolated pre-fix checkout.
   - **Normal production tracing (default)**: Check recent mainline commits and read the target issue thread **to the very last comment** to see whether a fix, a contributor patch, or an active claim already exists. Do NOT skip existing issue clues during normal production work.
   - **Concurrent claims**: When authorized for multi-session work and external issue writes, post a claim before editing. Before taking over a claim with no commit or new finding for over a day, verify the prior owner has no active long-running job, then record the prior stopping point on takeover.

2. **Pin the starting point and follow the whole path hop by hop**
   - Fix the user action, exact version (branch, commit SHA, or artifact version), and any routing state (saved config, migration state, host selection).
   - Start from the repository's normal entry point (`AGENTS.md`, subsystem index, or module README), then trace from the actual triggering command, UI, or consumer: `registration -> dispatch -> active component -> side effects / persistence -> real consumer readback`. **A function with a matching name is only a candidate, never proof it ran.**
   - When legacy and new implementations coexist or only migrated users fail, read [Migration Ownership Tracing](references/migration-ownership.md). Label every hop with repo, version, relative path, symbol, and evidence tier (`observed-run`, `source-inferred`, or `unverified` with the exact gap). Preserve many-to-many routing branches rather than collapsing them into one linear chain.

3. **Run three anti-omission sweeps**
   - **Check every sibling**: Search for same-shape adapters, subcommands, guard branches, and user-facing error messages; mark each as needing sync or staying unchanged so you never fix only the single reported branch.
   - **Trace every downstream derivative**: List caches, persisted copies, generated indexes, test assertions, or responsive layout breakpoints built on the old meaning that MUST be re-derived or re-tested.
   - **Verify external facts at their source**: For third-party app formats, protocols, or vendor APIs, verify against that app's own matching-version source, binary, real response, or official docs rather than secondhand PR descriptions. When an external host or version cannot be tested, state `Not tried against <target>` explicitly.

4. **Leave bidirectional signposts and keep worktree isolation**
   - When authorized to update navigation, record in the existing owning page (or a small project's module README): `spec clause(s) <-> subsystem (version, routing state) -> caller(s) -> active component(s) -> verification command and untested bounds` (preserving many-to-many links). When authorized to run verification, execute at least one check from the real entry point. Update in the same change when behavior, interfaces, or states change; leave docs untouched for behavior-preserving internal refactors.
   - When authorized to edit code, leave a short reverse signpost comment in legacy implementation files that newcomers frequently mis-edit, pointing to the active owner and owning doc.
   - During concurrent edits, use a dedicated `git worktree`, exclusive full logs (MUST NOT truncate failure logs through a tail pipe that hides test names), and a dedicated commit-message file; MUST NOT check out branches in, commit from, or clean another session's worktree.

5. **Deliver an interrupted handoff when work stops early**
   - When a normal investigation pauses before resolution, record ruled-out hypotheses, counter-evidence, and the next discriminating check in your reply (or the original issue when external writes are authorized). When handing off across sessions, read [Seven-Line Interrupted Handoff](references/handoff.md) and complete the sender lines.

## Required Receipt

```text
Verdict | <Active Path Traced / Bidirectional Nav Updated / Blocked at Gap>: <active owner and key routing condition>
Evidence | version=<commit SHA or artifact version>; paths=<entry->dispatch->active-symbol->readback (list all branches)>; siblings-and-derivatives=<hits or "none">; run=<command and exit code or "source-inferred">
Gaps | untested-env=<e.g. Not tried against... or "none">; stopping-point-and-next=<concrete step or "none">
```
