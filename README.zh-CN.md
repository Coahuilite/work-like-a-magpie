# Work like a Magpie（中文说明）

[![Version](https://img.shields.io/badge/version-0.9.0-blue.svg)](plugins/work-like-a-magpie-zh/plugin.json)
[![Agent Plugins](https://img.shields.io/badge/Agent_Plugins-1.0.0-0A7EA4.svg)](https://agent-plugins.org/specification)
[![Agent Skills](https://img.shields.io/badge/Agent_Skills-6_Standalone-2E8B57.svg)](https://agentskills.io/specification)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B_Zero--Dep-339933.svg)](acceptance/check-format.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[English README (README.md)](README.md) · **中文说明**

> “只改了标签，旧列表却没了。”

**Work like a Magpie** 将 [yetone/magpie](https://github.com/yetone/magpie) 在高强度工程实战中沉淀下来的纪律，封装为**六项可独立调用、零 MCP 依赖的 Agent Skills**，并按 [Agent Plugins 1.0.0](https://agent-plugins.org/specification) 标准提供结构与语义逐条等价的**英文主包**与**中文平行包**。目标是用仓内自记忆、明确停手红线、可证伪的反手破坏验收、机械回归门禁与端到端规格合入闸门，把维护者从重复的 accept/deny 消耗中解放出来。

---

## 工作流与 `<= 3` 主会话拓扑（技能不等于常驻 Agent）

日常工程全部在 **1 个主会话**内按需触发对应技能；仅当要修订权威规格或插件规则时，在动手之前启用 **`gate-spec-merge`**，默认 **2 个主会话**（`主会话` + `1 个一次性盲观察会话`）、硬上限 **3 个主会话**（`协调/对账会话` + `实现会话` + `1 个一次性盲观察会话`）。冻结前必须通过机械检查；廉价预检与独立盲观察均须完成，小改宜在主会话内预检。仅全量闸门可另设 1 个独立的限时廉价预检席（不计入主会话上限），并可在冻结同一候选后并发执行两路复核。可选的是额外席位与并发方式，而非预检本身；封存 `ΔObs` 前两路不得互见结论，协调者必须收齐结果再对账。

```mermaid
flowchart LR
    subgraph Daily["日常工程（1 个主会话）"]
        direction LR
        S1["scope-change<br/>定界与停手红线"] --> S2["trace-subsystem<br/>真实链路与同族扫漏"]
        S2 --> S3["verify-change<br/>实跑与反手破坏"]
        S3 --> S4["curate-project-memory<br/>提交、文档与经验代谢"]
        S4 --> S5["build-regression-gate<br/>机械门禁与出口防泄露"]
    end

    subgraph Gate["规格增量合入闸门（默认 2 主会话 / 上限 3 主会话）"]
        direction LR
        G1["主会话<br/>动手前仓外封存 Spec0 + DeltaSpec"] --> G2["实现（宜用 delta worktree）<br/>机械检查、剥离盲包并冻结"]
        G2 --> P["必做廉价预检<br/>主会话内或全量另设限时席"]
        P -->|顺序执行| G3["1 个一次性盲观察会话<br/>产出 DeltaObs 即退出"]
        G2 -. "仅全量可选并发" .-> G3
        G3 --> G4["主会话<br/>必须收齐两路结果、开封双向集合对账"]
        P --> G4
        G4 --> G5["HOLD / READY / MERGED<br/>归档须另获授权"]
    end

    S1 -. "要修订权威规格：动手前先封存" .-> G1
```

---

## 六项独立技能

六项技能默认兼容项目自有契约、ADR 与工单，并在目标仓库已采用 OpenSpec 时条件兼容；**不依赖任何外部记忆服务或 MCP**：

| 眼前的问题 | 技能入口（中文 / EN） | 会拿到什么 |
|---|---|---|
| 这个工单/PR 哪部分获准实施，哪部分待拍板？ | [scope-change](plugins/work-like-a-magpie-zh/skills/scope-change/SKILL.md) · [EN](plugins/work-like-a-magpie/skills/scope-change/SKILL.md) | 现行条款与独立书面批准分列、相邻不变量、披露与本地观察人边界、停手选项 |
| 请求到底走哪段生效代码，还有哪些同族分支与派生物？ | [trace-subsystem](plugins/work-like-a-magpie-zh/skills/trace-subsystem/SKILL.md) · [EN](plugins/work-like-a-magpie/skills/trace-subsystem/SKILL.md) | 隔离优先分流、带证据多对多全链路、同族与下游清点、双向路标及并发/续办纪律 |
| 常规修复真的成立，还是实现与测试一起错过了真问题？ | [verify-change](plugins/work-like-a-magpie-zh/skills/verify-change/SKILL.md) · [EN](plugins/work-like-a-magpie/skills/verify-change/SKILL.md) | 真实入口实测、基线与目标双比较、反手破坏证据、试合并双 SHA、有条件放行交回原复核者或同级新复核者改判与角色分离回执 |
| 这次改动要不要同步文档，教训如何沉淀而不腐烂？ | [curate-project-memory](plugins/work-like-a-magpie-zh/skills/curate-project-memory/SKILL.md) · [EN](plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md) | 动手前经验对照、单一真相源定位、事件驱动晋升与留出处收缩、全量差异与未跟踪树审计及收发分离交接槽 |
| 怎么让可复现的错误下次在常用命令里被机械拦住？ | [build-regression-gate](plugins/work-like-a-magpie-zh/skills/build-regression-gate/SKILL.md) · [EN](plugins/work-like-a-magpie/skills/build-regression-gate/SKILL.md) | 尊重仓规的机械门禁或发布前出口防泄露闸门，及好例/坏例/绕过（唯一或双生守卫）/恢复四组回执 |
| 要修订权威主规格（`Spec₀`）或插件规则，怎样先封存增量、再证明双向闭合后归档？ | [gate-spec-merge](plugins/work-like-a-magpie-zh/skills/gate-spec-merge/SKILL.md) · [EN](plugins/work-like-a-magpie/skills/gate-spec-merge/SKILL.md) | 端到端规格合入闸门：动手前仓外封存 `ΔSpec`、宜在独立 delta worktree 实施、独立盲观察 `ΔObs`、双向集合对账与 `HOLD / READY / MERGED` |

### 可选：放进目标仓 `AGENTS.md` 的三档总览与常驻时机表

技能要靠代理自己想起来调用。把下面这套全局三档（`L0` 快车道 / `L1` 日常代码道 / `L2` 规格闸门）与时机表放进目标仓常驻加载的 `AGENTS.md`（本插件不另设路由技能）：

- **L0（全局快车道）**：可机械证明零语义的小修（断链、格式、README 文件树同步）→ 静态门禁直过。
- **L1（日常代码道）**：现行契约内的代码/配置改动 → `verify-change`（支持 Test-First、反手破坏防 Stub 假绿与只读复核）。
- **L2（权威规格闸门）**：仅**外部接缝**（可观测输入/输出、CLI/API 协议、持久化 Schema、核心外部行为）、**六类高危契约红线**与**系统硬不变量**（分层/隔离边界、安全隐私阻断、非法状态不可达、量化性能/资源底线）允许进入 `Spec₀`；禁止把内部路径、私有签名、代码片段、内部结构/缓存、不影响外部契约的库选型、临时计划与局部微调写进 `Spec₀`（归 L0/L1 自治）。触及上述准入项、`SKILL.md`（L0 除外）或 L1 返工 `>= 2` 次 → `gate-spec-merge`（冻结前跨平台等机械检查；全量冻结后廉价预检可与独立盲察并发，目标 1 轮闭合；轻量澄清 vs 全量闸门；隔离 Spike 豁免；`<= 3` 轮熔断；支持事前绑定本地归档授权）。

| 时机 | 先用 |
|---|---|
| 新仓冷启动或缺少真实运行态验证路径 | 先按项目启动文档跑通 1 条关键用户真实路径（无头探针须穿过真实边界）；可重复 Stub 假绿再走 `build-regression-gate` |
| 收到反馈、工单、提案或外部补丁，要定范围 | `scope-change` |
| 要修订权威规格或插件规则（`L2`），动手之前 | `gate-spec-merge`（仓外封存 `ΔSpec`，宜开独立 delta worktree） |
| 要弄清真实生效链路，或接手别人的半成品 | `trace-subsystem` |
| 签收改动（`L1`），或有条件放行后补齐了证据 | `verify-change` |
| 实施、提交、推送、发布或交接收口之前 | `curate-project-memory`（先对照经验条目的适用条件） |
| 同类错误或反复假绿要在常用命令里机械拦住 | `build-regression-gate` |

---

## `0.9.0` 核心工程特性

- **全 12 份 `SKILL.md` 硬瘦身（`<= 3,000` UTF-8 字节）与 3–4 行大白话回执**：主文件仅留 Happy Path、核心红线、短祈使步骤与一层 `references/*.md` 指针，并由 `check-format.mjs` 静态强制字节上限。主干设计宜不超过 4 条顶层红线、5 步（非机械计数门禁）；不为凑数搬迁或拼接，条件性细节才下沉到同技能必读参考。
- **分层复核减负**：预检不替代独立盲观察或全量语义复核；冻结候选的轻微客观缺陷合批修，证实零语义且核验精确差异才免新盲轮，实质缺陷须复察受影响范围。候选与实测证据分别钉死，不自动放行。
- **本地可逆先干完再汇报（Proceed, then present）**：本地未推送提交、原子拆提交、隔离副本测试与写权限内更新经验直接执行并带证据汇报；停手请示严格收窄到六类契约与不可逆/对外红线。
- **失败关闭的分档提交门禁与一键盲包脚本**：`check-commit-msg.mjs` 支持由 `.githooks/commit-msg` 显式传入暂存区路径（纯非严格文档/杂项仅查标题，其余严格档查规范标题、空行及非空正文；保留提交记忆语义义务和目标仓既有格式，不强制通用四段或填“无”，机械放行不代表语义充分）；`acceptance/make-blind-pack.mjs` 一键剥离 `.git`/无关文档并输出无 CRLF 刷屏的 `git -c core.autocrlf=false diff --no-index --stat`。

### 1. 受控双语规范用语（三层落地，无伪 DSL）
普通中英互译极易造成执行强度漂移（如英文祈使句 `append` 被软译为 `可记入`、条件祈使 `read` 被软译为 `按需阅读`）。本项目借鉴 ASD-STE100、RFC 2119/8174 与 GB/T 1.1，在每份 `SKILL.md` 顶部写入 1 行规范用语图例，实行“步骤内条件在前祈使句 + 红线闭环 5 槽映射”：

| 英文关键字 | 中文唯一对应 | 语义约束 |
|---|---|---|
| `MUST` | `必须` | 硬性义务，不可自行跳过 |
| `MUST NOT` | `不得` | 硬性禁止红线 |
| `SHOULD` | `宜` | 无正当理由须遵守的推荐（与标明入出条件的 `默认` 分支严格区分） |
| `SHOULD NOT` | `不宜` | 无正当理由不得采取的做法 |
| `MAY` | `可` | **仅表许可**；绝不用于必做步骤，不用于表达“能力（能）” |

在 `0.4.0` 实测的因果反事实对照中（Codex `0.172.0`），仅将 `curate-project-memory` 中的祈使句改回一个字 `可`，模型决策即从 `MUST_APPEND` 翻转为 `OPTIONAL_SKIP`；恢复祈使句与图例后再次钉死为 `MUST_APPEND`（中英共 `10/10` 反事实对照全通过）。

### 2. 零依赖防假绿校验与自举盲审闭环
- **离线确定性门禁**：`acceptance/check-format.mjs` 仅依赖 Node.js 24+ 内建模块（零 npm 依赖），强制检查双包同时存在（禁止单包退化）、6 项标准 slug、EN/ZH 参考路径对称、`marketplace.json` 一致性、官方 AP 1.0.0 `author` 对象约束、`#fragment` 中英文标题锚点、`references/` 一层深度、零孤儿参考、零内部代号泄露、规范用语图例、作用域化禁用软化词与盲观察回执角色分离守卫。
- **自身用自身迭代闭环**：`0.4.0` 使用 `gate-spec-merge` 协议完成两轮物理剥离盲审（`before-0.3.0` 对 `after-0.4.0`，剥离 `.git`、规格与文档）。Round 1 盲审真实拦下中文 `gate-spec-merge/SKILL.md` 的双重否定反转与 `build-regression-gate/SKILL.md` 的“可复用”强度软化；全部修补后经 Round 2 复检闭合至 `READY`。完整实跑证据与未测边界见 [acceptance/README.md](acceptance/README.md)。

---

## 快速上手

### 方式一：任意 Coding Agent（零安装直读）
任何能读取本地文件的会话（Claude Code、Cursor、OpenCode、Antigravity、Codex 等）均可按需直接读取对应技能入口：
- **英文主包**：`plugins/work-like-a-magpie/skills/<技能名>/SKILL.md`
- **中文平行包**：`plugins/work-like-a-magpie-zh/skills/<技能名>/SKILL.md`

### 方式二：Codex CLI 本地 Marketplace 安装
两套语言包均已注册在包外清单 [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json)。克隆后执行：

```bash
git clone https://github.com/Coahuilite/work-like-a-magpie.git
cd work-like-a-magpie
codex plugin marketplace add . --json
# 除非宿主显式按插件命名空间隔离，同一宿主建议只装单语包（避免中英双装路由撞车）：
codex plugin add work-like-a-magpie-zh@magpie-local --json   # 中文平行包
# 或：codex plugin add work-like-a-magpie@magpie-local --json  # 英文主包
```

随后可通过 `$work-like-a-magpie-zh:scope-change ...` 或 `$work-like-a-magpie-zh:gate-spec-merge ...` 显式调用。隔离 `CODEX_HOME` 试装步骤见 [acceptance/REPLAY.md](acceptance/REPLAY.md#本地安装与发现)。

对于不支持插件名前缀的宿主，仍建议仅安装单语包；若已同时安装中英双包，跨语种提示中请明确点名目标包（`work-like-a-magpie` 或 `work-like-a-magpie-zh`）或对应的 `SKILL.md` 路径，以消除同名技能歧义。

### 方式三：Antigravity (`agy`) 严格插件校验
```bash
agy plugin validate ./plugins/work-like-a-magpie --strict
agy plugin validate ./plugins/work-like-a-magpie-zh --strict
```

### 离线格式与黑盒自测（Node.js 24+，零外部依赖）
```bash
node ./acceptance/check-format.mjs
node --test ./acceptance/scripts.test.mjs
```

---

## 插件包文件树与仓库地图

`plugins/work-like-a-magpie/`（英文主包）与 `plugins/work-like-a-magpie-zh/`（中文平行包）保持完全一致的 19 文件结构：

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

| 目录 / 文件 | 负责什么 |
|---|---|
| [plugins/work-like-a-magpie/](plugins/work-like-a-magpie/) 与 [plugins/work-like-a-magpie-zh/](plugins/work-like-a-magpie-zh/) | 可交付的英文与中文 Agent Plugins 1.0.0 插件包（各 19 文件） |
| [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json) | 包外的 Codex 本地目录清单 |
| [AGENTS.md](AGENTS.md) 与 [LESSONS.md](LESSONS.md) | 仓内写作规范（受控双语、自治边界）与事件驱动工程教训 |
| [acceptance/README.md](acceptance/README.md) 与 [acceptance/REPLAY.md](acceptance/REPLAY.md) | 各版本本地签收回执、复走命令与零依赖 Node 测试套件 |
| [research/README.md](research/README.md) | 设计依据与 Magpie 原案例（[低成本 loop 与自驱动](research/06-research.md)仍保留研究，未入插件） |

---

## 致谢与协议

- **工程纪律启发自**：[yetone/magpie](https://github.com/yetone/magpie) 的公开工程实践、PR 评审与项目记忆机制。
- **开源协议**：[MIT](LICENSE) © 2026 [Fe (Coahuilite)](https://github.com/Coahuilite)。
