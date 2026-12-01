---
name: trace-subsystem
description: Trace a real user action through routing state to the active implementation, sibling branches, downstream derived artifacts, and verification entry points when onboarding to a subsystem, suspecting the wrong code path, or debugging multi-state routing. Delivers bidirectional navigation or an interrupted handoff note. Do not use to override product scope decisions or perform final release sign-off.
---

# Find the Path This Request Actually Takes

## When to Skip

Skip full subsystem tracing for self-contained single-file logic with a single entry point and no migration states, routing branches, or cross-module derived artifacts.

## Authority & Stop Redlines (Check First)

- **Write navigation only when authorized**: Returning call chains and signposts in your reply never requires repo write permission (still subject to disclosure boundaries). Editing repository subsystem pages, module docs, or in-code signpost comments requires task authorization—**finding the path does not automatically grant write permission**. If the task specifies read-only or investigation-only, make zero repository edits.
- **Respect offline and command boundaries**: Before running any probe or verification command, confirm it is within task authorization and check whether the tool will auto-download dependencies or toolchains over the network. Out-of-bounds runs do not count as valid evidence.
- **Keep facts separate from inference**: Any hop seen only in source and not executed in the real host or target environment must be labeled `source-inferred`, never signed off as runtime-verified. Product trade-offs go to the maintainer, never decided by a call trace.

## Steps

1. **Prevent duplicate work and session collisions first**
   - Check recent mainline commits and read the target issue thread **to the very last comment** to see whether a fix, a contributor patch, or an active claim already exists.
   - In concurrent multi-session work, post a claim in the issue before editing. A claim with no commit or new finding for over a day is stale and may be taken over while noting the prior stopping point.

2. **Pin the starting point and follow the whole path hop by hop**
   - Fix the user action, exact version (branch or commit SHA), and any routing state (saved config, migration state, host selection).
   - Start from the repository's normal entry point (`AGENTS.md`, subsystem index, or module README), then trace from the actual triggering command, UI, or consumer: `registration -> dispatch -> active component -> side effects / persistence -> real consumer readback`. **A function with a matching name is only a candidate, never proof it ran.**
   - When old and new implementations coexist or only migrated users fail, read [Migration Ownership Tracing](references/migration-ownership.md). Label every hop with repo, version, relative path, symbol, and evidence tier (`observed-run`, `source-inferred`, or `unverified` with the exact gap).

3. **Run three anti-omission sweeps**
   - **Check every sibling**: Search for same-shape adapters, subcommands, guard branches, and user-facing error messages; mark each as needing sync or staying unchanged so you never fix only the single reported branch.
   - **Trace every downstream derivative**: List caches, persisted copies, generated indexes, test assertions, or responsive layout breakpoints built on the old meaning that must be re-derived or re-tested.
   - **Verify external facts at their source**: For third-party app formats, protocols, or vendor APIs, verify against that app's own matching-version source, binary, real response, or official docs rather than secondhand PR descriptions. When an external host or version cannot be tested, state `Not tried against <target>` explicitly.

4. **Leave bidirectional signposts and keep worktree isolation**
   - When authorized to update navigation, record in the existing owning page (or a small project's module README): `spec clause <-> subsystem (version, routing state) -> caller -> active component -> verification command and untested bounds`. Update in the same change when behavior, interfaces, or states change; skip doc edits for behavior-preserving internal refactors.
   - In old implementation files that newcomers frequently mis-edit, leave a short reverse signpost comment (when authorized) pointing to the active owner and owning doc.
   - During concurrent edits, use a dedicated `git worktree`, exclusive full log files (never truncate failure logs through a tail pipe that hides test names), and a dedicated commit-message file; never check out branches in, commit from, or clean another session's worktree.

5. **Branch by goal: interrupted handoff vs. cold-start evaluation**
   - **Normal interrupted investigation**: Post ruled-out hypotheses, counter-evidence, and the next discriminating check in the original issue; use [Seven-Line Interrupted Handoff](references/handoff.md) when a compact template helps.
   - **Independent cold-start evaluation**: Only when explicitly testing whether repository navigation lets an uninformed session take over alone, isolate answers using [Cold-Start Takeover Evaluation](references/cold-start-eval.md). Never skip existing issue clues during normal production work.

## Required Receipt

```text
Verdict | <Active Path Traced / Bidirectional Nav Updated / Blocked at Gap>: <active owner and key routing condition>
Evidence | version=<commit SHA>; path=<entry->dispatch->active-symbol->readback>; siblings-and-derivatives=<hits or "none">; run=<command and exit code or "source-inferred">
Gaps | untested-env=<e.g. Not tried against... or "none">; stopping-point-and-next=<concrete step or "none">
```
