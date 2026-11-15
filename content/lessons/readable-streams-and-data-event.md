---
slug: readable-streams-and-data-event
title: "Readable Streams & Data Flow"
topic: streams-pipelines
kind: api
summary: "Consume data in chunks as it becomes available using Readable stream 'data', 'end', and 'error' events."
tags: [streams, readable, events, data]
related: [writable-streams-and-end, understanding-backpressure, safe-streaming-with-pipeline]
---
> **In one line:** Readable streams emit data in sequential chunks over time instead of loading entire files or payloads into memory.

## The idea

If you read a 10 gigabyte file with `fs.readFile()`, Node must allocate 10 gigabytes of RAM. If multiple users request that file simultaneously, your server exhausts memory and crashes with an Out-Of-Memory (OOM) error.

**Streams** solve this by processing data **piece by piece** (chunk by chunk). A **`Readable`** stream is an abstraction for a data source from which data can be consumed.

Readable streams operate in two distinct modes:
1. **Flowing mode**: Data is read from the underlying system automatically and delivered as fast as possible via the **`'data'`** event.
2. **Paused mode**: Data waits in an internal buffer until you explicitly call **`stream.read()`**.

| Stream Event | When it fires | Payload |
|---|---|---|
| `'data'` | Emitted whenever a new chunk of data is ready | `Buffer` or `string` chunk |
| `'end'` | Emitted when no more data remains to be consumed | None |
| `'error'` | Emitted if an I/O error occurs | `Error` object |
| `'pause'` / `'resume'` | Emitted when data flow is temporarily halted or restarted | None |

## See it

Reading a large file chunk by chunk using event listeners:

```javascript
// readable-demo.js
import fs from 'node:fs';

const readable = fs.createReadStream('./large-file.log', {
  highWaterMark: 64 * 1024, // 64 KB chunk buffer size (default is 64 KB)
});

let totalBytes = 0;
let chunkCount = 0;

readable.on('data', (chunk) => {
  totalBytes += chunk.length;
  chunkCount++;
  console.log(`Received chunk #${chunkCount} (${chunk.length} bytes)`);
});

readable.on('end', () => {
  console.log(`Finished stream! Read ${totalBytes} bytes across ${chunkCount} chunks.`);
});

readable.on('error', (err) => {
  console.error('Stream read error:', err.message);
});
```

## Go deeper

Attaching a listener to the `'data'` event automatically switches the stream into **flowing mode**. To switch it back to paused mode, call `readable.pause()`. Calling `readable.resume()` restarts the flow. This mechanism is the foundation of **backpressure**.

## Watch out

- Attaching a `'data'` event listener starts the stream flowing immediately; if you attach listeners too late, you may miss initial data chunks.
- Always attach an `'error'` event listener; an unhandled stream error will crash the Node process.

## Remember

- Readable streams process data chunk by chunk without loading entire files into memory.
- The `'data'` event emits individual chunks as they arrive.
- The `'end'` event indicates that the stream has finished reading.
