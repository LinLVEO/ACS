# AIagent Code Workbench (ACS)

**English** | [简体中文](./README.zh-CN.md)

**An agent-native code workbench: headless by design, with external tools treated as processes and cleanup treated as part of the execution contract.**

[![Status: experimental](https://img.shields.io/badge/status-experimental-f59e0b)](#status)
[![Platform: Windows x64](https://img.shields.io/badge/platform-Windows%20x64-0ea5e9)](#status)
[![Prototype: FLC Native IDE](https://img.shields.io/badge/prototype-FLC%20Native%20IDE-8b5cf6)](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)

ACS is not a graphical IDE with an agent button bolted on. It is a small workbench layer that lets an agent name work, connect steps, run arbitrary tools, observe what those tools produced, and leave the workspace in a known state.

This repository is the **introduction and design repository** for ACS. The first working prototype lives in the FLINT_CHAN repository as the **FLC Native IDE**.

![ACS — a code workbench built for agents](./assets/01-hero.png)

## Why ACS exists

An agent can already write code, call a compiler, launch a process, and inspect files. What it still needs is a stable boundary around those actions:

- Which work items exist, and how are they connected?
- Which directory does a tool run in?
- What happens when the tool never returns?
- Which files did it produce, and which of them are evidence versus temporary state?
- How are child processes and intermediate files cleaned up after the call?
- Where is the record of what happened?

ACS answers those questions with a small set of primitives. It deliberately avoids inventing a large new semantic layer: the model already understands files, edits, runs, repositories, links, processes, timeouts, artifacts, and logs. ACS gives those concepts a consistent execution contract.

The long-form rationale and architecture are in [DESIGN.md](./DESIGN.md).

## The first prototype: FLC Native IDE

The FLC Native IDE is the reference implementation of ACS. It lives in the FLINT_CHAN repository:

- Prototype directory: [`FLINT_CHAN/tools/ide/`](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)
- Main implementation: [`tools/ide/ide.fl`](https://github.com/LinLVEO/FLINT_CHAN/blob/main/tools/ide/ide.fl)
- Launcher: [`tools/ide/ide.cmd`](https://github.com/LinLVEO/FLINT_CHAN/blob/main/tools/ide/ide.cmd)

The prototype uses the FLC compiler, runtime, behavior derivation, and native validation tooling as real workloads. It is intentionally not a mock UI: the node graph drives actual compile and run operations.

![FLC Native IDE — node graph and actual behavior run](./assets/02-workflow.png)

A representative node chain:

```text
k010 = file path="tmp\ide\edit-run-src.fl"
k011 = edit file="@k010"
k012 = run target="tmp\ide\edit-run-out.exe"

conti: @k010 <-> @k011 as l010
conti: @k011 <- @tool:flc:compile -> @k012 as l011
chain = l010, l011
```

The model names the work, the chain expresses the order, and the workbench executes it:

```text
@k010 behavior classify "-5"
@k010 exec --timeout 300 cmd.exe /c "echo partial > partial.txt & ping -n 6 127.0.0.1 > nul"
```

Observed results from the prototype:

- `@k010 behavior classify "-5"` produced `CALL 1 classify`, `entry x=-5`, `return=-1`, `EXIT_CODE 0`.
- The edit → compile → run chain compiled successfully and the target program returned exit code `9`.
- A 300 ms timeout terminated the process tree, returned `124`, retained `partial.txt`, and recorded a `timeout` fault with its source.
- A tool-supplied `behavior.json` removed `del.txt`, committed `com.txt`, and kept `keep.txt`.
- A tool-supplied process child node with `after: kill` terminated the child process tree.

## Design at a glance

![ACS design stance](./assets/04-design.png)

ACS separates three concerns:

1. **Node layer** — `file`, `edit`, `run`, `repository`, connected by links and chains. This is where the agent expresses intent.
2. **Execution kernel** — a per-call workspace, process launch, timeout enforcement, process-tree termination, artifact scanning, and logging. This is where the system owns the boundary.
3. **Tool contract** — a tool may provide `behavior.json` to describe how its process and files should be settled after the run; the workbench writes `endlog.json` as the observed record.

The kernel does not parse compiler semantics and does not need to know what a `file` node means to a particular tool. A tool is a process. Its lifecycle is the system's concern; its interpretation belongs to the tool.

![Tool lifecycle — opaque tool, owned lifecycle](./assets/03-lifecycle.png)

## Tool lifecycle

Every call gets its own workspace. The call is recorded with:

- command, arguments, working directory, and root PID;
- start time, end time, elapsed time, and exit code;
- a declared runtime or the default `600000 ms` limit;
- `--unlimited` when no deadline is wanted;
- artifacts with `path`, `size`, and `last_write_at`;
- a `timeout` fault when the deadline is exceeded.

On timeout, the system terminates the process tree (`taskkill /T /F`), returns `124`, keeps partial artifacts, and records the source of the failure. It does not declare an artifact "incomplete": it records the observed state instead.

A tool can publish `behavior.json` in its workspace. The tree is processed recursively, children first:

- `process` + `after: kill` terminates that process tree;
- `file` + `after: delete` removes the file or directory;
- `file` + `after: commit` copies the file into the per-call repository area;
- `file` + `after: keep` leaves it in place.

If no tool-provided tree exists, the system writes a baseline tree. `endlog.json` records the call details, artifact table, and fault source.

## Status

ACS is an experimental prototype, not a finished product.

Known boundaries at this stage:

- Windows x64 is the only target.
- The FLC Native IDE is a headless prototype; a human-facing graphical IDE is not planned.
- Per-call workspaces are retained by default. Temporary artifacts are removed through behavior-tree policies.
- `endlog.json` records call, artifact, and fault data; tool `stdout` and `stderr` currently inherit the console and are not included as structured endlog fields.
- There are no CPU, memory, disk, network, or concurrency quotas. The workbench prioritizes composability for agent workflows over built-in governance.
- `tools/` contains the prototype; this repository owns the introduction and design notes. The prototype repository remains the source of truth for behavior.

## Repository layout

```text
README.md          This introduction (English, default)
README.zh-CN.md    中文介绍
DESIGN.md          Design rationale and detailed architecture (English)
DESIGN.zh-CN.md    中文设计说明
RELEASE.md         Release copy / announcement draft (English)
RELEASE.zh-CN.md   中文发布文案
assets/            Rendered Remotion demo stills
remotion/          Remotion source for the stills
```

The demo images were rendered with Remotion `4.0.551`. From `remotion/`:

```powershell
npm install
npm run render:all
```

That writes:

- `assets/01-hero.png`
- `assets/02-workflow.png`
- `assets/03-lifecycle.png`
- `assets/04-design.png`

## Related links

- [FLINT_CHAN — the language and compiler repository](https://github.com/LinLVEO/FLINT_CHAN)
- [FLC Native IDE prototype](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide)
- [FLINT_CHAN documentation site](https://linlveo.github.io/FLINT_CHAN/)
- [This repository](https://github.com/LinLVEO/ACS)

## License

Documentation in this repository is licensed under CC BY 4.0. Prototype code follows the license of the FLINT_CHAN repository (source MIT).
