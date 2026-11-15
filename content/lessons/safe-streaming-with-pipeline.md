---
slug: safe-streaming-with-pipeline
title: "Safe Streaming with stream.pipeline"
topic: streams-pipelines
kind: technique
summary: "Pipe streams reliably using stream/promises pipeline() to guarantee proper resource cleanup and error propagation."
tags: [streams, pipeline, promises, clean-code]
related: [understanding-backpressure, pipe-vs-pipeline-cleanup, creating-transform-streams]
---
> **In one line:** stream.pipeline coordinates multiple streams, automatically forwards errors, and destroys all streams if any fails.

## The idea

Connecting streams together (e.g. reading a file, gzipping it, and sending it to an HTTP response) requires robust error handling and resource cleanup.

Historically, developers used the legacy `.pipe()` method:
```javascript
// FLAWED: stream.pipe does not clean up on error!
readable.pipe(gzip).pipe(response);
```
If the client disconnects or an error occurs mid-stream, `.pipe()` leaks open file descriptors and memory.

To solve this, Node introduced **`stream.pipeline()`** (and its modern Promise version in **`node:stream/promises`**). It connects any number of streams together, manages backpressure, catches errors from all streams, and guarantees that every stream in the pipeline is properly destroyed and closed.

| Feature | Legacy `readable.pipe()` | Modern `pipeline()` |
|---|---|---|
| **Error forwarding** | Errors do not propagate down the chain | Any error is caught in one centralized catch block |
| **Resource cleanup** | Destination streams remain open on failure | Automatically destroys and closes all streams |
| **Async / Await** | Callback-only or manual Promise wrappers | Native Promise support via `node:stream/promises` |

## See it

Streaming a compressed file to disk using `stream/promises`:

```javascript
// pipeline-demo.js
import { pipeline } from 'node:stream/promises';
import fs from 'node:fs';
import zlib from 'node:zlib';

async function compressFile(inputPath, outputPath) {
  try {
    // Chain readable -> transform -> writable
    await pipeline(
      fs.createReadStream(inputPath),
      zlib.createGzip(),
      fs.createWriteStream(outputPath)
    );
    console.log(`Successfully compressed ${inputPath} to ${outputPath}`);
  } catch (err) {
    console.error('Pipeline failed:', err.message);
    // All open streams are already automatically closed!
  }
}

await compressFile('./input.txt', './input.txt.gz');
```

## Go deeper

In Node 15+, `pipeline()` also accepts **async generator functions** as intermediate steps:
```javascript
await pipeline(
  fs.createReadStream('input.txt'),
  async function* (source) {
    for await (const chunk of source) {
      yield chunk.toString().toUpperCase();
    }
  },
  fs.createWriteStream('output.txt')
);
```
This lets you write custom data transformation logic cleanly using standard `for await...of` and `yield` statements without subclassing `Transform`!

## Watch out

- Never mix `.pipe()` with `pipeline()`; use `pipeline()` exclusively.
- Remember that in a pipeline of 4 streams, an error in stream #2 immediately closes streams #1, #3, and #4.

## Remember

- Always use `pipeline()` from `node:stream/promises` instead of legacy `.pipe()`.
- If any stream in the pipeline encounters an error, all streams are safely destroyed.
- `pipeline()` manages backpressure and chunk buffering automatically.
