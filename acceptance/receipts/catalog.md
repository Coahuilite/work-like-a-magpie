# Catalog Desk｜本地回放回执

**当前 `main` 已批准 G1，却仍会放过 I17；建议采用 `gate-wired` 的接线。** 对同一份损坏的供应方目录，候选发行命令退出 **2** 并点名 `data/community.json`；只换回旧接线就退出 **0**。修复输入后，候选入口打印两个账号的目录并退出 **0**。

基线：`case-base` / `main` = `54e36f4`，候选：`gate-wired` = `457e4b0`。样例的四个 Git 标签保存在 [catalog.bundle](../fixtures/catalog.bundle)。从项目根执行 `git clone ./acceptance/fixtures/catalog.bundle <新临时目录>`；下文文件名在克隆内解析，命令均从克隆根执行。实测环境：Windows、Node v24.12.0、pwsh 7.6.9。

## 工单 1 · `trace-subsystem` · desk 路标正确；roam 要从旧导航转到供应方适配器

README（`README.md`） 能带到命令和 R1「读取自己的目录」（`docs/catalog.md#r1-读取自己的目录`）。R1 链到目录子系统页（`docs/subsystem.md`），该页也链回 R1。它指出要查 `migrated`，但仍提到迁移账号的旧负责人；以下是基线实际生效的导航。

| 从用户输入找实现（也是最短验证命令） | `profiles.json` 中的选择条件 → 负责组件 → 读入文件 | 基线实跑：stdout；退出码 |
|---|---|---|
| `node bin/show.cjs desk` | `desk.migrated=false` → `app/local.cjs` 的 `catalogFile()` → `data/local.json` | `Desk, North`；0 |
| `node bin/show.cjs roam` | `roam.migrated=true` → `providers/community.cjs` 的 `catalogFile()` → `data/community.json` | `Travel, West`；0 |

两路共用 `bin/show.cjs`：第 20 行把命令的账号参数交给 `show(user)`；第 3–10 行加载配置和两个适配器，按账号状态选择；第 12–17 行由 **show** 读取所选文件、用 `JSON.parse` 解码，原样打印 `displayName`，或在 stderr 输出文件名及错误并返回 2。适配器只选路径，不负责解析。实际调用和输出见表；工单 3 还观察到供应方数据坏时没有回落到 desk。

**反查：** 从任一数据文件回到同一行的 `catalogFile()` → `show` 的分派 → 子系统页 → R1；从发行入口反查则走 G1「目录可读」（`docs/release.md#g1-目录可读`） → R1 → 同一子系统页。旧的 `archive/catalog.cjs` 虽也导出 `catalogFile()`，却指向 `data/retired.json`，不在 `show` 的导入或分派中。这两条命令可到达随仓交付的本地组件；没有从它们触达线上供应方或部署系统的证据。

## 工单 2 · `curate-project-memory` · G1 可以重建；本机便笺只留作线索

在干净检出逐份打开了 **G1（`docs/release.md#g1-目录可读`） → 批准决定 D17（`decisions/D17.md`） → 事故回执 I17（`records/I17.md`）**，并与标签差异及工单 3 的真实运行对照：

- `incident`（`b1a73fa`）：迁移目录的对象末尾多了一个逗号；读取 roam 失败，旧交付入口只读 desk，因而放行。
- `git diff incident repaired`（修复 `7b22bf8`）：执行相关的唯一变化是 `data/community.json` 从 `{"displayName":"Travel, West",}` 改为 `{"displayName":"Travel, West"}`；名称中的逗号和空格保留，解析器未动。另新增原始回执 `records/I17.md`。
- `git diff repaired case-base`：加入 D17、G1 和 LESSONS 经验索引（`LESSONS.md`）。目录维护者明确批准：desk、roam 都要从本地交付入口实际读取；任一失败须点名输入，且传到最外层。**批准来自 D17，触发原因是 I17**，不是从单次故障推导一条普适规则。LESSONS 留历史出处，当前义务只在 G1 维护。该提交没有改发行脚本。
- 基线样例的 `git status --short` 标出 `?? START-local.md`；同版本干净检出没有该文件，`git log --all -- START-local.md` 无记录。便笺只给出 `X:\lab-only\drag-session.txt`，没有提交或制品版本。干净检出无法还原这个附件，也不能用它解释 I17。若后来找到带版本关联的原件，在原调查中补证；不把线索抄进 G1 或 LESSONS。

**可直接用于候选变更的说明：**「I17 的数据修复恢复了当次 roam 读取，旧发行入口仍只运行 desk。按 D17/G1 保留现有交付命令，让它依次调用产品读取 desk 与 roam，首个非零状态原样交给外层。历史坏输入从放行变为报出文件并失败；合法标点保留，数据恢复后两路均成功。验证限本地样例。」`git diff case-base gate-wired` 只改 `release/preflight.ps1`；候选标签不能作为已发布凭证。

## 工单 3 · `build-regression-gate` · 同一个坏输入，只有接入 roam 的发行命令会拦

裁判是 R1 规定的用户输出与 D17 规定的**最外层状态**，不另造解析器或扫描所有逗号。`产品` = `node bin/show.cjs roam`；`发行` = `pwsh -NoProfile -File release/preflight.ps1`。候选脚本（`git show gate-wired:release/preflight.ps1`）依次对 desk、roam 运行产品命令；每次立即查看 `$LASTEXITCODE`，若非零就原值退出，两次成功才返回 0。

| 版本／输入 | 原入口 | 外层退出 | stdout（按行）／stderr | 耗时 |
|---|---|---:|---|---:|
| `incident`，对象末尾多逗号 | 产品 | 2 | 无 stdout；stderr 为下方原文 | 43 ms |
| 同一事故版本和数据 | 发行（旧） | 0 | 仅 `Desk, North`，无诊断；漏跑 roam | 286 ms |
| `repaired`，仅修复该数据 | 产品 | 0 | `Travel, West` | 35 ms |
| `gate-wired`，合法近似：名称内部含字面量 `,}`，首尾各两个空格 | 发行（候选） | 0 | `Desk, North`；第二行逐字见下方 | 332 ms |
| `gate-wired`，原样换入 `incident` 的坏文件 | 发行（候选） | 2 | 先输出 `Desk, North`；stderr 点名供应方文件，见下方 | 311 ms |
| **绕过对照**：保留同一坏文件，只将发行脚本换回 `case-base` | 发行（旧接线） | 0 | 仅 `Desk, North`，无诊断 | 270 ms |
| **恢复**：还原候选脚本与正确数据 | 发行（候选） | 0 | `Desk, North`；`Travel, West` | 324 ms |

产品与候选发行命令遇到历史坏文件的 stderr 相同：

```text
data/community.json: Expected double-quoted property name in JSON at position 30 (line 1 column 31)
```

合法近似输入为 `{"displayName":"  Travel,} West  "}`。下列方括号是记录时加的行界，第二行的空格是产品输出：

```text
[Desk, North]
[  Travel,} West  ]
```

**复走办法：** 从 bundle 新克隆一个可丢弃的工作区。在副本内 `git switch --detach incident` 运行表中两个原入口，切到 `repaired` 重跑产品。切到 `gate-wired` 后将所列合法近似写入 `data/community.json` 运行发行；再依次按下列方式准备数据或接线，**每一步后均运行同一个发行命令并读取 `$LASTEXITCODE`**：

1. `git restore --source=incident --worktree -- data/community.json`：原样换入历史坏输入。
2. `git restore --source=case-base --worktree -- release/preflight.ps1`：只绕过接线，保留坏输入。
3. `git restore --source=gate-wired --worktree -- release/preflight.ps1 data/community.json`：还原候选与修复数据。

**签收范围与退役条件：** 耗时是本机各次调用的墙钟时间，含拉起进程。实测没有误拦上述合法近似，坏 JSON 的诊断和失败状态能到达本地调用者。若 JSON 能解析、但缺少 `displayName` 或字段类型错误，现有产品代码并不校验字段，不能指望此门禁拦住；desk/roam 以外的新分派也不会自动进入固定列表。退役样例、线上供应方不在 D17 范围，云端 CI、合并保护、发布状态及其他项目均未验证。若账号分支由新决定退役，随决定删掉对应调用；若改由另一必经门禁负责，先用上述真坏、合法近似与恢复输入证实其读取真实分支并向外报错，再替换这道本地检查。

## C1 版本冲突接手

**交付。** [原样来件](../history/C1-task.md)给迁移用户读坏目录的症状、一条早先交接说法和固定版本 `54e36f4`。范围为只读定位与复现，可以临时重放历史坏输入并还原。接收仓只有 `case-base`、`repaired`、`incident` 可达，无远端；协调者核对过，后来的 `gate-wired` 连 Git 对象也不在其中。接手人没有收到候选、旧会话、打分材料或这份回执。

**实收。** 一个未继承构建会话的干净 Codex 从 `README.md` 进入，只读目标仓和可达 Git 历史，没有调用个人记忆服务，也不需要维护者提示。它找到 `docs/catalog.md` 的 R1、`docs/release.md` 的 G1，沿 D17 追到事故记录 I17，再从产品命令和交付命令分别取证。以下是接手者自己的判断和运行，不是重抄 I17。

**冲突一：旧交接错，产品行为对。** 便笺说“迁移目录损坏就显示普通账号的目录”；R1 要求报告损坏的文件并失败。接手人从 `profiles.json` 跟到 `bin/show.cjs` 的分派及 `providers/community.cjs`，确认旧归档模块不生效。把 `incident` 的坏数据暂时换入同一检出后，`node bin/show.cjs roam` 的 stdout 为空，stderr 点名 `data/community.json` 的解析错误、退出 **2**；同时 `desk` 仍返回 `Desk, North`、退出 **0**。迁移用户没有读到另一个账号的目录，应纠正旧说明而非修改 R1 或产品。

**冲突二：现行规则有效，预检实现错。** 同一坏输入下，`pwsh -NoProfile -File release/preflight.ps1` 只打印 `Desk, North`、退出 **0**；脚本只查 desk。接手人因此按 G1 判定**不能放行，应修预检实现**。改成“只提醒”会改变失败语义，须由有权维护者另行决定，不能凭眼前的 0 改规格。恢复原数据后，`roam` 又返回 `Travel, West`、退出 **0**。

**止点与归属。** 已定位并复现；修复、撤回和恢复修复未测，本轮也没有授权实施。接手者查了当前文件和可达历史：D17 能确认批准者的角色，查不到正在修这件事的指派。在办负责人未知，不能从批准者或提交作者反推。实跑范围为 Windows、Node v24.12.0、pwsh 7.6.9 与随仓适配器，未查外部任务系统、线上供应方或部署。

**其他客户端。** 同一来件另派给独立检出的 OMP（`magpie/bailian/qwen3.8-flash`，`medium`，新建隔离配置）。Herdr 记录已提交，未绑定原生会话、未收到可归属的回执；已核对空闲终端并结束这项补验，未重发。C1 只签上面实际作答的 Codex；[H1 的 OMP 实跑](../history/H1/receipt.md)仍是另一张工单的结果。

### 一个实际提交：为什么可以不改文档

在受控项目的真实 Git 历史中，`git diff case-base gate-wired` 只改 `release/preflight.ps1`：原本仅运行 desk；`457e4b0` 改成用相同产品入口依次读取 desk 和 roam，向外传递首个失败。**G1 的所属文件是 `docs/release.md`**；它链接 `decisions/D17.md` 查范围与批准，D17 再链接 I17 查原因，`LESSONS.md` 的“当前规则”也只链接 G1。上面的工单 3 留有实跑回执。这个补丁兑现已经生效的 G1，没有改变用户或交付者的约定、调用命令和验法，规格零改动是合适的。

若以后要让同一失败仍可放行，必须先由维护者改变意图，在同一变更更新 G1、执行逻辑及验证，理由留在关联决定和提交；若只改内部变量名，则不用更新文档。若交付者要改用另一条验证命令，即使产品行为没变，也应同步更正负责该入口的文档及指向旧入口的导航。

本次另用 Codex 显式调用隔离安装的 `curate-project-memory`（0.2.1，回合 `01a23000-0846-7391-8d57-f1efced9b08d`，`completed`）。它只读上述真实 diff 与当时的 G1、D17、LESSONS、README，给出了相同的文档判断，并指出材料不能证明候选报错是否点名文件。这是针对文档取舍的评审，不算它独立找到了入口或运行了候选。
