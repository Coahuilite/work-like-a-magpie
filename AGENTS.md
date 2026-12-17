# AGENTS.md · work-like-a-magpie

本仓把 [yetone/magpie](https://github.com/yetone/magpie) 的工程纪律封装成 **6 项可独立调用的 Agent Skills**（Agent Plugins 1.0.0，英文主包 + 中文平行包），目标是让维护者少做重复的批准与否决。

## 仓库归属（单一真相源）

| 位置 | 负责什么 | 硬边界 |
|---|---|---|
| [plugins/work-like-a-magpie/](plugins/work-like-a-magpie/) | 英文主包：`plugin.json` + 6 份 `SKILL.md` + 一层 `references/*.md`，共 19 文件 | 每项技能独立自洽、按渐进式披露组织；**不得**跨技能互引、链式跳转参考或链接包外 `research/`、`acceptance/`；包内不得出现未定义的内部验收代号。 |
| [plugins/work-like-a-magpie-zh/](plugins/work-like-a-magpie-zh/) | 中文平行包，与英文主包逐条等价，共 19 文件 | 两包同版本演进；改任一包必须同步另一包，并过双语、格式与盲态复检。 |
| [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json) | 包外的 Codex 本地目录清单 | 注册 `./plugins/work-like-a-magpie` 与 `./plugins/work-like-a-magpie-zh`，不与插件内容混放。 |
| [research/README.md](research/README.md) | 设计依据与 Magpie 原案例 | [低成本 loop 与自驱动](research/06-research.md) 仅作研究，未获批不进插件。 |
| [acceptance/README.md](acceptance/README.md) | 各版本签收回执 | 旧回执只代表当时的文件；不得改写历史结论，不得拿旧回执背书新文件。 |
| [acceptance/REPLAY.md](acceptance/REPLAY.md) | 校验、试装与历史回放命令 | 验证入口变化时同步；不留本机绝对或临时路径。 |
| [LESSONS.md](LESSONS.md) | 本仓真实工程教训（事件驱动，晋升即收缩） | 只记违反本仓既有承诺的真实事故；未获裁决的提议不得写入。 |
| [README.md](README.md) / [README.zh-CN.md](README.zh-CN.md) | 中英人类入口与包文件树 | 增删包内文件时，**同一提交**同步两份文件树。 |

## 技能时机表与三档总览（本仓）

- **L0 全局快车道**：可机械证明不改语义的小修（断链、锚点、纯格式、README 文件树同步）→ 静态门禁直过，跳过 `verify-change` 与 `gate-spec-merge`。
- **L1 日常代码道**：现行契约内的代码/脚本/测试改动 → `verify-change`（支持 Test-First 免二次撤回、反手破坏防 Stub 假绿、只读复核支路）。
- **L2 权威规格闸门**：仅**外部接缝**（可观测输入/输出、CLI/API 协议、持久化 Schema、核心外部行为）、**六类高危契约红线**与**系统硬不变量**（架构分层/隔离、安全隐私阻断、非法状态不可达、量化性能/资源底线）允许进入 `Spec₀`；禁止将具体内部路径、私有签名、代码片段、内部数据结构/缓存、不影响外部契约的库选型、临时计划与局部措辞微调写入 `Spec₀`（归 L0/L1 自治）。新增或改变上述承诺、`plugins/`/`SKILL.md`（L0 除外）或 L1 同一问题返工 `>= 2` 次 → `gate-spec-merge`（冻结前过跨平台等机械检查，冻结后全量可并行廉价预检与盲观察，目标 1 轮闭合；轻量澄清 vs 全量闸门）。
- **蓝图探索**：仅限获准、隔离、可逆、无人依赖的新行为，不动既有承诺、六契约、硬不变量或插件规则。逐轮实测真实入口与风险相邻项，保留版本、结果、缺口，不逐方案盲审。正式实施或让下游依赖前从获批目标提取增量，集中事前封存，不得直并。仅内部调整且无其他触发，走日常验证，不封空增量。比较备选方案不计返工。

| 时机 | 先用 |
|---|---|
| 收到反馈或提案，要定范围 | `scope-change` |
| 新仓冷启动或缺少真实运行态验证路径 | 先按项目接入文档跑通 1 条关键用户真实路径（无头探针须穿过真实边界）；反复假绿再走 `build-regression-gate` |
| 要改 `plugins/` 行为规范（L2），**动手之前** | `gate-spec-merge`：仓外封存带时间戳的 `ΔSpec`，宜在独立 `delta/<topic>` worktree 实施 |
| 要弄清真实生效链路，或接手别人的半成品 | `trace-subsystem` |
| 签收改动（L1），或有条件放行后补齐了证据 | `verify-change`：交回原复核者或同级新复核者改判 |
| 实施、提交、推送、发布或交接收口之前 | `curate-project-memory`：先按 [LESSONS.md](LESSONS.md) 各条适用条件逐条对照 |
| 阶段收口、纠偏、返工或接手发现落差 | `curate-project-memory`：核对实际结果、漏验与重复劳动；无发现不另写报告 |
| 同类事故或反复 Stub 假绿要机械拦住 | `build-regression-gate` |

## 双语规范用语

不引入伪 DSL，不向插件 `references/` 复制重复的语法手册。

1. **图例**：每份 `SKILL.md` 顶部逐字放 1 行图例（`check-format.mjs` 强制）。
   - EN：`Normative terms: MUST / MUST NOT = mandatory; SHOULD / SHOULD NOT = recommended unless justified; MAY = permitted; bare imperatives in Steps = required actions once entered.`
   - ZH：`规范用语：必须／不得＝硬要求；宜／不宜＝无正当理由须遵守的推荐；可＝仅表许可；步骤内祈使句＝进入该分支后即须执行的动作。`
2. **5 槽一一对应**（防止中英执行强度漂移，例如 `append` 被软译成“可记入”）：

| EN | ZH | 含义 |
|---|---|---|
| `MUST` | `必须` | 硬义务，不可自行跳过 |
| `MUST NOT` | `不得` | 硬禁止 |
| `SHOULD` | `宜` | 无正当理由须遵守的推荐（不同于写明进出条件的“默认”分支） |
| `SHOULD NOT` | `不宜` | 无正当理由不得采取 |
| `MAY` | `可` | **仅表许可**，不用于必做步骤，也不表示“能力” |

3. **步骤写法**：条件在前、祈使在后。红线与步骤节内禁用软化词：`按需阅读`、`按需参考`、`按需使用`、`尽量`、副词 `优先`、`酌情`、`视情况`、`可记入` / `as needed`、`try to`、`preferably`、`if possible`。`references/*.md` 的历史案例叙述、代码块与技术名词（如“优先级”）不受此限。
4. **主会话上限 `<= 3`（技能 ≠ Agent）**：常规技能在 1 个主会话内运行；`gate-spec-merge` 默认 2 个主会话（主会话 + 1 个一次性盲观察者），上限 3 个主会话（协调/对账 + 实现 + 1 个一次性盲观察者）。仅全量闸门可另设 1 个限时廉价预检席（小改宜会话内做），冻结同一候选后与盲观察并发，`ΔObs` 封存前不得互见结论；不得增设常驻 Agent 或第二盲观察者。
5. **主干设计默认值**：每语种每技能宜 `<= 4` 条顶层红线、`<= 5` 个执行步骤（非机械计数门禁）。一条一责，主干只留必要的无条件/高风险决策；有明确减负收益才将条件性规程移到同技能一跳参考并写明必读触发。不得靠拼接条款凑数或删独有义务；项目规则归项目，历史归 Git。以中文权威含义为准，同步英文并回译复核。

## 自治边界

实行 **先干完再带证据汇报（Proceed, then present）**：先查本仓、同级仓与既有规则再决定是否发问；规则已能定的本地可逆操作直接完成并在回执中用大白话说明依据，不把选择题抛给维护者；只在规则覆盖不到、涉及六类契约变更或不可逆/对外红区时停手请示，请示时给出推荐项。

- **绿区（直接做并自证）**：L0 断链、锚点与格式修复；同步双语 README 文件树；清理包内未定义代号或本机路径；补强 `acceptance/check-format.mjs` 与 `acceptance/scripts.test.mjs`；隔离副本测试；按判据拆提交并做本地未推送提交；写权限内更新本地经验条目。
- **黄区（做好、给证据、再交审）**：改 `SKILL.md` 或随包参考、同步中英双包并过双语与盲态校对、新增离线验收夹具、升版本号。**改 `plugins/` 行为规范时，必须先在仓外封存带时间戳的 `ΔSpec` 再动手，并走 `gate-spec-merge` 盲观察与双向对账（`<= 3` 轮硬上限、`HOLD` 只拦行为缺陷、禁在 `HOLD` 期增范围外规则）；宜在独立 `delta/<topic>` worktree 实施（主工作树守住基线不动），探索期可在隔离 Spike 分支试错；合回前须具备明确或事前绑定的归档授权并通过三项合前核验，写入后通过消费者回读，合回后删除该 worktree 与分支。**
- **红区（先停手，给选项由维护者拍板）**：增减技能数或调整六项职责边界；六类契约变更（默认值、计费/成本、兼容性、成功语义、删除行为、不可逆迁移）；引入 MCP 或常驻调度器；改写已封存的历史回执；改发布或上架策略；联网拉取未授权依赖、强推、删生产数据或对外发送材料。
- **推送 `main`（自治）**：静态测试全绿、需要盲审的已签收 `READY`、已按 [LESSONS.md](LESSONS.md) 逐条对照后，代理可自行 `git push` 到 `main`，事后报告推送范围；不推临时或 delta 分支、不打 tag、不 force push。这不属于红区的“对外发送材料”。

## 版本号（语义化版本）

`plugins/` 任一内容变更，必须在同一提交里按下表升两份 `plugin.json`、12 份 `SKILL.md` 标题下的包名版本行与双语 README 徽章，两包始终同版本。

查离线版本漂移：以所属包清单为准 → [checkSkillIdentity](acceptance/check-format.mjs) 比对入口 → [格式检查](acceptance/REPLAY.md#根清单与技能格式)。声明不证明内容完整。

| 级别 | 什么时候升 |
|---|---|
| PATCH | 只修错字、链接、格式或澄清措辞，不增删任何义务 |
| MINOR | 向后兼容的新增：新增或收紧义务、新增参考文件、新增回执字段 |
| MAJOR | 破坏性变更：删除或改名技能 slug、移除既有义务、改变调用方式或回执结构使旧用法失效 |

`1.0.0` 之前，破坏性变更也只升 MINOR，但提交标题必须带 `!`。

## 验证

**主验收是 Agent Plugins 静态测试**，零依赖、离线可跑：

```bash
node ./acceptance/check-format.mjs                                   # 改 plugins/ 后必跑：双包清单、入口字节数统计（不设字节上限）、中英对称、规范用语与角色分离
node --test ./acceptance/scripts.test.mjs                            # 改 acceptance/*.mjs 后必跑：验收脚本黑盒自测
git config core.hooksPath .githooks                                  # 启用本仓受管 commit-msg 分档门禁
node ./acceptance/check-commit-msg.mjs <commit-msg-file>             # 单独校验提交信息（支持 --path / --paths-file；无路径时默认严格）
node ./acceptance/make-blind-pack.mjs <before-ref> <after> <out-dir> # 一键打物理剥离盲包并跑 -c core.autocrlf=false diff --no-index --stat
```

- `check-format.mjs` 对照官方 Schema 时加 `--schema <file>`；验证独立副本时加 `--package <dir>`（不得与 `--repo <dir>` 混用）。详见 [acceptance/REPLAY.md](acceptance/REPLAY.md#根清单与技能格式)。
- **宿主抽检可选**：Codex 发现回执（[REPLAY.md · 本地安装与发现](acceptance/REPLAY.md#本地安装与发现)）或 `agy plugin validate` 只证明单一客户端兼容，不是改动的前提；跑了就在签收节记录，没跑就写进未测范围。
- **防假绿**：不得绕过或静默放宽 `check-format.mjs` 的任何检查；[acceptance/export-replay.mjs](acceptance/export-replay.mjs) 只保护 H1 五文件与金丝雀信号，勿复用为通用脱敏防线。

## 仓库自记忆与提交

- **一处维护**：现行规则留在所属文件，前因后果留在 Git 历史，文件里不堆更新日志；一次性交接文件（如根目录 `HANDOFF-*.md`）消费落地并提交后删除。
- **提交身份**：用 `gh api user` 取得的维护者姓名与 GitHub noreply 邮箱（`<id>+<login>@users.noreply.github.com`）提交，不改全局 git 配置；不得擅自添加 AI 助手协作者尾注（如 `Co-Authored-By: Claude`）。
- **分档提交记忆**：经 `.githooks/commit-msg` 校验时，仅纯 `docs`/`chore`/`style`（不带 `!`）且全部路径（含重命名前后）属普通非严格文档/元文件的提交只需清晰规范标题；其余（包括代码、插件、规格、门禁或无路径独立校验）为严格档，必须写清触发来源、变更与取舍理由、实跑验证（受影响入口 vs 实跑命令、退出码、适用正反例）及实质未测行为。正文可自由组织，旧四段仍可用，无实质缺口不必填“无”；不得隐瞒未测盲区。通用机械门禁仅查客观结构（规范标题、严格档标题后空行及非空正文），不判断语义充分性；既有明确格式为准，语义义务由独立复核判断。`fixup!`/`squash!` 仅限临时分支，合入主干前须重写。
- **变更即同步**：改文件树、入口命令或外部契约时，同一提交改对应文档；纯内部整理且对外不变时，文档不动。
