# Work like a Magpie（中文说明）

[English README (README.md)](README.md)

“只改了标签，旧列表却没了。”遇到这类工单时，用 **scope-change** 分清现行承诺与待拍板取舍，用 **trace-subsystem** 沿真实入口追到生效组件、同族分支与下游派生物，用 **verify-change** 走真实入口实跑并反手破坏验证常规修复，用 **curate-project-memory** 沉淀仓库自记忆与提交记录，用 **build-regression-gate** 把可稳定判定的事故锁进改动者常跑的机械门禁，并在将已批规格增量合并回权威主规格前，用 **gate-spec-merge** 执行双向盲态合入闸门（`Spec₀ + ΔSpec → 实现 → 盲观察 ΔObs → 双向集合对账 → HOLD / READY / MERGED`）。

本项目将 [yetone/magpie](https://github.com/yetone/magpie) 的工程纪律封装为**六项可独立调用的技能**：技能严格遵循 [Agent Skills 规范](https://agentskills.io/specification)、三层渐进式披露与受控中英规范用语（`必须/不得/宜/不宜/可` ↔ `MUST/MUST NOT/SHOULD/SHOULD NOT/MAY`），插件按 [Agent Plugins 1.0.0](https://agent-plugins.org/specification) 组包，提供两套完全对称的独立语言包：

- **英文主包**：[plugins/work-like-a-magpie/](plugins/work-like-a-magpie/)（`work-like-a-magpie`）
- **中文平行包**：[plugins/work-like-a-magpie-zh/](plugins/work-like-a-magpie-zh/)（`work-like-a-magpie-zh`）

使用 Node.js 24+ 即可零外部依赖离线复验双包格式、对称性、marketplace、规范用语、锚点、一层参考深度与脚本自测：

```bash
node ./acceptance/check-format.mjs
node --test ./acceptance/scripts.test.mjs
```

## 六项独立技能

六项技能默认兼容项目自有契约/文档，并在目标项目已采用 OpenSpec 时条件兼容，不依赖外部记忆服务或 MCP，且将活跃多会话工作流严格封顶在 `<= 3` 个主会话内：

| 眼前的问题 | 选择哪项 | 会拿到什么 |
|---|---|---|
| 这个工单/PR 哪部分获准实施，哪部分待拍板？ | [scope-change](plugins/work-like-a-magpie-zh/skills/scope-change/SKILL.md) | 现行条款、独立书面批准引用、相邻不变量、披露与本地观察人边界及停手选项 |
| 请求到底走哪段生效代码，还有哪些同族分支与派生物？ | [trace-subsystem](plugins/work-like-a-magpie-zh/skills/trace-subsystem/SKILL.md) | 隔离优先分流、带证据多对多链路、同族与下游清单、双向路标及并发/续办纪律 |
| 常规修复真的成立，还是实现与测试一起错过了真问题？ | [verify-change](plugins/work-like-a-magpie-zh/skills/verify-change/SKILL.md) | 真实入口实测、基线与目标双比较、反手破坏证据、试合并双 SHA 与角色分离回执 |
| 这次改动要不要同步文档，教训如何沉淀而不腐烂？ | [curate-project-memory](plugins/work-like-a-magpie-zh/skills/curate-project-memory/SKILL.md) | 单一真相源定位、事件驱动晋升与留出处收缩、全量差异与未跟踪树审计及收发分离交接槽 |
| 怎么让可复现的错误下次在常用命令里被机械拦住？ | [build-regression-gate](plugins/work-like-a-magpie-zh/skills/build-regression-gate/SKILL.md) | 尊重仓规的机械门禁或发布前出口防泄露闸门，及好例/坏例/绕过（唯一或双生守卫）/恢复四组回执 |
| 一批已批规格增量（`ΔSpec`）是否满足条件，可以归档写入权威主规格（`Spec₀`）？ | [gate-spec-merge](plugins/work-like-a-magpie-zh/skills/gate-spec-merge/SKILL.md) | 端到端规格增量合入闸门：实现前封存 `ΔSpec`、独立盲观察 `ΔObs`、双向集合差对账与 `HOLD / READY / MERGED` 裁决（`<= 3` 主会话上限） |

## 在普通会话或 Codex 中使用

任何能读仓库的会话都可以直接按对应 `SKILL.md` 执行（仅在命中显式条件时打开 `references/*.md`）。

在 Codex 中做隔离试装见 [acceptance/REPLAY.md](acceptance/REPLAY.md#本地安装与发现)。两套语言包均已在包外的 [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json) 注册：

- 英文主包：`work-like-a-magpie@magpie-local`（例如 `$work-like-a-magpie:scope-change ...`）
- 中文包：`work-like-a-magpie-zh@magpie-local`（例如 `$work-like-a-magpie-zh:scope-change ...`）

## 插件包文件树

`plugins/work-like-a-magpie/`（英文主包）与 `plugins/work-like-a-magpie-zh/`（中文包）保持完全一致的 18 文件结构：

```text
work-like-a-magpie-zh/  （与英文主包 work-like-a-magpie/ 同构）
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
    ├── build-regression-gate/
    │   ├── SKILL.md
    │   └── references/
    │       └── where-the-check-runs.md
    └── gate-spec-merge/
        ├── SKILL.md
        └── references/
            └── delta-reconciliation.md
```

设计依据与 Magpie 原始案例见 [research/README.md](research/README.md)；各版本本地签收回执与边界见 [acceptance/README.md](acceptance/README.md) 与 [acceptance/REPLAY.md](acceptance/REPLAY.md)。[低成本 loop 与自驱动](research/06-research.md)仍保留在研究中，未加入插件包。
