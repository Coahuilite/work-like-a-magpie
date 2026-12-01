# 哪些材料能随 H1 附件带走？

**本机实际拦住了两次导出。** 一次把虚构测试密钥放进交接回执，一次把虚构 Bearer 凭据放进候选补丁；两次都退出 1，没有生成附件，错误没有回显凭据。还原后同一命令退出 0，生成了[可公开复验的附件](../H1-public-replay.zip)。没有上传。

## 什么进 Git，什么只留在获准环境

| 证据的用途 | H1 或 Magpie 的实际例子 | 后继者能做什么 |
|---|---|---|
| 接手必须能找回 | [H1 来件](../history/H1-task.md)给症状、修前版本和授权；[候选的提交正文及 diff](../history/H1/candidate.patch)给出提出者角色、触发状态、决定原因、原断言、四阶段结果和未测范围。 | 直接读补丁即可理解为什么改；也可在有修前对象的仓库从[单提交 Git bundle](../history/H1-candidate.bundle)取回真正的候选提交。当前 AP 目录没有 Git 仓库，提交生成于隔离仓。 |
| 可公开重放 | [合成过期索引](../history/H1/stale-en.json)保留同一标识的三处关系，另保留有空格的目录和输入 → 生成 → 读回的顺序；[替换前后实测](history-replay.json)表明公开输入仍触发原缺陷。 | 配合[修前文件](../fixtures/H1-base.zip)，按[两条原断言](../history/H1/README.md)重跑。样本是合成的，并非摘取私人会话。 |
| 只能审查决定 | [Magpie 的阈值提交](https://github.com/yetone/magpie/commit/e96a8d2d400ae6328b7d7b60d39c9dcc7001cf61)记录了维护者在本机私人片段上的汇总：提高阈值会漏掉需遮蔽的名字，因此未调高默认值。 | Git 留方法、版本、样本范围、取舍和局限；可审查推理，不能从汇总重做原测量。本 AP 没有取得原文、重跑私人评估或把明细交给模型。 |

**实际使用技能。** 把 H1 的公开事实和上述已公开的阈值结论交给一个新的只读 Codex 会话，显式选中隔离安装的 0.2.0 `curate-project-memory`（`turn/start` 的 `type: skill`，回合 `01a22ff0-6684-7dd1-8423-e10d649e115b`，状态 `completed`）。回答把基线、候选、合成输入及原断言列为 Git 中可复跑的依据，把阈值列为只能审查的公开汇总，注明没有原文、未复测。它使用的是已知证据，没有替代行为实测。

## 实跑：检查最终要装进 ZIP 的内容

导出命令（0.2.0 时为 `export-replay.py`，0.3.0 已等价迁至 [export-replay.mjs](../export-replay.mjs)）只接收 `README.md`、`stale-en.json`、`candidate.patch`、`receipt.md`、`LICENSE-upstream.txt` 五个本地 UTF-8 普通文件。先检查内容，再把**同一份字节**写入新附件；不覆盖已存在的附件。试验在临时合成用户目录执行，没有给子进程传递真实凭据。

| 放入候选目录的内容 | 最外层结果 | 收件方实际可见 |
|---|---|---|
| 回执多出一行虚构测试密钥 | 1，目标 ZIP 不存在 | `receipt.md:33: 请用合成值替换凭据并重新导出` |
| 恢复回执，在补丁末另放一行虚构 Bearer 请求头 | 1，目标 ZIP 不存在 | `candidate.patch:87: 请用合成值替换凭据并重新导出` |
| 恢复两份正文，目录中仍有一份白名单外的虚构原始日志 | 0，ZIP 可打开 | 恰好五个成员，逐一读回与获准原件相同；原始日志不在包内。 |

再从**交付的两个 ZIP**解压到一个新目录，按包内补丁和样本实跑，而非直接读源码目录：四次生成命令均退出 0，英语页数依次为 1、126、1、126，两条原断言随之红、绿、红、绿。

从项目根的 pwsh 7 用已有 Python 3 可重复第一条阻断和恢复：

```powershell
$repo = (Get-Location).Path
$lab = Join-Path ([IO.Path]::GetTempPath()) ("ap-disclosure-" + [guid]::NewGuid())
$src = Join-Path $lab 'Example User'
New-Item -ItemType Directory -Path $lab | Out-Null
Copy-Item -LiteralPath "$repo/acceptance/history/H1" -Destination $src -Recurse
$gate = "$repo/acceptance/export-replay.py"; $out = Join-Path $lab 'evidence.zip'
$demo = 'AP_DEMO_KEY_' + 'FICTITIOUS_REPEAT_0123'
[IO.File]::AppendAllText("$src/receipt.md", "`n$demo`n")
python $gate $src $out
"退出=$LASTEXITCODE；已生成=$(Test-Path -LiteralPath $out)"     # 1；False
Copy-Item -LiteralPath "$repo/acceptance/history/H1/receipt.md" -Destination "$src/receipt.md" -Force
Set-Content -LiteralPath "$src/raw-transcript.log" -Value $demo
python $gate $src $out
"退出=$LASTEXITCODE；已生成=$(Test-Path -LiteralPath $out)"     # 0；True
$zip = [IO.Compression.ZipFile]::OpenRead($out)
try { $zip.Entries.FullName } finally { $zip.Dispose() }
```

## 哪个出口受保护？

| 出口 | 此次实际能看见什么 | 门禁覆盖与剩余判断 |
|---|---|---|
| 本地 H1 证据附件 | 上述五份将交给接收者的文本 | 阻止已知测试标记（`AP_DEMO_KEY_` 后至少 12 个字母、数字、下划线或连字符）及显式的 `Authorization: Bearer` 值；不识别任意秘密、姓名、可反查的关系或所有编码变体。公开前仍须审读。 |
| Git 提交正文与 diff | 候选使用虚构提交者地址、公开版本、相对路径和原断言；补丁的正文及代码都经人工阅读 | 这份补丁**装入本附件时**受上述文本检查。它不是 Git 钩子，其他提交、作者身份、未选中的差异不受保护；不要打包整个研究工作区。 |
| issue / PR 正文 | 本次没有创建或编辑远端工单，只有本地合成来件 | 没有出站请求或自动检查；以后发布正文，要审正文和其附件，而不是仅审 diff。 |
| 测试失败输出 | Node 的原断言能打印完整 expected/actual；[可交付的回执](history-replay.json)只摘安全的断言名、退出状态和页数 | 原始终端输出不进附件；若改用私人样本，其中的失败详情只能在获准环境查看。没有为所有终端安装过滤器。 |
| CI 日志 | 该 AP 无 CI 作业，本次没有发往 runner 或日志服务 | 无 CI 门禁结论。如果把此附件接到 CI，应在上传前复用导出命令；普通回归和不受信任的贡献代码不取得发布令牌、真实凭据或私人样本。 |
| 截图 | H1 没有生成截图；文本白名单不收图片 | 无 OCR 检查。Magpie 的预览实践是另一条[有明确边界的出口](../../research/07-handoff-and-disclosure.md#公开复跑与审查私人测量是两种交付)。 |
| 录像 | H1 没有生成或上传录像 | 未检查视频画面、音轨或元数据，不能从文本门禁推断录像安全。 |

[离线修前快照](../fixtures/H1-base.zip)是单独的已公开上游材料：由固定 Git 对象导出，包含 `LICENSE`、所需站点文件和原测试，不从测试用户目录或私人日志取材。单提交 bundle 另存已审过的候选 Git 对象；接收端以公开修前提交为前置，只取回一个候选提交及其三个源文件的差异。这两个文件均不经五文件附件导出器。
