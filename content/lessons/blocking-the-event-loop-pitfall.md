---
slug: blocking-the-event-loop-pitfall
title: "Don't Block the Event Loop"
topic: async-event-loop
kind: pitfall
summary: "Prevent synchronous CPU bottlenecks, JSON parsing of massive payloads, and regex backtracking from freezing server throughput."
tags: [performance, event-loop, pitfalls, dos]
related: [event-loop-phases-overview, libuv-thread-pool, microtasks-nexttick-vs-promisemicrotask]
---
> **In one line:** Running expensive synchronous code freezes Node's single thread and prevents all connected users from being served.

## The idea

Node's high-throughput scalability rests on a foundational contract: **keep the single JavaScript execution thread free**. When your code is executing on the call stack, the event loop cannot advance, no incoming HTTP connections can be accepted, and no callbacks can fire.

Common ways developers accidentally block the event loop:

```flow
client-a: Client A Request | sends heavy CPU task @primary
main-thread: Single Thread | frozen for 2,000ms @red
client-b: Client B Request | connection timed out @amber
client-a -> main-thread: JSON.parse(500MB string)
main-thread -> client-b: cannot respond (stalled)
```

1. **Massive JSON parsing**: Calling `JSON.parse()` or `JSON.stringify()` on 200MB payloads blocks the thread for seconds.
2. **Catastrophic regex backtracking (ReDoS)**: Complex regular expressions with nested quantifiers can take hours to evaluate on malicious inputs.
3. **Synchronous crypto / compression**: Using `crypto.pbkdf2Sync` or `zlib.gzipSync` in request routes.
4. **Heavy loops & data processing**: Iterating over arrays with millions of elements synchronously.

## See it

Compare synchronous blocking computation with asynchronous offloading:

```javascript
// Before: Freezes the entire server for 3 seconds
import crypto from 'node:crypto';

function hashPasswordBad(password, salt) {
  // Blocks the main thread completely!
  return crypto.pbkdf2Sync(password, salt, 500000, 64, 'sha512').toString('hex');
}

// After: Offloaded asynchronously to libuv thread pool
import { promisify } from 'node:util';
const pbkdf2Async = promisify(crypto.pbkdf2);

async function hashPasswordGood(password, salt) {
  // Event loop remains active while libuv worker thread computes hash
  const hash = await pbkdf2Async(password, salt, 500000, 64, 'sha512');
  return hash.toString('hex');
}
```

## Go deeper

For heavy CPU work that cannot be handled by libuv (like image manipulation, machine learning inference, or PDF rendering), offload the computation to a **Worker Thread** (`node:worker_threads`). Worker Threads run in a separate operating system thread with their own isolated V8 isolate and event loop, completely shielding the main server thread from slowdowns.

Because Node executes application JavaScript on a single thread, running long synchronous operations (such as parsing huge JSON files, running complex regular expressions susceptible to catastrophic backtracking, or calculating prime numbers) blocks the entire event loop. While the thread is blocked, incoming HTTP connections cannot be accepted, timers cannot fire, and active sockets cannot be serviced. Offload CPU-heavy computation to Worker Threads to keep the main thread responsive.

## Watch out

- A 100ms synchronous block in an API route means every other user connected to that server experiences a 100ms latency spike.
- Always validate input lengths before passing untrusted text into regular expressions.

## Remember

- Never execute long-running synchronous CPU algorithms on Node's main execution thread.
- Avoid synchronous cryptographic, compression, and file system methods in production request paths.
- Offload heavy CPU calculations to Worker Threads to keep the main event loop responsive.
