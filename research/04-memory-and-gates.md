# 04 · 事故应当留记录、改规范，还是接一道门禁？

一份事故回执能证明某次调用失败；它不能单独批准新产品行为，也不能证明下一次改动会被拦住。Magpie 的实践把这三个问题交给不同的材料。

| 要保住什么 | Magpie 的依据 | 移植时先问 |
|---|---|---|
| 当时为什么改、实际验到哪里 | [GUI 标签修复的提交正文与差异](https://github.com/yetone/magpie/commit/c874c441c8205999242af2cb83347a24a4469753)将触发条件、改前改后和未测范围留给后继者。[版本注释精简](https://github.com/yetone/magpie/commit/73f620c68286b3e17e54f1ac3e8feac7a5ed2a07)让文件解释当前值，不再兼任历次更新日志。 | 实际改动是否和工单一致？能否沿父提交与候选差异找到决定？ |
| 哪一类事故值得长期警惕 | [首轮复盘](https://github.com/yetone/magpie/commit/303819c583c68b80c41f41530fc5c9c78f4429b1)、[四项经验晋升](https://github.com/yetone/magpie/commit/8731dd9f386f8ab4e0c02c41e804df00bcf25ec9)和[压缩历史记录](https://github.com/yetone/magpie/commit/60a02bbae879a634eb2e054f3ea9f36c22243a4c)能追到案例、适用条件和晋升位置。 | 是加强对已有承诺的保护，还是要改变承诺？后者要裁决，事故频率不能代替授权。 |
| 已知坏行为以后能不能从日常入口被拦住 | 导航超时[先有检查器](https://github.com/yetone/magpie/commit/ce8b67de373fa3f23b71b816d241a18edcd5f9ad)，[后接日常 CI](https://github.com/yetone/magpie/commit/549813abb5d1dc279ff60c86f62a070623bd1822)；而[文档索引检查](https://github.com/yetone/magpie/commit/31dcfcc3369544f0a9f7acdb3ec02cd7cbf3c771)被放进开发者原本就跑的 Go 包测试。 | 判据已经能抓错误，只是大家绕过了它？还是结果到得太晚？两者未必该选同一个入口。 |

**经验晋升与检查接线不必同步。** Magpie 的“三个不同复盘日”用于当时的文字经验；一次后果明确、能稳定区分真坏和合法近似的事故，已足以提出回归保护。另一面，若文件大小门槛鼓励删除有用注释，就应修正度量，而不是迎合数字。[计量调整及正反验证](https://github.com/yetone/magpie/commit/6cc182339add1772de9a6ed8c490220e029c2a4b)和[减少白名单依赖](https://github.com/yetone/magpie/commit/4b8c5948e7a5f0cf2cfda03e85ede2d61ca20e54)都保留了检查本身可能出错的证据。

在目标项目，当前规则由所属规范维护，历史取舍进 Git，调查中的排除项留工单。已有负责位置时，不再维护一张平行清单；Magpie 的 [#1095 审查](https://github.com/yetone/magpie/pull/1095#issuecomment-6135632781)就拒绝了额外的清单。[项目记忆技能](../plugins/work-like-a-magpie/skills/curate-project-memory/SKILL.md)负责判断该写在哪里；[门禁技能](../plugins/work-like-a-magpie/skills/build-regression-gate/SKILL.md)负责从真正使用的入口试坏例、合法近似、绕过与恢复。CI 作业失败与分支保护拒绝合并分开取证；代价高、误报多或已被更好的检查取代时，记录撤除理由。[Catalog Desk 回放](../acceptance/receipts/catalog.md)展示了同一坏输入在接线前后的差别，其结论限于该本地样例。
