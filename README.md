# Work like a Magpie

[中文说明 (README.zh-CN.md)](README.zh-CN.md)

*"We only edited the label, and the old list disappeared."* When an issue like that lands, start with **scope-change** to separate active commitments from unapproved trade-offs, trace the live path with **trace-subsystem**, verify behavior and break tests on purpose with **verify-change**, capture lasting rationale in **curate-project-memory**, and lock recurring failures behind a mechanical check with **build-regression-gate**.

This repository packages five standalone engineering skills distilled from [yetone/magpie](https://github.com/yetone/magpie). Each skill follows the [Agent Skills specification](https://agentskills.io/specification) with three-tier progressive disclosure, and each language package conforms to [Agent Plugins 1.0.0](https://agent-plugins.org/specification):

- **English primary package**: [plugins/work-like-a-magpie/](plugins/work-like-a-magpie/) (`work-like-a-magpie`)
- **Chinese parallel package**: [plugins/work-like-a-magpie-zh/](plugins/work-like-a-magpie-zh/) (`work-like-a-magpie-zh`)

Validate both packages offline with zero third-party dependencies using Node.js 24+:

```bash
node ./acceptance/check-format.mjs
node --test ./acceptance/scripts.test.mjs
```

## Five Standalone Skills

All five skills work with native project specs/contracts as well as OpenSpec (only when a project already uses it), and require no external memory server or MCP service:

| Immediate problem | Skill | What you get |
|---|---|---|
| Which parts of this issue/PR are approved vs. pending decision? | [scope-change](plugins/work-like-a-magpie/skills/scope-change/SKILL.md) | Active commitments, task scope, adjacent invariants, disclosure boundary, and explicit stop-for-decision options |
| Which implementation actually executes, and what siblings/derivatives are affected? | [trace-subsystem](plugins/work-like-a-magpie/skills/trace-subsystem/SKILL.md) | Evidence-backed call path, sibling/derivative sweep, bidirectional signposts, and worktree/handoff discipline |
| Does the fix really hold, or are implementation and tests passing together for the wrong reason? | [verify-change](plugins/work-like-a-magpie/skills/verify-change/SKILL.md) | Real-entry observation, baseline vs. target comparison, break-on-purpose proof, and structured Run/Broken/Untested receipt |
| Which docs update with this change, and how should lessons graduate without rotting? | [curate-project-memory](plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md) | Single-source-of-truth lookup, event-driven lesson promotion & shrinking, diff/tree audit, and self-contained handoff slot |
| How do we stop the same failure mechanically on the command changers already run? | [build-regression-gate](plugins/work-like-a-magpie/skills/build-regression-gate/SKILL.md) | Hard-to-game mechanical gate or pre-publication leak guard backed by good, bad, bypass, and recovery runs |

## Using in Any Session or in Codex

Any coding session that can read the repository can follow a skill's `SKILL.md` directly (loading `references/*.md` only when its conditional trigger applies).

To test local plugin discovery in an isolated Codex home, follow [acceptance/REPLAY.md](acceptance/REPLAY.md#本地安装与发现). Both packages are registered in the out-of-package local marketplace [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json):

- English: `work-like-a-magpie@magpie-local` (e.g., `$work-like-a-magpie:scope-change ...`)
- Chinese: `work-like-a-magpie-zh@magpie-local` (e.g., `$work-like-a-magpie-zh:scope-change ...`)

## Package Layout

Both `plugins/work-like-a-magpie/` (English) and `plugins/work-like-a-magpie-zh/` (Chinese) share the exact same 16-file layout:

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
    │       └── decisions-and-history.md
    └── build-regression-gate/
        ├── SKILL.md
        └── references/
            └── where-the-check-runs.md
```

Design notes and Magpie case sources live in [research/README.md](research/README.md); local verification receipts and boundaries live in [acceptance/README.md](acceptance/README.md) and [acceptance/REPLAY.md](acceptance/REPLAY.md). The sixth topic ([low-cost automation loops](research/06-research.md)) remains research-only and is not bundled in the plugin.
