---
slug: process-exit-codes
title: "Process Exit Codes and Termination"
topic: globals-process-os
kind: api
summary: "Signal success or failure to the operating system using process.exitCode and immediate process.exit() calls."
tags: [process, exit, exitcode, lifecycle]
related: [command-line-arguments-argv, reading-environment-variables, process-events-and-signals]
---
> **In one line:** Exit codes tell the operating system whether your Node process completed successfully (0) or encountered an error (non-zero).

## The idea

When a command-line process or containerized backend finishes, the parent operating system shell checks its **exit code** (or status code) to decide what to do next. For example, CI/CD runners (like GitHub Actions) use exit codes to mark build jobs as passed or failed.

By Unix convention:
- **Exit Code `0`**: Success. The process completed normally with no errors.
- **Exit Code `1` to `255`**: Failure. The process encountered an error.

Node gives you two ways to set the exit code:
1. **`process.exitCode = code`**: Sets the exit code gracefully. Node finishes running any pending event loop callbacks and cleans up resources before exiting. **(Preferred)**
2. **`process.exit(code)`**: Immediately terminates the process on the current line. Any pending I/O operations, buffered logs, or open database connections are aborted instantly.

| Approach | Graceful? | Flushes Logs? | Recommended for |
|---|---|---|---|
| `process.exitCode = 1` | **Yes** | Yes, event loop drains | Normal application error handling |
| `process.exit(1)` | **No** | May truncate stdout | Fatal startup failures or unrecoverable panics |

## See it

Here is how you signal an error gracefully versus checking exit codes in bash:

```javascript
// validate.js
const fileToProcess = process.argv[2];

if (!fileToProcess) {
  console.error('Error: Missing input file argument.');
  process.exitCode = 1; // Mark failure gracefully
} else {
  console.log(`Processing ${fileToProcess}...`);
  // Process runs to natural completion with exit code 0
}
```

Inspecting the exit status in bash with `$?`:

```bash
node validate.js
echo "Exit status: $?"
# Output:
# Error: Missing input file argument.
# Exit status: 1
```

## Go deeper

Common Node exit code standards:
- **1**: Uncaught fatal exception.
- **128 + N**: Process terminated by OS signal `N` (e.g. exit code 137 means killed by `SIGKILL` / out-of-memory killer, 130 means `SIGINT` via Ctrl+C).

Standard POSIX exit codes provide semantic communication to shell scripts, orchestration engines, and CI/CD pipelines. A code of 0 signals success, 1 indicates a generic uncaught error, and codes like 128 + N signal process termination by OS signals (for example, code 137 indicates SIGKILL by the Linux Out-Of-Memory killer, and 143 indicates graceful SIGTERM). Monitoring orchestration agents rely on these exit codes to determine whether a crashed container should be automatically restarted or flagged for urgent developer investigation.

## Watch out

- Calling `process.exit()` immediately aborts asynchronous operations; unfinished database writes or logs in `process.stdout` may be lost.
- If an unhandled exception or unhandled promise rejection occurs, Node automatically sets the exit code to 1 and exits.

## Remember

- Exit code 0 signals success; any non-zero exit code (1–255) indicates failure.
- Prefer `process.exitCode = 1` over `process.exit(1)` so the event loop can drain gracefully.
- CI/CD build pipelines and Docker orchestrators rely directly on exit codes to detect failures.
