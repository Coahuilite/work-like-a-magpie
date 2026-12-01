# 01 · 为什么交付一个只含技能的 AP

接手、定界和评审需要的是可阅读的工作方法，不需要插件替用户运行一个服务。把五项工作分别放进技能目录，调用者可以只取其中一项；需要了解某个误判时，再读该技能随附的案例。研究档案、观察者题面和协调者的答案都留在包外。

## 两层格式，各有出处

| 问题 | 权威出处 | 本项目的选择 |
|---|---|---|
| 一项技能怎样独立交给会话？ | [Agent Skills 规范](https://agentskills.io/specification) | 以各自的 `SKILL.md` 为入口，用同一技能内的相对链接取得必需参考，不依赖研究仓或兄弟技能。 |
| 一个客户端从哪里识别插件及其组件？ | [Agent Plugins 1.0.0](https://agent-plugins.org/specification) 与[根清单 Schema](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json) | 安装单元是[插件根](../plugins/work-like-a-magpie/)，实际名称、包版本和格式标识只看[根清单](../plugins/work-like-a-magpie/plugin.json)。技能在 `skills/` 的直接子目录；本包没有 MCP 入口。 |
| 某个客户端怎样安装和调用？ | 客户端自己的约定，例如 [Codex 本地插件文档](https://developers.openai.com/plugins/build/plugins) | [本地 marketplace](../.agents/plugins/marketplace.json)是包外的 Codex 设施。普通会话可以直接读技能；不依赖某种 slash 命令、注册账号或后台轮询。 |

清单合规、宿主确实发现技能、会话用它完成一件事，是三个不同结论。复验时分别走[格式检查](../acceptance/REPLAY.md#根清单与技能格式)、[本地发现](../acceptance/REPLAY.md#本地安装与发现)和[工单验收](05-acceptance.md)。某一宿主的成功记录不能替另一宿主签收。

首版只授权本地评估；不自动初始化目标项目、改全局配置、提交、推送、上架或启动常驻任务。这些动作的权限来自实际工单，不来自插件格式。
