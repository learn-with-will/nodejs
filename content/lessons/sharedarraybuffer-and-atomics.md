---
slug: sharedarraybuffer-and-atomics
title: "SharedArrayBuffer and Atomics"
topic: concurrency-processes
kind: technique
summary: "Share memory directly between threads with SharedArrayBuffer and coordinate concurrent mutations safely with Atomics."
tags: [sharedarraybuffer, atomics, memory, concurrency]
related: [worker-threads-for-cpu-tasks, worker-thread-message-passing, forking-node-processes-with-ipc]
---
> **In one line:** SharedArrayBuffer lets multiple threads read and write the exact same memory simultaneously, coordinated by Atomics.

## The idea

Message passing with `postMessage()` copies data between threads. When multiple worker threads need simultaneous read/write access to a shared data structure (like a game state grid, shared cache, or audio buffer), copying data is too slow.

A **`SharedArrayBuffer`** allocates a block of raw binary memory that can be mapped directly into multiple threads simultaneously:
- Thread A writes to index 0.
- Thread B reads index 0 instantly with zero serialization overhead.

However, concurrent access creates the classic concurrency hazard: **race conditions**. If two threads increment a counter simultaneously, writes can overwrite each other.

To prevent corruption, JavaScript provides the **`Atomics`** global object. Atomics ensures that memory reads, writes, and modifications happen as indivisible, atomic operations.

| Atomic Operation | Purpose | Guarantee |
|---|---|---|
| `Atomics.add(typedArray, index, value)` | Increments value at index atomically | Thread-safe addition; returns old value |
| `Atomics.load(typedArray, index)` | Reads value from index | Guaranteed to read fully committed value |
| `Atomics.store(typedArray, index, value)` | Writes value to index | Guaranteed atomic write |
| `Atomics.wait(int32Array, index, value)` | Pauses thread until condition changes | Thread sleeps with zero CPU usage |
| `Atomics.notify(int32Array, index, count)` | Wakes up sleeping threads | Reawakens threads waiting on that index |

## See it

Coordinating a shared counter across threads using `Atomics.add()`:

```javascript
// shared-demo.js
import { Worker } from 'node:worker_threads';

// Allocate 4 bytes of shared memory for an Int32 integer
const sharedBuffer = new SharedArrayBuffer(4);
const sharedArray = new Int32Array(sharedBuffer);

// Initialize counter to 0
Atomics.store(sharedArray, 0, 0);

const worker = new Worker('./atomic-worker.js', {
  workerData: { sharedBuffer },
});

worker.on('exit', () => {
  // Read final count atomically
  console.log('Final Counter Value:', Atomics.load(sharedArray, 0));
});
```

The worker code incrementing the shared memory:

```javascript
// atomic-worker.js
import { workerData } from 'node:worker_threads';

const sharedArray = new Int32Array(workerData.sharedBuffer);

for (let i = 0; i < 10000; i++) {
  // Atomic increment guarantees no race condition drops increments!
  Atomics.add(sharedArray, 0, 1);
}
```

## Go deeper

`Atomics.wait()` allows a worker thread to put itself to sleep until another thread calls `Atomics.notify()`. Note that `Atomics.wait()` is **synchronous and blocking**; it is intentionally forbidden on Node's main thread to prevent freezing the event loop, but is fully supported inside worker threads.

## Watch out

- Never mutate a `SharedArrayBuffer` with standard JavaScript operators (`array[0]++`); you must use `Atomics.add()` to avoid data races.
- `SharedArrayBuffer` requires secure deployment contexts (cross-origin isolation headers) in browser environments.

## Remember

- `SharedArrayBuffer` shares raw memory across threads with zero copying.
- Always use `Atomics` methods to read, write, and modify shared memory safely.
- `Atomics.wait()` and `Atomics.notify()` provide high-performance thread synchronization primitives.
