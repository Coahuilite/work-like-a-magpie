# AGENTS.md · work-like-a-magpie

本项目把 [yetone/magpie](https://github.com/yetone/magpie) 的实战工程纪律封装为 **6 项可独立调用的 Agent Skills**（按 Agent Plugins 1.0.0 组包，提供英文主包与中文平行包），目标是用仓内自记忆、分层自治、确定性门禁与双向规格合入闸门把维护者从重复的 accept/deny 中解放出来。

## 仓库归属（单一真相源）

| 目录 / 文件 | 负责什么 | 硬边界 |
|---|---|---|
| [plugins/work-like-a-magpie/](plugins/work-like-a-magpie/) | **英文主交付包**（`plugin.json`、6 个 `SKILL.md` 及各自一层深度 `references/*.md`，共 19 文件） | 各项技能须独立自洽、严格遵循 Agent Skills 渐进式披露；**严禁**跨技能互引、链式参考跳转或反向链接包外 `research/`、`acceptance/`；包内不泄露未定义的内部验收代号。 |
| [plugins/work-like-a-magpie-zh/](plugins/work-like-a-magpie-zh/) | **中文平行交付包**（与英文主包结构与语义逐条等价，共 19 文件） | 与英文主包同版本演进；修改任一语言包须同步另一语言包并过双语规范/格式/盲态复检。 |
| [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json) | 包外的 Codex 本地目录清单 | 注册 `./plugins/work-like-a-magpie` 与 `./plugins/work-like-a-magpie-zh`，不与插件内容混放。 |
| [research/README.md](research/README.md) | 设计依据、Magpie 原案例与研究边界 | [低成本 loop 与自驱动](research/06-research.md) 仍仅作研究，未获批不进插件。 |
| [acceptance/README.md](acceptance/README.md) | 各版本本地签收回执与验收边界 | 旧版本回执只代表当时文件；不得改写历史结论或拿旧回执背书改动后的新文件。 |
| [acceptance/REPLAY.md](acceptance/REPLAY.md) | 纯 Node.js 格式校验、隔离试装与历史回放命令 | 改动验证入口时同步更新，不留本机绝对或临时路径。 |
| [LESSONS.md](LESSONS.md) | 本仓真实工程教训（事件驱动，晋升即收缩） | 仅记已违反本仓既有承诺的真实事故；未获裁决的提议不得写入。 |
| [README.md](README.md) / [README.zh-CN.md](README.zh-CN.md) | 英文与中文人类入口及完整包文件树 | 增删包内文件时**同一提交**同步两份入口的目录树。 |

## 受控双语规范用语与拓扑标准（三层落地）

为消除 EN/ZH 执行强度漂移（如 `append` 被软译为 `可记入`、`read` 被软译为 `按需阅读`），仓内所有技能统一执行三层规范语言标准（不引入伪 DSL，不向运行时插件 `references/` 复制重复语法手册）：

1. **每份 `SKILL.md` 顶部 1 行规范用语图例（`check-format.mjs` 强制检查）**：
   - EN：`Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.`
   - ZH：`规范用语：必须／不得＝硬要求；宜／不宜＝无正当理由须遵守的推荐；可＝仅表许可；步骤内祈使句＝进入该分支后即须执行的动作。`
2. **闭环 5 槽中英 1:1 映射与双语体写作**：

| 英文关键字 | 中文唯一对应 | 语义约束 |
|---|---|---|
| `MUST` | `必须` | 硬性义务，不可自行跳过 |
| `MUST NOT` | `不得` | 硬性禁止红线 |
| `SHOULD` | `宜` | 无正当理由须遵守的推荐（与标明入出条件的 `默认` 分支严格区分） |
| `SHOULD NOT` | `不宜` | 无正当理由不得采取的做法 |
| `MAY` | `可` | **仅表许可**；绝不用于必做步骤，不用于表达“能力（能）” |

   - **步骤内祈使句**：条件在前、主动祈使在后；红线与步骤节内禁用软化词（`按需阅读`、`按需参考`、`按需使用`、`尽量`、副词 `优先`、`酌情`、`视情况`、`可记入` / `as needed`、`try to`、`preferably`、`if possible`）。
   - **豁免区**：`references/*.md` 的历史案例叙述、代码块及技术名词（如“优先级”“优先顺序”）不受禁用软化词拦截。
3. **`<= 3` 主会话拓扑上限（技能 ≠ Agent）**：日常使用 5 项常规技能运行在 1 个主会话内；执行 `gate-spec-merge` 默认 2 会话（`Main Agent` + `1 Ephemeral Blind Observer`），硬上限 3 会话（`Coordinator/Reconciler` + `Implementer` + `1 Ephemeral Blind Observer`），不得为共享同一 `knows Spec₀ + ΔSpec` 边界的顺序动作增设常驻 Agent。

## 自治边界（减少无谓请示）

- **直接做并自证（绿区）**：修复断链/锚点/格式错误、同步双语 README 文件树、清理包内未定义黑话或残留本机路径、补强 `acceptance/check-format.mjs` 与 `acceptance/scripts.test.mjs`、按仓库记忆约定撰写结构化 Git 提交正文。
- **做好给证据再交审（黄区）**：调整 6 份 `SKILL.md` 或随包参考措辞、同步中英双包并过双语/盲态校对、新增离线验收夹具、升级版本号并刷新发现回执。**凡修改 `plugins/` 行为规范，须先在仓外封存 `ΔSpec` 再实施，并走 `gate-spec-merge` 独立盲观察与双向对账。**
- **先停手给选项由维护者拍板（红区）**：增减技能数或调整六项职责边界、引入 MCP 服务或常驻调度器、改写历史已封存回执结论、修改发布/上架策略、联网拉取未授权依赖或对外发送材料。

## 最短验证入口

- **双包清单、技能规范、对称性、规范用语与渐进式披露校验（改动 `plugins/` 后必跑，零外部依赖离线可跑）**：
  ```bash
  node ./acceptance/check-format.mjs
  ```
  指定官方 AP 1.0.0 Schema 文件时加 `--schema <ap-1.0.0-plugin.schema.json>`；验证独立副本加 `--package <dir>`（不得与 `--repo <dir>` 同时混用）。
- **验收脚本黑盒自测（改动 `acceptance/*.mjs` 后必跑）**：
  ```bash
  node --test ./acceptance/scripts.test.mjs
  ```
- **提交信息机械门禁（本仓受管 `.githooks/commit-msg`）**：
  ```bash
  git config core.hooksPath .githooks
  node ./acceptance/check-commit-msg.mjs <commit-msg-file>
  ```
  详细前置与隔离试装见 [acceptance/REPLAY.md](acceptance/REPLAY.md#根清单与技能格式)。
- **防假绿提醒**：
  1. 只要修改了 `plugins/work-like-a-magpie/` 或 `plugins/work-like-a-magpie-zh/` 的内容，**必须同步升版本号**（两份 `plugin.json`），对中英双包跑 `node ./acceptance/check-format.mjs`，并刷新对应版本的 Codex 发现回执。
  2. `acceptance/check-format.mjs` 已强制覆盖双包均存在（禁止单包退化）、6 项标准 slug、EN/ZH 参考路径对称、`.agents/plugins/marketplace.json` 一致性、与官方 Schema 一致的 `author` 对象约束、`#fragment` 锚点、`references/*.md` 一层深度、零孤儿参考、内部黑话、规范用语图例、作用域化禁用软化词与盲观察角色分离回执守卫；切勿绕过或静默放宽这些检查。
  3. [acceptance/export-replay.mjs](acceptance/export-replay.mjs) 仅保护 H1 五文件与金丝雀信号，**勿复用为通用脱敏防线**。

## 仓库自记忆与 Git 提交约定

- **一处维护，不建平行清单**：现行规则留在所属文件，完整前因后果与取舍留在 Git 历史，文件里不堆更新日志式注释；一次性交接文件（如根目录 `HANDOFF-*.md`）在消费落地并提交后删除。
- **结构化提交正文**：涉及插件、研究或验收脚本的提交，正文保留四项可追溯信息——**触发来源 / 变更与取舍理由 / 实跑验证（命令、退出码、正反例） / 未测范围**。
- **变更即同步，零改变不扰动**：修改文件树、入口命令或外部契约时同提交改对应文档；纯内部整理且对外入口与行为不变时，文档零改动。
