---
id: lesson-09
slug: event-loop-non-blocking-io
title: The Event Loop & Non-Blocking I/O
level: intermediate
order: 9
duration: 40
tags:
  - event-loop
  - libuv
  - non-blocking
  - microtasks
  - concurrency
---

# Learning Objectives

By the end of this lesson you will be able to:

- Describe how the **single-threaded event loop** achieves concurrency.
- Name the event loop's **phases** and what each handles.
- Explain **microtasks** (`process.nextTick` and Promises) versus macrotasks.
- Predict the order of `setTimeout`, `setImmediate`, and `process.nextTick`.
- Explain the **libuv thread pool** and why blocking the loop is fatal.

# Why This Concept Exists

Node runs your JavaScript on **one thread**, yet it can serve thousands of simultaneous
connections. How? The **event loop**. Understanding it is the difference between writing
code that scales and code that mysteriously freezes under load. Almost every Node
performance problem traces back to a misunderstanding of the loop.

# Concept Explanation

## One thread, many tasks

When your code triggers an asynchronous operation — a file read, a timer, a network
request — Node registers it and moves on. The underlying work happens elsewhere (in the
OS or libuv's thread pool). When it finishes, its **callback** is queued. The **event
loop** is the process that continuously pulls callbacks off these queues and runs them,
one at a time, on the main thread.

Because your JavaScript never runs two callbacks *at once*, you never deal with the locks
and data races of multithreaded code — but you must also never **hog** the thread.

## The phases of the loop

Each turn ("tick") of the loop moves through several **phases**, each with its own
callback queue (managed by **libuv**):

1. **Timers** — callbacks scheduled by `setTimeout` and `setInterval` whose time is due.
2. **Pending callbacks** — certain deferred system callbacks.
3. **Poll** — retrieve new **I/O** events and run their callbacks (the loop spends most of
   its time here).
4. **Check** — callbacks scheduled by **`setImmediate`**.
5. **Close** — close callbacks (e.g. a socket's `'close'`).

## Microtasks run between everything

Two queues are special and drain **after each callback**, before the loop continues:

- **`process.nextTick`** queue — highest priority; runs before Promise microtasks.
- **Promise microtask** queue — `.then`/`catch`/`finally` and `await` continuations.

So the priority is: *current operation → `nextTick` queue → Promise microtasks → next
event-loop phase*.

```javascript
console.log('1: sync');

setTimeout(() => console.log('4: timeout'), 0);
setImmediate(() => console.log('5: immediate'));

Promise.resolve().then(() => console.log('3: promise microtask'));
process.nextTick(() => console.log('2: nextTick'));

console.log('1b: sync');
// Output order: 1: sync, 1b: sync, 2: nextTick, 3: promise microtask,
// then 4/5 (timeout vs immediate order can vary at the top level).
```

The synchronous logs run first. Then the microtask queues drain (`nextTick` before the
Promise). Only afterward do the timer/check phases run their macrotask callbacks.

## setTimeout vs setImmediate vs nextTick

- **`setTimeout(fn, 0)`** — runs in the **timers** phase on a future tick.
- **`setImmediate(fn)`** — runs in the **check** phase, right after the poll phase.
- **`process.nextTick(fn)`** — runs **before** the loop continues at all (a microtask).
  Overusing it can **starve** the loop, delaying I/O indefinitely.

Inside an I/O callback, `setImmediate` reliably runs before a `setTimeout(…, 0)`.

## The libuv thread pool

The loop itself is single-threaded, but some operations can't be done asynchronously by
the OS, so libuv runs them on a small **thread pool** (default size **4**, tunable via the
`UV_THREADPOOL_SIZE` environment variable). This pool handles things like **file system**
operations, **DNS lookups** (`dns.lookup`), and CPU-ish crypto/zlib work — so your `await
readFile()` doesn't block the main thread even though the OS call is blocking.

## Never block the loop

Because everything shares one thread, a long **synchronous** operation freezes the entire
program — no other request is served, no timer fires:

```javascript
// BAD in a server: blocks the event loop for seconds
function fib(n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }
app.get('/slow', () => fib(45)); // every other request stalls
```

The fix for CPU-heavy work is **worker threads** (an advanced lesson) or breaking the work
into chunks. The rule: **keep the main thread free**.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **event loop** | The mechanism that runs queued callbacks one at a time on the main thread. |
| **phase** | A stage of one loop tick (timers, poll, check, …), each with a queue. |
| **macrotask** | A callback run in a loop phase (timers, I/O, `setImmediate`). |
| **microtask** | A `nextTick` or Promise callback that drains between operations. |
| **`setImmediate`** | Schedules a callback for the **check** phase. |
| **libuv thread pool** | A small pool (default 4) for blocking ops like fs and DNS. |

# Common Mistakes

- **Blocking the loop** with heavy synchronous computation or `…Sync` I/O in a server.
- **Assuming `setTimeout(fn, 0)` runs immediately** — it waits for the timers phase and
  later microtasks.
- **Overusing `process.nextTick`**, which can starve I/O because it runs before the loop
  proceeds.
- **Expecting parallel JS execution.** Your callbacks never run simultaneously; only the
  underlying I/O is concurrent.
- **Confusing `setImmediate` with `setTimeout`.** They run in different phases with
  different guarantees.

# Best Practices

- **Keep the main thread responsive** — offload CPU-bound work to worker threads.
- **Prefer async I/O** (`fs/promises`) over synchronous variants on hot paths.
- **Use `setImmediate`** to yield back to I/O between chunks of work, not `nextTick`.
- **Tune `UV_THREADPOOL_SIZE`** only if you profile and find the pool is the bottleneck.
- **Measure** before optimizing — the diagnostics lesson shows how.

# Summary

- Node's **single-threaded event loop** delivers concurrency by running queued callbacks
  one at a time.
- Each tick moves through phases: **timers → pending → poll → check → close**.
- **Microtasks** (`nextTick`, then Promises) drain **between** callbacks, before the next
  phase.
- `setImmediate` (check phase) vs `setTimeout` (timers) vs `process.nextTick` (microtask,
  highest priority).
- **libuv's thread pool** (default 4) handles blocking ops; **blocking the loop** freezes
  everything.

# Flash Cards

- **Q:** How does a single-threaded Node handle many connections at once? **A:** The event loop runs callbacks one at a time while the actual I/O happens concurrently in the OS/libuv.
- **Q:** Name the event loop phases in order. **A:** Timers → pending callbacks → poll → check → close.
- **Q:** Which runs first: a Promise `.then` or a `process.nextTick` callback? **A:** `process.nextTick` — its queue drains before the Promise microtask queue.
- **Q:** What is the default libuv thread pool size and what uses it? **A:** 4 threads (via UV_THREADPOOL_SIZE); used for fs, DNS lookups, and crypto/zlib work.
- **Q:** What happens if you run a long synchronous computation on the main thread? **A:** It blocks the event loop, so no other callbacks, timers, or requests run until it finishes.

# Exercises

1. **Easy.** Predict, then run, a script that logs from a synchronous line, a
   `setTimeout(…,0)`, a `setImmediate`, a resolved Promise `.then`, and a
   `process.nextTick`. Explain the order you observe.
2. **Medium.** Inside a `fs.readFile` callback, schedule both a `setTimeout(…, 0)` and a
   `setImmediate`. Observe which runs first and explain why using the phase model.
3. **Challenging.** Write a route/handler that runs a heavy synchronous loop and show that
   a second request is delayed until it finishes. Then describe (in a comment) how a worker
   thread would fix it.

# Further Reading

- Node.js Learn — The Node.js event loop: https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick
- Node.js Learn — Don't block the event loop: https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop
- Node.js Learn — `setImmediate` vs `setTimeout`: https://nodejs.org/en/learn/asynchronous-work/understanding-setimmediate
- libuv — Design overview: https://docs.libuv.org/en/v1.x/design.html
