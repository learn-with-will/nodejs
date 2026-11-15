---
slug: microtasks-nexttick-vs-promisemicrotask
title: "process.nextTick vs queueMicrotask"
topic: async-event-loop
kind: concept
summary: "Explore how process.nextTick and microtask queues drain immediately after current JavaScript runs before the event loop advances."
tags: [microtasks, nexttick, queuemicrotask, event-loop]
related: [event-loop-phases-overview, setimmediate-vs-settimeout, blocking-the-event-loop-pitfall]
---
> **In one line:** Microtasks and nextTick callbacks execute immediately after the current synchronous call stack clears, before the event loop advances.

## The idea

In addition to the six main event loop phases, Node manages two high-priority microtask queues:
1. **`process.nextTick` queue**: Node's highest-priority queue. Runs immediately when the current operation completes.
2. **Standard Microtask queue**: Holds resolved Promise callbacks (`.then()`, `.catch()`, `await`) and callbacks scheduled with `queueMicrotask()`.

The execution priority order is strictly defined:

```tree
Queue Priority (Highest to Lowest)
  [1] Synchronous Call Stack | executing right now @primary
  [2] process.nextTick Queue | drains completely first @blue
  [3] Promise / queueMicrotask | drains completely second @blue
  [4] Event Loop Phase (Timers, Poll, Check) | advances only when microtasks empty @green
```

The event loop cannot advance to the next phase until **both microtask queues are completely empty**.

## See it

Observing microtask execution order against synchronous code and timers:

```javascript
// priority-demo.js
console.log('1: Synchronous start');

setTimeout(() => {
  console.log('5: setTimeout (Event loop Timers phase)');
}, 0);

Promise.resolve().then(() => {
  console.log('4: Promise microtask');
});

process.nextTick(() => {
  console.log('3: process.nextTick (High-priority microtask)');
});

console.log('2: Synchronous end');

// Output order:
// 1: Synchronous start
// 2: Synchronous end
// 3: process.nextTick
// 4: Promise microtask
// 5: setTimeout
```

Notice how `process.nextTick` runs before the Promise microtask, and both run before `setTimeout`.

## Go deeper

Why does `process.nextTick` exist? It allows an API to guarantee that its callback is always invoked asynchronously, giving the caller time to attach event listeners or finish variable initialization:
```javascript
function createEmitter() {
  const emitter = new EventEmitter();
  process.nextTick(() => emitter.emit('ready'));
  return emitter; // Caller can attach .on('ready') before event emits!
}
```

## Watch out

- Recursively scheduling callbacks with `process.nextTick` creates an infinite loop that starves the event loop, completely blocking all I/O!
- Prefer standard `queueMicrotask()` over `process.nextTick()` for cross-environment code targeting both browsers and Node.

## Remember

- `process.nextTick` runs before Promise microtasks, and both run before the event loop advances.
- Microtask queues drain completely after every synchronous JavaScript execution turn.
- Recursive `process.nextTick` calls will starve the event loop and freeze I/O.
