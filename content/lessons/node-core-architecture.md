---
slug: node-core-architecture
title: "Node Core Architecture & libuv"
topic: runtime-architecture
kind: concept
summary: "The Node runtime architecture combines the V8 JavaScript engine, libuv for asynchronous I/O, and C++ native bindings."
tags: [architecture, libuv, v8, internals]
related: [what-is-nodejs, v8-javascript-engine, single-threaded-architecture]
---
> **In one line:** Node.js binds the V8 JavaScript engine to libuv and operating system APIs through native C++ bindings and built-in JavaScript modules.

## The idea

Node.js is not a monolithic application; it is a modular stack composed of multiple distinct layers working in harmony:

```tree
Node.js Runtime Architecture
  JavaScript Application Code
    Node.js Standard Library (node:fs, node:http, node:crypto)
      C++ Native Bindings (Node Core)
        [V8] V8 Engine | executes JavaScript & manages heap @primary
        [UV] libuv Library | event loop & async thread pool @blue
        [OS] Host OS | epoll, kqueue, IOCP & system kernel @green
```

1. **Application Code**: The JavaScript or TypeScript you write.
2. **Node.js Standard Library**: High-level modules like `node:fs`, `node:http`, `node:path`, and `node:stream`.
3. **C++ Bindings**: Glue code that connects JavaScript abstractions to underlying native libraries.
4. **Core Dependencies**:
   - **V8**: Compiles and executes your JavaScript code.
   - **libuv**: A multi-platform C library focused on asynchronous I/O, managing the event loop and thread pool.
   - **OpenSSL**: Powers cryptographic operations in `node:crypto` and TLS/HTTPS.
   - **zlib**: Handles stream compression and decompression (gzip, deflate).
   - **llhttp**: A fast HTTP parser for incoming network payloads.

## See it

You can inspect the exact versions of all core components bundled into your Node runtime:

```javascript
// print-versions.js
console.log('Node.js Bundled Component Versions:');
console.table(process.versions);
```

Running this script displays the exact versions of V8, libuv, OpenSSL, and zlib:

```bash
node print-versions.js
# ┌──────────────────┬──────────────┐
# │     (index)      │    Values    │
# ├──────────────────┼──────────────┤
# │       node       │  '22.12.0'   │
# │        v8        │ '12.4.254.2' │
# │       uv         │   '1.48.0'   │
# │     openssl      │   '3.0.15'   │
# │       zlib       │   '1.3.1'    │
# └──────────────────┴──────────────┘
```

## Go deeper

When your JavaScript initiates an I/O request (such as reading a file), the JavaScript layer calls into the C++ binding, which delegates the request to **libuv**. Libuv asks the operating system kernel to monitor the file descriptor or hands the job to its internal thread pool. When the operation finishes, libuv alerts the event loop, which schedules your JavaScript callback on V8's call stack.

## Watch out

- Do not attempt to invoke private internal Node modules prefixed with `internal/`; they are not part of the public API and can break between releases.
- Native C++ add-ons compiled against one Node version must be recompiled for new major versions unless built with Node-API (N-API).

## Remember

- Node combines V8 (JavaScript execution), libuv (asynchronous I/O), and OpenSSL (crypto/TLS).
- C++ bindings translate high-level JavaScript calls into fast, native operating system routines.
- `process.versions` reveals the exact versions of all bundled system dependencies.
