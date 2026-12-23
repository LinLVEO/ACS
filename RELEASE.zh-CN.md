# AIagent 代码工作台（ACS）—— 发布文案

[English](./RELEASE.md) | **简体中文**

版本：`v0.1.0`  
日期：`2026-12-23`  
仓库：<https://github.com/LinLVEO/ACS>  
原型：<https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide>  
文档：<https://linlveo.github.io/FLINT_CHAN/>

## 标题

**AIagent 代码工作台（ACS）是面向 agent 的无头代码工作台。第一个原型是 FLC 原生 IDE。**

## 发布正文

ACS 不是先做人类 IDE，再补一个 agent 功能。它是一套很小的执行契约，围绕 agent 已经会做的事：命名文件、连接步骤、运行工具、观察产物、完成收尾。

第一个原型放在 FLINT_CHAN 仓库，叫 **FLC 原生 IDE**。这个仓库负责 ACS 的介绍、设计思路、演示图和发布文案。

原型当前已经展示出：

- `file`、`edit`、`run`、`repository` 节点；
- 默认链路和命名链；
- `@key exec [--timeout ms | --unlimited] <tool> [args...]`；
- 每次调用的独立工作区和进程记录；
- 默认 600000 毫秒期限、显式超时和不限时模式；
- 超时退出码 `124`、进程树终止、产物保留和 `timeout` 故障来源；
- 工作区产物扫描，记录路径、大小和最后写入时间；
- 工具提交 `behavior.json` 后，系统递归执行进程 `kill` 和文件 `delete`、`commit`、`keep`；
- 工具没有提交行为树时，系统生成 baseline 行为树；
- `endlog.json` 记录调用详情、产物表和故障；
- `@key behavior`、编译链路工具和 `@key exec` 走同一执行核心。

## 设计立场

- **无头优先** —— 主要界面是图和命令行，不是窗口。
- **工具不透明** —— 工具是进程；工作台掌握生命周期，不解释工具内部语义。
- **清理是运行时行为** —— 行为树描述工具的进程与文件怎么收尾。
- **超时保留证据** —— 部分产物留在磁盘，并标记来源和最后写入时间。
- **不藏资源策略** —— 核心没有 CPU、内存、磁盘、网络或并发配额。
- **原型与说明分开** —— 可运行原型在 FLINT_CHAN，介绍和设计说明在本仓库。

## 快速链接

- [介绍](./README.zh-CN.md)
- [设计与思路](./DESIGN.zh-CN.md)
- [FLC 原生 IDE 原型](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)
- [FLINT_CHAN 文档站](https://linlveo.github.io/FLINT_CHAN/)

## 已知边界

ACS 是实验性的。仅支持 Windows x64。原型是无头的。调用工作区默认保留。`endlog.json` 还没有把工具 `stdout` 和 `stderr` 捕获成结构化字段。完整设计说明在 [DESIGN.zh-CN.md](./DESIGN.zh-CN.md)。
