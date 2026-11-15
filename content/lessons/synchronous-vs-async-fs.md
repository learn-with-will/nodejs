---
slug: synchronous-vs-async-fs
title: "Synchronous vs Asynchronous fs"
topic: file-system-paths
kind: technique
summary: "Understand when synchronous fs methods are acceptable (startup scripts) and why they devastate production servers."
tags: [fs, sync, async, performance]
related: [reading-files-with-promises, writing-and-appending-files, checking-file-existence]
---
> **In one line:** Synchronous fs methods freeze the entire Node event loop; only use them during initial startup, never in request handlers.

## The idea

Every file system operation in Node has both a synchronous variant (ending in `Sync`, like `readFileSync`) and an asynchronous variant (`readFile`).

Understanding the difference is critical to application performance:
- **Asynchronous methods**: Hand the I/O off to the libuv thread pool. The single JavaScript thread continues executing other code and serving other clients.
- **Synchronous methods**: Completely stop JavaScript execution on the main thread until the operating system finishes reading or writing bytes.

```flow
async-req: Client Request A | async readFile @primary
disk-io: libuv Thread Pool | reads disk in background @blue
main-thread: Event Loop Thread | serves Client B, C, D @green
async-req -> disk-io: offload read
disk-io -> main-thread: callback ready
```

During a 50ms synchronous file read, **zero HTTP requests can be accepted**, zero timers can fire, and all connected users experience a 50ms freeze.

## See it

Compare the before and after approaches for handling file operations:

```javascript
// Before: Blocking synchronous read inside an HTTP request (DANGEROUS)
import fs from 'node:fs';

function handleRequestBad(req, res) {
  // Freezes the entire server for ALL users while disk reads
  const data = fs.readFileSync('./templates/home.html', 'utf8');
  res.end(data);
}

// After: Non-blocking asynchronous read (RECOMMENDED)
import { readFile } from 'node:fs/promises';

async function handleRequestGood(req, res) {
  // Event loop remains active while disk reads in background
  const data = await readFile('./templates/home.html', 'utf8');
  res.end(data);
}
```

## Go deeper

Is there any legitimate use for synchronous methods? **Yes: application startup.** When your Node process first launches, before calling `server.listen()`, no users are connected. Using `readFileSync` to load essential SSL certificates, database passwords, or configuration files simplifies startup logic because top-level initialization is inherently sequential. Once the server begins listening for requests, synchronous file calls must never be used.

The synchronous filesystem APIs (fs.readFileSync, fs.writeFileSync) block the single main JavaScript thread until the operating system kernel completes the physical disk operation. While acceptable during initial application startup (such as loading configuration files before opening network ports), using synchronous filesystem calls inside HTTP request handlers severely degrades concurrency. Every incoming request must wait for preceding disk reads, reducing throughput from thousands of requests per second to dozens.

## Watch out

- Never use `fs.readFileSync` or `fs.writeFileSync` inside Express middleware or HTTP route handlers.
- A single synchronous file read on an overloaded network disk (NFS/EFS) can freeze your server for seconds.

## Remember

- Synchronous fs methods block the main execution thread and stall all connected clients.
- Use asynchronous `node:fs/promises` methods inside all runtime request pipelines.
- Synchronous fs calls are only permissible during process startup before network listening begins.
