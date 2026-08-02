---
id: lesson-16
slug: worker-threads
title: Worker Threads
level: advanced
order: 16
duration: 40
tags:
  - worker-threads
  - parallelism
  - cpu-bound
  - performance
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain when to use **worker threads** — and when *not* to.
- Create a `Worker`, pass it **`workerData`**, and exchange messages via **`parentPort`**.
- Understand how data is transferred (structured clone, `transferList`, `SharedArrayBuffer`).
- Contrast **worker threads** with **child processes** and **cluster**.
- Reuse workers with a simple **pool** to amortize startup cost.

# Why This Concept Exists

Node's event loop is superb at **I/O** concurrency but runs your JavaScript on a **single
thread**. A heavy synchronous computation — image processing, cryptography, parsing a huge
file — blocks that thread, freezing every request. **Worker threads** let you run
JavaScript on **additional threads within the same process**, so CPU-bound work happens in
parallel while the main thread stays responsive.

# Concept Explanation

## When to reach for workers

- **Use worker threads for CPU-bound work**: number crunching, compression, hashing,
  parsing, image/video processing.
- **Do NOT use them for I/O.** The event loop already handles I/O efficiently — a worker
  wouldn't help and adds overhead.

## Creating a worker

The `worker_threads` module gives you `Worker`, `parentPort`, `workerData`, and
`isMainThread`. A common pattern puts the main and worker logic in one file, branching on
`isMainThread`:

```javascript
// square.js
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

if (isMainThread) {
  // ----- Main thread -----
  const worker = new Worker(new URL(import.meta.url), { workerData: 21 });
  worker.on('message', (result) => console.log('Result:', result)); // 441
  worker.on('error', (err) => console.error(err));
  worker.on('exit', (code) => {
    if (code !== 0) console.error(`Worker stopped with code ${code}`);
  });
} else {
  // ----- Worker thread -----
  const n = workerData;
  parentPort.postMessage(n * n); // send the result back
}
```

- **`workerData`** passes initial data to the worker (copied in).
- **`parentPort.postMessage(value)`** sends messages back to the main thread; the main
  thread listens with `worker.on('message', …)`.
- The worker emits **`error`** and **`exit`** events you should handle.

## How data moves between threads

Messages are copied using the **structured clone** algorithm — the same one used by the
browser's `postMessage`. That means functions can't be sent, but objects, arrays,
`Map`/`Set`, `Date`, and typed arrays can.

For performance you have two options beyond copying:

- **Transfer** ownership of an `ArrayBuffer` with a `transferList` so it's moved, not
  copied (the sender loses access): `postMessage(buf, [buf])`.
- **Share** memory with a **`SharedArrayBuffer`**, which both threads can read/write, using
  **`Atomics`** for safe coordination.

## Workers vs child processes vs cluster

| Tool | What it creates | Best for |
| --- | --- | --- |
| **worker_threads** | Extra threads **in the same process** (shared memory possible) | CPU-bound JavaScript work |
| **child_process** | Separate **OS processes** (own memory) | Running other programs / isolation |
| **cluster** | Forked Node processes sharing a **server port** | Scaling a network server across cores |

Threads are lighter and can share memory; processes are more isolated and can run
non-Node programs.

## Reuse workers with a pool

Spinning up a worker has real cost (a new V8 instance). For many small tasks, **don't
create a worker per task** — keep a **pool** of long-lived workers and feed them jobs. You
can build a simple pool yourself, or use a library like `piscina`. Size the pool to
roughly `os.cpus().length`.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **worker thread** | An additional JS thread in the same Node process. |
| **`workerData`** | Data passed to a worker at creation (copied). |
| **`parentPort`** | The worker's channel back to the main thread. |
| **structured clone** | The copy algorithm used for messages. |
| **`transferList`** | ArrayBuffers whose ownership is moved, not copied. |
| **`SharedArrayBuffer`** | Memory shared across threads, coordinated with `Atomics`. |

# Common Mistakes

- **Using workers for I/O** — no benefit, just overhead.
- **Creating a worker per task**, paying startup cost repeatedly; use a pool.
- **Forgetting `error`/`exit` handlers**, so worker failures vanish silently.
- **Trying to send functions or class instances** with methods — structured clone can't.
- **Sharing memory without `Atomics`**, causing race conditions on a `SharedArrayBuffer`.

# Best Practices

- **Reserve worker threads for CPU-bound work**; leave I/O to the event loop.
- **Pool and reuse workers** for throughput; size to CPU count.
- **Handle `message`, `error`, and `exit`** on every worker.
- **Transfer large `ArrayBuffer`s** (or share via `SharedArrayBuffer`) instead of copying.
- **Measure first** — only parallelize work that's actually a bottleneck.

# Summary

- **Worker threads** run JavaScript on extra threads **within one process** for **CPU-bound**
  work — not I/O.
- Create a `Worker`, pass **`workerData`**, and exchange messages via **`parentPort`** /
  `worker.on('message')`.
- Messages are **structured-cloned**; use `transferList` or **`SharedArrayBuffer` + Atomics**
  to avoid copies.
- Compared to **child_process** (separate processes) and **cluster** (scaling a server
  port), threads are lighter and can share memory.
- **Pool** workers to amortize startup cost.

# Flash Cards

- **Q:** What kind of work are worker threads for? **A:** CPU-bound work (hashing, parsing, image processing) — not I/O, which the event loop already handles.
- **Q:** How does the main thread receive a worker's result? **A:** The worker calls `parentPort.postMessage(value)` and the main thread listens with `worker.on('message', …)`.
- **Q:** How are messages between threads copied? **A:** With the structured clone algorithm (no functions); use transferList or SharedArrayBuffer to avoid copies.
- **Q:** worker_threads vs child_process? **A:** Threads run in the same process and can share memory (best for CPU-bound JS); child processes are separate OS processes (isolation / running other programs).
- **Q:** Why keep a pool of workers? **A:** Creating a worker is expensive (a new V8 instance), so reusing a pool avoids paying that cost per task.

# Exercises

1. **Easy.** Move a slow synchronous function (e.g. computing `fib(42)`) into a worker so
   the main thread can log a message immediately while the worker computes. Print the result
   when it arrives.
2. **Medium.** Pass an array of numbers via `workerData`, have the worker sum them, and post
   the total back. Handle the `error` and `exit` events.
3. **Challenging.** Build a tiny worker pool of `os.cpus().length` workers that processes a
   queue of jobs, reusing workers instead of creating one per job. Explain why pooling
   improves throughput.

# Further Reading

- Node.js API — Worker threads: https://nodejs.org/api/worker_threads.html
- Node.js Learn — Node.js worker threads: https://nodejs.org/en/learn/asynchronous-work/nodejs-worker-threads
- Node.js API — `cluster`: https://nodejs.org/api/cluster.html
- MDN — `SharedArrayBuffer`: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer
