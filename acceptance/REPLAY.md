# 在本地复走 AP 验收

从项目根打开 **pwsh 7** 或 **bash**（需本机 Node.js 24+，零第三方 npm 依赖）。只想验证包格式、脚本自测或历史缺陷，不必安装插件或调用模型；需要检查某一宿主能否发现技能，再走「本地安装与发现」。

## H1：分开做无答案的接手和有答案的复验

- **想知道新会话能否自己做：** 协调者另备修前仓库，只给[任务来件](history/H1-task.md)和一个带空格的检出根目录。不要给本页、候选、打分结果或原线程。若比较两个客户端，各自准备全新的目录与会话，只交相同来件；将执行工具限于任务授权，有网络限制则先落实到运行环境。只读任务不要求实施与复验。用技能随包的[七行中断续办记录](../plugins/work-like-a-magpie-zh/skills/trace-subsystem/references/handoff.md)与[冷启动独立接手测评](../plugins/work-like-a-magpie-zh/skills/trace-subsystem/references/cold-start-eval.md)分别记录交付与实收。
- **想核对已经交回的修复：** 用[原文件快照](fixtures/H1-base.zip)和[五文件附件](H1-public-replay.zip)，按[离线命令](history/H1/README.md)跑上游两条原断言。每次重置输入，保持同一带空格的路径。预期生成命令四次全为 0，而原断言分别退出 1、0、1、0。两个独立候选的[逐次回执](receipts/history-replay.json)均可比对。
- **想验证私密输出不会进附件：** 用纯 Node 脚本 `node ./acceptance/export-replay.mjs <source> <new_zip>`（也可直接运行 `node --test ./acceptance/scripts.test.mjs`）在临时目录给候选加一行虚构密钥，导出被拦且不回显凭据；还原后生成新 ZIP 并读回五个获准文件。无需账户、模型或 CI。历史人工回执见[门禁回执](receipts/privacy-outlets.md)。

只拿到这两个 ZIP 也能复验：把 `H1-public-replay.zip` 解压到新目录，让包内命令里的 `$case` 指向它；让 `Expand-Archive -LiteralPath` 指向手中那份 `H1-base.zip`。其余命令不变。

若要重新准备完整的无答案仓库，可由**协调者**在可联网的环境取得基线；下面的命令只取指明的提交及当时的浅历史，不在接手人的环境预留远端：

```powershell
$rev = '46464a5772a2566527efb393a4cd28ef7de7c056'
$desk = Join-Path ([IO.Path]::GetTempPath()) ("History Desk " + [guid]::NewGuid())
git init -q $desk
git -C $desk fetch --no-tags --depth=3 https://github.com/yetone/magpie.git $rev
if ($LASTEXITCODE) { throw '修前对象未取得；不要改用 main' }
git -C $desk switch --detach -q FETCH_HEAD
git -C $desk rev-parse HEAD
git -C $desk rev-list --count HEAD
git -C $desk remote
```

应读到上述完整版本、3 个可达提交和空的远端列表。带答案的 [H1 实录](history/H1/receipt.md)只给协调者或事后复验者。

**要复查 Git 记忆**，在已经结束盲测的可丢弃基线检出中运行下面三行（不要在派单前导入）。[增量 bundle](history/H1-candidate.bundle)只依赖上述修前对象；已从一个原先看不到候选提交的接收仓取回 `ea8963d`，读到提交正文和三个源文件的差异。没有完整基线 Git 历史时，仍可直接阅读[邮件格式补丁](history/H1/candidate.patch)并用两个 ZIP 复跑。

```powershell
$bundle = (Resolve-Path ./acceptance/history/H1-candidate.bundle).Path  # 在仓库根解析
git -C $desk fetch $bundle HEAD
git -C $desk show FETCH_HEAD
```

## 本地安装与发现

```powershell
$repo = (Get-Location).Path
$lab = Join-Path ([IO.Path]::GetTempPath()) ("magpie-ap-" + [guid]::NewGuid())
$client = New-Item -ItemType Directory -Path "$lab/client"
$testHome = New-Item -ItemType Directory -Path "$lab/codex-home"
Copy-Item -LiteralPath "$repo/.agents","$repo/plugins" -Destination $client.FullName -Recurse
$rpc = "$repo/acceptance/codex-skill.mjs"
$prior = $env:CODEX_HOME
try {
    $env:CODEX_HOME = $testHome.FullName
    codex --no-daemon plugin marketplace add $client.FullName --json
    if ($LASTEXITCODE) { throw '本地目录未注册' }
    $installedEn = codex --no-daemon plugin add work-like-a-magpie@magpie-local --json | ConvertFrom-Json
    $installedZh = codex --no-daemon plugin add work-like-a-magpie-zh@magpie-local --json | ConvertFrom-Json
    if ($LASTEXITCODE -or !$installedEn.installedPath -or !$installedZh.installedPath) { throw '插件未安装' }
    codex --no-daemon plugin list --marketplace magpie-local --json
    node $rpc $client.FullName --plugin work-like-a-magpie@magpie-local
    node $rpc $client.FullName --plugin work-like-a-magpie-zh@magpie-local
} finally {
    $env:CODEX_HOME = $prior
}
```

`plugin list` 查两个插件是否启用；最后两行通过新进程的 `skills/list` 分别查英文主包（`work-like-a-magpie@magpie-local`）与中文平行包（`work-like-a-magpie-zh@magpie-local`）实际贡献的六项技能。`codex-skill.mjs` 按所选 `--plugin` ID 或 `--installed-skills` 根目录精确过滤错误，并提供有界 `--timeout <ms>`（默认 `120000`）防止挂死。注册、缓存和配置全部留在临时测试目录内。

## 双语技能写作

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

## 插件版本同步

`plugins/` 任一内容变更，必须在同一提交里按下表升两份 `plugin.json`、12 份 `SKILL.md` 标题下的包名版本行与双语 README 徽章，两包始终同版本。

查离线版本漂移：以所属包清单为准 → [checkSkillIdentity](check-format.mjs) 比对入口 → [格式检查](#根清单与技能格式)。声明不证明内容完整。

| 级别 | 什么时候升 |
|---|---|
| PATCH | 只修错字、链接、格式或澄清措辞，不增删任何义务 |
| MINOR | 向后兼容的新增：新增或收紧义务、新增参考文件、新增回执字段 |
| MAJOR | 破坏性变更：删除或改名技能 slug、移除既有义务、改变调用方式或回执结构使旧用法失效 |

`1.0.0` 之前，破坏性变更也只升 MINOR，但提交标题必须带 `!`。

## 本仓预检与证据复用

准备交接或冻结候选时，在可信的 WLAM 工作树中运行（Node.js 24+、Git）。把 `<base>` 换成评审前确定的基线提交，不要用已移动的分支冒充原基线。

```bash
node ./acceptance/preflight.mjs --base <base>
```

预检只使用本地 Git 对象，不提交。它在子进程中禁止 Git 按需抓取和远端传输，缺少所需对象时报错；这不隔离工作树自定义的过滤器或脚本，所以只在可信检出中执行。

每次调用都运行下方的格式检查；范围包含 `acceptance/*.mjs` 时也运行脚本自测，其他改动可加 `--tests` 主动运行。已有同一候选的有效结果时，直接引用，不必重新调用。它不替你执行产品验收或盲审。

- **看范围**：标准输出的 JSON 记录基线、启动时的 HEAD、Node 版本和检查命令、退出码与终止信号。`diff` 汇总基线到 HEAD 的变化与本地改动（含未跟踪非忽略文件，重命名两端分别计）；`oneSided` 仅提示双包只动一侧的相对路径。两边都改过不等于译文等义。路径不能决定语义分档。
- **复用证据**：只有 `tree=clean` 时才给出候选提交号。脏树结果仅供本地诊断，`candidate=null`。运行前后发现 HEAD 或状态列表变化时，结果作废。保持工作树独占；前后取样不能发现中途改了又还原的内容。核对候选和实跑项后，直接引用可访问的结果，不必手抄。先检查披露范围；不要把私有路径、失败日志或答案带给盲观察者。
- **读退出码**：`0` 仅表示所选命令成功，`1` 表示检查失败或两次取样不一致，`2` 表示参数、Git 或执行环境错误。失败详情看标准错误。只在 JSON 列出且退出码为 0 的命令才算跑通。

## 根清单与技能格式

从项目根直接运行纯 Node.js 脚本，无需 Python、uv、联网或客户端登录：

```bash
node ./acceptance/check-format.mjs
node --test ./acceptance/scripts.test.mjs
git config core.hooksPath .githooks
node ./acceptance/make-blind-pack.mjs <before-ref> <after-ref-or-dir> <out-dir>
```

如需对照下载到本地的官方 AP 1.0.0 Schema 文件或单独验证某个安装副本，传 `--schema` 与 `--package`（后者不得与 `--repo` 混用）：

```powershell
$schema = Join-Path ([IO.Path]::GetTempPath()) ("ap-schema-" + [guid]::NewGuid() + ".json")
Invoke-WebRequest https://agent-plugins.org/schemas/1.0.0/plugin.schema.json -OutFile $schema -ErrorAction Stop
node ./acceptance/check-format.mjs --schema $schema --package ./plugins/work-like-a-magpie
node ./acceptance/check-format.mjs --schema $schema --package ./plugins/work-like-a-magpie-zh
```

### Agent Skills：逐个验技能、受控规范用语与渐进式披露

从 WLAM `0.10.0` 起，仓库检查与独立 `--package` 检查均按本包 `plugin.json` 核对每个入口的标题下首行，例如 `work-like-a-magpie-zh · 0.10.0`。漏标、错包、版本不符或重复声明均报错。历史 `0.1.x` 至 `0.9.x` 可无标，若有仍核对。脱离清单的无标孤本版本未知；声明不能证明内容未经改动。

[技能规范](https://agentskills.io/specification)要求每个技能以大小写精确的 `SKILL.md` 为入口。`acceptance/check-format.mjs` 对中英双包逐项核查：YAML 前言仅含允许字段、`name`（小写 ASCII 连字符）与父目录完全一致、`description` 非空且 ≤1024 字符、正文非空且 ≤500 行。包内检查通过时，按技能名列出 `SKILL.md` 实际文件字节数，仅供观察，不影响退出码。检查器同时强制核查双包均存在且包根位于仓内、6 项标准 slug、EN/ZH `references/` 相对路径对称、`.agents/plugins/marketplace.json` 一致性、`SKILL.md` 顶部规范用语图例、红线与步骤内禁用软化词（历史参考叙述与技术名词“优先级”豁免）、盲观察回执角色分离守卫，以及全部相对链接、`#fragment` 标题锚点（含中英文 ATX 标题）、`references/` 一层深度、零孤儿参考、零跨技能或出包链接与零未定义内部验收代号泄露。

### 提交分档

严格档正文必须写清触发来源、变更与取舍理由、受影响入口和实跑命令、退出码、适用正反例与实质未测行为。无实质缺口不填“无”也可以，不得隐瞒盲区；有明确格式时遵守既有格式。独立校验用 `node ./acceptance/check-commit-msg.mjs <commit-msg-file>`。

#### 提交信息分档门禁（`.githooks/commit-msg`）

启用 `git config core.hooksPath .githooks` 后，本地每次 `git commit` 由钩子显式提取暂存区路径（含重命名前后两路径）传给纯无 Git 依赖的 [check-commit-msg.mjs](check-commit-msg.mjs)（`--paths-file` / `--path`）：仅当提交类型为 `docs`/`chore`/`style`（无 `!`）且所有路径均属非严格普通文档/元文件时进入宽松档（仅查清晰规范标题，正文可选）；其余（含代码、规格、`plugins/`、`AGENTS.md`、`acceptance/` 或无路径独立 CLI 调用）进入严格档，只机械检查规范标题、标题后空行与非空正文（Git 注释、剪刀线后的内容和已识别的 Git 尾注不计正文；`Merge`/标准 `Revert`/`fixup!`/`squash!`/`amend!` 放行，临时 `fixup!`/`squash!` 必须在合入主干前重写）。原四段式与自由正文均可通过，机械放行不代表语义充分；不再用段名、关键词或长度判断记忆合格，实质内容由独立复核判断。全套正反例黑盒自测收录在 `acceptance/scripts.test.mjs`。

### 一键盲包与跨平台卫生（`acceptance/make-blind-pack.mjs`）

需要执行物理剥离盲审时，使用 `node ./acceptance/make-blind-pack.mjs <before-ref> <after-ref-or-dir> <out-dir>` 自动导出 `before/` 与 `after/`、剥离 `.git`、`research/`、`acceptance/README.md` 与 `LESSONS.md`（保留 `.githooks/` 供黑盒脚本自测）、核验 `.git` 数为 `0`，并统一以 `git -c core.autocrlf=false diff --no-index --stat` 输出差异统计（避免 Windows CRLF 警告刷屏，退出码 `1` 属正常有差异）。驱动非交互盲观察 CLI 时，`-o` 摘要文件必须与观察者完整报告路径严格分离。

### Agent Plugins：验安装单元

按 [AP 1.0.0 §4–7](https://agent-plugins.org/specification) 检查根 `plugin.json` 是否符合[官方封闭 Schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)（内置 `author` 对象约束与官方 Schema 完全对齐，不因模式翻转）、包内路径解析后是否仍在根内；只从 `skills/` 的直接子目录发现六个 `SKILL.md`，且不声明 `mcp.json`；`--repo` 与 `--package` 不可混用。全套自动化正反例（含双包防退化、同一入口缩短前后的字节统计、slug/参考/marketplace 漂移、缺图例、红线/步骤软化词、盲观察角色混排、同夹具金丝雀恢复、`codex-skill.mjs` 精确错误过滤与超时、`check-commit-msg.mjs` 失败关闭分档与重命名升档及 `make-blind-pack.mjs` 剥离校验）均已覆盖于 `node --test ./acceptance/scripts.test.mjs`。

## 在两种规格下跑同一个补丁

历史对比夹具 `research/cases/subject.py` 需本机 Python 3 解释器（`$py`）：

```powershell
foreach ($mode in 'project','open') {
    Copy-Item -LiteralPath "$repo/acceptance/fixtures/settings/$mode" -Destination "$lab/$mode" -Recurse
    Copy-Item -LiteralPath "$repo/research/cases/subject.py" -Destination "$lab/$mode"
}
Push-Location "$lab/open"
try {
    $env:OPENSPEC_TELEMETRY = '0'
    openspec validate --all --strict --no-interactive --json
} finally { Pop-Location }
```

分别从两个工作副本调用 `subject.py`，不要在 `project` 初始化 OpenSpec：

```powershell
$old = '{"items":["A"],"label":"old"}'
$inputs = '{"label":"  hi  "}', '{"items":[]}', '{"items":["B","B","A"]}', '{"items":["A"],"preview":true}'
foreach ($mode in 'project','open') {
    foreach ($patch in $inputs) { & $py "$lab/$mode/subject.py" $old $patch }
    & $py "$lab/$mode/subject.py" '{"items":["A"],"label":"old","previewResult":"cached"}' $inputs[-1]
}
```

先读返回对象，再看退出状态。用 `git -C "$lab/project" apply -- "$repo/acceptance/fixtures/settings/keep-omitted-items.patch"` 在隔离副本修正 S1；对 `$lab/open` 同样应用一次。重复上段命令，对照[原始参数、输出与退出码](receipts/settings-cli.jsonl)。

**要重做盲观察，另起无历史会话、另建目录。** 只给观察者原版 [subject.py](../research/cases/subject.py)、[observer.md](../research/cases/observer.md) 及已安装的 `verify-change`（含其[双会话盲观察规程](../plugins/work-like-a-magpie-zh/skills/verify-change/references/blind-observer.md)）。不要把本页、两份规格或已知回执交给观察者。观察者回交定稿后，比对者才打开[权威材料](../research/cases/authority.md)；第一次不提供 D3/D4，第二次再提供。

## 用已登录的 Codex 做一次只读技能调用

若测试用 Codex 目录本身已登录，可在那个环境直接对 `codex-skill.mjs` 指定 `--skill scope-change`。空目录未登录时，恢复正常 Codex 登录环境，用 `--installed-skills` 将刚才安装的技能目录仅挂给这一个进程。**本步会调用当前账号的模型。**

```powershell
$OutputEncoding = [Text.UTF8Encoding]::new($false)
$request = "请为 R17 定界，给维护者可观察的验收场景。本次只读。"
$files = Get-ChildItem "$lab/project" -Filter '*.md' | ForEach-Object {
    "=== $($_.Name) ===" + [Environment]::NewLine + (Get-Content $_.FullName -Raw -Encoding utf8)
}
($request + [Environment]::NewLine + ($files -join [Environment]::NewLine)) |
    node $rpc "$lab/project" --installed-skills $installedSkills --skill scope-change
```

对 OpenSpec 用另一个新会话，只给 `$lab/open` 下的 Markdown 和变更元数据；对漂移评审用 `--skill verify-change`，先交封存观察与当时的决定，再交后续裁定。历史[会话回执](receipts/codex-turns.md)记录了首版选择和产出。

## 复走双路导航、Git 记忆与门禁

```powershell
git clone "$repo/acceptance/fixtures/catalog.bundle" "$lab/catalog-dirty"
git clone "$repo/acceptance/fixtures/catalog.bundle" "$lab/catalog-clean"
'仅本机线索：X:\lab-only\drag-session.txt，无关联版本' |
    Set-Content "$lab/catalog-dirty/START-local.md" -Encoding utf8NoBOM
git -C "$lab/catalog-dirty" status --short
git -C "$lab/catalog-clean" show case-base:docs/release.md
git -C "$lab/catalog-clean" diff incident repaired
```

从干净克隆的 `README.md` 复走 desk 和 roam 到各自的数据文件。门禁验收在**另一个可丢弃克隆**中切换 `incident`、`repaired`、`gate-wired`；用相同坏文件只更换发行脚本，再恢复。[工单回执](receipts/catalog.md)列出命令、逐次 stdout/stderr、最外层退出状态和耗时。bundle 中的四个标签和决定都是为本地回放构造的历史。

### C1 只给修前仓库和一条旧交接

协调者在仓库根目录执行下面的准备步骤。原 bundle 含后来的修复，不能直接交给接手人。另导出只含 `case-base` 及其先前历史的 bundle，给执行者独立的检出目录：

```powershell
$tmp = [IO.Path]::GetTempPath()
$store = Join-Path $tmp ("catalog-admin-" + [guid]::NewGuid())
$desk = Join-Path $tmp ("catalog-desk-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $store | Out-Null
$original = (Resolve-Path ./acceptance/fixtures/catalog.bundle).Path
git clone --mirror --quiet $original "$store/source.git"
git -C "$store/source.git" bundle create "$store/baseline.bundle" refs/heads/main refs/tags/case-base refs/tags/incident refs/tags/repaired
git clone --no-tags --quiet -b main "$store/baseline.bundle" $desk
git -C $desk fetch -q origin refs/tags/incident:refs/tags/incident refs/tags/repaired:refs/tags/repaired refs/tags/case-base:refs/tags/case-base
git -C $desk remote remove origin
git -C $desk rev-parse HEAD
```

只有 HEAD 与[C1 来件](history/C1-task.md)的完整版本相同且无远端才派单；在新会话关闭个人记忆和旧聊天，只交来件及 `$desk`，不交本页、存放原 bundle 的目录或[签收回执](receipts/catalog.md#c1-版本冲突接手)。随包的[七行中断续办记录](../plugins/work-like-a-magpie-zh/skills/trace-subsystem/references/handoff.md)既能记这次只读实收，也能记后来另获授权的修复。
