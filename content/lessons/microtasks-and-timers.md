---
slug: microtasks-and-timers
title: "Microtasks, nextTick and setImmediate"
topic: event-loop
kind: concept
summary: "Predict the exact execution order of process.nextTick, Promise microtasks, setTimeout, and setImmediate in Node.js."
goal: "Trace when process.nextTick, Promise microtasks, setTimeout(0), and setImmediate run during an event loop turn."
requires: [event-loop-and-libuv]
aliases: [microtasks-nexttick-vs-promisemicrotask, setimmediate-vs-settimeout]
api: ["process.nextTick", "queueMicrotask", "setImmediate"]
tags: [microtasks, nexttick, timers, event-loop]
related: [event-loop-and-libuv, fixing-blocked-event-loop]
---
## Why you need it

> **Key idea:** Microtasks run **between** event loop phases, so knowing their priority avoids subtle ordering bugs and starved I/O.

Have you ever added `setTimeout(fn, 0)` expecting it to run right after the current function, only to watch Promises or `setImmediate` fire first? Or written recursive `process.nextTick` calls and wondered why HTTP requests stopped responding?

Understanding Node.js's microtask queues makes async timing predictable.

## `process.nextTick` vs. Promise microtasks

> **Key idea:** After any JavaScript turn finishes, Node.js drains **`process.nextTick`** first and **Promise / `queueMicrotask`** callbacks second, before moving to the next phase.

> **Microtask:** a short callback queued via `Promise.then()`, `await`, or `queueMicrotask()` that runs immediately after the current call stack clears, before any timer or I/O phase.

```javascript
// loop-io.js
import fs from "node:fs";

fs.readFile(import.meta.filename, () => {
  setTimeout(() => console.log("5. timeout"), 0);
  setImmediate(() => console.log("4. immediate"));
  Promise.resolve().then(() => console.log("3. promise microtask"));
  process.nextTick(() => console.log("2. nextTick"));
  console.log("1. I/O callback sync");
});
```

**Result:**

```text
1. I/O callback sync
2. nextTick
3. promise microtask
4. immediate
5. timeout
```

Look closely at one nuance in ES Modules: top-level module evaluation runs inside a Promise job itself, so at the top level of an ESM file a Promise microtask can drain alongside that outer job before `nextTick`. Inside any normal callback (`fs.readFile`, `http.createServer`, `setTimeout`), `process.nextTick` always drains **before** Promise microtasks.

## `setTimeout(fn, 0)` vs. `setImmediate(fn)`

> **Key idea:** Inside an **I/O callback**, **`setImmediate()`** always runs before `setTimeout(fn, 0)`; at the top level, their order depends on startup timing.

Why? `fs.readFile()` finishes in the **poll** phase. The very next phase is **check** (`setImmediate`), while **timers** (`setTimeout`) sit at the start of the *next* loop turn.

```text
Inside an I/O callback (poll phase)
  1. Synchronous code finishes
  2. process.nextTick queue drains @amber
  3. Promise / queueMicrotask queue drains @blue
  4. Check phase runs setImmediate() @green
  5. Next turn starts -> Timers phase runs setTimeout(..., 0)
```

> **You might think:** `setImmediate()` runs faster than `process.nextTick()` because its name says "immediate."
>
> **Actually:** `process.nextTick()` runs *before* the next event loop phase (even before Promises), while `setImmediate()` waits until the **check** phase after I/O polling.

Because `process.nextTick()` runs before I/O can advance, Node.js documentation recommends preferring `queueMicrotask()` for standard microtasks and `setImmediate()` when breaking up work without starving I/O.

## Common mistakes

- **Recursing `process.nextTick()` indefinitely:** an endless `nextTick` chain starves the event loop so timers and incoming HTTP requests never run.
- **Relying on top-level `setTimeout(fn, 0)` vs `setImmediate(fn)` order:** process startup jitter can flip which runs first outside an I/O callback.
- **Using `process.nextTick()` in library code meant for browsers:** `queueMicrotask()` is standard across both Node.js and web browsers.

## Recap

- Synchronous code runs first, followed by `process.nextTick()`, then Promise/`queueMicrotask()` callbacks, before the event loop advances phases.
- Inside an I/O callback (`poll` phase), `setImmediate()` deterministically runs before `setTimeout(fn, 0)`.
- Prefer `queueMicrotask()` for microtasks and `setImmediate()` to yield back to the event loop without starving I/O.

**Next:** diagnose and fix a real blocked event loop in a troubleshooting walkthrough.
