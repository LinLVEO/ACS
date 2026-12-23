# AIagent 代码工作台（ACS）

[English](./README.md) | **简体中文**

**面向 agent 的代码工作台：无头设计，外部工具按进程处理，收尾清理属于执行契约的一部分。**

[![状态：实验性](https://img.shields.io/badge/status-experimental-f59e0b)](#状态)
[![平台：Windows x64](https://img.shields.io/badge/platform-Windows%20x64-0ea5e9)](#状态)
[![原型：FLC 原生 IDE](https://img.shields.io/badge/prototype-FLC%20Native%20IDE-8b5cf6)](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)

ACS 不是给图形 IDE 补一个“agent 按钮”。它是一个很小的工作台层：agent 可以给它命名工作、连接步骤、运行任意外部工具、观察工具产出了什么，并让工作区留在已知状态。

这个仓库是 ACS 的**介绍与设计仓库**。第一个可运行原型在 FLINT_CHAN 仓库里，叫 **FLC 原生 IDE**。

![ACS —— 面向 agent 的代码工作台](./assets/01-hero.png)

## 为什么需要 ACS

agent 已经会写代码、调用编译器、启动进程和检查文件。它还需要的是围绕这些动作的稳定边界：

- 有哪些工作项，它们怎么连接？
- 工具在哪个目录里运行？
- 工具一直不返回怎么办？
- 工具产出了哪些文件，哪些是证据，哪些是临时状态？
- 调用结束后，子进程和中间文件怎么清理？
- 发生过的事情记在哪里？

ACS 用一小套原语回答这些问题。它刻意避免发明庞大的新语义层：模型本来就懂文件、编辑、运行、仓库、链路、进程、超时、产物和日志。ACS 只是给这些概念一个一致的执行契约。

完整的设计动机和架构在 [DESIGN.zh-CN.md](./DESIGN.zh-CN.md)；英文版是 [DESIGN.md](./DESIGN.md)。

## 第一个原型：FLC 原生 IDE

FLC 原生 IDE 是 ACS 的参考实现，放在 FLINT_CHAN 仓库：

- 原型目录：[`FLINT_CHAN/tools/ide/`](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)
- 主实现：[`tools/ide/ide.fl`](https://github.com/LinLVEO/FLINT_CHAN/blob/main/tools/ide/ide.fl)
- 启动入口：[`tools/ide/ide.cmd`](https://github.com/LinLVEO/FLINT_CHAN/blob/main/tools/ide/ide.cmd)

原型把 FLC 编译器、运行时、行为推导和原生校验工具当作真实 workload 使用，不是假 UI：节点图驱动真实的编译和运行操作。

![FLC 原生 IDE —— 节点图与实际行为运行](./assets/02-workflow.png)

一段有代表性的节点链：

```text
k010 = file path="tmp\ide\edit-run-src.fl"
k011 = edit file="@k010"
k012 = run target="tmp\ide\edit-run-out.exe"

conti: @k010 <-> @k011 as l010
conti: @k011 <- @tool:flc:compile -> @k012 as l011
chain = l010, l011
```

模型命名工作，链表达顺序，工作台负责执行：

```text
@k010 behavior classify "-5"
@k010 exec --timeout 300 cmd.exe /c "echo partial > partial.txt & ping -n 6 127.0.0.1 > nul"
```

在原型中实际观察到的结果：

- `@k010 behavior classify "-5"` 输出 `CALL 1 classify`、`entry x=-5`、`return=-1`、`EXIT_CODE 0`。
- 编辑 → 编译 → 运行链编译成功，目标程序返回退出码 `9`。
- 300 毫秒超时终止了进程树，返回 `124`，保留 `partial.txt`，并记录带来源的 `timeout` 故障。
- 工具提供的 `behavior.json` 删除了 `del.txt`，提交了 `com.txt`，保留了 `keep.txt`。
- 工具提供的子进程节点带 `after: kill`，系统终止了该子进程树。

## 设计概览

![ACS 设计立场](./assets/04-design.png)

ACS 分开三件事：

1. **节点层** —— `file`、`edit`、`run`、`repository`，用链路和链连接。agent 在这里表达意图。
2. **执行内核** —— 每次调用独立工作区、进程启动、超时约束、进程树终止、产物扫描和日志。系统在这里掌握边界。
3. **工具契约** —— 工具可以提供 `behavior.json`，描述运行结束后它的进程和文件怎么收尾；工作台写 `endlog.json` 作为观察记录。

内核不解析编译器语义，也不需要知道某个工具眼里的 `file` 节点是什么意思。工具就是进程。生命周期是系统的事，解释权属于工具。

![工具生命周期 —— 工具不透明，生命周期由系统掌握](./assets/03-lifecycle.png)

## 工具生命周期

每次调用都有自己的工作区。调用会记录：

- 命令、参数、工作目录和根进程 PID；
- 开始时间、结束时间、耗时和退出码；
- 申报的运行时间，或默认的 `600000 ms` 上限；
- 不需要期限时使用 `--unlimited`；
- 带 `path`、`size`、`last_write_at` 的产物；
- 超过期限时的 `timeout` 故障。

超时后，系统终止整棵进程树（`taskkill /T /F`），返回 `124`，保留部分产物，并记录故障来源。系统不会把产物直接判成“不完整”：它只记录观察到的状态。

工具可以在工作区里发布 `behavior.json`。行为树递归处理，子节点优先：

- `process` + `after: kill`：终止该进程树；
- `file` + `after: delete`：删除文件或目录；
- `file` + `after: commit`：复制到本次调用的仓库区域；
- `file` + `after: keep`：留在原位。

如果没有工具提供的行为树，系统生成一棵 baseline 树。`endlog.json` 记录调用详情、产物表和故障来源。

## 状态

ACS 是实验性原型，不是成品。

当前已知边界：

- 仅支持 Windows x64。
- FLC 原生 IDE 是无头原型；面向人类的图形 IDE 不在计划内。
- 每次调用的工作区默认保留。临时产物通过行为树的策略删除。
- `endlog.json` 记录调用、产物和故障；工具的 `stdout` 和 `stderr` 目前继承控制台，还没有进入结束日志的结构化字段。
- 没有 CPU、内存、磁盘、网络或并发配额。工作台优先保证 agent 工作流的可组合性，不内置治理策略。
- 原型在 `tools/`；本仓库负责介绍和设计说明。行为以原型仓库为准。

## 仓库布局

```text
README.md          英文介绍（默认）
README.zh-CN.md    中文介绍
DESIGN.md          英文设计说明与详细架构
DESIGN.zh-CN.md    中文设计说明
RELEASE.md         英文发布文案
RELEASE.zh-CN.md   中文发布文案
assets/            渲染好的 Remotion 演示图
remotion/          演示图的 Remotion 源码
```

演示图由 Remotion `4.0.551` 生成。进入 `remotion/` 后执行：

```powershell
npm install
npm run render:all
```

会写出：

- `assets/01-hero.png`
- `assets/02-workflow.png`
- `assets/03-lifecycle.png`
- `assets/04-design.png`

## 相关链接

- [FLINT_CHAN —— 语言与编译器仓库](https://github.com/LinLVEO/FLINT_CHAN)
- [FLC 原生 IDE 原型](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)
- [FLINT_CHAN 文档站](https://linlveo.github.io/FLINT_CHAN/)
- [本仓库](https://github.com/LinLVEO/ACS)

## 许可

本仓库的介绍文档采用 CC BY 4.0；原型代码沿用 FLINT_CHAN 仓库的许可（源码 MIT）。
