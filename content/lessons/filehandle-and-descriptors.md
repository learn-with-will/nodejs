---
slug: filehandle-and-descriptors
title: "Low-Level FileHandles & Descriptors"
topic: file-system-paths
kind: api
summary: "Manage open file handles with fsPromises.open() for incremental reads, writes, and explicit resource disposal."
tags: [fs, filehandle, descriptors, performance]
related: [reading-files-with-promises, writing-and-appending-files, synchronous-vs-async-fs]
---
> **In one line:** A FileHandle provides low-level control over an open file for incremental reading, writing, and explicit resource management.

## The idea

Convenience methods like `readFile()` and `writeFile()` open the file, perform the entire operation, and close it automatically. However, when you need to:
- Read specific byte ranges (e.g. reading a 128-byte header from a 50 GB database file),
- Perform repeated sequential reads and writes without reopening the file repeatedly,
- Ensure explicit synchronization to physical disk sectors,

you use **`fsPromises.open()`** to obtain an open **`FileHandle`** object wrapping an operating system numeric file descriptor.

| FileHandle Method | Purpose |
|---|---|
| `handle.read(buffer, offset, length, position)` | Reads specific bytes into a buffer from a designated file position |
| `handle.write(buffer, offset, length, position)` | Writes bytes to a specific file position |
| `handle.sync()` | Forces the operating system to flush kernel cache to physical storage |
| `handle.close()` | Closes the file descriptor and frees system resources |

## See it

Opening a file, reading its initial header bytes, and closing the handle:

```javascript
// filehandle-demo.js
import { open } from 'node:fs/promises';

async function inspectHeader(filePath) {
  let fileHandle;
  try {
    // Open in read-only mode ('r')
    fileHandle = await open(filePath, 'r');

    const headerBuffer = Buffer.alloc(8);
    // Read 8 bytes starting at position 0
    await fileHandle.read(headerBuffer, 0, 8, 0);

    console.log('Magic Bytes (Hex):', headerBuffer.toString('hex'));
  } finally {
    // Always close the file handle in a finally block!
    if (fileHandle) {
      await fileHandle.close();
      console.log('FileHandle closed cleanly.');
    }
  }
}

await inspectHeader('./package.json');
```

## Go deeper

Operating systems enforce strict limits on the number of open file descriptors per process (e.g. 1024 by default on Linux, viewable via `ulimit -n`). If you open `FileHandle` objects and forget to call `handle.close()`, your process will leak descriptors until it crashes with an `EMFILE: too many open files` error.

In modern JavaScript (Node 18.5+ with TypeScript/ECMAScript), FileHandle implements the `AsyncDisposable` symbol, allowing the `await using` keyword to close the handle automatically when exiting the block scope.

## Watch out

- Always wrap `FileHandle` operations in a `try...finally` block to guarantee that `close()` is called even if an error occurs.
- Exceeding OS file descriptor limits causes subsequent network and file connections to fail with `EMFILE`.

## Remember

- `fsPromises.open()` returns a `FileHandle` for granular, position-based file reads and writes.
- Always close opened file handles to avoid `EMFILE` descriptor leaks.
- Use `handle.sync()` when you must guarantee that writes are physically flushed to disk.
