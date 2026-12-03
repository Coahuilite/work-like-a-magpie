# Work like a Magpie

[![Version](https://img.shields.io/badge/version-0.5.0-blue.svg)](plugins/work-like-a-magpie/plugin.json)
[![Agent Plugins](https://img.shields.io/badge/Agent_Plugins-1.0.0-0A7EA4.svg)](https://agent-plugins.org/specification)
[![Agent Skills](https://img.shields.io/badge/Agent_Skills-6_Standalone-2E8B57.svg)](https://agentskills.io/specification)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B_Zero--Dep-339933.svg)](acceptance/check-format.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**English** · [中文说明 (README.zh-CN.md)](README.zh-CN.md)

> *"We only edited the label, and the old list disappeared."*

**Work like a Magpie** distills the battle-tested engineering discipline of [yetone/magpie](https://github.com/yetone/magpie) into **six standalone, zero-MCP Agent Skills** packaged as symmetric **English** and **Chinese** [Agent Plugins 1.0.0](https://agent-plugins.org/specification) bundles. It is designed to free maintainers from repetitive accept/deny loops through repository-native memory, explicit stop redlines, falsifiable break-on-purpose verification, mechanical regression gates, and a transactional spec-delta merge gate.

---

## Workflow & `<= 3` Session Topology (Skills != Permanent Agents)

Routine engineering runs inside **1 main session**; only high-stakes spec merges invoke **`gate-spec-merge`** using **2 sessions by default** (`Main Agent` + `1 Ephemeral Blind Observer`) or **3 sessions max** (`Coordinator/Reconciler` + `Implementer` + `1 Ephemeral Blind Observer`), preventing multi-agent bloat:

```mermaid
flowchart LR
    subgraph Daily["Daily Engineering (1 Main Session)"]
        direction LR
        S1["scope-change<br/>Triage & Redlines"] --> S2["trace-subsystem<br/>Real Path & Siblings"]
        S2 --> S3["verify-change<br/>Run & Break-on-Purpose"]
        S3 --> S4["curate-project-memory<br/>Commits, Docs & Lessons"]
        S4 --> S5["build-regression-gate<br/>Mechanical & Outlet Guards"]
    end

    subgraph Gate["Spec-Delta Merge Gate (2 Sessions Default / <= 3 Max)"]
        direction LR
        G1["Main Agent<br/>Seal Spec0 + DeltaSpec"] --> G2["Implement & Strip<br/>Blinded Snapshot"]
        G2 --> G3["1 Ephemeral Blind Observer<br/>Emit DeltaObs & Exit"]
        G3 --> G4["Main Agent<br/>Bidirectional Diff"]
        G4 --> G5["HOLD / READY / MERGED<br/>Archive Auth Required"]
    end

    S3 -. "Major spec change" .-> G1
```

---

## Six Standalone Skills

Every skill works with **native project contracts/ADRs/issues** and supports **OpenSpec** conditionally (only when a repo already uses it), requiring **zero external memory servers and zero MCP services**:

| Immediate Problem | Skill (EN / ZH) | What You Get |
|---|---|---|
| Which parts of this issue/PR are approved vs. pending decision? | [scope-change](plugins/work-like-a-magpie/skills/scope-change/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/scope-change/SKILL.md) | Active clauses separated from fresh written approval, adjacent invariants, disclosure & local-observer bounds, and stop-for-decision options |
| Which implementation actually runs, and what siblings/derivatives break? | [trace-subsystem](plugins/work-like-a-magpie/skills/trace-subsystem/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/trace-subsystem/SKILL.md) | Isolation-first fork, evidence-backed many-to-many call paths, sibling/derivative sweep, bidirectional signposts, and handoff discipline |
| Does a routine fix hold, or are code and tests green for the wrong reason? | [verify-change](plugins/work-like-a-magpie/skills/verify-change/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/verify-change/SKILL.md) | Real-entry runs, baseline vs. target comparison, break-on-purpose proof, trial-merge SHA pinning, and role-separated receipts |
| Which docs update with this change, and how do lessons graduate without rotting? | [curate-project-memory](plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/curate-project-memory/SKILL.md) | Single-source-of-truth lookup, event-driven lesson promotion & provenance-preserving shrinking, full diff/untracked tree audit, and handoff slots |
| How do we stop a reproducible failure mechanically on commands changers run? | [build-regression-gate](plugins/work-like-a-magpie/skills/build-regression-gate/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/build-regression-gate/SKILL.md) | Repo-policy-respecting mechanical gate or pre-publication leak guard backed by good, bad, bypass (sole/twin), and recovery runs |
| Should approved spec deltas (`ΔSpec`) be archived into master spec (`Spec₀`)? | [gate-spec-merge](plugins/work-like-a-magpie/skills/gate-spec-merge/SKILL.md) · [中文](plugins/work-like-a-magpie-zh/skills/gate-spec-merge/SKILL.md) | Transactional round-trip merge gate: sealed `ΔSpec`, isolated blind `ΔObs`, bidirectional diff (`ΔSpec \ ΔObs` & `ΔObs \ ΔSpec`), and `HOLD / READY / MERGED` |

---

## What Makes `0.4.0` Distinct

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

---

## Quick Start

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
codex plugin add work-like-a-magpie@magpie-local --json      # English
codex plugin add work-like-a-magpie-zh@magpie-local --json   # Chinese
```

Invoke directly via `$work-like-a-magpie:scope-change ...` or `$work-like-a-magpie-zh:gate-spec-merge ...`. For isolated `CODEX_HOME` testing, see [acceptance/REPLAY.md](acceptance/REPLAY.md#本地安装与发现).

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
