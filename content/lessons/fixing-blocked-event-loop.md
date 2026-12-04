---
slug: fixing-blocked-event-loop
title: "Diagnosing a blocked event loop"
topic: event-loop
kind: troubleshoot
summary: "Spot event loop starvation using monitorEventLoopDelay, identify CPU or sync I/O culprits, and unblock the main thread."
goal: "Measure event loop lag with monitorEventLoopDelay and unblock a stalled Node.js service."
requires: [microtasks-and-timers]
aliases: [blocking-the-event-loop-pitfall]
api: ["monitorEventLoopDelay", "setImmediate"]
tags: [event-loop, performance, troubleshooting, blocking]
related: [event-loop-and-libuv, microtasks-and-timers, worker-threads-basics]
---
## What you see

> **Key idea:** When one CPU-heavy or synchronous call hogs V8, **every** user request stalls behind it—even simple `/health` checks.

During the morning rush at Corner Café, a barista exports a huge monthly report. Suddenly, the `/menu` endpoint freezes for 100+ milliseconds or times out completely, even though CPU usage across other cores sits near zero.

Measuring event loop lag with `monitorEventLoopDelay` confirms the stall:

```javascript
// lag-demo.js
import { monitorEventLoopDelay } from "node:perf_hooks";

const h = monitorEventLoopDelay({ resolution: 10 });
h.enable();

setTimeout(() => {
  const start = Date.now();
  while (Date.now() - start < 80) {} // Simulates blocking CPU work
}, 20);

setTimeout(() => {
  h.disable();
  console.log("max delay ms:", Math.round(h.max / 1e6));
}, 150);
```

**Result:**

```text
max delay ms: 101
```

## Why it happens

Node.js runs your JavaScript on a **single main thread**. While V8 executes synchronous JavaScript, libuv cannot move to the **poll** phase to accept new connections or dispatch completed I/O callbacks.

| Culprit | Why it blocks | Typical fix |
|---|---|---|
| Synchronous file/crypto APIs (`readFileSync`, `scryptSync`) | Waits on disk or CPU right on the main thread | Switch to `fs/promises` or async `crypto.scrypt` |
| Long synchronous loops / giant `JSON.parse()` | Holds V8 continuously until finished | Partition batches with `setImmediate` or use Worker Threads |
| Catastrophic regex backtracking (ReDoS) | Exponential CPU time on crafted input | Simplify regex or enforce input length limits |

## How to fix it

**Step 1. Replace `*Sync` calls in server handlers.** Use `await readFile(...)` or async `crypto` callbacks so libuv handles them off the main thread.

**Step 2. Break big in-memory batches across turns or offload to a Worker.** For medium background loops that do not need a Worker Thread yet, yield back to the event loop with `setImmediate` (via `node:timers/promises`) between chunks so incoming HTTP requests can interleave:

```javascript
// chunked-batch.js
import { setImmediate as nextTurn } from "node:timers/promises";

async function processLedgerRows(rows) {
  for (let i = 0; i < rows.length; i++) {
    // Process one row
    if (i % 500 === 0) {
      await nextTurn(); // Lets pending HTTP/timer callbacks run
    }
  }
}
```

For sustained heavy CPU math (image resizing, password hashing, big CSV parsing), offload the work to **Worker Threads** (covered in Chapter 15).

## Recap

- Event loop blocking freezes **all** concurrent users because V8 executes JavaScript on one main thread.
- Measure real lag in milliseconds using `monitorEventLoopDelay()` from `node:perf_hooks`.
- Eliminate `*Sync` calls from request paths, yield long loops with `setImmediate`, and offload heavy CPU tasks to Worker Threads.

**You have finished chapter 7.** Next, chapter 8 shows how Node.js emits and reacts to domain events with `EventEmitter`.
