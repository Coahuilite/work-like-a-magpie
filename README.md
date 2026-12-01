# Work like a Magpie

“只改了标签，旧列表却没了。”遇到这样的工单，可以先用 **scope-change** 找出已经承诺的行为，再用 **verify-change** 看原入口到底返回什么。若边界早已决定，直接验收即可。

五项技能都能独立使用，按 [Agent Skills 规范](https://agentskills.io/specification)编写；[插件清单](plugins/work-like-a-magpie/plugin.json)和组件目录按 [Agent Plugins 1.0.0](https://agent-plugins.org/specification)组包。[一条命令可复验这两层](acceptance/REPLAY.md#根清单与技能格式)，无需登录客户端。

技能兼容 OpenSpec 和项目自有规格。换分支、遇到一条旧交接或想知道现在谁在办，先[按问题找出处](plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md#按问题找出处)；[何时需要同改文档](plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md#哪些变化要同步更新文档)也在同一项技能中说明。

| 眼前的问题 | 选择哪项 | 会拿到什么 |
|---|---|---|
| 这个 issue 哪一部分已经获准实施？ | [scope-change](plugins/work-like-a-magpie/skills/scope-change/SKILL.md) | 现行承诺、此次目标、相邻行为和待决定的取舍 |
| 新会话只拿任务和仓库，能走到哪一步？ | [trace-subsystem](plugins/work-like-a-magpie/skills/trace-subsystem/SKILL.md) | 双向路标、接手人实际走过的路径、首次需要的额外输入 |
| 修复真的成立，还是实现与断言一起错了？ | [verify-change](plugins/work-like-a-magpie/skills/verify-change/SKILL.md) | 独立观察、相对基线与获批目标的两次比较、逐项裁决 |
| 哪些证据要进 Git，哪些只留本机？ | [curate-project-memory](plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md) | 决定与验证的提交依据；可公开复跑的样本与仅供审查的汇总 |
| 同一个错误下次会在哪条常用命令被拦住？ | [build-regression-gate](plugins/work-like-a-magpie/skills/build-regression-gate/SKILL.md) | 好例、坏例、绕过和恢复的实际回执，以及门禁的盲区 |

## 普通会话怎么用

能读仓库的会话可以直接按上表的 `SKILL.md` 工作，不要求 Codex 的调用语法。做无答案接手测验时，派单人用 **trace-subsystem** 整理[这份简短记录](plugins/work-like-a-magpie/skills/trace-subsystem/references/handoff.md)；新会话从用户症状、固定的修前仓库和授权范围开始。要测它会不会误信旧说法，可像 [C1 来件](acceptance/history/C1-task.md)那样另附一条旧交接。作答后再看 [C1 的两种冲突判定](acceptance/receipts/catalog.md#c1-版本冲突接手)或 [H1 的 Codex 与 OMP 接手对照](acceptance/history/H1/receipt.md)。

## 在 Codex 试用

[隔离试装步骤](acceptance/REPLAY.md#本地安装与发现)只向临时 Codex 目录注册。已启用插件时，可以在新对话中指定一项，例如：

> `$work-like-a-magpie:scope-change` 根据 R17 和现行设置契约给这个修复定界；指出旧调用方还能怎样显式清空列表。

需要复验而不是重做盲测时，照[离线命令](acceptance/history/H1/README.md)跑原断言；要导出可分享的证据，先看[隐私门禁](acceptance/receipts/privacy-outlets.md)实际保护哪个出口。

安装单元是 [plugins/work-like-a-magpie](plugins/work-like-a-magpie/)，不是整个研究目录。Codex 的[本地目录清单](.agents/plugins/marketplace.json)在包外：

```text
work-like-a-magpie/
├── plugin.json
└── skills/
    ├── scope-change/SKILL.md
    ├── trace-subsystem/
    │   ├── SKILL.md
    │   └── references/handoff.md
    ├── verify-change/SKILL.md
    ├── curate-project-memory/SKILL.md
    └── build-regression-gate/SKILL.md
```

[研究入口](research/README.md)按问题索引设计依据和原始案例；各版本实际完成了什么，查[本地验收回执](acceptance/README.md)。第六项[低成本 loop 与自驱动](research/06-research.md)仅是研究，未加入插件。
