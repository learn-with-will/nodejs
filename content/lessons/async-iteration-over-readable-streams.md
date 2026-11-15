---
slug: async-iteration-over-readable-streams
title: "Async Iteration over Readable Streams"
topic: streams-pipelines
kind: technique
summary: "Iterate over chunks of a readable stream using standard for await...of loops for clean, modern stream processing."
tags: [streams, async-iteration, for-await-of, readable]
related: [readable-streams-and-data-event, safe-streaming-with-pipeline, streaming-file-copies]
---
> **In one line:** All Node.js Readable streams are Async Iterables that can be consumed sequentially using for await...of loops.

## The idea

Before ECMAScript 2018, reading streams required wiring multiple event listeners (`readable.on('data')`, `readable.on('end')`, `readable.on('error')`).

Modern Node.js makes every **`Readable`** stream an **Async Iterable**. This allows you to consume chunks linearly inside a **`for await...of`** loop with standard `try / catch` error handling:

| Approach | Error Handling | Backpressure | Code Structure |
|---|---|---|---|
| **Event Listeners** | Manual `.on('error')` on every stream | Must manually pause and resume | Nested callbacks |
| **`for await...of`** | Standard `try / catch` | **Automatic**: loop pauses stream while processing | Clean sequential code |

When processing a chunk inside a `for await...of` loop, the stream automatically pauses until your loop body finishes, giving you **automatic backpressure management** without extra code!

## See it

Consuming a line-delimited stream with `for await...of`:

```javascript
// async-stream-demo.js
import fs from 'node:fs';

async function processLogStream(filePath) {
  const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
  let errorCount = 0;

  try {
    // Loop pauses stream while the body executes!
    for await (const chunk of stream) {
      const lines = chunk.split('\n');
      for (const line of lines) {
        if (line.includes('[ERROR]')) {
          errorCount++;
          console.log('Found error line:', line);
        }
      }
    }
    console.log(`Analysis complete. Total errors found: ${errorCount}`);
  } catch (err) {
    console.error('Failed while streaming file:', err.message);
  }
}

await processLogStream('./server.log');
```

## Go deeper

If you exit a `for await...of` loop early using a `break` or `return` statement:
```javascript
for await (const chunk of stream) {
  if (foundMatch(chunk)) break; // Early exit!
}
```
The JavaScript engine automatically invokes the stream's iterator return method, which calls `stream.destroy()`, ensuring that open files or network sockets are closed immediately without descriptor leaks!

## Watch out

- Remember to specify `{ encoding: 'utf8' }` if you want strings; otherwise, `chunk` is delivered as a binary `Buffer`.
- If an asynchronous operation inside the loop body takes 5 seconds, the entire stream waits; this is desirable for backpressure, but avoid unintentional bottlenecks.

## Remember

- Every Readable stream implements the Async Iterable protocol (`for await...of`).
- Backpressure is handled automatically; the stream waits until each loop turn completes.
- Breaking out of the loop early automatically destroys the stream and frees resources.
