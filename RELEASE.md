# AIagent Code Workbench (ACS) — Release Copy

**English** | [简体中文](./RELEASE.zh-CN.md)

Version: `v0.1.0`  
Date: `2026-12-23`  
Repository: <https://github.com/LinLVEO/ACS>  
Prototype: <https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide>  
Documentation: <https://linlveo.github.io/FLINT_CHAN/>

## Headline

**AIagent Code Workbench (ACS) is a headless code workbench for agents. The first prototype is the FLC Native IDE.**

## Release body

ACS is not a human IDE with an agent feature added later. It is a small execution contract around the things an agent already knows how to do: name files, connect steps, run tools, observe artifacts, and clean up.

The first prototype lives in the FLINT_CHAN repository as the **FLC Native IDE**. This repository contains the introduction, design rationale, demo images, and release copy for ACS.

The prototype now demonstrates:

- `file`, `edit`, `run`, and `repository` nodes;
- default links and named chains;
- `@key exec [--timeout ms | --unlimited] <tool> [args...]`;
- a per-call workspace and process record;
- a default 600000 ms deadline, an explicit timeout, and an unlimited mode;
- timeout exit code `124`, process-tree termination, retained artifacts, and a `timeout` fault source;
- workspace artifact scanning with path, size, and last write time;
- tool-supplied `behavior.json` trees with recursive process `kill` and file `delete`, `commit`, and `keep` policies;
- a system-generated baseline tree when the tool does not provide one;
- `endlog.json` with call details, artifacts, and fault data;
- one execution core behind `@key behavior`, the compile link tool, and `@key exec`.

## Design stance

- **Headless by design** — the primary interface is a graph and a command line, not a window.
- **Tools are opaque** — a tool is a process; the workbench owns the lifecycle, not the tool's internal semantics.
- **Cleanup is runtime behavior** — a behavior tree describes how a tool's processes and files are settled.
- **Timeouts preserve evidence** — partial output stays on disk and is marked with its source and last write time.
- **No hidden resource policy** — no CPU, memory, disk, network, or concurrency quotas are built into the core.
- **Separate prototype and explanation** — the working prototype lives in FLINT_CHAN; this repository owns the introduction and design notes.

## Quick links

- [Introduction](./README.md)
- [Design and thinking](./DESIGN.md)
- [FLC Native IDE prototype](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)
- [FLINT_CHAN documentation](https://linlveo.github.io/FLINT_CHAN/)

## Known boundaries

ACS is experimental. Windows x64 is the only target. The prototype is headless. Call workspaces are retained by default. `endlog.json` does not yet capture structured tool `stdout` and `stderr`. The full design notes are in [DESIGN.md](./DESIGN.md).
