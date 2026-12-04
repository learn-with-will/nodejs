---
slug: stdio-and-exit-codes
title: "Standard I/O, exit codes and signals"
topic: process-and-environment
kind: task
summary: "Send output to stdout and errors to stderr, report failures with process.exitCode, and listen for OS shutdown signals."
goal: "Use stdout/stderr streams cleanly, set process.exitCode on failure, and handle SIGINT and SIGTERM signals."
requires: [env-and-cli-args]
aliases: [standard-io-streams, process-exit-codes, process-events-and-signals]
api: ["process.stdout", "process.exitCode", "process.on"]
tags: [stdio, exit-code, signals, process]
related: [env-and-cli-args, project-cafe-receipt-cli]
---
## Why you need it

> **Key idea:** Clean terminal programs separate **normal output** from **errors**, return accurate **exit codes**, and react calmly to **stop signals**.

When Corner Café scripts run inside shell pipelines or scheduled tasks, other programs inspect whether the script succeeded or failed. Printing errors to `stdout` mixes error text into saved receipts, and exiting with code `0` after a crash tricks automation into thinking everything worked.

Node.js connects your program to standard I/O streams, exit status codes, and operating system signals through `process`.

## Standard I/O streams (`stdin`, `stdout`, `stderr`)

> **Key idea:** Write normal output to **`process.stdout`** (`console.log`), errors to **`process.stderr`** (`console.error`), and read piped input from **`process.stdin`**.

> **Exit code:** a small integer (`0` for success, `1`–`255` for failure) returned by your process to the terminal or parent tool when it finishes.

| Stream / Property | Purpose | Shell redirect |
|---|---|---|
| `process.stdin` | Readable stream for keyboard or piped input | `< input.txt` |
| `process.stdout` | Writable stream for normal program output | `> out.txt` |
| `process.stderr` | Writable stream for warnings and error messages | `2> err.log` |

Writing `console.log()` goes to `process.stdout` with a newline, while `console.error()` writes to `process.stderr`. When someone saves `node receipt.js > receipt.txt`, errors sent via `console.error()` still appear on screen instead of corrupting `receipt.txt`.

## Setting `process.exitCode` cleanly

> **Key idea:** Set **`process.exitCode = 1`** instead of calling `process.exit(1)` so buffered output flushes naturally.

```javascript
// validate-price.js
const [priceText] = process.argv.slice(2);
const price = Number(priceText);

if (!Number.isInteger(price) || price <= 0) {
  console.error("Error: pass a positive integer price in cents.");
  process.exitCode = 1;
} else {
  console.log(`Accepted price: ${price} cents`);
}
```

> **You might think:** Calling `process.exit(1)` immediately after `console.error(...)` is the cleanest way to stop on bad input.
>
> **Actually:** `process.exit()` cuts off pending async work and can drop buffered writes; setting `process.exitCode = 1` lets Node.js finish flushing streams and exit naturally with code `1`.

## Handling OS signals (`SIGINT`, `SIGTERM`)

When you press `Ctrl+C`, your OS sends `SIGINT`. When Docker or a cloud host stops a service, it sends `SIGTERM`. Listen for those events on `process` to print a clean goodbye or close open timers:

```javascript
// signal-demo.js
const timer = setInterval(() => console.log("Café monitor running..."), 2000);

function shutdown(signal) {
  console.log(`\nReceived ${signal}, shutting down cleanly.`);
  clearInterval(timer);
  process.exitCode = 0;
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
```

Clearing the interval lets the Node.js event loop empty and exit on its own.

## Try it

Run `validate-price.js` with bad input and check the shell exit code:

```bash
node validate-price.js -50
```

In bash check `echo $?`, or in PowerShell check `$LASTEXITCODE`, to verify the exit code is `1`.

## Common mistakes

- **Calling `process.exit(1)` before async logs or file writes finish:** truncated logs hide the very failure you wanted to report.
- **Logging errors with `console.log()`:** mixing errors into `stdout` breaks downstream scripts reading piped output.
- **Attaching a `SIGINT` listener without clearing timers:** once you handle `SIGINT`, Node.js stops force-exiting, so open timers keep the app alive forever.

## Recap

- Send normal output to `stdout` (`console.log`) and diagnostics/errors to `stderr` (`console.error`).
- Set `process.exitCode = 1` on invalid input or failure so Node.js exits cleanly with status `1` after flushing output.
- Handle `SIGINT` and `SIGTERM` to clear intervals and finish active work before exiting.

**Next:** put Chapter 3 together by building the **Corner Café order receipt CLI**.
