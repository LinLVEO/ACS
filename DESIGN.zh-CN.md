# ACS —— 设计

[English](./DESIGN.md) | **简体中文**

## 范围

ACS 给 agent 提供一套很小的代码工作执行契约：命名的工作单元、连接关系、隔离工作区、工具进程、时间限制、产物、清理和记录。

工作台掌握生命周期，工具掌握自己的语义。工作台不需要理解编译器、调试器或构建工具内部怎么实现。

第一个实现是 FLINT_CHAN 仓库里的 **FLC 原生 IDE**。它是参考原型，不是另一个独立产品。

## 模型

| 术语 | 含义 |
|---|---|
| 节点 | 有名字的工作单元：`file`、`edit`、`run`、`repository`。 |
| 链路 | 节点之间的连接。`conti` 链路承载默认链；命名链路和链给出图结构。 |
| 链 | 通过链路形成的有序路径。 |
| 调用 | 执行内核对工具的一次调用。 |
| 工作区 | 一次调用拥有的目录。 |
| 工具 | 外部可执行程序或命令。 |
| 产物 | 调用结束后在工作区里观察到的文件。 |
| 行为树 | 描述调用结束后进程和文件怎样收尾的树。 |
| 结束日志 | 记录调用、产物和故障的 JSON。 |

## 架构

```text
调用方 / agent
    │ 节点、链路、链、命令
    ▼
节点层          file · edit · run · repository
    │
    ▼
执行内核        工作区 · 进程 · 时间限制 · 产物扫描
    │
    ├──▶ 外部工具 ──▶ 产物
    └──▶ behavior.json ──▶ 清理策略
    │
    ▼
证据层          产物 + endlog.json
```

- **节点层：** 表达有哪些工作，以及它们怎样连接。
- **执行内核：** 创建调用工作区、启动进程、执行时间限制、扫描产物、运行清理并写记录。
- **工具边界：** 工具是一个进程，有命令行、工作目录、退出码和可选的 `behavior.json`。
- **证据层：** `endlog.json` 记录观察到的调用和产物。

## 调用生命周期

1. 创建或解析调用工作区。
2. 记录命令、参数、工作目录和根 PID。
3. 启动进程。
4. 最多等待到有效期限。
5. 超时时终止进程树，返回 `124`。
6. 扫描工作区，生成产物表。
7. 读取并执行工具提供的行为树；没有时写 baseline 树。
8. 写 `endlog.json`。

```text
@key exec [--timeout ms | --unlimited] <tool> [args...]
```

- 不传超时参数：有效超时为 `600000 ms`，`declared_ms` 为 `null`。
- `--timeout <ms>`：显式期限。
- `--unlimited`：有效超时为 `-1`。
- 超时：退出码 `124`；保留部分产物，并标记 `timeout` 故障。
- 记录不判断产物在语义上完整或不完整，只记录观察到的状态。

产物记录包含 `path`、`size`、`last_write_at`、`after`；超时调用还包含 `fault`。故障来源包含工具、命令、调用、根 PID 和最后写入时间。

## 行为树

工具可以在工作区写 `behavior.json`。系统先处理子节点，再应用节点自己的策略。

```json
{
  "id": "root",
  "kind": "process",
  "after": "cleanup",
  "children": [
    {
      "id": "helper",
      "kind": "process",
      "ref": { "pid": 12345 },
      "after": "kill"
    },
    {
      "id": "artifact-0",
      "kind": "file",
      "path": "del.txt",
      "after": "delete"
    },
    {
      "id": "artifact-1",
      "kind": "file",
      "path": "com.txt",
      "after": "commit"
    },
    {
      "id": "artifact-2",
      "kind": "file",
      "path": "keep.txt",
      "after": "keep"
    }
  ]
}
```

- `process` + `after: kill`：执行 `taskkill /PID <pid> /T /F`。根进程节点不会被自己的清理过程杀掉。
- `file` + `after: delete`：删除文件或目录。
- `file` + `after: commit`：复制到 `tmp\ide\repository\<call-id>\<basename>`。
- `file` + `after: keep`：留在原位。

产物表会更新为实际应用的 `after`。行为树是收尾计划，不是正确性证明。

## 结束日志

`endlog.json` 包含：

- `protocol`、`call.id`、`call.tool`、`call.command`、`call.workspace`；
- `call.root_pid`、`call.declared_ms`、`call.effective_timeout_ms`；
- `call.started_at`、`call.ended_at`、`call.elapsed_ms`、`call.timed_out`、`call.exit_code`；
- `call.behavior_source`（`system` 或 `tool`）；
- `artifacts`，包含 `path`、`size`、`last_write_at`、`after` 和可选的 `fault`。

## 核心决定

- **工具就是进程。** 调度器不链接工具库，也不解析工具内部语义。新工具不需要改调度器。
- **清理是数据。** 工具用行为树描述进程与文件的收尾，内核负责执行。
- **一次调用一个工作区。** 产物和临时状态都能归到产生它们的那次调用。
- **超时保留证据。** 期限到来时终止进程，不擦除已经产生的结果。
- **核心不内置资源配额。** CPU、内存、磁盘、网络和并发限制属于部署策略，不属于这套契约。
- **只做无头。** 界面是图和命令；面向人类的图形 IDE 不在计划内。

## 第一个原型

FLC 原生 IDE 在真实的 FLC 编译器和运行时操作上实现了这套契约。

```text
k010 = file path="tmp\ide\edit-run-src.fl"
k011 = edit file="@k010"
k012 = run target="tmp\ide\edit-run-out.exe"

conti: @k010 <-> @k011 as l010
conti: @k011 <- @tool:flc:compile -> @k012 as l011
chain = l010, l011
```

代表性观察结果：

```text
@k011 behavior classify "-5"
CALL 1 classify
  entry x=-5
EXIT 1 classify
  return=-1
EXIT_CODE 0
```

编辑 → 编译 → 运行链编译成功，目标程序返回退出码 `9`。300 毫秒超时返回 `124`，保留 `partial.txt`，并记录 `timeout` 故障。工具提供的 `behavior.json` 删除了 `del.txt`，提交了 `com.txt`，保留了 `keep.txt`。

## 当前约束

- 仅支持 Windows x64。
- 实验性原型。
- 调用工作区默认保留；临时文件通过行为树的策略删除。
- `stdout`、`stderr` 由控制台继承，还没有作为结构化字段写进 `endlog.json`。
- 工具自写行为树在超时时保留，`timeout` 故障写入 `endlog.json`；系统生成的 baseline 树也带故障节点。
- 原型源码和行为以 FLINT_CHAN 仓库为准。
