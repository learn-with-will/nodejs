---
slug: child-process-ipc-and-lifecycle
title: "Process IPC and lifecycle management"
topic: child-processes
kind: task
summary: "Launch isolated Node.js child processes with fork(), exchange messages over IPC, and handle exit, close, timeouts, and cleanup."
goal: "Spawn Node.js child processes with fork(), communicate over IPC channels, and manage process exit events and timeouts."
requires: [spawning-child-processes]
aliases: [forking-node-processes-with-ipc, managing-child-process-lifecycles]
api: ["fork()", "child.send()", "child.kill()"]
tags: [child-process, ipc, fork, lifecycle]
related: [spawning-child-processes, worker-threads-basics]
---
## Why you need it

> **Key idea:** **`fork()`** starts a separate Node.js OS process with a built-in **IPC channel**, isolating memory completely while letting parent and child exchange JSON messages.

Worker Threads share the same OS process: if a native C++ addon crashes inside a Worker, the whole Node.js process crashes too. When Corner Café runs untrusted plugins or crash-prone legacy tasks, `fork()` isolates each task in its own OS process with independent memory.

> **IPC (Inter-Process Communication):** a built-in message channel opened by `fork()` allowing parent and child Node.js processes to pass JSON-serializable objects via `.send()` and `"message"` events.

## Forking a Node.js process with IPC

> **Key idea:** Call `fork(scriptPath, args)` in the parent, send messages with `child.send()` / `process.send()`, and call `process.disconnect()` when the child is done.

```javascript
// fork-demo.js
import { fork } from "node:child_process";

if (process.argv[2] === "worker") {
  process.on("message", (msg) => {
    process.send({ reply: `Baked ${msg.drink}` });
    process.disconnect(); // Closes IPC channel so child exits cleanly
  });
} else {
  const child = fork(import.meta.filename, ["worker"]);
  child.on("message", (msg) => console.log("IPC:", msg));
  child.send({ drink: "Croissant" });
}
```

**Result:**

```text
IPC: { reply: 'Baked Croissant' }
```

## Managing child lifecycles and timeouts

> **Key idea:** Always listen for **`"error"`** and **`"exit"`** (or pass `signal: AbortSignal.timeout(ms)`), and remember **`"exit"`** differs from **`"close"`**.

| Event / Option | When it fires / What it does |
|---|---|
| `"error"` | Process could not be spawned or killed (always attach!) |
| `"exit"` `(code, signal)` | Child process ended, though shared stdio streams may still be flushing |
| `"close"` `(code, signal)` | Child ended **and** all stdio streams (`stdout`, `stderr`) closed |
| `{ signal: AbortSignal.timeout(5000) }` | Sends `SIGTERM` automatically if the child runs past 5 seconds |

> **You might think:** A forked child exits automatically right after calling `process.send()` once.
>
> **Actually:** The open IPC listener (`process.on("message", ...)`) keeps the child event loop alive until the parent or child calls `.disconnect()`.

## Try it

Run `fork-demo.js` above, then remove `process.disconnect()` temporarily to observe that the child process stays alive waiting on the open IPC channel (press `Ctrl+C` and restore `process.disconnect()`).

## Common mistakes

- **Omitting `process.disconnect()` or `child.kill()`:** idle forked children linger in the background consuming RAM.
- **Reading buffered `stdout` on `"exit"` instead of `"close"`:** `"exit"` can fire milliseconds before final `stdout` bytes finish flushing.
- **Calling `fork()` when a Worker Thread fits better:** full OS processes use ~30+ MB each and boot slower than Worker Threads; use `fork()` only when you need process-level crash or memory isolation.

## Recap

- `fork()` spawns a new Node.js OS process pre-wired with a JSON **IPC** channel (`send()` and `"message"`).
- Close the IPC channel with `process.disconnect()` once messaging is complete so the child exits naturally.
- Attach `"error"` and `"close"` listeners and enforce timeouts with `AbortSignal.timeout()` or `child.kill()`.

**You have finished chapter 16.** Next, chapter 17 adds observability with `perf_hooks`, `AsyncLocalStorage`, and debugging via Node Inspector.
