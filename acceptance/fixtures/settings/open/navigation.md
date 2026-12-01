# 设置组件 · 维护入口

触发：调用本地设置补丁 CLI。消费端读取 stdout 的 JSON 对象，不读磁盘。当前承诺见[设置 requirement](openspec/specs/settings/spec.md)，批准范围见[R17](R17.md)和[预览增量](openspec/changes/retire-preview/specs/settings/spec.md)。

工作副本的 `subject.py` 是受控 v0。CLI 接收两个 JSON 参数，经 `update_settings(previous, patch)` 生成输出。从这个符号反查 **Update items**；从该 requirement 到此页，再从 CLI 比较省略字段和显式空列表的实际结果。

旧调用指引：label 的首尾空白会原样保留。
