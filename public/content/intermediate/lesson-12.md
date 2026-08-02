---
id: lesson-12
slug: streams-and-pipelines
title: Streams & Pipelines
level: intermediate
order: 12
duration: 40
tags:
  - streams
  - pipeline
  - backpressure
  - transform
  - io
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain why **streams** process data in chunks and when that matters.
- Identify the four stream types: **Readable**, **Writable**, **Duplex**, **Transform**.
- Consume a readable stream with events or `for await…of`.
- Connect streams safely with **`pipeline`** and understand **backpressure**.
- Write a **Transform** stream to modify data in transit.

# Why This Concept Exists

Imagine copying a 4 GB file by reading it entirely into memory first — you'd exhaust RAM
and the app would crash. **Streams** solve this: they move data in small **chunks**, so
you can process gigabytes with only kilobytes of memory, and start working on the first
byte before the last has arrived. Files, network sockets, HTTP bodies, compression — all
of Node's high-throughput I/O is stream-based.

# Concept Explanation

## The four stream types

| Type | Direction | Examples |
| --- | --- | --- |
| **Readable** | you read *from* it | `fs.createReadStream`, `http` request, `process.stdin` |
| **Writable** | you write *to* it | `fs.createWriteStream`, `http` response, `process.stdout` |
| **Duplex** | both read and write | TCP socket (`net.Socket`) |
| **Transform** | duplex that transforms | `zlib.createGzip`, `crypto` cipher |

## Reading a stream

The modern, clean way to consume a readable stream is **async iteration**:

```javascript
import { createReadStream } from 'node:fs';

const stream = createReadStream('big.log', 'utf8');
let lines = 0;
for await (const chunk of stream) {
  lines += chunk.split('\n').length - 1;
}
console.log(`~${lines} lines`);
```

The classic event-based approach is equivalent:

```javascript
stream.on('data', (chunk) => { /* handle chunk */ });
stream.on('end', () => { /* done */ });
stream.on('error', (err) => { /* handle failure */ });
```

## Connecting streams: `pipeline` beats `pipe`

You often want to send one stream's output into another's input — read a file, compress
it, write the result. The old way was `.pipe()`; the **recommended** way is
**`pipeline`**, because it properly propagates **errors** and cleans up every stream if any
link fails:

```javascript
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';

await pipeline(
  createReadStream('input.txt'),
  createGzip(),                 // a Transform stream
  createWriteStream('input.txt.gz')
);
console.log('Compressed!');
```

If any stage errors, `pipeline` rejects and destroys the others — no leaks, no hanging
file handles. With bare `.pipe()`, an error in the middle can silently leave streams open.

## Backpressure

A fast reader can overwhelm a slow writer. **Backpressure** is the flow-control mechanism
that prevents this: `writable.write(chunk)` returns **`false`** when its internal buffer is
full, signalling the producer to **pause** until the writable emits **`'drain'`**.

You rarely handle this by hand — **`pipe` and `pipeline` manage backpressure
automatically**, which is another reason to prefer them over manual `data`/`write` loops.
The buffer threshold is set by the stream's `highWaterMark` option.

## Writing a Transform stream

A Transform stream reads input, transforms it, and writes output — the building block of
data pipelines:

```javascript
import { Transform } from 'node:stream';

const upperCase = new Transform({
  transform(chunk, encoding, callback) {
    // push transformed data, then signal completion of this chunk
    callback(null, chunk.toString().toUpperCase());
  },
});

// Use it in a pipeline:
// await pipeline(process.stdin, upperCase, process.stdout);
```

# Key Terminology

| Term | Meaning |
| --- | --- |
| **stream** | An abstraction for reading/writing data incrementally in chunks. |
| **Readable / Writable** | Streams you read from / write to. |
| **Transform** | A stream that modifies data as it passes through. |
| **chunk** | A piece of the data (a Buffer or string). |
| **`pipeline`** | Connects streams with error propagation and cleanup. |
| **backpressure** | Flow control that slows a producer when the consumer is busy. |
| **`highWaterMark`** | The buffer size threshold that triggers backpressure. |

# Common Mistakes

- **Buffering an entire large file** into memory instead of streaming it.
- **Using `.pipe()` without error handling.** An error mid-chain can leak open handles;
  prefer `pipeline`.
- **Ignoring backpressure** in manual `data`/`write` loops, causing memory to balloon.
- **Forgetting the `error` event/handler** on streams (they're EventEmitters).
- **Calling a Transform's `callback` incorrectly** — call it once per chunk, with
  `(err, data)`.

# Best Practices

- **Stream large data**; only buffer whole payloads when they're guaranteed small.
- **Use `pipeline` (from `node:stream/promises`)** to connect streams safely.
- **Let `pipe`/`pipeline` manage backpressure** rather than hand-rolling flow control.
- **Consume readables with `for await…of`** for clean, cancellable loops.
- **Always handle stream errors** — via `pipeline`'s rejection or an `error` listener.

# Summary

- **Streams** process data in **chunks**, enabling constant-memory handling of huge inputs.
- The four types are **Readable, Writable, Duplex, and Transform**.
- Consume readables with `for await…of` or `data`/`end`/`error` events.
- **`pipeline`** connects streams with proper error propagation and cleanup — prefer it
  over `.pipe()`.
- **Backpressure** (managed automatically by pipe/pipeline) keeps fast producers from
  overwhelming slow consumers.

# Flash Cards

- **Q:** Why use streams instead of reading a whole file into memory? **A:** Streams process data in chunks, so you can handle huge inputs with little memory and start work before all data arrives.
- **Q:** Name the four stream types. **A:** Readable, Writable, Duplex, and Transform.
- **Q:** Why prefer `pipeline` over `.pipe()`? **A:** `pipeline` propagates errors and destroys all streams on failure, avoiding leaks; bare `.pipe()` doesn't.
- **Q:** What is backpressure? **A:** Flow control: when a writable's buffer is full, `write()` returns false so the producer pauses until `'drain'`. pipe/pipeline handle it automatically.
- **Q:** What kind of stream compresses or uppercases data as it flows through? **A:** A Transform stream (e.g. `zlib.createGzip`).

# Exercises

1. **Easy.** Use `createReadStream` and `for await…of` to count the characters in a text
   file without loading it all at once.
2. **Medium.** Use `pipeline` to gzip a file: read → `createGzip()` → write to `.gz`. Add
   error handling and confirm the compressed file is smaller.
3. **Challenging.** Write a Transform stream that redacts any line containing the word
   `password`, and wire `process.stdin → redact → process.stdout` with `pipeline`. Test it
   by piping a file into your script.

# Further Reading

- Node.js API — Stream: https://nodejs.org/api/stream.html
- Node.js API — `stream.pipeline`: https://nodejs.org/api/stream.html#streampipelinesource-transforms-destination-callback
- Node.js Learn — Backpressuring in streams: https://nodejs.org/en/learn/modules/backpressuring-in-streams
- Node.js API — `zlib`: https://nodejs.org/api/zlib.html
