# H1 · 搜索索引生成命令成功，搜索仍读旧数据

这是一项限定范围的 [Magpie 修前版本](https://github.com/yetone/magpie/tree/46464a5772a2566527efb393a4cd28ef7de7c056)历史回放。包中的 `candidate.patch` 来自干净 Codex 的本地候选，含提出问题的角色、基线、决定原因、原断言与未测项。它不是上游后来合入的修复。两位接手者的结果见同目录 `receipt.md`。

## 给下一位做盲测

只交 H1 症状、版本、范围和正常仓库入口；不要交本目录或整个验收包，它们包含答案。原试验的派单在 AP 仓的 `acceptance/history/H1-task.md`。协调者用 `git fetch --depth=3 --no-tags` 只取上面的修前提交及当时可见的两次前序提交，在两个带空格的新目录各作一次独立克隆，移除远端；没有后来 refs、PR 或原会话。这个日期冻结测验是 AP 的设计。

## 离线复验已有候选

在 AP 工作区根打开 pwsh 7。随仓 `acceptance/fixtures/H1-base.zip` 是从该 Git 对象导出的 MIT 授权原文件，含真正的站点生成器、文档、已提交产物与原测试，仅用于复跑，不冒充完整的接手仓。无需 Go、npm 安装或登录。只有这份公开附件时，也可先取得上述精确提交，再在自己的可丢弃检出内按同样步骤运行。

```powershell
$ap = (Get-Location).Path
$case = "$ap/acceptance/history/H1"
$lab = Join-Path ([IO.Path]::GetTempPath()) ("index-replay-" + [guid]::NewGuid())
$src = Join-Path $lab 'Example Desk'
Expand-Archive -LiteralPath "$ap/acceptance/fixtures/H1-base.zip" -DestinationPath $src
$patch = "$case/candidate.patch"

function Invoke-H1Stage {
    Copy-Item -LiteralPath "$case/stale-en.json" -Destination "$src/site/public/search/en.json" -Force
    Push-Location "$src/site"
    try {
        node search-index.mjs
        "生成器退出：$LASTEXITCODE"
        node --test --test-reporter=tap '--test-name-pattern=each committed index is current|the new Download source section' search.test.mjs |
            Select-String '^(not )?ok [0-9]+ - search:'
        "原断言退出：$LASTEXITCODE"
    } finally { Pop-Location }
}

Invoke-H1Stage
git -C $src apply -- $patch
Invoke-H1Stage
git -C $src apply -R -- $patch
Invoke-H1Stage
git -C $src apply -- $patch
Invoke-H1Stage
```

每次都重置同一份合成过期输入。正常的生成器退出序列是 `0/0/0/0`，两条原断言的退出序列却是 **`1/0/1/0`**：旧版只剩一条虚构页面，候选能恢复 126 页。第一条断言逐字节比对各语言索引，第二条从消费者侧查找 Download source；不需要把可能很长的 expected/actual 输出带出本机。要单独复验 OMP 的候选，在新副本把 `$patch` 指向 AP 仓的 `acceptance/history/omp-candidate.patch`。

样本全由合成内容制成：真实形态的字段被换成示例标题、标签及路径；同一个占位标识在三个位置都替换为 `section-a`。保留了本故障依赖的路径空格、过期索引及“先置旧、再生成、后读回”的顺序。协调者先用未替换的虚构样本验证旧红新绿，再用包内样本跑完四阶段。完整数字在 AP 仓的 `acceptance/receipts/history-replay.json`。这组公开输入不含私人会话或真实账户样本。
