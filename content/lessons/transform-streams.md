---
slug: transform-streams
title: "Transform streams"
topic: streams
kind: task
summary: "Build custom Transform streams in node:stream to normalize, filter, or reformat chunks mid-pipeline without buffering entire files."
goal: "Implement a custom Transform stream and plug it into pipeline() to transform streaming data chunk by chunk."
requires: [streams-pipeline-and-iteration]
aliases: [creating-transform-streams]
api: ["new Transform()", "this.push()", "flush()"]
tags: [streams, transform, pipeline, data-processing]
related: [streams-pipeline-and-iteration, readable-writable-backpressure]
---
## Why you need it

> **Key idea:** A **`Transform`** stream sits in the middle of a `pipeline()`, reading each chunk, transforming it, and passing the result downstream.

Corner Café wants to export `orders.jsonl` with drink names uppercased and compressed into `.gz` in one streaming pass—even if the file grows to hundreds of megabytes. Built-in streams like `createGzip()` are `Transform` streams too!

Writing your own `Transform` lets you plug custom formatting or filtering directly into `pipeline()` while keeping memory flat.

> **Transform stream:** a duplex stream whose output is computed chunk-by-chunk from its input before forwarding downstream.

## Building a `Transform` stream

> **Key idea:** Implement `transform(chunk, encoding, callback)` (and optional `flush(callback)` for trailing data) inside `new Transform({ ... })`.

```javascript
// transform-demo.js
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";
import { createGzip } from "node:zlib";

const upperCase = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString("utf8").toUpperCase());
  },
});

await pipeline(
  createReadStream("orders.jsonl"),
  upperCase,
  createGzip(),
  createWriteStream("orders-upper.jsonl.gz"),
);
console.log("Transformed and compressed!");
```

Inside `transform(chunk, encoding, callback)`:
- Call `callback(null, transformedData)` to emit one transformed chunk and signal readiness for the next chunk.
- Or call `this.push(piece)` zero or more times (handy when filtering or splitting lines) and finish with `callback()`.
- Pass an `Error` as `callback(err)` if malformed data should abort the pipeline cleanly.

## Handling line boundaries with `flush()`

Because arbitrary chunks can slice a text line in half, line-oriented transforms keep a `let remainder = ""` string across chunks, split on `"\n"`, emit complete lines via `this.push()`, and emit the final `remainder` inside `flush(callback)` when the input ends.

> **You might think:** Returning a value from `transform()` passes it to the next stream in the pipeline.
>
> **Actually:** Node.js ignores any return value from `transform()`; you must emit output with `callback(null, data)` or `this.push(data)` plus `callback()`.

## Try it

Run `transform-demo.js` on the `orders.jsonl` file you created earlier, then inspect the compressed contents with `gunzipSync`:

```bash
node transform-demo.js
node -e "import('node:fs').then(f=>import('node:zlib').then(z=>console.log(z.gunzipSync(f.readFileSync('orders-upper.jsonl.gz')).toString())))"
```

Verify the output prints uppercased JSON text.

## Common mistakes

- **Forgetting to call `callback()`:** if `callback` is never invoked, the stream stalls forever waiting for the chunk to finish.
- **Calling `callback(null, data)` *and* `this.push(data)` for the same data:** that duplicates output; pass `data` to either one or the other.
- **Assuming every `chunk` is a complete text line:** file chunks split at byte boundaries (`highWaterMark`), so buffer incomplete lines until `"\n"` or `flush()`.

## Recap

- A **Transform** stream sits inside `pipeline()` and converts input chunks into output chunks without buffering whole files.
- Always invoke `callback()` (or `callback(null, output)` / `callback(err)`) when each chunk finishes.
- Use `flush(callback)` to emit any buffered trailing data once the upstream input closes.

**You have finished chapter 10.** Next, chapter 11 moves into building full REST APIs with **Express 5**.
