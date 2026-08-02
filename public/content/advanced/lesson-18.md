---
id: lesson-18
slug: diagnostics-and-performance
title: Diagnostics & Performance
level: advanced
order: 18
duration: 40
tags:
  - performance
  - profiling
  - perf-hooks
  - memory
  - diagnostics
---

# Learning Objectives

By the end of this lesson you will be able to:

- Measure code with **`perf_hooks`** (`performance.now`, `PerformanceObserver`).
- Capture a **CPU profile** and analyze it in Chrome DevTools.
- Read **`process.memoryUsage()`** and take a **heap snapshot** to hunt leaks.
- Monitor **event-loop delay** to spot blocking.
- Apply a disciplined **measure-first** approach to optimization.

# Why This Concept Exists

"It's slow" is not actionable; "the JSON serialization takes 40 ms per request and dominates
the flame graph" is. Optimizing without data usually makes code more complex and no faster.
Node ships built-in tools to **measure** CPU time, memory, and event-loop health so you can
find the *real* bottleneck before changing anything.

# Concept Explanation

## Timing with `perf_hooks`

`performance.now()` gives a high-resolution timestamp (fractional milliseconds) for precise
measurements:

```javascript
import { performance } from 'node:perf_hooks';

const start = performance.now();
doExpensiveWork();
console.log(`Took ${(performance.now() - start).toFixed(2)} ms`);
```

For repeatable, named measurements use marks and measures, observed via
`PerformanceObserver`:

```javascript
import { performance, PerformanceObserver } from 'node:perf_hooks';

const obs = new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log(`${entry.name}: ${entry.duration.toFixed(2)} ms`);
  }
});
obs.observe({ entryTypes: ['measure'] });

performance.mark('a');
doWork();
performance.mark('b');
performance.measure('doWork', 'a', 'b');
```

## CPU profiling

To find *where* time goes, capture a **CPU profile** and open it in Chrome DevTools:

```bash
# Writes a .cpuprofile you can load in DevTools (Performance/Profiler tab)
node --cpu-prof app.js

# Classic V8 tick profiling -> isolate-*.log, then:
node --prof app.js
node --prof-process isolate-*.log > profile.txt
```

Or attach live: run `node --inspect app.js`, open `chrome://inspect`, and use the
**Profiler** to record a flame graph of your running program.

## Memory: usage, snapshots, and leaks

`process.memoryUsage()` reports where memory is going:

```javascript
console.log(process.memoryUsage());
// { rss, heapTotal, heapUsed, external, arrayBuffers } — all in bytes
```

- **`rss`** — total resident memory for the process.
- **`heapUsed` / `heapTotal`** — the V8 JavaScript heap.
- **`external` / `arrayBuffers`** — memory held by C++/Buffers outside the JS heap.

A **leak** shows up as `heapUsed` climbing steadily and never coming back down. Capture a
**heap snapshot** to see what's retained:

```javascript
import { writeHeapSnapshot } from 'node:v8';
writeHeapSnapshot(); // load the .heapsnapshot in DevTools → Memory
```

Compare two snapshots taken over time to find objects that keep accumulating. You can also
raise the heap limit with `--max-old-space-size=<MB>` — but that treats the symptom, not
the cause.

## Event-loop delay

If the loop is blocked, everything lags. Measure it directly:

```javascript
import { monitorEventLoopDelay } from 'node:perf_hooks';

const h = monitorEventLoopDelay({ resolution: 20 });
h.enable();
setInterval(() => {
  console.log(`event loop p99 delay: ${(h.percentile(99) / 1e6).toFixed(1)} ms`);
}, 5000);
```

Rising delay means something synchronous is hogging the thread — a candidate for a worker
thread or algorithmic fix.

## A disciplined process

1. **Reproduce** the slow scenario, ideally with a benchmark.
2. **Measure** — profile CPU, watch memory, check event-loop delay.
3. **Find the bottleneck** (the tall bar in the flame graph, the climbing heap).
4. **Change one thing** and **re-measure** to confirm it actually helped.

Also consider mature third-party tools: **`clinic`** (Doctor/Flame/Bubbleprof) and **`0x`**
generate flame graphs and diagnose common issues.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`perf_hooks`** | Built-in module for high-resolution timing and observers. |
| **CPU profile** | A recording of where CPU time is spent (flame graph). |
| **heap snapshot** | A capture of all live JS objects and what retains them. |
| **`rss`** | Resident set size — total memory used by the process. |
| **event-loop delay** | How long the loop is blocked between ticks. |
| **`--max-old-space-size`** | Flag to change V8's heap limit. |

# Common Mistakes

- **Optimizing without measuring**, adding complexity for no gain.
- **Using `Date.now()` for micro-benchmarks** instead of `performance.now()`.
- **Ignoring `external`/`arrayBuffers`** and assuming all memory is on the JS heap.
- **Raising `--max-old-space-size` to "fix" a leak** instead of finding the retained
  objects.
- **Profiling a dev build under a toy load** that doesn't reflect production.

# Best Practices

- **Measure first, optimize second, then re-measure.**
- **Use `perf_hooks`** for precise timings; capture **CPU profiles** for hotspots.
- **Watch `process.memoryUsage()` over time** and take **heap snapshots** to find leaks.
- **Monitor event-loop delay** in long-running services.
- **Benchmark under realistic load** and change one variable at a time.

# Summary

- Time precisely with **`perf_hooks`** (`performance.now`, marks/measures + observers).
- Find CPU hotspots with **`--cpu-prof`**/`--prof` or the live **inspector** profiler.
- Inspect memory with **`process.memoryUsage()`** and **heap snapshots**; a climbing
  `heapUsed` signals a leak.
- Track **event-loop delay** to detect blocking.
- Follow a **measure → change → re-measure** loop; reach for `clinic`/`0x` for deeper
  analysis.

# Flash Cards

- **Q:** Which API gives high-resolution timings for benchmarking? **A:** `perf_hooks` — `performance.now()` and marks/measures observed via `PerformanceObserver`.
- **Q:** How do you capture a CPU profile to open in DevTools? **A:** Run `node --cpu-prof app.js` (or profile live via `--inspect`).
- **Q:** What does a steadily climbing `heapUsed` that never drops indicate? **A:** A likely memory leak — take heap snapshots to find what's retained.
- **Q:** What does `process.memoryUsage().rss` measure? **A:** Resident set size — the total memory the process is using.
- **Q:** What does rising event-loop delay tell you? **A:** Something synchronous is blocking the loop — a candidate for a worker thread or algorithmic fix.

# Exercises

1. **Easy.** Use `performance.now()` to time two implementations of the same function and
   report which is faster and by how much.
2. **Medium.** Log `process.memoryUsage()` before and after building a large array, and
   explain which fields changed and why.
3. **Challenging.** Run a CPU-heavy script with `--cpu-prof`, open the profile in Chrome
   DevTools, and identify the hottest function. Make one targeted change and re-profile to
   confirm the improvement.

# Further Reading

- Node.js API — Performance measurement (`perf_hooks`): https://nodejs.org/api/perf_hooks.html
- Node.js — Diagnostics / profiling: https://nodejs.org/en/learn/getting-started/profiling
- Node.js API — `v8.writeHeapSnapshot`: https://nodejs.org/api/v8.html#v8writeheapsnapshotfilename-options
- Node.js — Memory diagnostics: https://nodejs.org/en/learn/diagnostics/memory
