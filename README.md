# FLINT_CHAN IDE

**面向 agent 的无头 IDE 核心。原型在 FLINT_CHAN 仓库，介绍、设计和发布说明放在这里。**

> 当前阶段：实验性。仅支持 Windows x64。面向人类的图形 IDE 不在计划内，目标用户是 AI agent。

## 一句话

FLINT_CHAN IDE 把“编辑、运行、工具调用、产物追踪、收尾清理”做成 agent 可以直接调用的系统能力，而不是给人点击的图形界面。

它不是另一个编辑器外壳：原型是 FLINT_CHAN 仓库里的 `tools/ide/`，直接复用 FLC 的节点、链路、运行时和执行层。

## 原型在哪里

原型、源码和可执行入口都在 FLC 仓库：

- 源码：[`FLINT_CHAN/tools/ide/ide.fl`](https://github.com/LinLVEO/FLINT_CHAN/blob/main/tools/ide/ide.fl)
- 目录：[`FLINT_CHAN/tools/ide/`](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)
- 入口：`tools\ide\ide.cmd`

本仓库只跟踪介绍、设计说明和发布信息。原型代码与编译产物不在这里维护。

## 它是什么

无头 IDE 的核心单位是节点：

- `file`：工作区中的源文件或产物；
- `edit`：编辑节点，保留草稿、提交和放弃的语义；
- `run`：可执行产物或运行目标；
- `repository`：仓库相关节点。

节点通过链路连接，既可以组成默认链，也可以组成命名链。agent 不需要手工模拟点击，而是直接写节点、连链路、运行链路。

## 工具执行

外部工具不是 IDE 的“插件语义”，而是系统管理的外部进程：

```text
@key exec [--timeout ms | --unlimited] <tool> [args...]
```

系统负责：

- 为每次调用建立独立工作区；
- 启动工具并记录 PID、命令、工作目录和退出码；
- 默认超时 `600000 ms`，支持 `--unlimited`；
- 超时后终止整棵进程树，退出码 `124`；
- 扫描工作区，生成产物表；
- 保留超时产物，并记录故障来源和最后写入时间；
- 写入 `behavior.json` 和 `endlog.json`。

工具可以提交自己的 `behavior.json`，让系统递归执行收尾策略：

- 进程节点：`kill`；
- 文件节点：`delete`、`commit`、`keep`。

工具没有提交行为树时，系统生成 baseline 树。

## 为什么单独一个仓库

FLINT_CHAN 仓库负责语言、编译器、标准库、校验链和 IDE 原型；这个仓库负责把 IDE 的定位、使用方式和发布信息讲清楚。

原型留在 FLC 仓库，介绍独立成仓，文档站只保留索引入口。这样两边各自更新，不再把“语言仓库”和“IDE 介绍”混成一份文档。

## 当前边界

- 仅支持 Windows x64；
- 无头 IDE 仍是实验性原型；
- 每次调用的工作区默认保留，临时产物由行为树的 `delete` 策略清理；
- 结束日志记录调用、产物和故障信息，工具 stdout/stderr 仍直接走控制台；
- 没有加入 CPU、内存、磁盘、网络或并发配额；自搭工作流优先保持自由组合。

## 相关入口

- 语言与编译器仓库：[LinLVEO/FLINT_CHAN](https://github.com/LinLVEO/FLINT_CHAN)
- 文档站：[FLINT_CHAN 文档](https://linlveo.github.io/FLINT_CHAN/)
- 本仓库：[LinLVEO/FLINT_CHAN_IDE](https://github.com/LinLVEO/FLINT_CHAN_IDE)

## 许可

介绍文档采用 CC BY 4.0；原型代码的许可与 FLINT_CHAN 仓库保持一致（源码 MIT）。
