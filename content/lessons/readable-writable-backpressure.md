---
slug: readable-writable-backpressure
title: "Readable, Writable and backpressure"
topic: streams
kind: concept
summary: "Understand Readable and Writable streams, why streaming beats readFile() for large files, and how backpressure keeps memory flat."
goal: "Explain how Readable and Writable streams move data in chunks and how backpressure protects memory when writers are slower than readers."
requires: [buffer-operations]
aliases: [readable-streams-and-data-event, writable-streams-and-end, understanding-backpressure]
api: ["createReadStream", "createWriteStream", "drain"]
tags: [streams, backpressure, readable, writable]
related: [buffer-operations, streams-pipeline-and-iteration]
---
## Why you need it

> **Key idea:** **Streams** process huge files or HTTP uploads piece by piece in tiny buffers instead of loading gigabytes into RAM at once.

When Corner Café exports a 2 GB yearly transaction log or streams an audio menu, `await readFile("yearly.jsonl")` tries to load the entire 2 GB file into memory at once, risking an out-of-memory crash.

Streaming reads one small chunk (default 64 KB for files), sends it downstream, and reuses the same small slice of RAM for the entire transfer.

> **Stream:** a sequence of data chunks processed incrementally over time rather than buffered all at once in memory.

## `Readable` and `Writable` streams

> **Key idea:** **`Readable`** streams produce chunks (`data`, `end`); **`Writable`** streams accept chunks via `.write()` and finish with `.end()`.

```javascript
// manual-stream.js
import { createReadStream, createWriteStream } from "node:fs";

const reader = createReadStream("orders.jsonl", { highWaterMark: 64 * 1024 });
const writer = createWriteStream("orders-copy.jsonl");

reader.on("data", (chunk) => {
  const canContinue = writer.write(chunk);
  if (!canContinue) {
    reader.pause(); // Writer buffer is full; pause reading
  }
});

writer.on("drain", () => reader.resume()); // Writer caught up; resume reading
reader.on("end", () => writer.end());
```

Notice `highWaterMark`: it sets the internal buffer threshold (bytes for binary streams, or object count when `objectMode: true`) before a stream asks the producer to slow down.

## How backpressure protects your server

> **Backpressure:** the flow-control signal a slower `Writable` sends back to a faster `Readable` (`write()` returning `false`) so unread chunks do not pile up in RAM.

```sequence
@steps
actor read: Readable | fast disk read @blue
actor write: Writable | slower socket or file @amber
read -> write: writer.write(chunk)
= The Readable sends a 64 KB chunk to the Writable buffer.
write --> read: returns false (buffer full)
= The Writable buffer reached its highWaterMark; reader.pause() stops incoming chunks.
note write: Flushes bytes to disk or socket @green
write --> read: emits "drain"
= The buffer is empty again, so reader.resume() restarts reading safely.
```

> **You might think:** Ignoring `writer.write(chunk) === false` only slows things down slightly without hurting memory.
>
> **Actually:** If the disk or client socket cannot keep up, Node.js keeps buffering every unread chunk inside RAM until the process crashes with out-of-memory.

## Common mistakes

- **Ignoring `writer.write()`'s boolean return value:** pushing chunks blindly without pausing causes unbounded memory growth.
- **Forgetting `writer.end()` when `reader` emits `"end"`:** the destination file stays open and unflushed.
- **Loading huge files with `readFile()` before sending an HTTP response:** streaming with `createReadStream()` keeps memory usage near constant regardless of file size.

## Recap

- **Streams** handle large files and network payloads in small chunks rather than loading everything into RAM.
- `Readable` streams emit `"data"` and `"end"` events; `Writable` streams expose `.write()` and `.end()`.
- **Backpressure** occurs when `writer.write()` returns `false`, signaling the producer to pause until `"drain"` fires.

**Next:** let `pipeline()` from `node:stream/promises` handle backpressure, errors, and cleanup for you automatically.
