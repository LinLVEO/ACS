# FLINT_CHAN IDE

**An agent-native, headless IDE core. The prototype lives in the FLINT_CHAN repository; this repository owns the introduction, design notes, and release information.**

> Status: experimental. Windows x64 only. A human-facing graphical IDE is not planned. The intended user is an AI agent.

## In one sentence

FLINT_CHAN IDE turns editing, running, external tool calls, artifact tracking, and end-of-run cleanup into system capabilities that an agent can call directly, rather than a GUI for a human to click through.

The prototype is in [`FLINT_CHAN/tools/ide/`](https://github.com/LinLVEO/FLINT_CHAN/tree/main/tools/ide); this repository intentionally does not duplicate the source or the build output.

## What it is

The IDE works with nodes:

- `file`: a source file or artifact in the workspace;
- `edit`: an editing node with draft, commit, and discard semantics;
- `run`: an executable artifact or run target;
- `repository`: repository-related operations.

Nodes are connected by links. They form default chains or named chains, so an agent can describe a workflow directly instead of simulating UI clicks.

## Tool execution

External tools are arbitrary processes managed by the system:

```text
@key exec [--timeout ms | --unlimited] <tool> [args...]
```

For each call the system creates an isolated workspace, starts the tool, records its PID and command, applies the timeout, scans the workspace for artifacts, and writes `behavior.json` plus `endlog.json`.

The default timeout is `600000 ms`; `--unlimited` disables it. A timed-out call returns `124`, terminates the process tree, and keeps its artifacts marked as `timeout` with their source and last-write time.

A tool may provide its own `behavior.json`. The system executes the tree recursively:

- process nodes: `kill`;
- file nodes: `delete`, `commit`, or `keep`.

Without a tool-provided tree, the system writes a baseline tree.

## Current boundaries

- Windows x64 only;
- the headless IDE is still an experimental prototype;
- per-call workspaces are retained by default; temporary artifacts are removed through tree `delete` policies;
- `endlog.json` records calls, artifacts, and faults; tool stdout/stderr still goes directly to the console;
- no CPU, memory, disk, network, or concurrency quotas.

## Links

- [FLINT_CHAN compiler repository](https://github.com/LinLVEO/FLINT_CHAN)
- [Documentation site](https://linlveo.github.io/FLINT_CHAN/)
- [This repository](https://github.com/LinLVEO/FLINT_CHAN_IDE)
