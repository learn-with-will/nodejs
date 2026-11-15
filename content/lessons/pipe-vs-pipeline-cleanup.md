---
slug: pipe-vs-pipeline-cleanup
title: "Why stream.pipe() Leaks on Error"
topic: streams-pipelines
kind: pitfall
summary: "The legacy .pipe() method does not close destination streams when a source errors; always prefer pipeline()."
tags: [streams, pipe, pipeline, leaks, pitfalls]
related: [safe-streaming-with-pipeline, understanding-backpressure, creating-transform-streams]
---
> **In one line:** Legacy .pipe() does not forward errors and fails to close destination streams when an error occurs, causing memory leaks.

## The idea

The original `readable.pipe(writable)` method was created in Node 0.2. While intuitive and simple, it has two major design flaws:

1. **Errors do not forward**:
   ```javascript
   source.pipe(destination);
   // If 'source' emits an error, 'destination' never learns about it!
   ```
   You have to attach separate `.on('error', ...)` handlers to every single stream in the chain.
2. **Resource leak on failure**:
   If `source` encounters an error (like file not found or corrupted sector), `.pipe()` detaches the streams but **leaves the destination stream open**. If destination is a database connection or network socket, that connection hangs open forever, leaking file descriptors.

```tree
Why .pipe() Leaks Memory
  source.pipe(dest)
    Source throws error
      [source] closes @blue
      [dest] REMAINS OPEN HANGING FOREVER! (File descriptor leaked) @red
```

## See it

Compare the broken pipe pattern with the safe pipeline pattern:

```javascript
// Before: Broken .pipe() pattern that leaks file descriptors
import fs from 'node:fs';

function copyFileBad(src, dest) {
  const read = fs.createReadStream(src);
  const write = fs.createWriteStream(dest);

  // DANGEROUS: If read fails, write stream is never closed!
  read.pipe(write);
  read.on('error', (err) => console.error('Read error:', err.message));
}

// After: Safe pipeline pattern that guarantees cleanup
import { pipeline } from 'node:stream/promises';

async function copyFileGood(src, dest) {
  try {
    await pipeline(fs.createReadStream(src), fs.createWriteStream(dest));
    console.log('Copy succeeded.');
  } catch (err) {
    console.error('Copy failed cleanly:', err.message);
    // Both read and write streams are guaranteed to be closed!
  }
}
```

## Go deeper

When `pipeline()` runs and catches an error, it invokes `stream.destroy(err)` on every single stream in the pipeline. Calling `.destroy()` flushes internal buffers, releases underlying operating system file handles, and closes network sockets immediately.

The traditional readable.pipe(writable) method has a major architectural flaw: it does not forward errors or automatically close destination streams when an error occurs. If the readable stream errors, the destination stream remains open, causing memory and file descriptor leaks. Modern Node provides stream.pipeline() (and stream/promises pipeline), which automatically forwards errors, destroys all intermediate streams, and ensures clean resource teardown.

## Watch out

- Code reviews should flag any use of `readable.pipe()` in server-side request handlers.
- Using `.pipe()` to stream files to HTTP responses (`fileStream.pipe(res)`) leaks connections if the client disconnects prematurely.

## Remember

- `.pipe()` does not propagate errors across streams.
- `.pipe()` leaves destination streams hanging open if the source stream fails.
- Replace all instances of `.pipe()` with `stream.pipeline()` from `node:stream/promises`.
