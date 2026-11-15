---
slug: child-process-spawn-streaming
title: "Streaming Output with child_process.spawn"
topic: concurrency-processes
kind: api
summary: "Launch external system commands and stream their stdout and stderr output in real time using spawn()."
tags: [child-process, spawn, streaming, cli]
related: [child-process-exec-vs-execfile, forking-node-processes-with-ipc, managing-child-process-lifecycles]
---
> **In one line:** child_process.spawn launches external operating system binaries and streams their output in real time without buffer limits.

## The idea

Node often needs to interact with external command-line utilities (like `git`, `ffmpeg`, `docker`, or `tar`). The built-in **`node:child_process`** module provides multiple functions for spawning external operating system processes.

When dealing with commands that produce large amounts of output or run for extended durations, **`spawn(command, [args], [options])`** is the gold standard:
- It launches the process asynchronously.
- It returns a `ChildProcess` instance where **`stdout`** and **`stderr`** are standard Node **Readable streams**.
- It does **not** buffer output in memory; data streams to your application as soon as the external process emits bytes.

| Feature | `child_process.spawn` | `child_process.exec` |
|---|---|---|
| **Data Flow** | Streams chunks in real time | Buffers all output until process exits |
| **Max Output Size** | **Unlimited** | Limited by `maxBuffer` (default: 1 MB) |
| **Spawns a Shell?** | **No** (Direct binary execution) | **Yes** (Runs inside `/bin/sh` or `cmd.exe`) |
| **Command Injection Risk** | Very Low (Arguments passed as array) | High (Vulnerable to shell string injection) |

## See it

Streaming output from an external command in real time:

```javascript
// spawn-demo.js
import { spawn } from 'node:child_process';

// Launch 'git log -n 5 --oneline'
const child = spawn('git', ['log', '-n', '5', '--oneline']);

// 1. Stream standard output chunks as they arrive
child.stdout.on('data', (chunk) => {
  console.log(`[git stdout]:\n${chunk.toString('utf8')}`);
});

// 2. Stream standard error chunks
child.stderr.on('data', (chunk) => {
  console.error(`[git stderr]: ${chunk.toString('utf8')}`);
});

// 3. Listen for process exit code
child.on('close', (code) => {
  console.log(`git process exited with code ${code}`);
});
```

## Go deeper

Because `child.stdout` is a standard Readable stream, you can pipe it directly into other streams! For example, you can spawn an `ffmpeg` process and pipe its video output directly into an HTTP response stream (`ffmpegChild.stdout.pipe(res)`), allowing users to watch converted video on the fly.

## Watch out

- `spawn` passes arguments directly to the OS executable; arguments must be supplied as an **array of strings**, not a single concatenated string.
- If the executable does not exist on the system `PATH`, `spawn` emits an `ENOENT` error on the child process object.

## Remember

- `child_process.spawn` is designed for long-running processes or commands with large data outputs.
- `child.stdout` and `child.stderr` are Readable streams that emit data chunks in real time.
- Always provide command arguments as an array of strings to avoid shell parsing bugs.
