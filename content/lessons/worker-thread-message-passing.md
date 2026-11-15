---
slug: worker-thread-message-passing
title: "Thread Communication with MessagePort"
topic: concurrency-processes
kind: api
summary: "Send structured data between the main thread and workers using parentPort.postMessage() and the structured clone algorithm."
tags: [worker-threads, postmessage, messageport, ipc]
related: [worker-threads-for-cpu-tasks, sharedarraybuffer-and-atomics, forking-node-processes-with-ipc]
---
> **In one line:** Threads communicate asynchronously by sending cloned or transferred data using postMessage() over a MessageChannel.

## The idea

Because each Worker Thread runs in its own isolated V8 isolate, variables declared in the main thread are completely invisible to worker threads.

Threads communicate using the **Actor Model** via **`MessagePort`** channels:
- The main thread talks to the worker using `worker.postMessage()` and `worker.on('message')`.
- The worker communicates back using **`parentPort.postMessage()`** and **`parentPort.on('message')`**.

Data passed through `postMessage()` is copied using the **Structured Clone Algorithm**:

```tree
Message Passing via Structured Clone
  Main Thread: postMessage({ user, buffer, date })
    V8 serializes object tree
      Copies data across thread boundary
        Worker Thread: receives identical independent clone @blue
```

Supported clone types include: Objects, Arrays, Maps, Sets, Dates, RegExps, Buffers, and TypedArrays. (Functions, symbols, and DOM nodes cannot be cloned).

## See it

Bidirectional communication between the main thread and a background worker:

```javascript
// main-channel.js
import { Worker } from 'node:worker_threads';

const worker = new Worker('./math-worker.js');

// Send structured request payload to worker
worker.postMessage({ operation: 'multiply', numbers: [12, 15, 4] });

worker.on('message', (response) => {
  console.log('Result from worker:', response); // { result: 720 }
  worker.terminate(); // Shut down worker thread cleanly
});
```

The corresponding worker code:

```javascript
// math-worker.js
import { parentPort } from 'node:worker_threads';

parentPort.on('message', (task) => {
  if (task.operation === 'multiply') {
    const result = task.numbers.reduce((acc, n) => acc * n, 1);
    // Send response object back
    parentPort.postMessage({ result });
  }
});
```

## Go deeper

When passing massive binary buffers (e.g. a 500 MB video file), structured cloning creates an expensive second copy in RAM. To achieve zero-copy transfer, pass an **ArrayBuffer** in the **transfer list**:
```javascript
worker.postMessage({ buffer }, [buffer.buffer]);
```
Transferring an `ArrayBuffer` instantly moves memory ownership to the worker thread without copying bytes, leaving the buffer **detached and zero-length** in the sending thread!

Worker Threads communicate with the main thread using structured clone message passing via worker.postMessage() and the 'message' event. For high-performance scenarios involving large numerical datasets or image buffers, you can transfer ArrayBuffers directly between threads with zero copying overhead using the transferList parameter, instantly transferring ownership of the memory buffer to the worker.

## Watch out

- Attempting to pass functions or class instances with methods through `postMessage` throws `DATA_CLONE_ERR`.
- Remember to call `worker.terminate()` when a worker is no longer needed to release thread resources.

## Remember

- Threads communicate asynchronously using `postMessage()` and the `'message'` event.
- Data is cloned via the Structured Clone Algorithm; mutating the clone does not affect the sender.
- Use transfer lists on ArrayBuffers for instant, zero-copy memory transfers between threads.
