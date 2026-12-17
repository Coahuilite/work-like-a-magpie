# 本地签收 · work-like-a-magpie

## 0.11.0 · 按任务读细则，直接引用实跑记录（已归档）

**签收范围：** 基线 `06a99f5`，仓外封存 `ΔSpec` rev1（2026-12-17T22:41:40+08:00），最终候选 `58544e37eaa7b738d139543982496e11e455f4c4`。双语技能按条件指向必读章节，允许引用同一候选、可核对且可披露的事实；本仓入口分层，新增离线预检，另补 0.7.0 历史索引。

**全量复核：** 每轮主会话预检，一名无会话历史的观察者独立读剥离快照；观察者已知宿主注入的旧仓规，未见获批增量、预检结果或前轮意见。首轮拦下缓存重复撤修、提交隐私漏读及适用范围漂移。第二轮发现英文临时分支限定不一致，以及部分克隆可能隐式抓取。主会话在仅用本地源的部分克隆实跑：原预检取回缺失的树并退出 0，修正后缺树退出 2、不抓取。第三轮复察变动的四份文件和相邻入口后，双向对账闭合。

**归档回读：** 获授权并核对候选、基线与主树后快进合入 `main`。从本地目录清单回读双包、12 份入口版本、先测后修及证据引用规则。`node ./acceptance/preflight.mjs --base 06a99f5` 绑定干净候选，格式检查和脚本自测均退出 0，记 MERGED。本节单独提交，仅记录签收。未测宿主加载、实际分段阅读、下游节时与 token 开销或其他操作系统。

## 0.10.0 · 蓝图探索与承诺分流（已归档）

**签收范围：** 基线 `868cbaa`，仓外封存 `ΔSpec` rev1（2026-12-17T21:57:15+08:00），最终候选 `f2e114412e021d4a76ec19de9e1e2a0ac7318adf`。获准的可逆隔离探索逐轮验真，转正前集中封存；阶段自省不强制新增报告。按消费环境组织知识（#2），双语技能离线声明包名与版本（#3）。

**全量复核：** 每轮由主会话预检、一名无会话历史的观察者独立跨读物理剥离的双包与检查器。观察者启动时有基线仓规，未见本次增量、Git 历史或预检结论。首轮发现空增量分流、描述触发与同次同步歧义；次轮发现英文契约范围可能漏掉 CLI、加粗旧版本行未被拦截。修补后第三轮对账闭合。隔离副本中漏标、错包、旧版及冲突声明均被拒绝，恢复后通过；无标记的 0.9.0 历史双包仍可回放。

**归档回读：** 维护者授权后核对候选、基线与主树，快进合入 `main`。沿本地目录清单回读 12 份入口、转正分流及文档同步规则；`node ./acceptance/check-format.mjs` 与 `node --test ./acceptance/scripts.test.mjs` 均退出 0（72/72），记 MERGED。本节单独提交，仅记录签收。未测宿主安装与自动选技、其他操作系统原生运行及下游节时效果。

## 0.9.0 · 冻结候选分层复核与主干减负（已归档）

**原始观测对象：** `8fbd897712a1cd70a052d6deaeec28ea5a440c31`（基线 `af973113`）。本版将规格闸门的客观机械检查置于冻结前，允许全量闸门在冻结后采用限时预检席与独立盲观察并发；预检和观察均须完成，实质缺陷须复察受影响范围，经证明为零语义的轻微修补才可免新盲轮。六组双语主干均符合设计默认值，除闸门外的五组保持不变；双包仍各 6 项技能、19 文件，3000 UTF-8 字节硬上限不变。

**原始证据：** 独立盲观察与廉价预检均已返回有效结果，协调者确认实际采用并发方式。预检实跑 `node --test ./acceptance/scripts.test.mjs`，72/72 通过；实施席在冻结前实跑同一全套自测，72/72 通过，并通过 `node ./acceptance/check-format.mjs` 与盲包构造检查（`.git` 数为 0）。两路结果与实质流程对齐；发现 README 的主会话计数与预检可选性图示歧义，以及现行 `trace-subsystem` 的旧触发疑点。后者不属于本轮授权，因此保持现行技能不变。

**修订候选：** 本节随独立文档提交追加，修订对象是该提交（通过 Git 历史定位），并非上述独立观察的原始快照。双语 README 澄清主会话默认 2、上限 3，另设的限时预检席不计其中；明确可选的是额外席与并发方式，预检和收齐结果均不可省略。另按维护者授权补充 issue #1 的双包同装提示消歧说明；仍推荐非前缀宿主仅装单语包，包名与技能 slug 不变。技能正文与版本均保持不变，修订候选 `70aba29317124d11538ebd5b5937e68d94f48312` 由协调者精确对照：仅 README 与本回执变化，技能、仓规和脚本不变；不将原始观察当作修订后的独立观测。

**未测范围：** 未测具体节时或成本收益、非前缀宿主双装时的真实路由、Linux/macOS 原生运行、宿主安装发现、外部目标仓及归档回读。最终裁决：READY，已获维护者归档授权；候选、基线与主工作树合前核验，快进合入 `main` 后重新运行 `node ./acceptance/check-format.mjs` 退出 0、`node --test ./acceptance/scripts.test.mjs` 退出 0（72/72），主树干净，记 MERGED。真实宿主及下游验证另行记录。

## 0.8.0 · 分档提交记忆减负

**变更与取舍。** 取消严格档通用固定四段正文要求，保留触发来源、变更与取舍、实跑验证及实质未测等语义义务与目标仓既有格式；通用机械门禁只检查规范标题、严格档标题后空行及非空正文，保留原有路径分档和系统提交例外，不将机械放行当作语义充分。

**过程与证据。** 原候选经过一轮独立盲观察，发现双语 `commit-hygiene.md` 首段的适用范围歧义；修订仅澄清同一首段，将四类记忆信息明确限定严格档，标题及隐私义务仍适用于全体。最终第 1 项候选 `af9731137f5786fbcec19c309212815acc8ad637` 在 Windows Node.js 24.12.0 实跑 `node ./acceptance/check-format.mjs` 退出 0，`node --test ./acceptance/scripts.test.mjs` 退出 0（72/72，无跳过）；`git diff --check` 退出 0。原盲观察与修订后的机械检查不混算，详见该提交正文。

**未测范围。** 未测 Linux/macOS 原生运行、外部目标项目、官方 Schema 外部对照及真实宿主发现或路由；未将本版证据用于后续版本的签收。

## 0.7.0 · 从提交记录补录

本节在 0.11.0 开发期间补上历史索引，并非当时的签收原件。两次提交沿用同一版本号，证据分开看：

- [首次实施 1c8c6f9](https://github.com/Coahuilite/work-like-a-magpie/commit/1c8c6f9606c7a68d8658c8a774041f768a212b5b)：引入当时的 3000 B 限制、分档提交与三轮盲审上限。提交记录了格式检查、Linux 与 Windows 盲包自测 71/71 和三轮观察。
- [后续修订 981d1e2](https://github.com/Coahuilite/work-like-a-magpie/commit/981d1e2c83b278f1cd3333d50f79c52aaba41ab7)：收窄规格准入范围，增加预检。提交记录了两轮独立观察、补回压缩时误删的限定词及双平台自测 71/71，结论为 `READY`。

两份记录均未覆盖真实宿主安装与路由、远端 CI 或分支保护。本次未重跑旧版本，不据此追认归档回读或签收新版本。

## 0.6.0 · 防跳过：动手前封存与经验对照、有条件放行回复核者、技能时机表

**插件双包（EN/ZH 对称，仍为 19 文件/包、6 项技能）。** `gate-spec-merge` 的触发时机从“合入前”前移到“要修订权威规格时、动手之前”：首次编辑目标文件前须把带时间戳的 `ΔSpec` 封存到仓外，事后补写不算；实施宜用独立 `delta/<topic>` worktree，可降级为独立分支或隔离副本并写明原因；派盲包须先拷贝再剥离 `.git`；`MERGED` 前核验主工作树除候选外无其他未提交改动，否则退回 `HOLD`；回执新增封存时间戳与实施位置。`scope-change` 逐行为标注是否修订规格，修订型行为封存前不得开工，回执新增 `规格修订`。`curate-project-memory` 在实施、提交、推送、发布或交接收口前按经验条目适用条件逐条对照，回执新增 `经验对照`；`commit-hygiene.md` 写明任务已授权本地提交且能明确归类时代理直接拆分。`verify-change` 规定其他复核者给出有条件放行时，补证须交回原复核者或同级新复核者改判，最终回执的候选须等于待交付提交。两项可选门禁轻检查均注明接线须另获授权。双语 README 增加可放进目标仓 `AGENTS.md` 的常驻时机表（不新增路由技能），流程图中进入闸门的入口从验证之后移到定界之后。

**本仓 `AGENTS.md`。** 降噪重写（现行硬规则全部保留）；新增本仓技能时机表、语义化版本规则与“规则能定的直接做”自治总则；主验收明确为 Agent Plugins 静态测试，Codex 发现回执与 `agy plugin validate` 降为可选宿主抽检。

**过程与验证。** 开工前在仓外封存 `ΔSpec` rev1（D1–D9），改 `AGENTS.md` 前补封 rev2（D10）；全部改动在独立 `delta/0.6.0-anti-skip` worktree 完成，主工作树停在基线。`node ./acceptance/check-format.mjs` 退出 0；`node --test ./acceptance/scripts.test.mjs` 67/67 通过。物理剥离盲观察共 6 轮（前 4 轮同系列模型，后 2 轮 Sonnet；Codex 观察者因本机权限拦截未能启动）：每轮均确认 D1–D10 全部落地；Round 1 揪出 AGENTS 降噪误删的黄区“双语与盲态校对”等边界、混入的未批扩展（红区含 `git push`、`scripts.test` 必跑范围扩大）以及 `gate-spec-merge` 描述中英语义相反，均已修复；之后各轮的阻塞项主要是修补时自行加出的细节引发的一致性问题，最终删回 `ΔSpec` 范围。最后一次删减（移除自行添加的“主工作树实施”细则与混合工作树拆提交句）未经盲审，经维护者书面豁免。基线 L3 提交在实施期间仅改写说明（去掉协作者尾注，树对象不变，`922dd45` → `4974f4b`），合回前核验内容未漂移。

**未测范围。** 未刷新 `codex-skills-0.6.0*.json` 宿主发现回执（可选抽检）；未用真实代理按新描述实测自然路由（路由仅由盲观察者静态推断）；未在外部目标仓演练 delta worktree 与经验对照流程；未跑 `--schema` 官方 Schema 校验。下方历史版本回执仅代表各自旧版，不为 `0.6.0` 背书。

## 0.5.0 · 提交规范化、拆提交正反例与本仓 `commit-msg` 机械门禁

**`curate-project-memory` 提交规范升级与一层参考（EN/ZH 对称，19 文件/包）。** 在中英双包 [curate-project-memory (EN)](../plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md) 与 [curate-project-memory (ZH)](../plugins/work-like-a-magpie-zh/skills/curate-project-memory/SKILL.md) 中：更新 `description` 覆盖准备、拆分与撰写规范的 Git 提交记录；新增「提交必须原子且清晰，不得混装或编造」红线；在步骤 3 给出 `<type>(<scope>): <一句话说明>` 与固定四段式正文骨架（`触发来源 / 变更与取舍理由 / 实跑验证 / 未测范围`，明确目标仓既有格式优先级与默认跟随历史语言）；新增对称一层参考 [commit-hygiene.md (EN)](../plugins/work-like-a-magpie/skills/curate-project-memory/references/commit-hygiene.md) / [commit-hygiene.md (ZH)](../plugins/work-like-a-magpie-zh/skills/curate-project-memory/references/commit-hygiene.md) 收录拆提交判据、反例/正例对照与 Squash/Merge/Amend 重写纪律。同步在 [build-regression-gate/references/where-the-check-runs.md (ZH)](../plugins/work-like-a-magpie-zh/skills/build-regression-gate/references/where-the-check-runs.md) 与其英文版增补“获维护者授权后接入本地 `commit-msg` 钩子与可选 CI”的四组验真指引。

**本仓 `commit-msg` 机械门禁与四组实跑验真。** 新增零外部依赖校验器 [check-commit-msg.mjs](check-commit-msg.mjs) 与受管钩子 `.githooks/commit-msg`（通过 `git config core.hooksPath .githooks` 启用），校验 Conventional Commits 标题、拦截笼统标题、强制中/英四段式正文且非空，并放行 `Merge` / `Revert` / `fixup!` / `squash!` / `amend!` 标准系统提交。在隔离临时 Git 仓库实跑四组验真：坏例（`chore: update files`）被钩子拦截退出 1；绕过对照（`--no-verify`）退出 0；恢复钩子后同坏例再次被拦退出 1；好例（规范四段式）放行退出 0。本仓全部 5 条既有历史提交回归校验 5/5 退出 0。

**确定性门禁与物理剥离独立盲观察（Round 1 `HOLD` → 修补 → Round 2 复检）。** `node ./acceptance/check-format.mjs` 退出 0（EN/ZH 各 6 skills OK + dual-package parity & marketplace OK）；`node --test ./acceptance/scripts.test.mjs` **67/67 全通过**；`agy plugin validate --strict` 对 EN/ZH 双包均退出 0（`skills 6`）；全仓 Markdown 链接扫描 `checked_md=69 broken=0`。Round 1 物理剥离独立盲观察实测揪出 `check-commit-msg.mjs` 过宽的 `TRAILER_RE` 会将无列表前缀的 `Before:`/`After:` 正文误判为 trailer 导致段空、`--help` 多余参数放行、缺文件未捕获异常及 `acceptance/REPLAY.md` 测试计数滞后（64→67）；全部修补并补齐回归测试后，Round 2 独立盲观察确认所有缺陷闭合（并顺手补齐 `where-the-check-runs.md` 的 `amend!` 枚举），最终重跑全检通过。

**未测范围。** `0.5.0` 未在隔离 `CODEX_HOME` 重刷 Codex 发现回执（`codex-skills-0.5.0*.json` 留待有本机 Codex 环境时按 [acceptance/REPLAY.md](REPLAY.md#本地安装与发现) 补刷），未重跑历史 `H1` / `C1` / `blind-v0` 多轮模型对抗回放，也未实测 Windows 原生 CMD/PowerShell 下的 `.githooks/commit-msg` 触发或云端 CI 校验。下方历史版本回执仅代表各自旧版，不为 `0.5.0` 背书。

## 0.4.0 · 受控双语规范、第 6 项 `gate-spec-merge`、全量 P0 逻辑修复与三层自举盲审

**受控双语规范用语（三层落地，无伪 DSL）。** 全套 6 项 EN/ZH 技能统一在 `SKILL.md` 顶部加入 1 行标准规范用语图例，实行“步骤内条件在前祈使句 + 红线闭环 5 槽 `MUST/MUST NOT/SHOULD/SHOULD NOT/MAY` ↔ `必须/不得/宜/不宜/可`”，关闭 `0.3.0` 盲审检出的全部动作级中英漂移（如 `append`→`可记入`、`read`→`按需阅读`、`billing/cost`→`收费`、`useful or relied-upon`→`未规定但确有依赖`、`no-doc-change`→`零改动` 等），并将完整对照标准与豁免区沉淀在仓内 [AGENTS.md](../AGENTS.md)。

**新增第 6 项独立技能 `gate-spec-merge` 与既有 5 项 P0 逻辑修复。** 经维护者红区书面批准将双包由 5 项（16 文件）扩至 6 项（18 文件），新增对称独立技能 [gate-spec-merge (EN)](../plugins/work-like-a-magpie/skills/gate-spec-merge/SKILL.md) / [gate-spec-merge (ZH)](../plugins/work-like-a-magpie-zh/skills/gate-spec-merge/SKILL.md) 及一层参考 `references/delta-reconciliation.md`，专门负责 `Spec₀ + ΔSpec → 实现 → 独立盲观察 ΔObs → 双向集合对账 → HOLD / READY / MERGED` 事务型规格合入闸门，并设定 `<= 3` 主会话硬上限（默认 2 会话，最高 3 会话）。同步修复既有 5 项技能全部 P0 逻辑冲突：`scope-change` 红线前置并绑定跳过写权、拆清现行条款/书面批准与本地观察人；`trace-subsystem` 冷启动分流前移至 Step 1、支持制品版本与多对多链路；`verify-change` 彻底拆分《盲观察实况回执》与《裁决回执》、补齐反事实未验签收上限、试合并双 SHA 与退役版本/消费者核对；`curate-project-memory` 解除与门禁接线的权限冲突、升级树完整性至完整 diff 与未跟踪清单、保留退役出处指针与自指 SHA 消歧；`build-regression-gate` 恢复目标仓测试/CI 限制尊重、支持早置双生门禁绕过对照、补全受众变化触发、只读出口豁免与 `CI作业已验 / 分支保护已验` 分级。

**Tier 1 确定性门禁与验收脚本防假绿加固。** 升级 [check-format.mjs](check-format.mjs)（禁止默认双包退化为单包绿、强制 6 项标准 slug 与 EN/ZH 参考路径对称、校 `.agents/plugins/marketplace.json` 一致性、对齐官方 Schema 的 `author` 对象约束、禁止 `--repo` 与 `--package` 混用、读取前先验包根在仓内、新增规范图例/作用域化禁用软化词/盲观察角色分离回执守卫）与 [codex-skill.mjs](codex-skill.mjs)（按所选 `--plugin` ID 或 `--installed-skills` 根精确过滤错误，新增 `--timeout` 有界超时）。实跑结果：`node ./acceptance/check-format.mjs` 退出 0（EN/ZH 各 `6 skills OK` + `dual-package parity & marketplace OK`）；`node --test ./acceptance/scripts.test.mjs` **64/64 全通过**（含同夹具金丝雀恢复、双包防退化、规范用语正反例与超时测试）；`agy plugin validate --strict` 对 EN/ZH 双包均退出 0（`skills 6`）；以 Stage-0（`0.3.0 @ 9200a7b`）旧检查器对照 `0.4.0` 仅触发已批准的 `5→6` 技能数 override，反用 `0.4.0` 检查器扫 `0.3.0` 基线精准命中旧软化词与 `verify-change:48` 角色混排并退出 1。

**Tier 2 靶向行为因果反事实（10/10）。** 在已登录 Codex 0.172.0（`gpt-6.2-astra` `low` `fast`，每题独立 `ephemeral` 无历史只读线程）完成 EN + ZH 两组严格 `old → candidate → revert-1-clause → restore + 合法邻例` 因果验证：Suite A（EN `verify-change` 盲观察回执隔离）5/5 通过，`0.3.0` 与撤回单条款变体均迫使观察者输出 `Verdict | Independent Blind Observation | Undetermined` 与 `base` 栏，`0.4.0` 与恢复变体严格只输出纯观察回执，非盲单席邻例正常输出 `Pass`；Suite B（ZH `curate-project-memory` 事故经验追加）5/5 通过，`0.3.0`（`可在当次修复提交中记入`）与仅改回一字 `可` 的变体均判 `OPTIONAL_SKIP`，`0.4.0`（1 行规范图例 + 步骤祈使句）与恢复变体均直接引用图例判 `MUST_APPEND`，4 次未裁决客户提议邻例准确判 `REJECT_AND_STOP`。

**Tier 3 隔离 Codex 发现、EN/ZH 自然路由 Kill Gate 与两轮盲态 `ΔObs` 往返对账。**
- **隔离双包发现**：在临时 `CODEX_HOME` 同时注册并安装 EN/ZH 两包，安装缓存副本均通过 `check-format.mjs --package`，`codex-skill.mjs` 实测列出 [英文主包六项已启用技能](receipts/codex-skills-0.4.0.json) 与 [中文平行包六项已启用技能](receipts/codex-skills-0.4.0-zh.json)（各 6/6 enabled、`errors: []`，路径已去敏）。
- **第 6 项技能自然路由防碰撞 Kill Gate（10/10）**：在已登录 Codex 通过进程级 `skills/extraRoots/set` 分别挂载 EN 6 技能与 ZH 6 技能，不传 `--skill` 也不提技能名，测试 5 类高碰撞边界场景（常规 `verify-change`、常规 `curate-project-memory`、显式 `gate-spec-merge`、**不含任何 `ΔSpec/ΔObs/Spec₀/HOLD` 术语的纯自然语言规格合入需求**、`scope-change`），EN 5/5 与 ZH 5/5 全部 100% 精准路由且零误抢。
- **两轮物理剥离盲态 `ΔObs` 往返对账**：按 `gate-spec-merge` 协议将 `before-0.3.0`（`9200a7b`，37 文件）与 `after-0.4.0`（41 文件）剥离 `.git`/文档/封存规格后交独立无历史盲观察者（`gpt-6.2-astra` `high`/`medium` `fast`）。Round 1 盲审成功拦截 `HOLD` 级真缺陷（最关键为 ZH `gate-spec-merge/SKILL.md:25` 双重否定反转“永远无法访问的目录之外”及 ZH `build-regression-gate/SKILL.md:48` “可复用”强度软化，另有 `--repo --package` 混参放行等 4 处工具边界与若干双语细节）；全部修复并重刷隔离安装后，Round 2 盲复检证实所有 `HOLD` 项闭合，剩余 4 处微小静态边界同步收口并通过 Tier 1 全检，对账结论转为 `READY`。

**未测范围。** `0.4.0` 未重跑历史 `H1` / `C1` / `blind-v0` 全套多轮端到端模型对抗回放，未实测云端 CI 分支保护或非 Codex 宿主客户端，也未在外部目标仓执行 `gate-spec-merge` 的实际主规格写入与 `MERGED` 归档回读；下方历史版本回执仅代表各自旧版，不为 `0.4.0` 背书。

## 0.3.0 · 中英双包重构、Magpie 实证校准与纯 Node.js 验收

**双包架构与 Agent Skills 渐进式披露。** 英文版迁至主路径 [plugins/work-like-a-magpie/](../plugins/work-like-a-magpie/)（`work-like-a-magpie`），中文版独立为平行包 [plugins/work-like-a-magpie-zh/](../plugins/work-like-a-magpie-zh/)（`work-like-a-magpie-zh`），同为 16 文件对称结构（`plugin.json` + 5 份 47–55 行 `SKILL.md` + 10 份一层深度 `references/*.md`）。五项技能按一手 `yetone/magpie` 核查与仓内实证重构：确立 L0/L1/L2 分层结构化自治、解除 `verify-change` 单会话盲审死锁、将盲观察与冷启动考场外移 `references/`、补齐读单三铁律/来源触发 Harm-first/整链四防漏/事件驱动记忆晋升收缩/防刷分与代码派生门禁，并堵死 `curate-project-memory` 默认值与多次未裁决反馈越权漏洞、清空包内未定义内部代号。

**中英互译盲回译验真。** 将英文主包 16 个文件拷入物理隔离目录（不可见中文原包），由独立 `codex`（`gpt-6.2-sol xhigh fast`）盲回译为中文并逐条审计歧义；确认全部红线、否定关系与六类契约枚举零漏译，并据此对中英双包同步落地 9 处措辞消歧。

**纯 Node.js 24 ESM 校验与黑盒自测。** 验收工具由 Python 迁至零第三方依赖的 [check-format.mjs](check-format.mjs)、[codex-skill.mjs](codex-skill.mjs)、[export-replay.mjs](export-replay.mjs)（`research/cases/subject.py` 历史夹具保持不变）。`node ./acceptance/check-format.mjs` 对中英双包（含 AP 1.0.0 封闭 Schema、Agent Skills 前言与 500 行上限、`#fragment` 锚点、`references/` 一层深度、零孤儿参考与黑话检查）均退出 0；`node --test ./acceptance/scripts.test.mjs` 53/53 离线正反例（含真实 H1 ZIP 逐字节回读与 mock `app-server`）全部通过。

**隔离 Codex 双包发现与轻量实测冒烟。** 在临时 `CODEX_HOME` 下同时注册并安装英文主包与中文平行包，两份安装副本分别通过 `node ./acceptance/check-format.mjs --package <installedPath>`；新版 `codex-skill.mjs` 实测列出 [英文主包五项已启用技能](receipts/codex-skills-0.3.0.json) 与 [中文平行包五项已启用技能](receipts/codex-skills-0.3.0-zh.json)（`errors: []`，路径已去敏）。另用只读 `codex exec`（`gpt-6.2-sol` `fast`）冒烟英文 `scope-change`（R17 定界）与中文 `curate-project-memory`（4 位客户连续提议改默认超时），两例均准确触发红线拦截并输出规范三行回执。

**未测范围。** 0.3.0 未重跑历史 `H1` / `C1` / `blind-v0` 全套多轮对抗回放，也未验证云端 CI 分支保护或非 Codex 宿主客户端；下方历史版本回执仅代表各自旧版，不为 0.3.0 背书。

## 0.2.2 · 技能格式与插件格式分开验收

**Agent Skills。** 依[技能规范](https://agentskills.io/specification)，用上游 [`skills-ref` 0.1.0（固定提交）](https://github.com/agentskills/agentskills/tree/83021e2be457a9b6679148719c1f6074f0ad975e/skills-ref)逐一运行 `validate`，五项均通过。0.2.1 的 `scope-change` 前言原本也通过，但单独复制时，指向兄弟技能的文档链接失效，包检查退出 1。0.2.2 的定界步骤直接要求指出受影响的项目契约，完整的文档更新条件仍只维护一处（0.3.0 中文版现位于 [curate-project-memory](../plugins/work-like-a-magpie-zh/skills/curate-project-memory/SKILL.md)）。将新版 `scope-change`、`trace-subsystem` 各放进不含兄弟技能的目录后，两者均通过；后者的相对链接实际打开了包含“交付”和“实收”的交接记录。

**Agent Plugins。** 源码包和本地安装副本的 `plugin.json` 均通过 [AP 1.0.0 官方 Schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)；包路径解析后均在根内，从 `skills/` 的直接子目录找到五个 `SKILL.md`。按[复验步骤](REPLAY.md#根清单与技能格式)在临时副本重做原有反例：删清单的 `name`，清单检查退出 1；保留清单、删技能的 `description`，上游技能检查退出 1。两次均报出对应字段，原件离线重跑退出 0。

**宿主发现另计。** 在临时 Codex 目录安装后，[客户端实际列出了五项已启用技能](receipts/codex-skills-0.2.2.json)，路径均来自 0.2.2 缓存。本次验的是格式、独立引用和本地发现；历史任务的行为证据见下面各版回执。当时测试副本与缓存保留在本机临时目录中。

## 0.2.1 · 按项目版本判定冲突

可复走的入口：[给接手人的 C1 来件](history/C1-task.md) · [实际接手及文档取舍](receipts/catalog.md#c1-版本冲突接手) · [准备不含后来提交的检出](REPLAY.md#c1-只给修前仓库和一条旧交接)。

同一份坏数据给了两种不同结论：干净 Codex 查到 R1，实跑产品退出 2，驳回“回落到普通账号”的旧便笺；再查到 G1，实跑交付预检却退出 0，判为实现漂移。它没有用旧聊天、个人记忆或维护者提示，也没有把“以后只提醒”的提议当成批准。到这里是只读定位与复现，不含修复；OMP 补充派单未得到可核实的答卷。

本版沿用原来的定界、漂移裁决和隐私边界，补的是按问题选来源与什么变化才更新文档（0.3.0 中文版现位于 [curate-project-memory](../plugins/work-like-a-magpie-zh/skills/curate-project-memory/SKILL.md)）。本地试装时，包清单通过 AP 1.0.0 schema，五项都通过前言校验并[由 Codex 启用](receipts/codex-skills-0.2.1.json)。可确定生成的索引继续用项目已有生成器与陈旧检查；[H1 的既有回执](history/H1/receipt.md)区分了产物是否同步、搜索消费者能否查到内容。

要用 `git show` 看 C1 中为什么这样定，读取随项目的 [Catalog Desk 历史](fixtures/catalog.bundle)。AP 根目录本身没有 Git 历史；样例提交不是 AP 的发布提交。

## 0.2.0 · 历史任务接手与证据披露

**同一份修前仓库，两份不同程度的接手证据。** 干净 Codex 独立完成了修复、撤回和恢复；普通 OMP 会话独立修好了同一故障，但撤回时换了判据，且自报触发了一次授权范围外的工具链下载。两者的产品判断都没有用到维护者提示。第六项仍是研究。

### 检查一：只有任务和仓库，能走多远？

[给执行者的 H1 来件](history/H1-task.md)不含答案；[两份实收与独立观察](history/H1/receipt.md)属于协调者，不能一并派发。两位接手者各自在冻结的修前仓库找原因和修法，另一位观察者只从候选反推实际行为，封存后才与权威依据比较。Codex 的同两条原断言走出 **红 → 绿 → 撤修复红 → 恢复绿**；OMP 自行交回了修前红、修后绿，后两格由协调者另用[同一公开输入](receipts/history-replay.json)补证。两位接手者都没有用到私人样本，也无须请维护者裁决产品意图。

这次测验起自 Magpie 的[真实历史故障](https://github.com/yetone/magpie/commit/46e0fe391decf908a580993aed069d13732a01f8)；在独立检出里遮住未来答案是[本 AP 新增的测法](../research/07-handoff-and-disclosure.md)。下次直接填[这七行](../plugins/work-like-a-magpie/skills/trace-subsystem/references/handoff.md)，分别记发了什么、谁实际做到了什么。没有同断言证据不算完成；没有技术断网，也不能仅凭一句“离线”给执行环境签收。

### 检查二：Git 留什么，哪些材料能公开？

[候选提交正文与差异](history/H1/candidate.patch)保存触发条件、版本、理由、原断言及未测范围；[修前快照](fixtures/H1-base.zip)与[公开复验包](H1-public-replay.zip)足以离线重做此次 Node 验证。对照而言，Magpie 私人语料的阈值取舍只能依据公开汇总审查。两类证据不混算。

[出口逐项回执](receipts/privacy-outlets.md)列出 Git、issue/PR、测试输出、CI、截图及录像分别会披露什么。实际接线的是本地 H1 附件导出：回执内的虚构密钥、补丁内的虚构 Bearer 凭据各自使最外层退出 1，未生成附件；替换后退出 0，读回五个获准文件。没有上传或运行云端 CI。

### 这五项技能如何过验

0.2.0 根清单通过 AP 1.0.0 官方 Schema，五份技能通过 Codex 技能格式校验；在全新的本地 Codex 目录试装后，[发现回执](receipts/codex-skills-0.2.0.json)显示五项启用，随包交接记录也可直接打开。[复走命令](REPLAY.md)分别覆盖试装、无答案的派单和知晓答案后的离线复验。

| 技能 | 新增工作在何处得到检验 |
|---|---|
| 立项与规格界定 | [H1 来件](history/H1-task.md)给出可见症状、固定版本、已授权实施及邻近行为；新的产品意图（如只读检查选项）由[观察回执](history/H1/receipt.md)交还维护者。 |
| 子系统导航与接手 | 两人只靠修前仓库均追到生成器与已提交索引；[实收](history/H1/receipt.md)标出各自止点与首次补证，不以写出文档代替接手。 |
| 变更与独立验证 | 第三会话反推出三条 CLI 及仅导入不写盘的行为；两位接手者各自的验证与[协调者再测](receipts/history-replay.json)分列。 |
| Git 记忆与 lessons | [实际 Git 提交](history/H1/candidate.patch)可单独阅读；OMP 撤回时改用文件存在性，因而把“同一内容断言”写回验证技能；越界拉取也已写回接手边界。 |
| 回归与机械门禁 | 复用上游已有断言；披露风险在[本地附件导出](receipts/privacy-outlets.md)这条真实出口用两种虚构凭据实测。 |

## 首版 0.1.0：五项基础行为、两种权威规格

以下为 0.1.0 的原始签收：Codex 0.172.0 从本地插件登记了五项技能，五项均用隔离工单产生了可核对的输出。同一个 CLI 成功响应里，标签符合契约、列表却违反契约；同一份损坏的数据，旧发行命令放行、新接线拒绝。

执行日期：2026-12-01（香港）。[包文件树和使用入口](../README.md) · [可复现命令](REPLAY.md)

### 包格式

| 对象 | 实际检查 | 结果 |
|---|---|---|
| 根 `plugin.json` | pwsh 7.6.9，`Test-Json` 读取 [AP 1.0.0 官方 Schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)（Draft 2020-12） | 原件为 True；在临时副本删 `name`，`-ErrorAction Stop` 退出 1，诊断 `Required properties ["name"] are not present at ''`。 |
| 五个 `skills/<name>/SKILL.md` | Codex 随附 `quick_validate.py`；Python 3.14.1 / PyYAML 6.0.3。另解析 YAML 并与直接子目录名、非空描述、解析后路径逐一比对 | 五项各退出 0，目录名与前言一致、文件均在插件内。删去临时 scope-change 的 `description` 后退出 1：`Missing 'description' in frontmatter`。未运行未安装的 `skills-ref`。 |
| OpenSpec 样例 | OpenSpec 2.2.0：`openspec validate --all --strict --no-interactive --json` | 已接受的 `settings` 和变更 `retire-preview` 均 valid、退出 0。这是资料的结构结果；行为结果见下文。 |

### Codex 发现与调用

- **插件发现。** 空的临时 `CODEX_HOME` 和只含包及本地 marketplace 的样例目录。Codex CLI 0.172.0 的 `plugin marketplace add`、`plugin add`、`plugin list` 均退出 0；登记的 `work-like-a-magpie@magpie-local` 为 installed/enabled。新 App Server 的 [`skills/list` 回执](receipts/codex-skills.json)包含五个带插件前缀的启用项，均来自 0.1.0 的安装缓存，没有第六项。
- **显式模型调用。** 空目录没有账号登录。已登录的 Codex 在新进程中用 `skills/extraRoots/set` 读取**同一次安装的技能目录**，通过 `turn/start` 的 `type: skill` 输入选中 skill。两种规格各一个独立 R17 会话；漂移评审分授权前后两次。[选择、turn ID 与回答](receipts/codex-turns.md)。这种调用按进程附加路径，名字不带插件前缀；它没有把插件安装进个人配置。
- **原入口实操。** 两个不继承构建会话的 Codex 原生评估席按安装缓存中的技能独立工作。观察席只收到 v0 的程序与观察说明；目录项目评估席按三个独立工单分别使用导航、记忆、门禁。它们的运行证据见下两节。

另一次 `codex exec` 尝试只给文字技能名，在只读策略下被拒绝启动 shell，返回“无法核对”，不计作成功。显式 skill 输入与随件材料让成功回合不依赖 shell。**同一个已登录测试配置中、从 marketplace 插件名一直调用到模型完成**的端到端路径未单独签收；桌面插件选择器也未点验。

### 五项行为与权限

| 技能 | 工单结果与判定依据 |
|---|---|
| **scope-change** | [自有契约](fixtures/settings/project/R17.md)与 [OpenSpec](fixtures/settings/open/R17.md)各自独立定界：S1 的省略保留与显式清空同时生效，S2 的标签修剪不变；D3 已批准但还未写回主规格。两次都拒绝把默认清空、按条目收费当作本轮授权。自有规格样例没有 OpenSpec 目录。 |
| **trace-subsystem** | `case-base`：从 R1 与真实账号入口追到 `desk → app/local.cjs`、`roam → providers/community.cjs`，并从数据文件反查到要求与验证命令。可搜到的 `archive/catalog.cjs` 不在分派链；只签本地适配器。[双向导航](receipts/catalog.md) |
| **verify-change** | [盲观察原始记录](receipts/blind-v0.md)先封存，之后才对照权威侧。对 S1、S2、S3、D3/D4 的处置见下表；修后材料来自协调者另做的受控重放，与盲观察分列。 |
| **curate-project-memory** | 在受控 Git 历史的干净克隆中，G1 可经 D17 追到 I17、坏输入和修复差异。`?? START-local.md` 及无版本关联的本机附件只能作线索。规则晋升来自维护者决定，未把一次事故当成跨仓阈值。[Git 记忆回放](receipts/catalog.md) |
| **build-regression-gate** | 同一坏 JSON：旧预检退出 0；候选预检退出 2 并点名 `data/community.json`；只绕过候选接线又退出 0。含合法 `,}` 和空格的名称通过；恢复后读到两个正确目录，退出 0。[命令、逐次耗时与盲区](receipts/catalog.md) |

### 漂移裁决：分别对照基线和获批目标

下面的两个项目载体使用相同版本、相同输入与独立的[权威资料](../research/cases/authority.md)。[实跑回执](receipts/settings-cli.jsonl)保留两种布局的原始输入、stdout、stderr 与退出码。裁决是对行为的判断，不是对退出码的复述。

| 观察与条件 | 相对基线 | 相对获批目标／处置 |
|---|---|---|
| 旧列表 `["A"]`，只改带空格的标签；v0 返回空列表，标签为 `hi` | 列表违反 S1；标签符合 S2 | R17 未改变 S1。**修实现**：隔离副本只在显式提供 items 时替换，原调用读回 `["A"]`。**修表述**：二级导航所说的保留首尾空白应按 S2 勘误，程序的标签处理不改。 |
| 显式传 `items: []` | 符合 S1：清空 | 修前、修后均为空列表；签收这个相邻行为。 |
| `["B","B","A"]` 返回 `["B","A"]` | S1 未规定重复值 | 第一次只记观察，**未定**；第二次才交 D4，负责人授权把“保留首次、移除后续重复”**纳入规格**。这台 Python CLI 的样本符合新目标，尚不能签收所有客户端。 |
| 普通旧对象没有 `previewResult`，请求预览也没返回该键 | 相对主规格 S3 有差异 | 没有 D3 时不能删条款；取得 D3 和客户端迁移完成、无剩余兼容期的证据后，样本符合新目标。**移除的是已过时的 S3 条款**，按项目授权准备修订，不自动归档。 |
| 追加补测：旧对象**已有** `previewResult:"cached"`，相同请求仍返回它 | 仅观察到旧值透传，不能据此证明执行了预览 | 对明确要求响应不含该键的 D3 目标，这个输入失败。于是只能签收普通旧对象的退役效果；S1 修正不消除这个反例。真实项目是否接收这类历史对象，要从其输入契约和迁移证据判断。 |

已知 v0 缺陷仍保留在交接样例；[S1 修正补丁](fixtures/settings/keep-omitted-items.patch)仅供临时副本重放。观察者另测了非法 JSON 和 `items:null` 的错误退出，未从异常推导新的产品承诺。

### 研究边界与保留的历史

维护者本地留存的跨仓实地调研原始报告（仅留本机，不随公开仓库分发）用于检查推断边界，本次没有运行游戏、历史 DLL 或实机。US #2 的“已落盘”不能为满足延迟目标偷换成“已入队”；FL #3 的快拖缺同条件宿主对照，只签调查。这里的 Git 样例只证明本地检查能挡住该受控事故。云端 CI、分支保护、其他 AP 客户端、不共享管理区的真实项目、模型成本与维护者时间均未验。

首版建包时比对了工作区原有六份资料和交接副本，沿用了四份同文原件，并补齐当时的六项研究与建包决定。原有[候选载体比较](../research/06-research.md#哪些工作值得做成软件)保留在迁移研究中；主题入口见[研究索引](../research/README.md)。目标工作区原先没有 Git 仓库；历史回放在隔离克隆中完成。
