---
slug: event-loop-phases-overview
title: "The Six Event Loop Phases"
topic: async-event-loop
kind: concept
summary: "Follow the execution order through timers, pending callbacks, idle/prepare, poll, check, and close callbacks."
tags: [event-loop, libuv, phases, concurrency]
related: [libuv-thread-pool, microtasks-nexttick-vs-promisemicrotask, setimmediate-vs-settimeout]
---
> **In one line:** The libuv event loop coordinates all asynchronous I/O by cycling continuously through six distinct execution phases.

## The idea

The **event loop** is the heart of Node's non-blocking I/O model. It is a continuous loop in C (part of libuv) that checks for operating system events, coordinates timers, and schedules JavaScript callbacks.

Each pass of the event loop is called a **tick**. Within each tick, the event loop executes callbacks in **six distinct phases** in strict order:

```tree
Event Loop Phases (Order of Execution)
  [1. Timers] setTimeout and setInterval callbacks @primary
  [2. Pending Callbacks] I/O errors and deferred OS callbacks @blue
  [3. Idle, Prepare] Internal libuv coordination @blue
  [4. Poll] Retrieves new I/O events & executes I/O callbacks @green
  [5. Check] setImmediate callbacks @primary
  [6. Close Callbacks] e.g. socket.on('close') @amber
```

| Phase | What executes here |
|---|---|
| **1. Timers** | Callbacks scheduled by expired `setTimeout` and `setInterval` |
| **2. Pending Callbacks** | Deferred I/O callbacks (like TCP socket errors) |
| **3. Idle, Prepare** | Used only internally by libuv for housekeeping |
| **4. Poll** | Retrieves incoming I/O events; blocks waiting for I/O when appropriate |
| **5. Check** | Callbacks registered with `setImmediate()` |
| **6. Close Callbacks** | Teardown callbacks, such as `socket.on('close', ...)` |

## See it

Observing how `setImmediate` and `setTimeout` map to their respective phases:

```javascript
// phases-demo.js
import fs from 'node:fs';

// Inside an I/O callback (poll phase):
fs.readFile('./package.json', () => {
  // Check phase runs before the next Timers phase!
  setImmediate(() => {
    console.log('2: setImmediate (Check phase)');
  });

  setTimeout(() => {
    console.log('3: setTimeout (Timers phase in next tick)');
  }, 0);

  console.log('1: Synchronous inside I/O callback');
});
```

When executed inside any I/O cycle, `setImmediate` **always runs first**, because the Check phase immediately follows the Poll phase.

## Go deeper

Between each phase of the event loop, Node checks and drains the **Microtask Queue** (which holds `process.nextTick` and resolved Promise callbacks). If a microtask schedules another microtask, the event loop cannot advance to the next phase until the microtask queue is completely empty.

The event loop executes in a continuous cycle through six distinct phases: Timers (setTimeout/setInterval), Pending Callbacks (deferred I/O errors), Idle/Prepare (internal libuv operations), Poll (retrieving new I/O events and executing I/O callbacks), Check (setImmediate callbacks), and Close Callbacks (socket closures). Crucially, between every individual phase and between callbacks, Node drains the microtask queue (process.nextTick and resolved Promise callbacks) before proceeding to the next phase.

## Watch out

- Do not confuse the event loop phases with microtask queues; microtasks run *between* phases.
- The Poll phase can pause the event loop if there are no pending timers and no immediate callbacks scheduled.

## Remember

- The libuv event loop advances sequentially through six specific phases.
- Timers execute in the Timers phase; `setImmediate` executes in the Check phase.
- Inside an I/O callback, `setImmediate` is guaranteed to run before `setTimeout(..., 0)`.
