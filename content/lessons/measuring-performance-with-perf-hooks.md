---
slug: measuring-performance-with-perf-hooks
title: "Measuring Performance with perf_hooks"
topic: testing-tooling-production
kind: api
summary: "Record precise execution timings and track event loop latency with performance.now() and monitorEventLoopDelay()."
tags: [performance, perf-hooks, benchmarking, metrics]
related: [debugging-with-node-inspector, preventing-redos-and-prototype-pollution, graceful-shutdown-patterns]
---
> **In one line:** The node:perf_hooks module provides high-resolution microsecond timestamps and monitors event loop lag.

## The idea

When benchmarking functions or measuring API latencies, using `Date.now()` is flawed:
- `Date.now()` only has millisecond resolution (1ms).
- It is subject to operating system clock drift and NTP time synchronizations (system clock can jump backwards).

The built-in **`node:perf_hooks`** module implements the W3C High Resolution Time standard:
1. **`performance.now()`**: A monotonic timer that measures elapsed time with microsecond resolution (fractions of a millisecond) that never runs backwards.
2. **`monitorEventLoopDelay()`**: Samples and records event loop latency percentiles (p50, p99) to detect server lag.

| Metric Tool | Precision | Monotonic? | Recommended For |
|---|---|---|---|
| `Date.now()` | Milliseconds (1ms) | No (Clock can drift) | Displaying timestamps to users |
| `performance.now()` | Microseconds (0.001ms) | **Yes** (Strictly forwards) | Benchmarking function execution speed |
| `monitorEventLoopDelay()` | Nanoseconds | **Yes** | Monitoring server event loop health |

## See it

Benchmarking code performance with microsecond precision:

```javascript
// perf-demo.js
import { performance } from 'node:perf_hooks';

function benchmarkTask() {
  const start = performance.now();

  // Code to measure:
  let count = 0;
  for (let i = 0; i < 1_000_000; i++) {
    count += i;
  }

  const end = performance.now();
  const duration = (end - start).toFixed(3);
  console.log(`Task took ${duration} milliseconds to complete.`);
}

benchmarkTask();
```

Output shows sub-millisecond accuracy:

```text
Task took 0.842 milliseconds to complete.
```

## Go deeper

To measure how healthy your server is under load, monitor event loop lag using **`monitorEventLoopDelay`**:
```javascript
import { monitorEventLoopDelay } from 'node:perf_hooks';

const histogram = monitorEventLoopDelay({ resolution: 20 });
histogram.enable();

setInterval(() => {
  const p99Ms = (histogram.percentile(99) / 1e6).toFixed(2);
  console.log(`Event Loop Delay p99: ${p99Ms}ms`);
  histogram.reset();
}, 5000);
```
If `p99` delay spikes above 50–100ms, your server is struggling with synchronous CPU bottlenecks.

The node:perf_hooks module implements the standard W3C High Resolution Time API. Using performance.now() provides sub-millisecond timestamps that are monotonically increasing, unaffected by system clock adjustments. You can track performance marks and measures (performance.mark and performance.measure) to profile database queries and API response latencies with precision.

## Watch out

- `performance.now()` values are relative to process start time, not the Unix epoch (1970).
- Monitoring histograms consume small amounts of memory; remember to call `histogram.disable()` when finished.

## Remember

- Always benchmark code with `performance.now()` instead of `Date.now()`.
- `performance.now()` provides sub-millisecond precision and never runs backwards.
- Use `monitorEventLoopDelay()` to track event loop lag percentiles under production traffic.
