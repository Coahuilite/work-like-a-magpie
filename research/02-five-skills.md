# 02 · 从一次修错位置的风险，到五项独立工作

Magpie 的问题很具体：同一个供应商，有些用户还走内置实现，另一些已经迁到社区插件。仓里搜得到代码，并不意味着改它就能修到报告人的问题。子系统页最早要回答的是“这个用户实际走哪条路”，而不是把整个仓库抄成手册。

## 导航是怎样长出来的

| 时间（2026 年，香港） | 固定记录及其意义 |
|---|---|
| 9 月 22 日 | [最初的 dial](https://github.com/yetone/magpie/tree/0a234ce41d2a0b2efc96dafb79d2dccded47f8af)已说明切换模型时如何保留原配置；同日演进到本地网关。公开提交可追到产品变化，不能还原所有私下决定。 |
| 10 月 2 日 | [迁移路标](https://github.com/yetone/magpie/commit/fa9daa694590f7646d87c6503460a385dafae807)把 AGENTS.md、源码的 `PLUGIN-SERVED` 提示和检查连起来。检查能证明提示在，不证明请求实际经过插件。 |
| 10 月 5 日 | Junjie Zhou 在 [#883](https://github.com/yetone/magpie/issues/883)提议按需读子系统设计，由作者说明行为差异；维护者先要一条真实路径。[#889](https://github.com/yetone/magpie/pull/889)用三个提交增加 125 行文档：根入口 7 行、索引 34 行、首篇参考 84 行，串起六个职责环节。 |
| 10 月 5–6 日 | 中间件和 Claude 订阅桥随功能成文，又[集中补写五个既有子系统](https://github.com/yetone/magpie/commit/a5df344e433536adab6afc4a91b43be070f21ec4)，索引从 1 项增至 8 项。可以先补最容易改错的一条路。 |
| 11 月 28 日至 12 月 1 日 | [TUI 驱动从 Claude 专属逻辑拆出](https://github.com/yetone/magpie/commit/f491b8aa3406d520665082b06d73470c05f7ff96)，也有了自己的参考页。[固定快照的索引](https://github.com/yetone/magpie/blob/75c313c0b56e1af7b8eaa9775c5e803794fe7d67/docs/subsystems/README.md)列出 19 项；这是索引条目，不是 19 次独立接手。 |

[首篇参考](https://github.com/yetone/magpie/blob/390db187c155c2f3fcf72dfb299cf9c0ca27ed9e/docs/subsystems/provider-plugins.md)区分主仓的迁移、加载和登录编排与社区插件的上游行为；向已迁移用户交付修复时，还要看主仓记录的最低插件版本。评审补出了 `MoveRetiring` 路径，也修正了会留下 Go 缓存的验证命令。具体分派与另一位维护者的实跑见[随技能交付的走查](../plugins/work-like-a-magpie/skills/trace-subsystem/references/migration-ownership.md)。

## 为什么不是五道必经手续

| 独立的问题 | 为什么需要单独判断 |
|---|---|
| [什么行为获准实施？](../plugins/work-like-a-magpie/skills/scope-change/SKILL.md) | 社区原型能提出值得做的事，却不自动批准整份方案。[#2118 的范围决定](https://github.com/yetone/magpie/issues/2118#issuecomment-6163144674)分项裁决；[#932 的审查](https://github.com/yetone/magpie/pull/932#issuecomment-6001915703)还从 #905 的备用账号请求中发现名单以外的供应商语义未定，[作者的选择](https://github.com/yetone/magpie/pull/932#issuecomment-6007265724)才补上规则。 |
| [哪条路径实际生效？](../plugins/work-like-a-magpie/skills/trace-subsystem/SKILL.md) | 同一条契约可以横跨多个组件，同一组件也可服务多个能力。导航连到所属契约、状态、真实入口和验证动作，不在每一处抄规则。 |
| [这次变更是否兑现了承诺？](../plugins/work-like-a-magpie/skills/verify-change/SKILL.md) | 实现、作者说明和据此更新的期望有机会一起错。需要一个能推翻候选的观察，而非再读一遍实现者的结论。 |
| [下次凭什么知道为什么这样定？](../plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md) | 事故、批准和当前规则回答不同问题。提议没有获得批准时，保留工单即可。 |
| [下一次同类错误会被什么拦住？](../plugins/work-like-a-magpie/skills/build-regression-gate/SKILL.md) | 一次修复通过，不等于未来改动会走这道检查。是否接线要看真实入口与代价。 |

## 一个行为承诺只找一个所属位置

项目采用 [OpenSpec 的 spec-driven 模式](https://openspec.dev/docs/schemas/spec-driven)时，主规格描述有效承诺，变更区保存提案和增量；design、tasks 和结构校验不能替代批准或产品验证。[同步与归档](https://openspec.dev/docs/quickstart)按该项目的[工作流](https://openspec.dev/docs/profiles)和 [CLI](https://openspec.dev/docs/cli)执行。

项目已有子系统契约、ADR 或获批工单时，沿用其版本、章节和裁决者，不为使用 AP 迁移到 OpenSpec。易变的调用符号与命令放导航侧，从两端能找到同一承诺即可。没有现成条款而维护者要起草时，产物是待审草案；一个条款已说清的回归则直接引用它。
