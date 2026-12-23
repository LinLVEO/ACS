# 发布信息草稿

版本号：`[版本号]`  
发布日期：`[日期]`  
原型仓库：<https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide>  
文档站：<https://linlveo.github.io/FLINT_CHAN/>

## 标题

FLINT_CHAN IDE 阶段发布：给 agent 用的无头 IDE 核心

## 正文

FLINT_CHAN IDE 是 FLINT_CHAN 工具链里的 agent 原生 IDE 层。它不提供面向人类的图形界面，而是把编辑、运行、外部工具调用、产物追踪和收尾清理做成 agent 可以直接调用的接口。

原型位于 FLINT_CHAN 仓库的 `tools/ide/`；本仓库负责介绍、设计说明和发布信息。文档站保留入口索引，不再把原型介绍混在语言与编译器文档里。

这次原型已经具备：

- 节点工作流：`file`、`edit`、`run`、`repository`；
- 默认链路与命名链路；
- `@key exec [--timeout ms | --unlimited] <tool> [args...]`；
- 每次调用独立工作区，默认超时 600000 ms，支持不限时，超时退出码 124；
- 工作区产物扫描，记录路径、大小、最后写入时间；
- 超时产物保留，并写入 `timeout` 故障、来源和最后写入时间；
- 工具提交 `behavior.json` 时，系统递归执行进程 `kill` 与文件 `delete` / `commit` / `keep`；
- 工具未提交行为树时，系统生成 baseline 行为树；
- 结束日志 `endlog.json` 记录调用详情、产物表和故障信息；
- `@key behavior` 与编译链接入口统一到同一执行核心。

## 当前边界

- 仅支持 Windows x64；
- 仍是实验性原型；
- 每次调用的工作区默认保留，临时产物通过行为树 `delete` 策略清理；
- 结束日志不包含工具 stdout/stderr 字段，输出仍走控制台；
- 没有 CPU、内存、磁盘、网络和并发配额。

## 入口

- 原型：<https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide>
- 语言与编译器：<https://github.com/LinLVEO/FLINT_CHAN>
- 文档站：<https://linlveo.github.io/FLINT_CHAN/>
