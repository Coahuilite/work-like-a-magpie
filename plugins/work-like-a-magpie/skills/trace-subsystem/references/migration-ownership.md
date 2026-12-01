# 同一个供应商，为何改了内置实现却修不到用户？

Magpie [#889 的走查](https://github.com/yetone/magpie/pull/889#issuecomment-5991525672)核对的是请求在**该订阅的迁移状态下**会去哪里。[当时的子系统契约](https://github.com/yetone/magpie/blob/390db187c155c2f3fcf72dfb299cf9c0ca27ed9e/docs/subsystems/provider-plugins.md)给出了两个可区分的状态：

- 在 `migrations.json` 中状态为 `plugin` 时，`provider.Moved(id)` 为真。插件账号的请求从 `Provider.Do` 经账号的 transport 到 `plugin.Fetch`，由社区插件处理上游请求，绕过同名内置适配器。网关分派、迁移记录和插件宿主仍归主仓。
- 状态为 `back` 时，该订阅已交回内置实现。只在这条路上成功，不能给已迁移用户的请求签收。先查受影响账号的状态，再按故障发生在分派、宿主还是上游选改动位置。

**另一个人照着跑，才发现导航里的命令也有问题。** 文档原先把 HOME 换到临时目录；试跑发现，未固定的 GOPATH 会把自动下载的 Go 工具链留在那里，只读文件又妨碍清理。修订后，[维护者按文档实跑](https://github.com/yetone/magpie/pull/889#issuecomment-5993257539)：临时 HOME 能清掉，provider、gateway 通过；plugin 包在负载下失败过一次，单跑通过。这三项结果应分别记录。

**在你的项目，先做一个对照。** 从同一用户动作出发，写下选择状态的来源，找一个确实会走另一实现的状态，两边各看一次分派和输出。中断时可这样续办：“已排除旧适配器：本次分派记录指向插件。剩宿主传参或插件处理两种解释；下一步对照宿主交出的输入与插件返回值。”这是 AP 的交接写法。状态名、实现归属和能运行的命令取决于目标版本；固定旧版本、隐藏答案的冷启动测验也是 AP 的设计，不是 #889 的做法。
