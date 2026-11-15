---
slug: libuv-thread-pool
title: "The libuv Worker Thread Pool"
topic: async-event-loop
kind: concept
summary: "Understand how libuv uses a background thread pool for file system, DNS resolution, and crypto operations via UV_THREADPOOL_SIZE."
tags: [libuv, threadpool, threads, concurrency]
related: [event-loop-phases-overview, microtasks-nexttick-vs-promisemicrotask, blocking-the-event-loop-pitfall]
---
> **In one line:** libuv maintains a background thread pool of 4 worker threads for operations that operating system kernels cannot handle asynchronously.

## The idea

Developers often believe that *all* asynchronous operations in Node are powered by the libuv thread pool. In reality, modern operating system kernels provide true asynchronous non-blocking interfaces for network sockets (such as `epoll` on Linux, `kqueue` on macOS, and `IOCP` on Windows). Network requests (HTTP, TCP, UDP) do **not** use the thread pool!

However, major operating systems do not provide universal non-blocking APIs for file system access, DNS lookups, or heavy cryptography. For these specific tasks, libuv offloads work to an internal **thread pool**:

| Workload Category | Handled By | Uses Thread Pool? |
|---|---|---|
| **Network Sockets** (HTTP, TCP, TLS) | OS Kernel (`epoll`, `kqueue`) | **No** (Direct kernel polling) |
| **File System** (`fs.readFile`, `fs.writeFile`) | libuv Thread Pool | **Yes** |
| **DNS Resolution** (`dns.lookup`) | libuv Thread Pool | **Yes** |
| **Compression** (`zlib`) | libuv Thread Pool | **Yes** |
| **Cryptography** (`crypto.pbkdf2`, `crypto.scrypt`) | libuv Thread Pool | **Yes** |

> **Note:** By default, libuv's thread pool contains exactly **4 threads**.

## See it

Demonstrating thread pool saturation with cryptographic hashing:

```javascript
// threadpool-demo.js
import crypto from 'node:crypto';

const start = Date.now();

// Launch 4 CPU-heavy cryptographic hashes simultaneously
for (let i = 1; i <= 4; i++) {
  crypto.pbkdf2('password', 'salt', 100000, 64, 'sha512', () => {
    console.log(`Hash ${i} finished: ${Date.now() - start}ms`);
  });
}
```

If you run 4 hashes on a 4-thread pool, they finish roughly at the same time. If you run 8 hashes, the second batch must wait for the first 4 threads to free up!

## Go deeper

You can increase the size of the thread pool up to a maximum of 128 threads using the **`UV_THREADPOOL_SIZE`** environment variable:

```bash
UV_THREADPOOL_SIZE=8 node app.js
```

Notice that `UV_THREADPOOL_SIZE` must be set in your shell environment *before* the Node process launches; changing `process.env.UV_THREADPOOL_SIZE` inside JavaScript code has no effect because libuv initializes its threads during process startup.

By default, libuv initializes a thread pool with 4 worker threads. When an application executes multiple intensive operations simultaneously (such as hashing passwords with crypto.pbkdf2 or performing multiple disk reads), those operations queue behind active worker threads. For I/O-intensive server applications running on multi-core servers, you can increase thread pool capacity by setting the UV_THREADPOOL_SIZE environment variable (up to 128) before starting the Node process.

## Watch out

- Slow DNS lookups (`dns.lookup`) can saturate the 4 thread pool threads, causing file system operations to stall.
- Setting `UV_THREADPOOL_SIZE` too high creates excessive CPU context switching on machines with limited cores.

## Remember

- Network operations run directly on OS kernel polling without touching the thread pool.
- File system, crypto, compression, and DNS lookup operations use libuv's 4-thread pool.
- Configure `UV_THREADPOOL_SIZE=N` in your shell environment before launching Node.
