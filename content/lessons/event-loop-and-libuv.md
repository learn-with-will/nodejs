---
slug: event-loop-and-libuv
title: "Event loop phases and libuv"
topic: event-loop
kind: concept
summary: "Trace the six phases of Node.js's libuv event loop and distinguish OS non-blocking sockets from the libuv thread pool."
goal: "Trace the libuv event loop phases and identify which async operations use OS sockets versus the libuv thread pool."
requires: [project-cafe-http-api]
aliases: [event-loop-phases-overview, libuv-thread-pool]
api: ["UV_THREADPOOL_SIZE", "libuv"]
tags: [event-loop, libuv, thread-pool, architecture]
related: [what-is-nodejs, microtasks-and-timers, fixing-blocked-event-loop]
---
## Why you need it

> **Key idea:** Understanding **libuv's phases** and **thread pool** explains why network requests scale to thousands while heavy file or crypto tasks can saturate workers.

Your Corner Café HTTP API handles dozens of clients on a single JavaScript thread. Yet when a batch script hashes 50 passwords or compresses large logs at the same time, latency spikes suddenly appear.

Knowing which async tasks go straight to the operating system kernel versus libuv's fixed thread pool unlocks predictable backend performance.

## The phases of the event loop

> **Key idea:** Each tick of the event loop walks through **fixed phases** in order: timers, pending callbacks, poll, check, and close callbacks.

```flow
@steps
timers: 1. Timers | setTimeout and setInterval @primary
pending: 2. Pending callbacks | deferred OS errors
poll: 3. Poll | incoming I/O events and fs callbacks @blue
check: 4. Check | setImmediate callbacks @green
close: 5. Close callbacks | socket.on("close") @amber
timers -> pending: expired timers done
= Node runs any setTimeout or setInterval callbacks whose delay has elapsed.
pending -> poll: system callbacks done
= Deferred OS-level callbacks such as TCP error retries run here.
poll -> check: poll queue drains
= Incoming network data and file read callbacks run during the poll phase.
check -> close: setImmediate done
= Any setImmediate callbacks scheduled during poll run next in check.
```

Between `pending` and `poll`, libuv also runs internal `idle, prepare` housekeeping. Most real server work spends its time inside the **poll** phase waiting for incoming sockets or finished reads.

## OS kernel async I/O vs. the libuv thread pool

> **Key idea:** Network sockets use **OS non-blocking APIs** directly, while `node:fs`, `dns.lookup`, and CPU-heavy `node:crypto` share libuv's **4-thread pool**.

> **libuv thread pool:** a pool of worker threads inside libuv (default size `4`) that runs blocking OS file, DNS, compression, and crypto calls off the main JavaScript thread.

| Operation | Where it runs | Affected by `UV_THREADPOOL_SIZE`? |
|---|---|---|
| `node:http` / TCP / `fetch` sockets | OS kernel (`epoll` / `kqueue` / `IOCP`) | No |
| `node:fs` / `fs/promises` file I/O | libuv thread pool | Yes |
| `crypto.scrypt` / `pbkdf2` / `zlib` | libuv thread pool | Yes |
| `dns.lookup()` | libuv thread pool | Yes |

> **You might think:** Every `async` Node.js function spawns a brand-new OS thread behind the scenes.
>
> **Actually:** Network I/O uses zero extra threads via kernel event notification, and file/crypto/DNS work shares a fixed pool of **4** libuv threads by default (tunable via `UV_THREADPOOL_SIZE` up to `1024` before the pool initializes).

## Common mistakes

- **Setting `UV_THREADPOOL_SIZE` after `fs` or `crypto` already ran:** the pool initializes lazily on first use, so set `UV_THREADPOOL_SIZE=8` in the shell or before importing modules that touch the pool.
- **Confusing `dns.lookup()` with `dns.resolve()`:** `dns.lookup()` calls the blocking OS resolver on the thread pool, whereas `dns.resolve()` sends async network DNS packets.
- **Assuming `UV_THREADPOOL_SIZE=64` helps HTTP traffic:** network sockets do not use the thread pool; raising it needlessly wastes RAM on idle thread stacks.

## Recap

- Each event loop turn advances through **timers**, **pending callbacks**, **poll**, **check**, and **close callbacks**.
- Network I/O (`http`, `net`, `fetch`) scales through OS kernel event APIs without consuming thread-pool slots.
- `node:fs`, `zlib`, `dns.lookup()`, and async `node:crypto` functions share libuv's **thread pool** (default `4` threads).

**Next:** let's see how `process.nextTick`, Promise microtasks, `setTimeout`, and `setImmediate` interleave between those phases.
