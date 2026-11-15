---
slug: process-events-and-signals
title: "Process Lifecycle Events & Signals"
topic: globals-process-os
kind: api
summary: "Listen to process lifecycle hooks such as exit, beforeExit, and OS termination signals like SIGINT and SIGTERM."
tags: [process, signals, lifecycle, sigterm]
related: [process-exit-codes, reading-environment-variables, querying-os-information]
---
> **In one line:** The process object emits lifecycle events and receives POSIX termination signals, allowing graceful shutdowns and cleanup.

## The idea

Because Node's `process` object is an instance of `EventEmitter`, your application can listen for critical lifecycle milestones and operating system notifications:

1. **Lifecycle Events**:
   - **`beforeExit`**: Emitted when Node exhausts its event loop and is about to exit. You can schedule new async work here.
   - **`exit`**: Emitted when the process is definitely shutting down. Only synchronous code can run here.
2. **POSIX Termination Signals**:
   - **`SIGINT`**: Interrupt signal triggered when a user presses Ctrl+C in the terminal.
   - **`SIGTERM`**: Standard termination signal sent by Docker, Kubernetes, systemd, or AWS ECS when stopping a container.

| Signal / Event | Triggered by | Can run async code? | Default Behavior |
|---|---|---|---|
| `SIGINT` | User presses Ctrl+C | **Yes** | Immediate process termination |
| `SIGTERM` | Container stop / orchestrator | **Yes** | Immediate process termination |
| `beforeExit` | Event loop drains empty | **Yes** | Process exits |
| `exit` | Final process termination | **No** (synchronous only) | Final exit |

## See it

Intercepting `SIGINT` (Ctrl+C) to run a graceful shutdown sequence:

```javascript
// graceful-demo.js
console.log('Server running. Press Ctrl+C to test graceful shutdown.');

// Prevent process from exiting immediately
setInterval(() => {}, 1000);

process.on('SIGINT', () => {
  console.log('\n[SIGINT] Received interrupt signal.');
  console.log('Closing database pools and releasing ports...');

  setTimeout(() => {
    console.log('Cleanup complete. Goodbye!');
    process.exit(0);
  }, 500);
});
```

When you run this script and press Ctrl+C, Node triggers your listener instead of terminating immediately:

```bash
node graceful-demo.js
# Server running. Press Ctrl+C to test graceful shutdown.
# ^C
# [SIGINT] Received interrupt signal.
# Closing database pools and releasing ports...
# Cleanup complete. Goodbye!
```

## Go deeper

In containerized deployments, Kubernetes sends `SIGTERM` to your container and gives it a grace period (default: 30 seconds). If your application does not catch `SIGTERM` and finish in-flight requests, Kubernetes terminates the container forcefully with `SIGKILL` (exit code 137). Notice that `SIGKILL` cannot be caught or handled by any program.

## Watch out

- Never run asynchronous code (like Promises or setTimeout) inside the `exit` event handler; Node will ignore it and exit anyway.
- If you attach a `SIGINT` listener, the default behavior (process termination) is removed; you must explicitly call `process.exit()`.

## Remember

- Listen for `SIGINT` (Ctrl+C) and `SIGTERM` (orchestrators) to clean up resources before shutting down.
- The `exit` event only allows synchronous code execution.
- If you intercept termination signals, you must explicitly call `process.exit()` to stop the process.
