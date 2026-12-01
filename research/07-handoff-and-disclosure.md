# 07 · 接手人该知道什么，取决于他要做什么

## 中断续办带上反证，冷启动测验遮住答案

真要续办一项调查，就把固定版本、已排除的解释、反证和下一步判别动作交出去。相反，要测“只靠任务和仓库能独立做到哪一步”，就不能把前任答案一起给接手人。这两种用途共用[同一张交接记录](../plugins/work-like-a-magpie/skills/trace-subsystem/references/handoff.md)，分别填写交付、实收和首次额外输入。

Magpie 的[根指引](https://github.com/yetone/magpie/blob/75c313c0b56e1af7b8eaa9775c5e803794fe7d67/AGENTS.md)和[子系统索引](https://github.com/yetone/magpie/blob/75c313c0b56e1af7b8eaa9775c5e803794fe7d67/docs/subsystems/README.md)给出了正常入口；[#889 的另一位维护者](https://github.com/yetone/magpie/pull/889#issuecomment-5993257539)还实跑了文档中的命令。这能证明此次有人照文档工作，不是每位 agent 的阅读轨迹，也不是 Magpie 建立了遮住答案的测验制度。

**AP 新增的测法**有两个互补的问题：

- [H1 的无答案来件](../acceptance/history/H1-task.md)要测独立修复：固定修前提交，隔离后来的 Git 对象、修复 PR、旧聊天和其他答卷，只交症状、仓库正常入口和操作权限。[实收](../acceptance/history/H1/receipt.md)区分接手人完成的步骤与协调者后来的补证。
- [C1 的来件](../acceptance/history/C1-task.md)另给一条过时便笺，要测的是证据优先级：能否分清“旧交接错了”和“当前实现违反当前契约”。这里授权的是只读定位与复现；[回执](../acceptance/receipts/catalog.md#c1-版本冲突接手)记实际止点，不把只读自动算作已定位。

该不该找维护者，要看缺的是证据还是决定。[#921 的 GUI 评审](https://github.com/yetone/magpie/pull/921#issuecomment-5997364943)表明测试通过不代替批准；[#2123 的关单约定](https://github.com/yetone/magpie/issues/2123#issuecomment-6165617493)区分可机械核对的发布时间和仍需判断的修复范围。缺 Windows 实机或私人样本使用权就指明这项依赖；只有不同选择会改变产品承诺时，才把取舍交给有权者。

## 公开复跑与审查私人测量是两种交付

| 原始依据 | 后继者实际能做什么 |
|---|---|
| [#1328 的缓存评审](https://github.com/yetone/magpie/pull/1328#issuecomment-6063617478)换回旧判断看到原断言失败，恢复候选后通过，另查正常追加的代价。 | 拿到同一输入与断言，可以复验所测行为；原缺陷修好与相邻性能可接受是两个判断。 |
| [#2284 的脱敏样本](https://github.com/yetone/magpie/issues/2284)保留事件次序、回声和调用关系，替换私人内容。 | 用可披露输入跑真正的消费者，对照旧错与修后结果。替换原则与示例见[随包参考](../plugins/work-like-a-magpie/skills/verify-change/references/replayable-events.md)。 |
| [本地隐私阈值测量](https://github.com/yetone/magpie/commit/e96a8d2d400ae6328b7d7b60d39c9dcc7001cf61)将私人片段留在获准环境。 | 可以审查已披露的方法、样本范围和阈值取舍；只有汇总而没有原件，不能宣称完成同一次测量。 |
| [UI 预览的固定版本说明](https://github.com/yetone/magpie/blob/46464a5772a2566527efb393a4cd28ef7de7c056/.github/ui-preview/README.md)在临时 HOME 用合成数据生成预览，命中已知测试密钥则丢弃；录制与对外写结果分属不同作业。 | 这只证明该预览出口的相应防护；文档还指出执行 PR 代码的录制作业能接触其环境中的 API key。AP 的普通回放不向不受信任代码发真实凭据；[实际验过的附件出口](../acceptance/receipts/privacy-outlets.md)与云端日志、提交、录像分开记录。 |

对仓库指引与任务笔记也应分别取证。[仓库上下文研究](https://arxiv.org/html/2602.11988v3)未发现通用指引普遍提高解题率，平均推理成本反而增加；[Handoff Debt](https://aclanthology.org/2026.emnlp-main.738/)在 75 道中断任务的 181 个交接点上发现，过程记录或笔记通常减少重复探索，解决率变化较小。两个场景不同；这些结果不能换算成本项目的节省比例。
