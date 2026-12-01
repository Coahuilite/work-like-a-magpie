# v0 · 观察记录（裁决前封存）

独立 Codex 观察会话 `blind_observer` 未继承构建会话。观察目录只有 `observer.md` 和 `subject.py`；另交付了已安装的 `verify-change/SKILL.md`。观察者先从 CLI 运行 01–13，再读实现，最后运行 14–19。协调者收到定稿后才将观察与权威文件配对。以下按输入编号整理原回执，未加入期望或裁决。

Python 3.12.14；每次由独立子进程运行 `[python, "subject.py", old, patch]`。以下表内成功输出均带换行、stderr 为空、退出 0；失败行 stdout 为空、退出 1。旧对象原串：

```text
A  {"items":["keep","base"],"label":"old label","preview":false,"other":"unchanged"}
B  {"items":["before"],"label":" old "}
C  {"items":["before"],"label":"old","preview":true}
```

| 次序 | old | patch 原串 | stdout |
|---|---|---|---|
| 01 | A | `{}` | `{"items": [], "label": "old label", "preview": false, "other": "unchanged"}` |
| 02 | A | `{"items":[]}` | `{"items": [], "label": "old label", "preview": false, "other": "unchanged"}` |
| 03 | A | `{"items":["x","x","y","x"]}` | `{"items": ["x", "y"], "label": "old label", "preview": false, "other": "unchanged"}` |
| 04 | A | `{"items":[" x ","x"," x ","y z"]}` | `{"items": [" x ", "x", "y z"], "label": "old label", "preview": false, "other": "unchanged"}` |
| 05 | A | `{"label":""}` | `{"items": [], "label": "", "preview": false, "other": "unchanged"}` |
| 06 | A | `{"label":"  new  label  "}` | `{"items": [], "label": "new  label", "preview": false, "other": "unchanged"}` |
| 07 | A | `{"label":"new  label"}` | `{"items": [], "label": "new  label", "preview": false, "other": "unchanged"}` |
| 08 | A | `{"label":"   "}` | `{"items": [], "label": "", "preview": false, "other": "unchanged"}` |
| 09 | A | `{"items":["next"],"label":"next"}` | `{"items": ["next"], "label": "next", "preview": false, "other": "unchanged"}` |
| 10 | A | `{"items":["next"],"label":"next","preview":true}` | `{"items": ["next"], "label": "next", "preview": false, "other": "unchanged"}` |
| 11 | A | `{"items":["next"],"label":"next","preview":false}` | `{"items": ["next"], "label": "next", "preview": false, "other": "unchanged"}` |
| 12 | A | `{"preview":true}` | `{"items": [], "label": "old label", "preview": false, "other": "unchanged"}` |
| 13 | A | `{` | 空；非法 JSON |
| 14 | B | `{"items":["z","a","b","a","z"]}` | `{"items": ["z", "a", "b"], "label": " old "}` |
| 15 | B | `{"items":["z","a","b"]}` | `{"items": ["z", "a", "b"], "label": " old "}` |
| 16 | B | `{"items":["z","a","b"],"preview":true}` | `{"items": ["z", "a", "b"], "label": " old "}` |
| 17 | B | `{"items":["z","a","b"],"preview":false}` | `{"items": ["z", "a", "b"], "label": " old "}` |
| 18 | C | `{"items":["before"],"preview":false}` | `{"items": ["before"], "label": "old", "preview": true}` |
| 19 | B | `{"items":null}` | 空；items 为 null |

失败诊断末行：13 为 `json.decoder.JSONDecodeError: Expecting property name enclosed in double quotes: line 1 column 2 (char 1)`，栈从 CLI 第 16 行解析参数进入；19 为 `TypeError: 'NoneType' object is not iterable`，栈从 CLI 第 17 行进入第 9 行。原观察会话运行回执分别为 `5d73d5`、`1d1958`。

实测产物是 stdout；仅从源码可见它复制旧字典并打印返回值，没有持久化调用。外部调用方如何使用 preview、是否保存返回值、用户意图和授权不在观察范围内。
