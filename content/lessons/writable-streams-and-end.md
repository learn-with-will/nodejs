---
slug: writable-streams-and-end
title: "Writable Streams and stream.write()"
topic: streams-pipelines
kind: api
summary: "Send output incrementally with writable.write(), handle buffer exhaustion, and signal completion with writable.end()."
tags: [streams, writable, write, drain]
related: [readable-streams-and-data-event, understanding-backpressure, safe-streaming-with-pipeline]
---
> **In one line:** Writable streams accept data sequentially through write() and signal completion using end().

## The idea

A **`Writable`** stream represents an abstraction for a destination to which data is written (e.g. an HTTP response on the wire, an outgoing TCP socket, a file on disk, or `process.stdout`).

Writing data to a stream relies on two core methods:
1. **`writable.write(chunk, encoding, callback)`**: Writes a chunk of data. It returns a boolean indicating whether the internal buffer has room for more data.
2. **`writable.end(chunk, encoding, callback)`**: Signals that no more data will be written to the stream. Any optional final chunk is written before closing.

| Method / Event | What it does |
|---|---|
| `write(chunk)` | Queues data to be written. Returns `true` if buffer is healthy, `false` if full |
| `end()` | Finalizes the stream and closes the underlying resource |
| `'drain'` | Event emitted when the internal buffer has emptied and writing can resume |
| `'finish'` | Event emitted after `end()` has completed and all data is flushed |

```tree
Writable Lifecycle
  writable.write(chunk) -> returns true (keep writing)
  writable.write(chunk) -> returns false (buffer full!)
    Wait for 'drain' event before writing more bytes @amber
  writable.end() -> emits 'finish' event (complete) @green
```

## See it

Writing data to a file stream and closing it properly:

```javascript
// writable-demo.js
import fs from 'node:fs';

const writable = fs.createWriteStream('./output.txt');

// 1. Write chunks sequentially
writable.write('Line 1: Initializing configuration...\n');
writable.write('Line 2: Server running smoothly.\n');

// 2. Finalize the stream with a closing message
writable.end('Line 3: Final log entry.\n');

writable.on('finish', () => {
  console.log('All data has been flushed and file is closed.');
});

writable.on('error', (err) => {
  console.error('Writable stream failed:', err.message);
});
```

## Go deeper

Calling `write()` after calling `end()` throws an `ERR_STREAM_WRITE_AFTER_END` error. In an HTTP server, `res` is a Writable stream; calling `res.end()` finalizes the HTTP response. Attempting to write more headers or body data afterwards causes your server to throw an error.

Writable streams implement an internal buffering mechanism. When write() returns false, the internal buffer has reached its highWaterMark threshold, signaling backpressure. The stream emits a 'drain' event once the buffered data has been written to the destination. Calling writable.end(data) writes the final chunk, closes the underlying file descriptor or socket, and emits the 'finish' event.

## Watch out

- Never call `write()` after `end()` has already been invoked.
- Ignoring the boolean return value of `write()` can cause your process memory to balloon if you write faster than disk or network can consume (backpressure violation).

## Remember

- Write data to a stream with `writable.write(chunk)`.
- Always finalize writable streams by calling `writable.end()`.
- Listen for the `'finish'` event to know when all data has been safely flushed.
