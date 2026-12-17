# Work like a Magpie

[![Version](https://img.shields.io/badge/version-0.10.0-blue.svg)](plugins/work-like-a-magpie/plugin.json)
[![Agent Plugins](https://img.shields.io/badge/Agent_Plugins-1.0.0-0A7EA4.svg)](https://agent-plugins.org/specification)
[![Agent Skills](https://img.shields.io/badge/Agent_Skills-6_Standalone-2E8B57.svg)](https://agentskills.io/specification)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B_Zero--Dep-339933.svg)](acceptance/check-format.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**English** · [中文说明 (README.zh-CN.md)](README.zh-CN.md)

> *"We only edited the label, and the old list disappeared."*

**Work like a Magpie** borrows a question from [Magpie](https://github.com/yetone/magpie): what evidence would expose a mistake even if all the checks were green? Use your own project’s commitments and real entry points to answer it. The six skills work independently, in English or Chinese, without an MCP server.

For a missing list, start with `trace-subsystem` to find the path the affected user takes. If you already have the failing path and an approved fix, go straight to `verify-change`.

## When to bring in a blind observer

- **Trying alternatives?** With permission, use a reversible, isolated blueprint for behavior nobody relies on yet. Check the real entry and at-risk neighbors each iteration. Keep the results, not a separate spec and blind review for every variant.
- **Ready to commit to behavior?** Before formal implementation or adoption, extract the approved observable changes, exclusions and invariants. Seal the delta off-repo. An experiment cannot merge directly. For internal changes with no other trigger, use routine verification without an empty delta.
- **Changing an existing promise, a high-risk contract, a hard invariant or a skill rule?** Gate before editing. The same applies after `>= 2` routine reworks on one failure. Trying different designs does not count.

<details>
<summary>Who reviews what? One daily session, two by default for the gate</summary>

Pair the main session with one fresh blind observer. Split implementation from coordination only for large changes (three main sessions maximum). Pass mechanical checks before freezing. Both the cheap precheck and independent observation are required on the same snapshot. Run the precheck in-session for small edits. Only Full mode allows an extra time-boxed precheck seat or parallel review. No sharing until `ΔObs` is sealed; reconcile after both results arrive. Stop after three unresolved rounds. Archiving needs separate or pre-bound authority.

</details>

## Six Standalone Skills

Every skill works with **native project contracts/ADRs/issues** and supports **OpenSpec** conditionally (only when a repo already uses it), requiring **zero external memory servers and zero MCP services**:

| Immediate Problem | Skill (EN / ZH) | What You Get |
|---|---|---|
| Which parts of this issue/PR are approved vs. pending decision? | [scope-change](plugins/work-like-a-magpie/skills/scope-change/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/scope-change/SKILL.md) | Active clauses separated from fresh written approval, adjacent invariants, disclosure & local-observer bounds, and stop-for-decision options |
| Which implementation actually runs, and what siblings/derivatives break? | [trace-subsystem](plugins/work-like-a-magpie/skills/trace-subsystem/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/trace-subsystem/SKILL.md) | Isolation-first fork, evidence-backed many-to-many call paths, sibling/derivative sweep, bidirectional signposts, and handoff discipline |
| Does a routine fix hold, or are code and tests green for the wrong reason? | [verify-change](plugins/work-like-a-magpie/skills/verify-change/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/verify-change/SKILL.md) | Real-entry runs, baseline vs. target comparison, break-on-purpose proof, trial-merge SHA pinning, conditional approvals returned to the original or an equal-standing reviewer, and role-separated receipts |
| Which docs update with this change, and how do lessons graduate without rotting? | [curate-project-memory](plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/curate-project-memory/SKILL.md) | Pre-action lesson matching, single-source-of-truth lookup, event-driven lesson promotion & provenance-preserving shrinking, full diff/untracked tree audit, and handoff slots |
| How do we stop a reproducible failure mechanically on commands changers run? | [build-regression-gate](plugins/work-like-a-magpie/skills/build-regression-gate/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/build-regression-gate/SKILL.md) | Repo-policy-respecting mechanical gate or pre-publication leak guard backed by good, bad, bypass (sole/twin), and recovery runs |
| About to amend the master spec (`Spec₀`) or plugin rules—how do we seal the delta first and prove it round-trips before archiving? | [gate-spec-merge](plugins/work-like-a-magpie/skills/gate-spec-merge/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/gate-spec-merge/SKILL.md) | Transactional round-trip merge gate: `ΔSpec` sealed off-repo before editing, a dedicated delta worktree (recommended), isolated blind `ΔObs`, bidirectional diff (`ΔSpec \ ΔObs` & `ΔObs \ ΔSpec`), and `HOLD / READY / MERGED` |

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

---

## Engineering notes · `0.10.0`

<details>
<summary>Maintainer details: skill structure, review rules, commit checks and bilingual conventions</summary>

- **Skill structure**: Use short, plain sentences for the usual path, stop conditions and 3–4 line receipt. Aim for at most 4 top-level redlines and 5 steps per `SKILL.md`, one responsibility per item. Move only conditional details to a directly linked reference within the same skill. Specify when reading it is mandatory. Do not move or bundle clauses or drop qualifiers to hit a count. `check-format.mjs` reports each entry’s size in bytes. The byte, redline and step counts do not affect the result.
- **Layered Review with Less Friction**: Precheck never replaces independent blind observation or full semantic review. Batch minor objective defects on frozen candidates; skip a new blind round only with proven zero semantic change and exact diff verification; re-observe affected scope for material defects. Pin candidate and actual evidence separately; no automatic promotion.
- **Proceed, Then Present**: Locally reversible, reviewable actions (local commits, atomic splits, isolated temp-dir tests, local lesson updates) execute and report with evidence; mandatory stops narrow strictly to the six contract classes and external/irreversible redlines.
- **Fail-Closed Tiered Commit Gate & 1-Command Blind Packs**: `check-commit-msg.mjs` accepts explicit `--paths-file`/`--path` inputs from `.githooks/commit-msg` (subject-only for pure non-strict doc/chore edits; other strict commits check Conventional subjects, a blank line, and a nonempty body. Commit memory’s semantic obligations and existing target repo formats still apply, without a universal four-section or "none" filler requirement; mechanical acceptance is not semantic sufficiency); `acceptance/make-blind-pack.mjs` automates `.git`/doc stripping and CRLF-clean `git -c core.autocrlf=false diff --no-index --stat`.

### 1. Controlled Bilingual Normative Language (No Pseudo-DSL)
Translation drift silently changes agent behavior (for example, turning English imperative `append` into Chinese permissive `可记入`, or conditional `read` into `按需阅读`). Inspired by ASD-STE100, RFC 2119/8174, and GB/T 1.1, every `SKILL.md` opens with a 1-line normative legend and enforces a closed 5-slot EN↔ZH mapping plus bare imperative steps:

| English | Chinese | Binding Semantics |
|---|---|---|
| `MUST` | `必须` | Hard obligation; cannot be skipped |
| `MUST NOT` | `不得` | Hard stop redline |
| `SHOULD` | `宜` | Recommended unless justified (distinct from explicit `默认` default branches) |
| `SHOULD NOT` | `不宜` | Discouraged unless justified |
| `MAY` | `可` | **Permission only**; never used for required steps or capability |

In `0.4.0` counterfactual testing (Codex `0.172.0`), flipping a single Chinese character back to `可` in `curate-project-memory` switched model decisions from `MUST_APPEND` to `OPTIONAL_SKIP`; restoring the imperative step + legend flipped it right back to `MUST_APPEND` (`10/10` counterfactuals passing across EN and ZH).

### 2. Zero-Dependency Anti-Fake-Green Verification & Self-Hosted Blind Audits
- **Deterministic Offline Gate**: `acceptance/check-format.mjs` runs on plain Node.js 24+ (0 npm packages) and enforces dual-package presence (no silent single-package degradation), 6 canonical slugs, EN/ZH reference symmetry, `marketplace.json` parity, official AP 1.0.0 `author` object schema, `#fragment` heading anchors, 1-level `references/` depth, zero orphan references, zero leaked internal codewords, normative legend presence, scoped hedge-word bans, and role-separated blind-observer receipt checks.
- **Self-Hosted Round-Trip Proof**: `0.4.0` was audited by fresh, physically blinded observer sessions (`before-0.3.0` vs. `after-0.4.0` with `.git`, specs, and docs stripped). Round 1 caught a real double-negation inversion in Chinese `gate-spec-merge/SKILL.md` and a permissive modal drift in `build-regression-gate/SKILL.md`; fixing both and re-running Round 2 closed all `HOLD` items to `READY`. Full evidence and untested bounds are recorded in [acceptance/README.md](acceptance/README.md).

</details>

---

## Quick Start

**Which copy am I reading?** Look just below the title of the loaded `SKILL.md`. For example, `work-like-a-magpie · 0.10.0` declares the English package and version offline. An unmarked standalone copy has an **unknown version**. Never infer it from upstream. The format check compares each declaration with its package’s `plugin.json`; this is not an integrity check.

### Option A: Any Coding Agent (Zero Installation)
Any agent capable of reading local files (Claude Code, Cursor, OpenCode, Antigravity, Codex, etc.) can directly load any skill entry under:
- **English**: `plugins/work-like-a-magpie/skills/<skill-name>/SKILL.md`
- **Chinese**: `plugins/work-like-a-magpie-zh/skills/<skill-name>/SKILL.md`

### Option B: Codex CLI (Local Marketplace)
Both packages are registered in [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json). After cloning this repo:

```bash
git clone https://github.com/Coahuilite/work-like-a-magpie.git
cd work-like-a-magpie
codex plugin marketplace add . --json
# Install ONE language pack per host unless your host namespaces plugins explicitly (avoids cross-language routing collisions):
codex plugin add work-like-a-magpie@magpie-local --json      # English
# or: codex plugin add work-like-a-magpie-zh@magpie-local --json   # Chinese
```

Invoke directly via `$work-like-a-magpie:scope-change ...` or `$work-like-a-magpie-zh:gate-spec-merge ...`. For isolated `CODEX_HOME` testing, see [acceptance/REPLAY.md](acceptance/REPLAY.md#本地安装与发现).

For hosts without plugin-name prefixes, installing a single language pack remains recommended; if both packs are installed, explicitly name the target package (`work-like-a-magpie` or `work-like-a-magpie-zh`) or the corresponding `SKILL.md` path in cross-language prompts to disambiguate same-named skills.

### Option C: Antigravity (`agy`) Strict Plugin Validation
```bash
agy plugin validate ./plugins/work-like-a-magpie --strict
agy plugin validate ./plugins/work-like-a-magpie-zh --strict
```

### Offline Self-Check (Node.js 24+, Zero Dependencies)
```bash
node ./acceptance/check-format.mjs
node --test ./acceptance/scripts.test.mjs
```

---

## Package Layout & Repository Map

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
| [AGENTS.md](AGENTS.md) & [LESSONS.md](LESSONS.md) | Repository authoring standards (normative dialect, autonomy tiers) and event-driven engineering lessons |
| [acceptance/README.md](acceptance/README.md) & [acceptance/REPLAY.md](acceptance/REPLAY.md) | Versioned local verification receipts, replay commands, and zero-dependency Node test suite |
| [research/README.md](research/README.md) | Design rationale and Magpie case sources ([low-cost automation loops](research/06-research.md) remains research-only and is not bundled) |

---

## Credits & License

- **Engineering practices inspired by**: [yetone/magpie](https://github.com/yetone/magpie) (public engineering workflow, PR reviews, and memory discipline).
- **License**: [MIT](LICENSE) © 2026 [Fe (Coahuilite)](https://github.com/Coahuilite).
