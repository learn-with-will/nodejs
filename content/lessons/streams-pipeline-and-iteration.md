---
slug: streams-pipeline-and-iteration
title: "Safe streaming with pipeline and async iteration"
topic: streams
kind: task
summary: "Connect streams safely using stream/promises pipeline(), avoid leaked handles from .pipe(), and iterate streams with for await...of."
goal: "Copy, compress, and consume streams reliably using pipeline() from node:stream/promises and for await...of."
requires: [readable-writable-backpressure]
aliases: [safe-streaming-with-pipeline, pipe-vs-pipeline-cleanup, streaming-file-copies, async-iteration-over-readable-streams]
api: ["pipeline()", "for await...of", "createGzip()"]
tags: [streams, pipeline, zlib, async-iteration]
related: [readable-writable-backpressure, transform-streams]
---
## Why you need it

> **Key idea:** Manual `.on("data")` + `.pause()` wiring is error-prone, and `.pipe()` leaks file handles on failure—always use **`pipeline()`**.

Suppose Corner Café compresses yesterday's `orders.jsonl` into `orders.jsonl.gz` while copying it to an archive folder. If you chain `.pipe()` and the destination disk fills up, `.pipe()` does **not** automatically destroy the source file stream or catch errors across every stage.

`pipeline()` from `node:stream/promises` handles backpressure, destroys every stream on error, and returns a clean Promise you can `await`.

## `pipeline()` vs. `.pipe()`

> **Key idea:** **`pipeline()`** manages backpressure automatically, propagates errors from every stage, and destroys all streams if any step fails.

| Behavior | `src.pipe(dest)` | `await pipeline(src, dest)` |
|---|---|---|
| Handles backpressure | Yes | Yes |
| Propagates errors in one `try / catch` | No (must attach `.on("error")` to every stream) | Yes |
| Destroys earlier streams if a later stream fails | No (can leak file descriptors) | Yes |
| Works with `async / await` | No | Yes (`node:stream/promises`) |

```javascript
// compress-orders.js
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

await pipeline(
  createReadStream("orders.jsonl"),
  createGzip(),
  createWriteStream("orders.jsonl.gz"),
);
console.log("Compressed orders archive cleanly");
```

> **You might think:** Adding `.on("error")` to the final stream in `a.pipe(b).pipe(c).on("error", ...)` catches errors from `a` and `b`.
>
> **Actually:** `.pipe()` does not forward errors down the chain—an error in `a` or `b` goes unhandled and crashes Node.js while leaving `c` open.

## Consuming `Readable` streams with `for await...of`

Every Node.js `Readable` stream is an async iterable. When you want to inspect chunks in JavaScript without writing a separate `Writable` stream, loop with `for await...of`—Node.js applies backpressure automatically between loop iterations:

```javascript
// read-chunks.js
import { createReadStream } from "node:fs";

const stream = createReadStream("orders.jsonl", {
  encoding: "utf8",
  highWaterMark: 16,
});

for await (const chunk of stream) {
  process.stdout.write(chunk);
}
```

## Try it

Create a tiny `orders.jsonl` file and run `compress-orders.js` using `node:stream/promises`:

```bash
node -e "import('node:fs/promises').then(f=>f.writeFile('orders.jsonl','{\"drink\":\"latte\"}\n'))"
node compress-orders.js
```

Verify `orders.jsonl.gz` is created and `Compressed orders archive cleanly` prints.

## Common mistakes

- **Using `.pipe()` in production services:** a failed downstream socket or disk error leaves upstream streams open and leaks file descriptors.
- **Importing `pipeline` from `"node:stream"` when you wanted a Promise:** `"node:stream"` exports the callback version; import from `"node:stream/promises"` to use `await`.
- **Mixing `reader.on("data")` with `for await (const chunk of reader)`:** attach only one consumption style per stream.

## Recap

- Prefer `await pipeline(...)` from `node:stream/promises` over `.pipe()` for automatic backpressure, unified error handling, and full cleanup.
- Chain compression (`createGzip()` from `node:zlib`) and file streams right inside `pipeline()`.
- Use `for await (const chunk of stream)` to process `Readable` streams cleanly with built-in backpressure.

**Next:** build your own custom **`Transform`** stream to modify chunks mid-pipeline.
