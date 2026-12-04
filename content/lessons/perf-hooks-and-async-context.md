---
slug: perf-hooks-and-async-context
title: "Performance hooks and AsyncLocalStorage"
topic: diagnostics-and-debugging
kind: task
summary: "Measure code execution with high-resolution perf_hooks marks and propagate request IDs across async calls with AsyncLocalStorage."
goal: "Benchmark operations with performance.mark/measure and carry request context across async boundaries using AsyncLocalStorage."
requires: [child-process-ipc-and-lifecycle]
aliases: [measuring-performance-with-perf-hooks]
api: ["performance.mark()", "PerformanceObserver", "AsyncLocalStorage"]
tags: [performance, perf-hooks, tracing, asynclocalstorage]
related: [fixing-blocked-event-loop, debugging-with-node-inspector]
---
## Why you need it

> **Key idea:** **`node:perf_hooks`** measures sub-millisecond durations accurately, while **`AsyncLocalStorage`** attaches a request ID to every log line without threading parameters through every function.

When Corner Café serves fifty concurrent HTTP orders, plain `console.log("DB query slow")` tells you nothing about *which* customer order stalled. Passing `requestId` manually into every service, helper, and SQLite query clutters your code.

`AsyncLocalStorage` preserves per-request context automatically across `await`, timers, and callbacks, while `perf_hooks` measures exact wall-clock timing.

> **AsyncLocalStorage:** a Node.js class from `node:async_hooks` that stores request-scoped data accessible across all asynchronous operations started within `store.run()`.

## Timing with `perf_hooks` and tracing with `AsyncLocalStorage`

> **Key idea:** Record timestamps with **`performance.mark()`**, compute spans with **`performance.measure()`**, and wrap each request in **`store.run(context, fn)`**.

```javascript
// diag-demo.js
import { AsyncLocalStorage } from "node:async_hooks";
import { performance, PerformanceObserver } from "node:perf_hooks";

const obs = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log("perf:", entry.name, entry.duration.toFixed(2) + "ms");
  }
});
obs.observe({ entryTypes: ["measure"] });

const store = new AsyncLocalStorage();
async function logStep(step) {
  await Promise.resolve();
  console.log(`[${store.getStore()?.requestId}] ${step}`);
}

await store.run({ requestId: "req-42" }, async () => {
  performance.mark("start");
  await logStep("parsed order");
  performance.mark("end");
  performance.measure("order-step", "start", "end");
});
```

**Result:**

```text
[req-42] parsed order
perf: order-step 3.26ms
```

Notice two huge wins over `Date.now()`:
1. `performance.now()` and `performance.mark()` use monotonic high-resolution clocks immune to system clock adjustments (NTP jumps).
2. `store.getStore()` returns `{ requestId: "req-42" }` even after `await Promise.resolve()`, and returns `undefined` safely outside `store.run()`.

> **You might think:** Storing `currentRequestId` in a module-level `let` variable works cleanly as long as you reset it after each request.
>
> **Actually:** When two requests interleave around an `await`, Request B overwrites the shared module variable before Request A resumes—corrupting Request A's logs. `AsyncLocalStorage` keeps every async execution chain isolated.

## Try it

Run `diag-demo.js` and launch two concurrent `store.run()` calls with `"req-1"` and `"req-2"` using `Promise.all()` to confirm each async chain reads its own `requestId`.

## Common mistakes

- **Using `Date.now()` for micro-benchmarks:** system clock adjustments can make `end - start` zero or even negative; prefer `performance.now()` or `performance.measure()`.
- **Mutating `store.getStore()` accidentally across shared sub-tasks:** treat the store object as read-only for each request.
- **Forgetting `performance.clearMarks()` in long-lived servers:** repeated unique marks accumulate in memory unless you clear them or use `performance.now()` directly for per-request timings.

## Recap

- Measure exact execution spans with `performance.mark()`, `performance.measure()`, and `PerformanceObserver` from `node:perf_hooks`.
- Use `AsyncLocalStorage` from `node:async_hooks` to propagate request IDs and user context safely across `await` and callbacks.
- Always guard `store.getStore()?.prop` with optional chaining in helpers that may run outside a request context.

**Next:** inspect live running Node.js state, breakpoints, and heap snapshots with the built-in **Node Inspector**.
