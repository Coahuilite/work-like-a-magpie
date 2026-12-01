# 在本地复走 AP 验收

从项目根打开 **pwsh 7**。只想验证历史缺陷，不必安装插件或调用模型。需要检查某一宿主能否发现技能，再走「本地安装与发现」。示例中的 `$py` 是本机实际使用的 Python 3，可换成自己的 Python 3 解释器。

## H1：分开做无答案的接手和有答案的复验

- **想知道新会话能否自己做：** 协调者另备修前仓库，只给[任务来件](history/H1-task.md)和一个带空格的检出根目录。不要给本页、候选、打分结果或原线程。若比较两个客户端，各自准备全新的目录与会话，只交相同来件；将执行工具限于任务授权，有网络限制则先落实到运行环境。只读任务不要求实施与复验。用技能随包的[简短记录](../plugins/work-like-a-magpie/skills/trace-subsystem/references/handoff.md)分别记录交付与实收。
- **想核对已经交回的修复：** 用[原文件快照](fixtures/H1-base.zip)和[五文件附件](H1-public-replay.zip)，按[离线命令](history/H1/README.md)跑上游两条原断言。每次重置输入，保持同一带空格的路径。预期生成命令四次全为 0，而原断言分别退出 1、0、1、0。两个独立候选的[逐次回执](receipts/history-replay.json)均可比对。
- **想验证私密输出不会进附件：** 按[门禁回执](receipts/privacy-outlets.md)在临时目录给候选加一行虚构密钥，导出被拦；还原后打开 ZIP 读回内容。无需账户、模型或 CI。

只拿到这两个 ZIP 也能复验：把 `H1-public-replay.zip` 解压到新目录，让包内命令里的 `$case` 指向它；让 `Expand-Archive -LiteralPath` 指向手中那份 `H1-base.zip`。其余命令不变。这条交付路径已在新的 Windows 临时目录实跑。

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
$bundle = (Resolve-Path ./acceptance/history/H1-candidate.bundle).Path  # 在 AP 根解析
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
$py = "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe"
$rpc = "$repo/acceptance/codex-skill.py"
$prior = $env:CODEX_HOME
try {
    $env:CODEX_HOME = $testHome.FullName
    codex --no-daemon plugin marketplace add $client.FullName --json
    if ($LASTEXITCODE) { throw '本地目录未注册' }
    $installed = codex --no-daemon plugin add work-like-a-magpie@magpie-local --json | ConvertFrom-Json
    if ($LASTEXITCODE -or !$installed.installedPath) { throw '插件未安装' }
    $installedSkills = Join-Path $installed.installedPath 'skills'
    codex --no-daemon plugin list --marketplace magpie-local --json
    & $py $rpc $client.FullName
} finally {
    $env:CODEX_HOME = $prior
}
```

`plugin list` 查插件是否启用；最后一行通过新进程的 `skills/list` 查它实际贡献的技能。版本对照[根清单](../plugins/work-like-a-magpie/plugin.json)，名称对照该版包里的五个技能目录；每项均应启用并属于 `work-like-a-magpie@magpie-local`。注册、缓存和配置留在临时测试目录内。

## 根清单与技能格式

从项目根执行，不依赖上面的 Codex 试装。作者端需有 uv、Git 和 Python 3.11+；首次运行取得官方 Schema 和校验器。使用这个插件本身不需要这些工具。

```powershell
$schema = Join-Path ([IO.Path]::GetTempPath()) ("ap-schema-" + [guid]::NewGuid() + ".json")
Invoke-WebRequest https://agent-plugins.org/schemas/1.0.0/plugin.schema.json -OutFile $schema -ErrorAction Stop
uv run --script ./acceptance/check-format.py --schema $schema
if ($LASTEXITCODE) { throw '包格式未通过，见上方文件及原因' }
```

保留 Schema 和 uv 的依赖缓存后，可用 `uv run --offline --script ./acceptance/check-format.py --schema $schema` 离线重跑。默认验源码包；加 `--package <插件根目录>` 可验安装副本。

### Agent Skills：逐个验技能

[技能规范](https://agentskills.io/specification)由 [agentskills/agentskills](https://github.com/agentskills/agentskills)维护。脚本对每个技能调用上游 [`skills-ref validate`](https://github.com/agentskills/agentskills/tree/83021e2be457a9b6679148719c1f6074f0ad975e/skills-ref)，检查 YAML 前言和命名。另验入口文件名大小写、目录与前言原名一致、操作正文非空。为了让本项目每项技能都能单独交付，正文里指向随附材料的 Markdown 链接与图片必须在**本技能目录内**找到目标。这项检查不替代用真实工单验证技能是否有用。

### Agent Plugins：验安装单元

按 [AP 1.0.0 §4–7](https://agent-plugins.org/specification)检查根 `plugin.json` 是否符合[官方 Schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)、包文件解析后是否仍在根内；只从 `skills/` 的直接子目录发现名为 `SKILL.md` 的普通文件。本包交付五项、无 MCP 服务；Codex marketplace 不参与这一步。

两个既有反例只在临时副本中做：从一份的 `plugin.json` 删 `name`，从另一份的 `skills/scope-change/SKILL.md` 前言删 `description`。用同一命令的 `--package` 分别指向副本；两次都应退出非零，并指出各自缺少的字段。

## 在两种规格下跑同一个补丁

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

**要重做盲观察，另起无历史会话、另建目录。** 只给观察者原版 [subject.py](../research/cases/subject.py)、[observer.md](../research/cases/observer.md) 及已安装的 verify-change。不要把本页、两份规格或已知回执交给观察者。观察者回交定稿后，比对者才打开[权威材料](../research/cases/authority.md)；第一次不提供 D3/D4，第二次再提供。

## 用已登录的 Codex 做一次只读技能调用

若测试用 Codex 目录本身已登录，可在那个环境直接对 `codex-skill.py` 指定 `--skill scope-change`。本次空目录未登录：恢复正常的 Codex 登录环境，用 `--installed-skills` 将刚才安装的技能目录仅挂给这一个进程。两种方式都从对应的 `skills/list` 选择路径；后者的输入名不带插件前缀。**本步会调用当前账号的模型。**

```powershell
$OutputEncoding = [Text.UTF8Encoding]::new($false)
$request = "请为 R17 定界，给维护者可观察的验收场景。本次只读。"
$files = Get-ChildItem "$lab/project" -Filter '*.md' | ForEach-Object {
    "=== $($_.Name) ===" + [Environment]::NewLine + (Get-Content $_.FullName -Raw -Encoding utf8)
}
($request + [Environment]::NewLine + ($files -join [Environment]::NewLine)) |
    & $py $rpc "$lab/project" --installed-skills $installedSkills --skill scope-change
```

对 OpenSpec 用另一个新会话，只给 `$lab/open` 下的 Markdown 和变更元数据；对漂移评审用 `--skill verify-change`，先交封存观察与当时的决定，再交后续裁定。客户端以 [`turn/start` 的显式 skill 输入](https://learn.chatgpt.com/docs/app-server#skills)载入 `SKILL.md`；流程不要求模型启动 shell，也不为验证打开安装权限。[会话回执](receipts/codex-turns.md)记录实际选择和产出。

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

协调者在 AP 根目录执行下面的准备步骤。原 bundle 含后来的修复，不能直接交给接手人。另导出只含 `case-base` 及其先前历史的 bundle，给执行者独立的检出目录：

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

只有 HEAD 与[C1 来件](history/C1-task.md)的完整版本相同且无远端才派单；在新会话关闭个人记忆和旧聊天，只交来件及 `$desk`，不交本页、存放原 bundle 的目录或[签收回执](receipts/catalog.md#c1-版本冲突接手)。原来的[七行交接记录](../plugins/work-like-a-magpie/skills/trace-subsystem/references/handoff.md)既能记这次只读实收，也能记后来另获授权的修复。

本次回放的临时副本仍留在本机：宿主拒绝了批量清理，未改走其他方式。回收空间时，需由本机有权限的操作者确认临时目录用途，并保留仍供 OMP 会话使用的检出；上述复验不依赖这些副本。
