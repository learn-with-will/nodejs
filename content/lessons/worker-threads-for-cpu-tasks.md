---
slug: worker-threads-for-cpu-tasks
title: "Worker Threads for CPU-Bound Tasks"
topic: concurrency-processes
kind: concept
summary: "Offload heavy encryption, image resizing, and computational algorithms to background Worker Threads without blocking the event loop."
tags: [worker-threads, threads, concurrency, cpu-bound]
related: [worker-thread-message-passing, sharedarraybuffer-and-atomics, child-process-spawn-streaming]
---
> **In one line:** Worker Threads execute heavy CPU-bound JavaScript on separate operating system threads without freezing the main event loop.

## The idea

Node's single-threaded model is exceptionally fast for **I/O-bound** workloads (serving web pages, reading databases, streaming files). However, if your application needs to:
- Resize large images or encode video frames,
- Hash massive files with CPU-intensive algorithms,
- Train machine learning models or perform complex matrix calculations,

running that code on the main thread freezes the entire server.

Introduced in Node 10.5 and stabilized in Node 12, the **`node:worker_threads`** module allows applications to run JavaScript in parallel across multiple OS threads.

Each worker thread contains:
- Its own isolated **V8 isolate** (independent JavaScript heap).
- Its own separate **event loop**.
- An operating system thread that executes simultaneously on a separate CPU core.

| Workload Type | Best Tool | Why |
|---|---|---|
| **I/O-bound** (HTTP, DB, Sockets) | Main Thread & libuv | Single thread with non-blocking I/O is most efficient |
| **CPU-bound** (Crypto, Graphics, ML) | **`Worker Threads`** | Runs on separate CPU core without blocking event loop |
| **External CLI commands** (git, ffmpeg) | **`Child Process`** | Spawns separate OS process to execute external binaries |

## See it

Launching a worker thread from the main script:

```javascript
// main.js
import { Worker } from 'node:worker_threads';

console.log('Main thread: initiating heavy calculation...');

// Spawn worker thread executing worker.js
const worker = new Worker('./worker.js', {
  workerData: { iterations: 1e8 },
});

// Listen for message posted back by the worker
worker.on('message', (result) => {
  console.log(`Main thread: Worker finished calculation -> ${result}`);
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

console.log('Main thread: Free to serve other HTTP traffic!');
```

The worker implementation:

```javascript
// worker.js
import { parentPort, workerData } from 'node:worker_threads';

let total = 0;
for (let i = 0; i < workerData.iterations; i++) {
  total += Math.sqrt(i);
}

// Send result back to main thread
parentPort.postMessage(total);
```

## Go deeper

Because creating a new Worker thread incurs memory and startup overhead (initializing a new V8 engine instance takes ~20–50ms and consumes ~20MB RAM), creating a new Worker for every single HTTP request is an anti-pattern. Instead, maintain a persistent **Worker Pool** (using libraries like `piscina`) that keeps a fixed set of workers warm and ready.

## Watch out

- Never use Worker Threads for I/O operations (like database queries); Node's native event loop handles I/O far more efficiently.
- Workers do NOT share global variables; data must be passed via message channels or `SharedArrayBuffer`.

## Remember

- Use `node:worker_threads` to offload heavy CPU computation to separate threads.
- Each worker has its own independent V8 isolate and event loop.
- Use a worker pool to avoid the overhead of repeatedly spawning and destroying threads.
