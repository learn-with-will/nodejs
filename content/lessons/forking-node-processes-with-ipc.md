---
slug: forking-node-processes-with-ipc
title: "Forking Node Processes with IPC"
topic: concurrency-processes
kind: api
summary: "Spawn dedicated Node.js child processes with a built-in inter-process communication (IPC) channel using fork()."
tags: [child-process, fork, ipc, processes]
related: [worker-thread-message-passing, child-process-spawn-streaming, managing-child-process-lifecycles]
---
> **In one line:** child_process.fork spawns a new Node.js instance with an integrated Inter-Process Communication (IPC) channel.

## The idea

While `spawn()` is designed to run arbitrary system binaries (like `git` or `tar`), **`child_process.fork(modulePath, [args], [options])`** is a specialized variant designed specifically for spawning **new Node.js processes**.

Key characteristics of `fork()`:
1. It executes a specified JavaScript file using the current `process.execPath` (the exact same `node` binary).
2. It automatically establishes a bidirectional **IPC (Inter-Process Communication)** channel between the parent and child process.
3. Both processes can send structured JavaScript objects back and forth using `process.send()` and `child.send()`.

| Characteristic | `Worker Threads` | `child_process.fork()` |
|---|---|---|
| **OS Footprint** | Same process; new thread | **Brand-new OS process** with unique PID |
| **Memory Isolation** | Shared process memory space | Completely isolated memory; isolated heap |
| **Crash Blast Radius** | Uncaught crash can kill entire process | Child crash does NOT crash parent process |
| **Startup Overhead** | ~20ms | ~50–100ms |

## See it

Spawning a dedicated child process for background tasks:

```javascript
// parent.js
import { fork } from 'node:child_process';

console.log(`Parent process PID: ${process.pid}`);

// Spawn child Node process
const child = fork('./child-worker.js');

// Send data to child via IPC
child.send({ task: 'generateReport', reportId: 402 });

// Receive message from child
child.on('message', (message) => {
  console.log('Parent received response from child:', message);
  child.kill(); // Terminate child process when task completes
});
```

The child process implementation:

```javascript
// child-worker.js
console.log(`Child worker process PID: ${process.pid}`);

// Listen for messages from parent process
process.on('message', (msg) => {
  console.log('Child received task:', msg);

  // Send message back to parent
  process.send({ status: 'completed', reportUrl: '/reports/402.pdf' });
});
```

## Go deeper

Because `fork()` creates a brand-new operating system process, it provides **fault isolation**. If a forked child process encounters an unhandled exception, runs out of memory, or experiences a segmentation fault in native code, the parent Node server continues running completely unaffected.

The child_process.fork() method is a specialized version of spawn designed specifically for launching new Node.js instances. Forked child processes include a built-in Inter-Process Communication (IPC) channel, enabling parent and child processes to exchange messages and JavaScript objects using process.send() and process.on('message') without manual socket configuration.

## Watch out

- Spawning too many forked processes will exhaust system memory (each Node process consumes ~30–50MB minimum).
- Remember to close or kill forked processes when finished, or handle the parent `exit` event to avoid leaving orphan processes.

## Remember

- `child_process.fork()` spawns new Node processes with a built-in IPC channel.
- Send messages back and forth using `child.send()` and `process.send()`.
- Forking provides complete memory and crash isolation between processes.
