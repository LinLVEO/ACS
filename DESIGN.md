# ACS — Design and Thinking

**English** | [简体中文](./DESIGN.zh-CN.md)

This document explains why **AIagent Code Workbench (ACS)** exists, what its core abstractions are, and how the first prototype — the **FLC Native IDE** — maps onto them.

## 1. Starting point

A human IDE is built around a person looking at a screen: windows, editor tabs, buttons, dialogs, and visual state. An agent does not need that surface. It can name a file, describe an edit, start a program, inspect an artifact, and ask what happened.

The useful part of an IDE for an agent is therefore not the window. It is the **execution contract** around the work:

- a unit of work that can be named and connected;
- a process boundary for external tools;
- a workspace that belongs to one call;
- a story for timeouts, child processes, and temporary files;
- a record of what the tool produced.

ACS is the attempt to keep those pieces small and reusable. The model already understands the abstractions. The workbench gives them a practical shape.

## 2. Design principles

### 2.1 Headless by design

The primary interface is a command line and a graph of named nodes. There is no requirement to draw a window, expose a DOM, or emulate a click. A headless interface is easier to test, compare, replay, and run in the background.

A human-facing GUI is deliberately left out. This is not a missing feature waiting for a UI pass; it is a boundary that keeps the workbench focused on agents.

### 2.2 Do not add semantics the model already has

The model already knows what a file, an edit, a run target, a link, a chain, and a process are. ACS does not introduce an elaborate new ontology on top of them. It names the primitives, connects them, and defines how they execute.

This is why the prototype has node kinds such as `file`, `edit`, `run`, and `repository`, rather than a large visual workflow language. The graph is a way to make the work explicit, not a replacement for the model's reasoning.

### 2.3 Tools stay opaque

The workbench does not need to know how a compiler tokenizes source, how a linker writes metadata, or how a debugger reads a stack frame. To the workbench, a tool is an external process.

The system owns the lifecycle: start, working directory, time limit, process-tree termination, artifact scan, cleanup, and record. The tool owns its interpretation of the task. This separation keeps the core stable when new tools are added.

### 2.4 The cleanup contract belongs to the runtime

A tool can create temporary files, helper processes, or build outputs. If every caller has to rediscover what to kill or delete, cleanup becomes brittle. ACS lets a tool publish a **behavior tree** that describes its process and artifact nodes and the post-run strategy for each node.

The tree is runtime state, not documentation. It is executed after the tool returns.

### 2.5 Timeouts preserve evidence

A timeout should not erase what the tool already produced. The system keeps partial artifacts, records the deadline and source, and marks the artifact with a `timeout` fault. It does not silently classify the artifact as "incomplete": the record states what was observed and where the interruption came from.

The default deadline is 600000 ms. A caller can declare a different timeout or `--unlimited`. This is a boundary around a run, not a resource-governance system.

### 2.6 Prefer composability over built-in quotas

The workbench does not impose CPU, memory, disk, network, or concurrency quotas. Agent workflows are varied and often composed from tools the model chooses at runtime. Extra limits would add policy that is easy to misconfigure and hard to reason about.

The contract is intentionally narrow: process lifecycle, time, workspace, artifacts, behavior tree, log. If a deployment needs more control, that policy can be layered around ACS.

## 3. Vocabulary

| Term | Meaning |
|---|---|
| Node | A named unit of work in the graph: file, edit, run, or repository. |
| Link | A connection between nodes. `conti` links carry the default chain; named links and chains give the graph structure. |
| Chain | An ordered run path through links. |
| Call | One invocation of a tool by the execution kernel. |
| Workspace | The directory dedicated to one call. |
| Tool | An external executable or command run inside a call. |
| Artifact | A file observed in the workspace when the call returns. |
| Behavior tree | A tool-supplied or system-generated tree describing process and file settlement. |
| Endlog | The JSON record of the call, its artifacts, and its faults. |

## 4. Architecture

```text
                 ┌──────────────────────────────┐
                 │        Agent / caller        │
                 └──────────────┬───────────────┘
                                │ nodes, links, chains, commands
                 ┌──────────────▼───────────────┐
   Node layer ───▶  file · edit · run · repository │
                 └──────────────┬───────────────┘
                                │ @key exec / behavior / compile
                 ┌──────────────▼───────────────┐
Execution kernel─▶  workspace · process · time   │
                 │  artifacts · cleanup · report │
                 └───────┬───────────────┬───────┘
                         │               │
                 ┌───────▼──────┐  ┌─────▼────────┐
Tool boundary ───▶  external tool │  │ behavior.json│
                 └───────┬──────┘  └─────┬────────┘
                         │               │
                 ┌───────▼───────────────▼───────┐
Evidence layer ──▶  artifacts + endlog.json        │
                 └─────────────────────────────────┘
```

### 4.1 Node layer

The graph is explicit state owned by the workbench. Nodes can be listed, snapped, run, and connected. A link can carry a tool marker, such as `@tool:flc:compile`, which makes the edge describe both order and the tool boundary.

The prototype supports default keys (`k010`, `k011`, ...) and links (`l010`, ...), plus named chains. This is enough to express an edit → compile → run workflow without inventing a new file format for every task.

### 4.2 Execution kernel

The kernel receives a tool, a command line, a declared timeout, and a workspace. It performs the same steps for every tool:

1. Create or resolve the call workspace.
2. Record metadata and start time.
3. Launch the process.
4. Wait up to the effective deadline.
5. On timeout, kill the process tree and return `124`.
6. Scan the workspace for artifacts.
7. Read and execute a tool-provided behavior tree, or write a baseline tree.
8. Write `endlog.json`.

In the FLC Native IDE prototype, call workspaces live under `tmp\ide\jobs\call<pid>_<seq>`. The exact path is an implementation detail; the contract is that each call has its own workspace.

### 4.3 Tool boundary

The workbench does not link against a tool's internal libraries. A tool is launched as a process with the call workspace as its working directory. The process may create files, spawn children, return an exit code, and optionally publish a behavior tree.

A tool that does not publish a tree is still valid. The system generates a baseline tree with the root process and observed file artifacts.

### 4.4 Evidence layer

The evidence layer is deliberately plain JSON. `endlog.json` is the observed record; `behavior.json` is the declared settlement tree. Keeping both as files makes a call inspectable after the process has exited.

## 5. Execution lifecycle

```text
caller
  │  exec [--timeout ms | --unlimited] tool [args...]
  ▼
create workspace ──▶ record call metadata
  │
  ▼
CreateProcessA ──▶ wait with deadline
  │                    │
  │                    ├─ timeout ──▶ taskkill /T /F ──▶ exit 124
  │                    │
  ▼                    ▼
process exit code ◀── result
  │
  ▼
scan workspace ──▶ artifact table
  │
  ▼
parse behavior.json ──▶ recursive post-order policies
  │
  ▼
write endlog.json ──▶ return
```

### 5.1 Declared time

The invocation can declare:

- no explicit time: default 600000 ms;
- `--timeout <ms>`: an explicit deadline;
- `--unlimited`: no deadline (`-1`).

The endlog records both the declaration (`declared_ms`) and the effective timeout. A declaration of `null` means the caller did not supply a value; it does not mean zero.

### 5.2 Timeout and termination

When the deadline expires, the system terminates the root process and its descendants with `taskkill.exe /PID <pid> /T /F`, then ensures the root is terminated. The exit code is `124`.

The artifact scan still runs. Files written before the deadline remain on disk. If the system generated the behavior tree, the tree records the timeout at both the root and the artifact nodes, including the source tool, command, call, root PID, and last write time.

### 5.3 Artifact records

An artifact record contains:

- `path`: workspace-relative path (compile artifacts may be recorded as their actual output path);
- `size`: byte size at scan time;
- `last_write_at`: timestamp read from the file metadata;
- `after`: `keep`, `delete`, or `commit`;
- `fault`: present when the call timed out.

The record is an observation. It does not claim the file is semantically complete or correct.

## 6. Behavior tree contract

A tool can write `behavior.json` into its workspace before exiting. A minimal tree:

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

### 6.1 Traversal

The system processes children before their parent (post-order). It then applies the node's own policy.

- **Process node** — `after: kill` runs `taskkill /PID <pid> /T /F`. The root node describes the main process; it is not killed by its own cleanup pass.
- **File node** — the path is resolved under the call workspace:
  - `delete` removes the file or directory;
  - `commit` copies the file to `tmp\ide\repository\<call-id>\<basename>`;
  - `keep` leaves it in place.

The artifact table is updated with the applied `after` value, so the endlog reflects what the system actually did.

### 6.2 What the tree is not

The behavior tree is not a proof of correctness. It is a settlement plan. A tool can describe a file as `commit`, but that does not make the file a verified build result. Verification remains a separate concern.

## 7. How the FLC Native IDE maps onto ACS

The FLC Native IDE is the first concrete prototype because it exercises several real workloads at once:

- FLC source files and edit drafts;
- the FLC compiler as a compile tool;
- compiled Windows PE executables as run targets;
- the behavior-derivation tool as a long-running external tool;
- recursive cleanup of a process tree;
- timeout with preserved partial output;
- generated artifacts and an endlog.

### 7.1 Node graph example

```text
k010 = file path="tmp\ide\edit-run-src.fl"
k011 = edit file="@k010"
k012 = run target="tmp\ide\edit-run-out.exe"

conti: @k010 <-> @k011 as l010
conti: @k011 <- @tool:flc:compile -> @k012 as l011
chain = l010, l011
```

This graph says: edit the source, compile the edited draft into the run target, and run it. The link carries the compile tool; the node graph itself stays readable.

### 7.2 Actual execution evidence

The prototype was exercised with:

```text
@k011 behavior classify "-5"
```

Observed output:

```text
CALL 1 classify
  entry x=-5
EXIT 1 classify
  exit x=-5
  return=-1
CALL 2 classify
  entry x=0
EXIT 2 classify
  exit x=0
  return=0
CALL 3 classify
  entry x=7
EXIT 3 classify
  exit x=7
  return=1
EXIT_CODE 0
```

The compile chain produced:

```text
[tool] compile exit=0 artifact=E:\FLINT_CHAN\tmp\ide\edit-run-out.exe
[run] run 3
[run] exit=9
```

The timeout path was exercised with a 300 ms deadline against a command that creates `partial.txt` and then waits. The call returned `124`, `timed_out` was true, and the artifact table contained `partial.txt` with a `timeout` fault carrying the source tool, command, call, PID, and last write time.

The behavior-tree path was exercised with a tool that wrote the three policies into `behavior.json`. The observed result was:

```text
behavior_source = tool
del.txt  : delete
com.txt  : commit
keep.txt : keep
commit target = tmp\ide\repository\<call-id>\com.txt
```

### 7.3 What this demonstrates

The prototype demonstrates that ACS can own the boundary around a real compiler and runtime without understanding their internals:

- the graph can express a real edit → compile → run workflow;
- the behavior tool can run inside the same execution contract as a compiler;
- timeout handling preserves useful partial output;
- a tool can describe cleanup in a tree the system executes;
- the endlog gives the caller a machine-readable record.

It does not demonstrate that every tool will follow the contract, or that an artifact labeled `keep` is correct. Those are separate concerns.

## 8. What is deliberately not in the core

- **Human GUI** — not a design goal. There is no requirement to render a window for the workbench to be useful.
- **CPU, memory, disk, network, and concurrency quotas** — intentionally omitted. The workbench gives the agent room to compose tools.
- **Compiler and debugger semantics** — the core does not tokenize source, inspect debug symbols, or interpret a stack frame. Tools do that.
- **Automatic correctness verdicts** — a timeout records an interruption; it does not decide that an artifact is logically incomplete.
- **A package manager or universal tool registry** — the tool is a process named by the caller. Registration and discovery can be layered above the core.

## 9. Current implementation notes

The first prototype is implemented in FLC as `tools/ide/ide.fl`. It is a Windows x64 program and compiles to a standalone PE executable.

Current boundaries:

- `stdout` and `stderr` are inherited by the console; they are not yet structured fields in `endlog.json`.
- A tool-supplied behavior tree is preserved on timeout, while the `timeout` fault is written to `endlog.json`; the system-generated baseline tree also carries the fault node.
- Call workspaces are retained by default. Temporary files are removed by behavior-tree `delete` policies.
- The prototype is experimental. The executable behavior and source in the FLINT_CHAN repository are the authority.

## 10. Open design questions

These are natural next steps, not hidden completed features:

1. **Streams as evidence** — capture `stdout` and `stderr` into structured fields without losing the live console path.
2. **Tool declarations before execution** — let a tool or a wrapper declare a runtime and cleanup intent before the process starts, rather than only reporting after exit.
3. **Portable process containment** — keep the tree semantics while moving beyond Windows-only process termination.
4. **Richer event records** — expose start, timeout, cleanup, and completion events without turning the core into a workflow engine.
5. **Multiple prototypes** — validate that the tool boundary and behavior tree generalize beyond the FLC Native IDE.

The intended direction is to keep ACS small: more evidence and clearer boundaries, not more policy hidden in the core.
