# Work like a Magpie（中文说明）

[![Version](https://img.shields.io/badge/version-0.10.0-blue.svg)](plugins/work-like-a-magpie-zh/plugin.json)
[![Agent Plugins](https://img.shields.io/badge/Agent_Plugins-1.0.0-0A7EA4.svg)](https://agent-plugins.org/specification)
[![Agent Skills](https://img.shields.io/badge/Agent_Skills-6_Standalone-2E8B57.svg)](https://agentskills.io/specification)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B_Zero--Dep-339933.svg)](acceptance/check-format.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[English README (README.md)](README.md) · **中文说明**

> “只改了标签，旧列表却没了。”

**Work like a Magpie** 向 [Magpie](https://github.com/yetone/magpie) 学的是怎么发现「检查全绿，用户却用不了」。答案要从你项目自己的承诺和实际入口里找。六项技能独立使用，中英双包，不依赖 MCP。

查旧列表为什么消失，先用 `trace-subsystem` 找到受影响用户走的路径。已有失败复现和获准修复，就直接用 `verify-change` 验收。

## 什么时候需要盲审？

- **还在试方案**：获准后，对尚无人依赖的新行为，在隔离、可逆的环境里按蓝图试。逐轮验证真实入口与有风险的相邻行为，保留结果，不为每个方案单独写规格、跑盲审。
- **准备把方案变成承诺**：正式实施或让下游依赖前，只提取获批的可观察变化，列出排除项和不变量，集中仓外封存。探索成果不得直并。若只有内部调整且没有其他触发，走日常验证，不封空增量。
- **要改变既有承诺、高危契约、硬不变量或技能规则**：仍须动手前进闸。同一问题在日常修复中返工 `>= 2` 次也触发。比较不同方案不算返工。

<details>
<summary>谁来复核？日常一个主会话，进闸默认两个</summary>

主会话配一个无历史盲观察者。仅大改才拆开实施与协调，主会话上限三个。冻结前过机械检查；同一冻结候选必须做廉价预检和独立盲察。小改宜在主会话预检，仅全量可另设一个限时预检席或并发复核。封存 `ΔObs` 前两路不得互见结论；收齐再对账。三轮未闭合停查根因。归档须另获授权或事前绑定。

</details>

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

若代理启动时会读仓库指令，可只摘与本项目有关的触发条件。按问题选用，不用依次跑完。

- **L0（全局快车道）**：可机械证明零语义的小修（断链、格式、README 文件树同步）→ 静态门禁直过。
- **L1（日常代码道）**：现行契约内的代码/配置改动 → `verify-change`（支持 Test-First、反手破坏防 Stub 假绿与只读复核）。
- **L2（规格闸门）**：新增或改变外部接缝承诺、六类高危契约、硬不变量，修改技能规则（L0 除外），或 L1 同一问题返工 `>= 2` 次后继续修复，先用 `gate-spec-merge`。实现细节与临时计划不进规格。

| 时机 | 先用 |
|---|---|
| 新仓冷启动或缺少真实运行态验证路径 | 先按项目启动文档跑通 1 条关键用户真实路径（无头探针须穿过真实边界）；可重复 Stub 假绿再走 `build-regression-gate` |
| 收到反馈、工单、提案或外部补丁，要定范围 | `scope-change` |
| 要修订权威规格或插件规则（`L2`），动手之前 | `gate-spec-merge`（仓外封存 `ΔSpec`，宜开独立 delta worktree） |
| 要弄清真实生效链路，或接手别人的半成品 | `trace-subsystem` |
| 签收改动（`L1`），或有条件放行后补齐了证据 | `verify-change` |
| 实施、提交、推送、发布或交接收口之前 | `curate-project-memory`（先对照经验条目的适用条件） |
| 阶段收口、纠偏、返工或接手发现落差 | `curate-project-memory`：拿结果对照目标。漏验了什么？什么能少让人提醒一次？无发现就停。 |
| 同类错误或反复假绿要在常用命令里机械拦住 | `build-regression-gate` |

### 可选：除了选技能，还要能找到证据

**要改交互反馈？** 根入口保留项目自己的决定与边界，给一条路标：公开客户端契约 → 生产输入处理器 → 普通客户端实测。演示工具能注入状态，不能证明普通客户端也收到了它。

在契约处链接生效符号与已有检查，说清谁持有状态、失败时怎样、证据能证明到哪。行为变化就改这处权威说明并修断链；纯内部重构且链接有效，不动文字。提案、旧事故与现行规则分开。小项目用现有 README 一节就够。

读者拿不到仓库时，链接就失效了。只随附必需事实，源头一变就核对。[如何取舍](plugins/work-like-a-magpie-zh/skills/curate-project-memory/references/decisions-and-history.md#消费环境)。

---

## 工程说明 · `0.10.0`

<details>
<summary>维护细节：技能上限、复核分工、提交门禁与双语规范</summary>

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

</details>

---

## 快速上手

**我读的是哪个版本？** 看实际加载的 `SKILL.md` 标题下方。例如 `work-like-a-magpie-zh · 0.10.0` 表示中文包及其声明版本，离线就能读。无标记的孤本答**版本未知**，不拿上游最新版推断。格式检查逐份对照所属包的 `plugin.json`；声明不能证明文件未经修改。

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
