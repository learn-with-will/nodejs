---
slug: worker-threads-basics
title: "Worker Threads and message passing"
topic: worker-threads
kind: task
summary: "Offload CPU-heavy work onto Worker Threads in node:worker_threads and exchange structured data via postMessage and workerData."
goal: "Run CPU-intensive tasks off the main event loop using Worker Threads, workerData, and parentPort message passing."
requires: [test-mocking-and-timers]
aliases: [worker-threads-for-cpu-tasks, worker-thread-message-passing]
api: ["new Worker()", "parentPort", "workerData"]
tags: [worker-threads, concurrency, cpu, performance]
related: [fixing-blocked-event-loop, sharedarraybuffer-and-atomics]
---
## Why you need it

> **Key idea:** **Worker Threads** run heavy JavaScript CPU tasks in parallel inside the same process without blocking your HTTP event loop.

In Chapter 7, you saw how a single heavy CPU loop freezes every HTTP request in V8. Network I/O scales on one thread, yet heavy math, PDF receipt rendering, or big CSV compression needs another JavaScript thread.

`node:worker_threads` gives each worker its own V8 isolate and event loop so your main thread stays responsive.

> **Worker Thread:** an independent JavaScript execution thread inside the same Node.js process with its own V8 engine and event loop.

## Spawning a Worker and passing messages

> **Key idea:** Pass startup input with **`workerData`** and exchange messages with **`parentPort.postMessage()`** and **`worker.on("message")`**.

```javascript
// worker-demo.js
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

if (isMainThread) {
  const result = await new Promise((resolve, reject) => {
    const worker = new Worker(import.meta.filename, { workerData: { limit: 1_000_000 } });
    worker.once("message", resolve);
    worker.once("error", reject);
  });
  console.log("Worker result:", result);
} else {
  let sum = 0;
  for (let i = 1; i <= workerData.limit; i++) sum += i;
  parentPort.postMessage({ sum });
}
```

**Result:**

```text
Worker result: { sum: 500000500000 }
```

Passing `import.meta.filename` lets a single file serve as both parent and worker via `isMainThread`, or you can pass a separate `./report-worker.js` file path.

> **You might think:** Using Worker Threads for normal file reads or HTTP `fetch()` calls makes I/O faster.
>
> **Actually:** Worker Threads add memory and startup overhead per thread; libuv already runs async I/O without blocking, so save Workers strictly for **CPU-bound** JavaScript work.

## Pooling Workers in production

Creating a brand-new `Worker` on every HTTP request wastes tens of milliseconds booting a fresh V8 context. In production services, reuse a fixed-size pool of workers (sized near `os.availableParallelism()` or `os.cpus().length`) rather than spawning unbounded threads.

## Try it

Run `worker-demo.js` above and also log `isMainThread` inside both branches so you can see the main thread and worker thread executing separately:

```bash
node worker-demo.js
```

## Common mistakes

- **Using Worker Threads for network or disk I/O:** `node:fs/promises` and `fetch()` are already non-blocking; wrapping them in Workers slows code down.
- **Spawning a new `Worker` per incoming HTTP request:** unbounded workers exhaust RAM and CPU; reuse a small worker pool instead.
- **Forgetting `worker.on("error", ...)`:** an uncaught exception inside a worker rejects or crashes unless you handle `"error"`.

## Recap

- Import `Worker`, `isMainThread`, `parentPort`, and `workerData` from `node:worker_threads` for CPU-intensive JavaScript work.
- `postMessage()` clones data between threads safely without blocking the main event loop.
- Reuse a bounded worker pool in servers rather than spawning a fresh `Worker` per request.

**Next:** share memory directly across Worker Threads and coordinate safely with `SharedArrayBuffer` and `Atomics`.
