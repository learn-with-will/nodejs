---
slug: managing-child-process-lifecycles
title: "Child Process Lifecycles and Signals"
topic: concurrency-processes
kind: technique
summary: "Monitor exit codes, termination signals, and process errors, and terminate unresponsive children with child.kill()."
tags: [child-process, signals, kill, lifecycle, management]
related: [child-process-spawn-streaming, child-process-exec-vs-execfile, forking-node-processes-with-ipc]
---
> **In one line:** Monitor child process events and terminate runaway or timed-out processes using child.kill().

## The idea

When spawning external processes, things can go wrong:
- The external utility hangs or deadlocks in an infinite loop.
- The binary does not exist on the machine.
- The parent application shuts down and needs to clean up all active children to prevent **orphan processes**.

A `ChildProcess` instance emits multiple lifecycle events:

| Event | When it fires | Parameters |
|---|---|---|
| `'spawn'` | Emitted when the child process has spawned successfully | None |
| `'error'` | Emitted if the process could not be spawned or killed | `Error` object (e.g. `ENOENT`) |
| `'close'` | Emitted after process exits **and** stdio streams have closed | `(code, signal)` |
| `'exit'` | Emitted as soon as the child process exits (stdio may still be open) | `(code, signal)` |

To terminate a child process, call **`child.kill(signal)`** (default signal: `'SIGTERM'`).

## See it

Spawning a process with a safety execution timeout:

```javascript
// timeout-demo.js
import { spawn } from 'node:child_process';

function runWithTimeout(cmd, args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args);
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('Process timed out'));
    }, timeoutMs);

    child.on('close', (code, sig) => {
      clearTimeout(timer);
      sig ? reject(new Error(`Killed: ${sig}`)) : resolve(code);
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

await runWithTimeout('node', ['-v'], 1000);
```

## Go deeper

When the parent Node process exits, child processes spawned without detached settings remain running as orphans. To ensure children exit when the parent terminates:
```javascript
process.on('exit', () => {
  child.kill();
});
```

## Watch out

- `child.kill()` sends a signal (like `SIGTERM`), but does not instantly destroy the process; unresponsive processes may require `child.kill('SIGKILL')`.
- Always listen for the `'error'` event; if the binary is missing, Node emits an `'error'` event that will crash your app if unhandled.

## Remember

- Listen for `'close'` (stdio streams closed) and `'error'` on all child processes.
- Terminate child processes with `child.kill('SIGTERM')` or force exit with `'SIGKILL'`.
- Enforce execution timeouts to prevent hanging external commands from tying up system resources.
