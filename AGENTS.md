# AGENTS.md · work-like-a-magpie

本项目把 [yetone/magpie](https://github.com/yetone/magpie) 的工程纪律封装为 **5 项可独立调用的 Agent Skills**（按 Agent Plugins 1.0.0 组包），目标是用仓内自记忆与确定性门禁把维护者从重复的 accept/deny 中解放出来。

## 仓库归属（单一真相源）

| 目录 / 文件 | 负责什么 | 硬边界 |
|---|---|---|
| [plugins/work-like-a-magpie/](plugins/work-like-a-magpie/) | **实际安装交付单元**（`plugin.json`、5 个 `SKILL.md` 及各自 `references/*.md`） | 各项技能须独立自洽；**严禁**跨技能引用或反向链接包外 `research/`、`acceptance/`；包内不泄露未定义的内部验收代号。 |
| [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json) | 包外的 Codex 本地目录清单 | 仅注册 `./plugins/work-like-a-magpie`，不与插件内容混放。 |
| [research/README.md](research/README.md) | 设计依据、Magpie 原案例与研究边界 | 第 6 项[低成本 loop](research/06-research.md) 仅作研究，未获批不进插件。 |
| [acceptance/README.md](acceptance/README.md) | 各版本本地签收回执与验收边界 | 旧版本回执只代表当时文件；不得拿旧回执背书改动后的新文件。 |
| [acceptance/REPLAY.md](acceptance/REPLAY.md) | 格式校验、隔离试装与历史回放命令 | 改动验证入口时同步更新，不留本机绝对或临时路径。 |
| [README.md](README.md) | 人类使用入口与安装包文件树 | 增删包内文件时**同一提交**同步目录树。 |

## 自治边界（减少无谓请示）

- **直接做并自证（绿区）**：修复断链/锚点/格式错误、同步 `README.md` 文件树、清理包内未定义黑话或残留本机路径、补强 `acceptance/check-format.py`、按仓库记忆约定撰写结构化 Git 提交正文。
- **做好给证据再交审（黄区）**：调整 5 份 `SKILL.md` 或随包案例措辞、新增离线验收夹具、升级补丁版本号并刷新发现回执。
- **先停手给选项由维护者拍板（红区）**：增减技能数或调整五项职责边界、引入 MCP 服务或常驻调度器、改写历史已封存回执结论、修改发布/上架策略、联网拉取未授权依赖或对外发送材料。

## 最短验证入口

- **包清单与技能格式（改动 `plugins/` 后必跑）**：
  ```powershell
  uv run --script ./acceptance/check-format.py --schema <ap-1.0.0-plugin.schema.json>
  ```
  已有本地缓存时加 `--offline`；验证副本用 `--package <dir>`。详细前置与隔离试装见 [acceptance/REPLAY.md](acceptance/REPLAY.md#根清单与技能格式)。
- **防假绿提醒**：
  1. 只要修改了 `plugins/work-like-a-magpie/` 的内容，**必须升版本号**（`plugin.json`），对全部 5 项技能做独立目录引用检查，并刷新对应的 `acceptance/receipts/codex-skills-<version>.json`。
  2. 修改 `SKILL.md` 或 `references/*.md` 的标题锚点时，确保校验脚本已覆盖 `#fragment` 与二级参考文件链接（避免静默退出 0）。
  3. [acceptance/export-replay.py](acceptance/export-replay.py) 仅保护 H1 五文件与金丝雀信号，**勿复用为通用脱敏防线**。

## 仓库自记忆与 Git 提交约定

- **一处维护，不建平行清单**：现行规则留在所属文件，完整前因后果与取舍留在 Git 历史，文件里不堆更新日志式注释；一次性交接文件（如根目录 `HANDOFF-*.md`）在消费落地并提交后删除。
- **结构化提交正文**：涉及插件、研究或验收脚本的提交，正文保留四项可追溯信息——**触发来源 / 变更与取舍理由 / 实跑验证（命令、退出码、正反例） / 未测范围**。
- **变更即同步，零改变不扰动**：修改文件树、入口命令或外部契约时同提交改对应文档；纯内部整理且对外入口与行为不变时，文档零改动。
