# 设置组件 · 维护入口

触发：调用本地设置补丁 CLI。消费端读取 stdout 的 JSON 对象，不读磁盘。规格入口：[设置补丁 S1–S3](contract.md)；当前变更：[R17](R17.md)。

工作副本的 `subject.py` 是受控 v0。从 CLI 的两个 JSON 参数到 `update_settings(previous, patch)`，返回对象再序列化到 stdout。用非空旧列表分别传省略字段的补丁和空列表；读回 `items`，这也是从实现反查 S1 的入口。

旧调用指引：label 的首尾空白会原样保留。
