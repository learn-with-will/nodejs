---
slug: single-threaded-architecture
title: "Single-Threaded Execution Model"
topic: runtime-architecture
kind: concept
summary: "Node.js executes application JavaScript on a single thread while offloading I/O operations to the system kernel and libuv."
tags: [single-threaded, concurrency, event-loop, architecture]
related: [what-is-nodejs, v8-javascript-engine, node-core-architecture]
---
> **In one line:** Node.js runs all your JavaScript on a single thread, delegating heavy I/O operations to the operating system kernel and background threads.

## The idea

Traditional web servers like Apache allocate a dedicated operating system thread for each incoming network request. If 1,000 users connect simultaneously, the server spawns 1,000 threads. Because each thread consumes roughly 1 to 2 megabytes of stack memory and incurs CPU context-switching overhead, traditional servers can exhaust system resources under high traffic.

Node.js takes a fundamentally different architectural approach:

```flow
client: Incoming Requests | clients connect @primary
main-thread: Single JS Thread | executes call stack @blue
libuv-os: Kernel & libuv | async I/O worker pool @green
client -> main-thread: dispatch request
main-thread -> libuv-os: offload I/O operations
```

All user JavaScript runs on **one single main thread**. When your code initiates an I/O operation (reading a file, querying a database, making an HTTP call), Node does not block the thread while waiting for bytes to transfer. Instead, it offloads the operation to the operating system kernel (using epoll, kqueue, or IOCP) or libuv's thread pool, immediately freeing the main thread to handle the next request. This non-blocking architecture allows a single Node instance to handle tens of thousands of concurrent connections with low memory overhead, making it well-suited for high-concurrency microservices, real-time messaging, and streaming proxies.

## See it

Notice how synchronous code blocks the single thread, whereas asynchronous code allows other tasks to run freely:

```javascript
console.log('1: First statement');

// Asynchronous timer - handed off to the runtime
setTimeout(() => {
  console.log('3: Callback executed after I/O wait');
}, 0);

console.log('2: Second statement continues immediately');

// Output:
// 1: First statement
// 2: Second statement continues immediately
// 3: Callback executed after I/O wait
```

Even with a 0ms delay, the callback cannot run until the current synchronous execution call stack completely clears.

## Go deeper

Because all application logic runs on a single thread, you never need to deal with low-level concurrency hazards like thread race conditions, deadlocks, or manual mutex locks on JavaScript variables. However, this architectural benefit comes with one golden rule: **never block the main thread with long-running synchronous CPU loops**.

Under the hood, libuv coordinates an event loop backed by operating system multiplexing primitives: epoll on Linux, kqueue on macOS/BSD, and IOCP (I/O Completion Ports) on Windows. For operations that operating systems cannot perform non-blockingly (such as local file system access, DNS lookups via getaddrinfo, and cryptographic key generation), libuv dispatches the work to an internal thread pool (defaulting to 4 threads, configurable via UV_THREADPOOL_SIZE). Once the background thread finishes, libuv places a callback onto the event queue for the single main thread to process.

## Watch out

- Running heavy CPU algorithms (like image processing or password hashing with sync APIs) freezes the entire server for all connected clients.
- If an unhandled exception crashes the single thread, the entire Node.js server process terminates immediately.

## Remember

- Node runs application JavaScript on a single thread, eliminating thread-safety and race condition bugs.
- Slow I/O operations are offloaded to OS kernel mechanisms and libuv background threads.
- Never run long synchronous CPU calculations on the main thread; use Worker Threads instead.
