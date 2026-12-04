---
slug: sharedarraybuffer-and-atomics
title: "SharedArrayBuffer and Atomics"
topic: worker-threads
kind: concept
summary: "Share raw byte memory across Worker Threads with SharedArrayBuffer and prevent race conditions using Atomics."
goal: "Explain when to share memory with SharedArrayBuffer and prevent concurrent read-modify-write races with Atomics."
requires: [worker-threads-basics]
aliases: []
api: ["SharedArrayBuffer", "Atomics.add()", "Atomics.load()"]
tags: [sharedarraybuffer, atomics, concurrency, worker-threads]
related: [worker-threads-basics, buffers-and-encodings]
---
## Why you need it

> **Key idea:** **`SharedArrayBuffer`** lets multiple Worker Threads read and write the **exact same bytes** without copying, while **`Atomics`** prevents simultaneous updates from corrupting counts.

Normally, `postMessage()` clones objects from one thread to another. For small JSON payloads, copying is fast and safe. When multiple workers update a high-frequency counter or share a large binary grid, copying slows down—so threads share one `SharedArrayBuffer` instead.

> **SharedArrayBuffer:** a fixed-length raw binary buffer whose underlying memory can be accessed simultaneously by multiple Worker Threads.

## Why normal updates race—and how `Atomics` fixes them

> **Key idea:** Plain `counter[0]++` reads, adds, and writes in three separate steps; **`Atomics.add()`** performs the entire update as one indivisible step.

```javascript
// atomics-demo.js
import { Worker, isMainThread, workerData } from "node:worker_threads";

if (isMainThread) {
  const shared = new SharedArrayBuffer(4); // 1 Int32 = 4 bytes
  const counter = new Int32Array(shared);

  await Promise.all([0, 1].map(() => new Promise((resolve, reject) => {
    const w = new Worker(import.meta.filename, { workerData: shared });
    w.once("exit", resolve);
    w.once("error", reject);
  })));

  console.log("Atomic count:", Atomics.load(counter, 0)); // 10000
} else {
  const counter = new Int32Array(workerData);
  for (let i = 0; i < 5000; i++) {
    Atomics.add(counter, 0, 1);
  }
}
```

**Result:**

```text
Atomic count: 10000
```

If both workers ran plain `counter[0] += 1`, both threads could read `42` at the same time and both write `43`, silently losing updates so the final total drops below `10000`. `Atomics.add()` locks the memory slot at the CPU level for that single operation so zero increments are lost.

> **You might think:** Wrapping `SharedArrayBuffer` in `Int32Array` automatically makes `counter[0]++` thread-safe across Worker Threads.
>
> **Actually:** TypedArray views alone do not synchronize concurrent threads; only `Atomics` operations (`Atomics.add`, `Atomics.load`, `Atomics.store`, `Atomics.compareExchange`) guarantee atomic memory access.

## Key `Atomics` operations

| Method | What it does |
|---|---|
| `Atomics.load(view, idx)` | Reads an integer cleanly across threads |
| `Atomics.store(view, idx, val)` | Writes an integer atomically |
| `Atomics.add(view, idx, delta)` | Atomically adds `delta` and returns the previous value |
| `Atomics.wait()` / `Atomics.notify()` | Pauses a worker thread (never call `wait` on main thread) and wakes it later |

## Common mistakes

- **Using `counter[0]++` on shared memory:** non-atomic increments drop updates under concurrent Worker writes.
- **Calling `Atomics.wait()` on the main thread:** blocking the main thread throws a `TypeError` in Node.js (use `Atomics.waitAsync()` or `postMessage` on the main thread).
- **Sharing memory when `postMessage()` is fast enough:** `SharedArrayBuffer` adds synchronization complexity; reach for it only for genuine high-frequency or large-buffer sharing.

## Recap

- `SharedArrayBuffer` lets Worker Threads share the same underlying bytes without copying via `postMessage()`.
- Access shared TypedArrays (`Int32Array`) through `Atomics.load()`, `Atomics.store()`, and `Atomics.add()` to prevent data races.
- Never call blocking `Atomics.wait()` on the main thread; keep shared state small and prefer message passing by default.

**You have finished chapter 15.** Next, chapter 16 runs external OS programs and manages child Node.js processes with `node:child_process`.
