# ACS — Design

**English** | [简体中文](./DESIGN.zh-CN.md)

## Scope

ACS gives an agent a small execution contract around code work: named units, connections, isolated workspaces, tool processes, time limits, artifacts, cleanup, and records.

The workbench owns the lifecycle. Tools own their semantics. It does not need to understand how a compiler, debugger, or build tool works internally.

The first implementation is the **FLC Native IDE** in the FLINT_CHAN repository. It is the reference prototype, not a separate product.

## Model

| Term | Meaning |
|---|---|
| Node | A named unit: `file`, `edit`, `run`, or `repository`. |
| Link | A connection between nodes. `conti` links carry the default chain; named links and chains give the graph structure. |
| Chain | An ordered path through links. |
| Call | One invocation of a tool by the execution kernel. |
| Workspace | The directory owned by one call. |
| Tool | An external executable or command. |
| Artifact | A file observed in the workspace after a call. |
| Behavior tree | A tree describing how process and file nodes are settled after a call. |
| Endlog | The JSON record of a call, its artifacts, and its faults. |

## Architecture

```text
caller / agent
    │ nodes, links, chains, commands
    ▼
node layer          file · edit · run · repository
    │
    ▼
execution kernel    workspace · process · time limit · artifact scan
    │
    ├──▶ external tool ──▶ artifacts
    └──▶ behavior.json ──▶ cleanup policies
    │
    ▼
evidence layer      artifacts + endlog.json
```

- **Node layer:** expresses what work exists and how it is connected.
- **Execution kernel:** creates the call workspace, starts the process, enforces the time limit, scans artifacts, runs cleanup, and writes the record.
- **Tool boundary:** a tool is a process with a command line, working directory, exit code, and optional `behavior.json`.
- **Evidence layer:** `endlog.json` records the observed call and artifacts.

## Call lifecycle

1. Create or resolve the call workspace.
2. Record the command, arguments, working directory, and root PID.
3. Start the process.
4. Wait up to the effective deadline.
5. On timeout, terminate the process tree and return `124`.
6. Scan the workspace and build the artifact table.
7. Read and execute a tool-provided behavior tree, or write a baseline tree.
8. Write `endlog.json`.

```text
@key exec [--timeout ms | --unlimited] <tool> [args...]
```

- No timeout argument: effective timeout is `600000 ms`; `declared_ms` is `null`.
- `--timeout <ms>`: explicit deadline.
- `--unlimited`: effective timeout is `-1`.
- Timeout: exit code `124`; partial artifacts are retained and marked with a `timeout` fault.
- The record does not classify an artifact as semantically complete or incomplete; it records the observed state.

An artifact record contains `path`, `size`, `last_write_at`, `after`, and, for timed-out calls, `fault`. The fault source includes the tool, command, call, root PID, and last write time.

## Behavior tree

A tool may write `behavior.json` into its workspace. The system processes children first, then applies the node's own policy.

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

- `process` + `after: kill`: run `taskkill /PID <pid> /T /F`. The root process node is not killed by its own cleanup pass.
- `file` + `after: delete`: remove the file or directory.
- `file` + `after: commit`: copy to `tmp\ide\repository\<call-id>\<basename>`.
- `file` + `after: keep`: leave it in place.

The artifact table is updated with the applied `after` value. A behavior tree is a settlement plan, not a correctness proof.

## Endlog

`endlog.json` contains:

- `protocol`, `call.id`, `call.tool`, `call.command`, `call.workspace`;
- `call.root_pid`, `call.declared_ms`, `call.effective_timeout_ms`;
- `call.started_at`, `call.ended_at`, `call.elapsed_ms`, `call.timed_out`, `call.exit_code`;
- `call.behavior_source` (`system` or `tool`);
- `artifacts` with `path`, `size`, `last_write_at`, `after`, and optional `fault`.

## Core decisions

- **Tools are processes.** The scheduler does not link against a tool or parse its internal semantics. New tools need no scheduler change.
- **Cleanup is data.** Tools describe process and file settlement in a tree; the kernel executes it.
- **One call, one workspace.** Artifacts and temporary state stay attributable to the call that produced them.
- **Timeouts preserve evidence.** A deadline stops the process; it does not erase partial output.
- **No resource quotas in the core.** CPU, memory, disk, network, and concurrency limits are deployment policy, not part of this contract.
- **Headless only.** The interface is a graph and commands. A human-facing graphical IDE is not planned.

## First prototype

The FLC Native IDE implements this contract over real FLC compiler and runtime operations.

```text
k010 = file path="tmp\ide\edit-run-src.fl"
k011 = edit file="@k010"
k012 = run target="tmp\ide\edit-run-out.exe"

conti: @k010 <-> @k011 as l010
conti: @k011 <- @tool:flc:compile -> @k012 as l011
chain = l010, l011
```

Representative observations:

```text
@k011 behavior classify "-5"
CALL 1 classify
  entry x=-5
EXIT 1 classify
  return=-1
EXIT_CODE 0
```

The edit → compile → run chain compiled successfully and the target returned exit code `9`. A 300 ms timeout returned `124`, retained `partial.txt`, and recorded a `timeout` fault. A tool-supplied behavior tree deleted `del.txt`, committed `com.txt`, and kept `keep.txt`.

## Current constraints

- Windows x64 only.
- Experimental prototype.
- Call workspaces are retained by default; temporary files are removed through behavior-tree policies.
- `stdout` and `stderr` are inherited by the console and are not yet structured fields in `endlog.json`.
- A tool-supplied tree is preserved on timeout; the `timeout` fault is recorded in `endlog.json`. A system-generated baseline tree also carries the fault node.
- Prototype source and behavior are authoritative in the FLINT_CHAN repository.
