---
slug: what-is-nodejs
title: "What Node.js is"
topic: getting-started
kind: concept
summary: "What Node.js is for, how V8 and libuv execute JavaScript outside the browser, and what you will build in this course."
goal: "Explain how Node.js pairs Google V8 with libuv to run non-blocking JavaScript on servers and command-line tools."
requires: []
aliases: [v8-javascript-engine, node-core-architecture, node-vs-browser-runtimes, single-threaded-architecture]
tags: [nodejs, v8, libuv, architecture]
related: [node-setup-and-repl, running-scripts]
---
## Why you need it

> **Key idea:** Node.js runs JavaScript **outside the browser** so one language powers your servers, scripts, and developer tools.

Corner Café tracks daily drinks, receipts, and stock across spreadsheets. Every evening, staff copy totals by hand and fix typos. A small program could print receipts, save logs, and serve an order API.

Before 2009, JavaScript only lived inside web browsers. To write a server or read disk files, teams had to switch to another language like Java, Python, or C++.

Node.js changed that. It takes Chrome's JavaScript engine, adds operating system access, and lets you run `.js` files right from your **terminal**.

> **Terminal:** a text window where you type commands for your operating system to run.

> **Runtime:** an environment that executes your code and supplies built-in APIs like file access and networking.

```javascript
// menu.js
const drinks = ["Espresso", "Cappuccino", "Latte"];

for (const drink of drinks) {
  console.log(`Now serving: ${drink}`);
}

console.log(`Node ${process.version} on ${process.platform}`);
```

**Result:**

```text
Now serving: Espresso
Now serving: Cappuccino
Now serving: Latte
Node v24.22.1 on win32
```

> **You might think:** Node.js is a new programming language or a web framework like Express.
>
> **Actually:** Node.js is a **runtime**. You write standard JavaScript (or TypeScript), and Node.js executes it directly on your machine.

## How V8 and libuv work together

> **Key idea:** **Google V8** compiles your JavaScript to fast machine code, while **libuv** handles files, timers, and network I/O without blocking.

Node.js sits on two main C and C++ foundations:

- **V8:** Google's open-source JavaScript engine. It parses your code, optimizes hot functions with a JIT compiler, and manages memory.
- **libuv:** A cross-platform C library that manages the **event loop**, non-blocking sockets, timers, and a background thread pool.

> **Event loop:** the central loop in libuv that waits for finished I/O work and dispatches each waiting callback back to V8.

Step through what happens when your Corner Café server reads a file from disk:

```sequence
@steps
actor v8: V8 engine | runs your JS @blue
actor bindings: Node bindings | C++ bridge
actor libuv: libuv | event loop @amber
actor os: Operating system | disk and network @green
v8 -> bindings: calls node:fs
= Your JavaScript requests a file read through a built-in Node.js module.
bindings -> libuv: queues async work
= libuv hands the slow disk read to the background so V8 stays free.
libuv -> os: reads file bytes
= The operating system fetches the file while Node serves other requests.
os --> libuv: returns bytes
= The OS notifies libuv once the disk read finishes.
libuv --> v8: schedules callback
= The event loop pushes your callback back onto V8 to handle the result.
```

> **Non-blocking I/O:** starting an input or output operation without pausing the main thread while the disk or network responds.

Traditional servers often create one OS thread per incoming connection. Those threads sit idle while waiting for databases, wasting memory. Node.js keeps a **single main JavaScript thread** busy by delegating slow I/O to libuv and handling other requests in the meantime.

## Node.js versus browser JavaScript

> **Key idea:** Node.js and browsers share JavaScript syntax, yet each gives you **different global APIs**.

| Feature | Browser JavaScript | Node.js |
|---|---|---|
| **Primary job** | Web UI and page events | Servers, APIs, scripts, and CLIs |
| **Global scope** | `window` and `document` | `globalThis` and `process` |
| **File system** | Sandboxed by browser rules | Full disk access via `node:fs` |
| **Networking** | Fetch and WebSockets only | HTTP servers, raw TCP/UDP, and `fetch` |

Code that touches `window` or `document` throws a `ReferenceError: window is not defined` inside Node.js. Meanwhile, modern standard features like `fetch`, `URL`, `console`, and `crypto` work in both places.

## What you will build

This course follows **Corner Café** across three tracks:

- **Foundations:** set up Node.js, write ES modules, manage `package.json`, read files, and build an HTTP order API.
- **Building real backends:** master the event loop, streams, Express 5 REST APIs, `node:sqlite`, `node:crypto`, CLIs, and `node:test`.
- **Production Node.js:** offload CPU work to Worker Threads, spawn child processes, trace async requests, and deploy with Docker.

## Common mistakes

- **Calling browser globals:** using `window`, `document`, or `localStorage` in Node.js crashes with `ReferenceError`.
- **Blocking the single thread:** running heavy synchronous loops in JavaScript stalls every connected user until the loop finishes.
- **Assuming Node.js is only for web servers:** teams also rely on Node.js for build tools, CLIs, and automation scripts.

## Recap

- Node.js is a cross-platform JavaScript **runtime**, not a separate language or framework.
- **V8** executes JavaScript and manages memory; **libuv** powers the event loop and **non-blocking I/O**.
- One JavaScript thread handles many concurrent connections because slow disk and network work runs asynchronously.
- Browser DOM APIs (`window`, `document`) do not exist in Node.js, which instead exposes `process` and `node:*` modules.

**Next:** let's install the right Node.js release and try expressions interactively.
