# Work like a Magpie

[![Version](https://img.shields.io/badge/version-0.11.0-blue.svg)](plugins/work-like-a-magpie/plugin.json)
[![Agent Plugins](https://img.shields.io/badge/Agent_Plugins-1.0.0-0A7EA4.svg)](https://agent-plugins.org/specification)
[![Agent Skills](https://img.shields.io/badge/Agent_Skills-6_Standalone-2E8B57.svg)](https://agentskills.io/specification)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B_Zero--Dep-339933.svg)](acceptance/check-format.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**English** · [中文说明 (README.zh-CN.md)](README.zh-CN.md)

> *"We only edited the label, and the old list disappeared."*

**Work like a Magpie** borrows a question from [Magpie](https://github.com/yetone/magpie): what evidence would expose a mistake even if all the checks were green? Use your own project’s commitments and real entry points to answer it. The six skills work independently, in English or Chinese, without an MCP server.

## Quick Start

Ask an agent with local file access to open one `SKILL.md` from the table below. No install or spec repository required. For example:

> Read `plugins/work-like-a-magpie/skills/trace-subsystem/SKILL.md`. On the same machine a new account sees the list and an old account does not. Investigate without editing. Where do the paths diverge? Separate what you ran from what you inferred.

**Example answer (excerpt):** “Old accounts read the legacy index; new accounts read the new one. That’s from the routing code. I haven’t reproduced this in the client, so I can’t conclude the list was deleted. Next, open both accounts on the same build and check which index each actually reads.”

Already have a reproduction and an approved fix? Go straight to `verify-change`. Lead with the result and its impact. Cite accessible, safe records of commands and exits for that candidate instead of copying them. Say what remains untested.

## Six Standalone Skills

| What do you need to decide? | Start here (EN / ZH) |
|---|---|
| What is approved for delivery and what is only an experiment? | [scope-change](plugins/work-like-a-magpie/skills/scope-change/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/scope-change/SKILL.md) |
| Which path handles this user’s request? | [trace-subsystem](plugins/work-like-a-magpie/skills/trace-subsystem/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/trace-subsystem/SKILL.md) |
| Did the fix work, or did the check miss the bug? | [verify-change](plugins/work-like-a-magpie/skills/verify-change/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/verify-change/SKILL.md) |
| What belongs in current docs and what stays in Git? | [curate-project-memory](plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/curate-project-memory/SKILL.md) |
| Which everyday command can catch the next recurrence? | [build-regression-gate](plugins/work-like-a-magpie/skills/build-regression-gate/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/build-regression-gate/SKILL.md) |
| When do we seal the spec and who can authorize a merge? | [gate-spec-merge](plugins/work-like-a-magpie/skills/gate-spec-merge/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/gate-spec-merge/SKILL.md) |

Use your project’s contracts, ADRs and issues. Follow OpenSpec where already adopted. No external memory service is required.

<details>
<summary>Install in Codex or identify the loaded version</summary>

Both packages are registered in [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json). To install locally:

```bash
git clone https://github.com/Coahuilite/work-like-a-magpie.git
cd work-like-a-magpie
codex plugin marketplace add . --json
# Install ONE language pack per host unless your host namespaces plugins explicitly (avoids cross-language routing collisions):
codex plugin add work-like-a-magpie@magpie-local --json      # English
# or: codex plugin add work-like-a-magpie-zh@magpie-local --json   # Chinese
```

Invoke directly via `$work-like-a-magpie:scope-change ...` or `$work-like-a-magpie:gate-spec-merge ...`. For isolated `CODEX_HOME` testing, see [acceptance/REPLAY.md](acceptance/REPLAY.md#本地安装与发现).

For hosts without plugin-name prefixes, installing a single language pack remains recommended; if both packs are installed, explicitly name the target package (`work-like-a-magpie` or `work-like-a-magpie-zh`) or the corresponding `SKILL.md` path in cross-language prompts to disambiguate same-named skills.

**Which copy am I reading?** Look just below the title of the loaded `SKILL.md`. For example, `work-like-a-magpie · 0.11.0` declares the English package and version offline. An unmarked standalone copy has an **unknown version**. Never infer it from upstream. The format check compares each declaration with its package’s `plugin.json`; this is not an integrity check.

</details>

<details>
<summary>Validate with Antigravity (agy)</summary>

```bash
agy plugin validate ./plugins/work-like-a-magpie --strict
agy plugin validate ./plugins/work-like-a-magpie-zh --strict
```

</details>

## When to bring in a blind observer

- **Trying alternatives?** With permission, use a reversible, isolated blueprint for behavior nobody relies on yet. Check the real entry and at-risk neighbors each iteration. Keep the results, not a separate spec and blind review for every variant.
- **Ready to commit to behavior?** Before formal implementation or adoption, extract the approved observable changes, exclusions and invariants. Seal the delta off-repo. An experiment cannot merge directly. For internal changes with no other trigger, use routine verification without an empty delta.
- **Changing an existing promise, a high-risk contract, a hard invariant or a skill rule?** Gate before editing. The same applies after `>= 2` routine reworks on one failure. Trying different designs does not count.

<details>
<summary>Who reviews what? One daily session, two by default for the gate</summary>

Pair the main session with one fresh blind observer. Split implementation from coordination only for large changes (three main sessions maximum). Pass mechanical checks before freezing. Both the cheap precheck and independent observation are required on the same snapshot. Small edits should keep the precheck in-session. Only Full mode allows an extra time-boxed precheck seat or parallel review. No sharing until `ΔObs` is sealed; reconcile after both results arrive. Stop after three unresolved rounds. Archiving needs separate or pre-bound authority.

</details>

<details>
<summary>Adapt the triggers and evidence links to your project (optional)</summary>

### Optional: A Resident Timing Table & Tier Ladder for Your `AGENTS.md`

If your agent reads project instructions at startup, adapt just the relevant triggers. These are alternatives, not a pipeline.

- **L0 (Fast Lane)**: Mechanically provable zero-semantic edits (broken links, formatting, README file-tree sync) -> deterministic gates straight through.
- **L1 (Routine Code)**: Code/config fixes and features within active contracts -> `verify-change` (Test-First, break-on-purpose anti-stub-fake-green, or read-only review).
- **L2 (Spec gate)**: Before adding or changing commitments at external seams, the six high-risk contracts or hard invariants, editing skill rules outside L0, or continuing after `>= 2` same-issue L1 reworks, use `gate-spec-merge`. Leave implementation details and temporary plans out of the spec.

| Moment | Use first |
|---|---|
| New repo cold-start or missing real-runtime verification path | Follow project onboarding docs to verify 1 key real user path first (headless probes count only when crossing relevant real boundaries); graduate repeatable stub blind spots via `build-regression-gate` |
| Feedback, an issue, a proposal, or an external patch needs scoping | `scope-change` |
| About to amend an authoritative spec or plugin rules (`L2`), before editing | `gate-spec-merge` (seal `ΔSpec` off-repo; isolated delta worktree recommended) |
| Need the real running path, or taking over someone's unfinished work | `trace-subsystem` |
| Signing off a change (`L1`), or evidence was supplemented after a conditional approval | `verify-change` |
| Before implementing, committing, pushing, releasing, or closing out a handoff | `curate-project-memory` (match lesson applicability conditions first) |
| At a milestone, after correction or rework, or when takeover reveals a gap | `curate-project-memory`: compare the result with the goal. What did checks miss? What could spare another intervention? If nothing surfaced, stop. |
| The same failure or stub blind spot must be stopped mechanically | `build-regression-gate` |

### Optional: point to the evidence, not just the skill

**Changing interaction feedback?** Keep project decisions and boundaries at the root. Point to the public client contract → production input handler → check in an ordinary client. A demo that injects state never proves the client receives it.

At the contract, link the active symbol and the existing check. Name the state owner, failure behavior and limits of the evidence. Update this source and broken links when behavior changes; leave working prose alone on internal refactors. Keep proposals and past incidents separate. One README section can do the job.

An isolated reader cannot follow a link to your repo. Carry the minimum facts they need and check them against the source when it changes. [How to choose](plugins/work-like-a-magpie/skills/curate-project-memory/references/decisions-and-history.md#consumer-access).

</details>

## Maintaining WLAM

Before editing a skill, check [repo rules](AGENTS.md) and [bilingual and version rules](acceptance/REPLAY.md#双语技能写作). See [versioned receipts](acceptance/README.md) for past results.

In this repo, run `node ./acceptance/preflight.mjs --base <baseline-commit>` for an [offline preflight](acceptance/REPLAY.md#本仓预检与证据复用). It reports scope, one-sided edits and check results. It cannot judge translation quality or sign off.

<details>
<summary>Run checks separately (Node.js 24+, no dependencies)</summary>

```bash
node ./acceptance/check-format.mjs
node --test ./acceptance/scripts.test.mjs
```

</details>

<details>
<summary>See the package tree and repository map</summary>

Both `plugins/work-like-a-magpie/` (English) and `plugins/work-like-a-magpie-zh/` (Chinese) share the exact same 19-file symmetric layout:

```text
work-like-a-magpie/  (and parallel work-like-a-magpie-zh/)
├── plugin.json
└── skills/
    ├── scope-change/
    │   ├── SKILL.md
    │   └── references/
    │       ├── external-intake.md
    │       └── split-a-proposal.md
    ├── trace-subsystem/
    │   ├── SKILL.md
    │   └── references/
    │       ├── cold-start-eval.md
    │       ├── handoff.md
    │       └── migration-ownership.md
    ├── verify-change/
    │   ├── SKILL.md
    │   └── references/
    │       ├── blind-observer.md
    │       ├── cache-review.md
    │       └── replayable-events.md
    ├── curate-project-memory/
    │   ├── SKILL.md
    │   └── references/
    │       ├── commit-hygiene.md
    │       └── decisions-and-history.md
    ├── build-regression-gate/
    │   ├── SKILL.md
    │   └── references/
    │       └── where-the-check-runs.md
    └── gate-spec-merge/
        ├── SKILL.md
        └── references/
            └── delta-reconciliation.md
```

| Directory / File | Purpose |
|---|---|
| [plugins/work-like-a-magpie/](plugins/work-like-a-magpie/) & [plugins/work-like-a-magpie-zh/](plugins/work-like-a-magpie-zh/) | Deliverable English & Chinese Agent Plugins 1.0.0 bundles (19 files each) |
| [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json) | Out-of-package local Codex marketplace manifest |
| [AGENTS.md](AGENTS.md) & [LESSONS.md](LESSONS.md) | Contributor guidance and lessons from incidents |
| [acceptance/README.md](acceptance/README.md) & [acceptance/REPLAY.md](acceptance/REPLAY.md) | Versioned local verification receipts, replay commands, and zero-dependency Node test suite |
| [research/README.md](research/README.md) | Design rationale and Magpie case sources ([low-cost automation loops](research/06-research.md) remains research-only and is not bundled) |

</details>

## Credits & License

- **Engineering practices inspired by**: [yetone/magpie](https://github.com/yetone/magpie) (public engineering workflow, PR reviews, and memory discipline).
- **License**: [MIT](LICENSE) © 2026 [Fe (Coahuilite)](https://github.com/Coahuilite).
