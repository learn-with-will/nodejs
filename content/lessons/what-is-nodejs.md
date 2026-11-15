---
slug: what-is-nodejs
title: "What is Node.js?"
topic: runtime-architecture
kind: concept
summary: "Node.js is an open-source, cross-platform JavaScript runtime built on Google Chrome's V8 engine."
tags: [runtime, v8, intro, javascript]
related: [v8-javascript-engine, single-threaded-architecture, node-core-architecture]
---
> **In one line:** Node.js lets you run JavaScript outside the browser on servers, command-line tools, and desktop machines.

## The idea

For over a decade after its creation in 1995, JavaScript was confined to web browsers. If you wanted to write a backend server, interact directly with the operating system, or build a file-processing pipeline, you had to use languages like Python, Java, Ruby, or C++.

In 2009, Ryan Dahl created **Node.js** to break down that boundary. By taking Google Chrome's open-source V8 JavaScript engine and pairing it with a high-performance C library called **libuv**, Node provides a standalone execution runtime. JavaScript running inside Node gains direct access to local files, network sockets, operating system processes, and hardware interfaces.

| Feature | Browser JavaScript | Node.js |
|---|---|---|
| **Primary role** | User interface & DOM manipulation | Backend services, APIs, scripts, CLI tools |
| **Global object** | `window`, `document` | `globalThis`, `process` |
| **File system** | Heavily sandboxed / restricted | Full native read/write access via `node:fs` |
| **Hardware / OS** | Hidden behind browser permissions | Direct process, network, and memory access |

Node was architected around a central insight: most network servers spend the majority of their time idle, waiting for disk reads, database queries, or external network requests. Rather than allocating a heavy operating system thread for every client connection, Node uses an asynchronous, non-blocking architecture that keeps a single execution thread busy serving thousands of concurrent users.

## See it

Running JavaScript with Node requires no browser and no HTML wrapper. A single source file executes directly from your terminal:

```javascript
// app.js - A standalone Node program
const nodeVersion = process.version;
const platform = process.platform;

console.log(`Running on Node ${nodeVersion} (${platform})`);
console.log('JavaScript executing directly on the host machine.');
```

When executed from bash, Node starts the V8 engine, evaluates your script to completion, and returns control to your shell:

```bash
node app.js
# Output:
# Running on Node v22.12.0 (linux)
# JavaScript executing directly on the host machine.
```

## Go deeper

Node is maintained under the OpenJS Foundation with active contributions from major technology companies. It powers critical production workloads at Netflix, PayPal, LinkedIn, and Uber. Because frontend and backend services can share the same programming language, engineering teams can share business validation logic, TypeScript types, and utility functions across both environments.

## Watch out

- Node.js is a runtime environment, not a framework or a new programming language; you write standard JavaScript or TypeScript.
- Browser-specific APIs like `window`, `document`, `localStorage`, and `alert` do not exist in Node and will throw `ReferenceError`.

## Remember

- Node.js is an open-source runtime that executes JavaScript outside the browser.
- It combines Google's V8 engine with libuv to deliver asynchronous, non-blocking I/O.
- Frontend and backend teams can share code, data validation models, and developer tooling.
