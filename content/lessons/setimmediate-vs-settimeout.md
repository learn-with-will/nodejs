---
slug: setimmediate-vs-settimeout
title: "setImmediate vs setTimeout"
topic: async-event-loop
kind: concept
summary: "Compare setImmediate (runs in check phase) and setTimeout (runs in timers phase) and their deterministic order inside I/O callbacks."
tags: [setimmediate, settimeout, timers, event-loop]
related: [event-loop-phases-overview, microtasks-nexttick-vs-promisemicrotask, blocking-the-event-loop-pitfall]
---
> **In one line:** setImmediate runs in the Check phase immediately after I/O polling, while setTimeout runs in the Timers phase after a threshold delay.

## The idea

Developers often wonder how `setImmediate(cb)` differs from `setTimeout(cb, 0)`.

The difference lies in which phase of the event loop executes the callback:
- **`setTimeout(cb, ms)`**: Schedules a callback in the **Timers phase** to execute once a minimum number of milliseconds has elapsed. (In Node and V8, a delay of 0 is coerced to 1 millisecond).
- **`setImmediate(cb)`**: Schedules a callback in the **Check phase**, which runs immediately after the Poll (I/O) phase completes.

| Timer Method | Loop Phase | Minimum Delay | Execution Timing |
|---|---|---|---|
| `setTimeout(cb, 0)` | **Timers phase** | 1 millisecond | When the timer threshold has expired |
| `setImmediate(cb)` | **Check phase** | 0 | In the current loop tick, right after I/O polling |

## See it

In the main module scope, the order between `setTimeout(cb, 0)` and `setImmediate(cb)` is non-deterministic because it depends on OS process performance:

```javascript
// main-scope.js - Order is non-deterministic
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
// Can log "timeout" then "immediate", or "immediate" then "timeout"!
```

However, **inside an I/O cycle**, `setImmediate` is **guaranteed to run first**:

```javascript
// io-scope.js - Order is GUARANTEED
import fs from 'node:fs';

fs.readFile('./package.json', () => {
  setTimeout(() => console.log('1: timeout'), 0);
  setImmediate(() => console.log('2: immediate'));
});
// Output is ALWAYS:
// 2: immediate
// 1: timeout
```

## Go deeper

Why is `setImmediate` always first inside an I/O callback?
When `fs.readFile` completes, the event loop is in the **Poll phase**. Once the I/O callback finishes, the event loop moves sequentially to the **Check phase**, where it executes `setImmediate`. Only after finishing the Check phase and Close phase does the event loop wrap around to the next tick's **Timers phase**!

Although setImmediate() and setTimeout(fn, 0) appear similar, their execution order depends on where they are scheduled. When called inside an I/O callback (the Poll phase), setImmediate() always executes first because the event loop advances directly to the Check phase before looping back to Timers. However, when called from the main module entry point, the execution order is non-deterministic because it depends on system clock resolution and process startup latency.

## Watch out

- Never use `setTimeout(cb, 0)` expecting immediate execution; it incurs a minimum 1ms delay and is bounded by timer phase scheduling.
- `setImmediate` callbacks cannot be cancelled by `clearTimeout`; you must use `clearImmediate`.

## Remember

- `setImmediate` executes during the Check phase; `setTimeout` executes during the Timers phase.
- Inside any I/O callback, `setImmediate` is mathematically guaranteed to execute before `setTimeout`.
- Use `setImmediate` when you want to yield control to the event loop and run code right after pending I/O.
