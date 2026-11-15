---
slug: combining-buffers-with-concat
title: "Joining Buffers with Buffer.concat"
topic: buffers-binary-data
kind: api
summary: "Aggregate multiple incoming chunk buffers into a single contiguous buffer efficiently using Buffer.concat()."
tags: [buffer, concat, streams, binary]
related: [buffer-from-strings-and-arrays, slicing-vs-copying-buffers, buffer-to-string-decoding]
---
> **In one line:** Buffer.concat merges an array of multiple Buffers into a single, contiguous Buffer instance.

## The idea

When consuming streams (like reading a file or receiving an incoming HTTP request body), data arrives incrementally in arbitrary-sized chunks. Each chunk is delivered as a separate `Buffer`.

To assemble the complete payload into a single object, you collect the chunks into an array and join them with **`Buffer.concat(list, totalLength)`**.

```tree
Buffer Concatenation
  [Chunk 1: 4 KB] + [Chunk 2: 4 KB] + [Chunk 3: 2 KB]
    Buffer.concat([c1, c2, c3], 10 KB)
      Single contiguous 10 KB Buffer @green
```

| Parameter | Type | Required? | What it does |
|---|---|---|---|
| `list` | `Buffer[]` | **Yes** | Array of Buffer instances to concatenate |
| `totalLength` | `number` | Optional | Total length of all buffers combined |

> **Tip:** If you precalculate and pass `totalLength`, `Buffer.concat` skips scanning the array to calculate the total size, significantly improving performance for large chunk lists.

## See it

Collecting stream chunks and combining them into a final buffer:

```javascript
// concat-demo.js
// Simulate incoming network chunks
const chunk1 = Buffer.from('Header: OK\n');
const chunk2 = Buffer.from('Content-Length: 14\n\n');
const chunk3 = Buffer.from('Hello, Client!');

const chunks = [chunk1, chunk2, chunk3];

// Calculate total byte length
const totalBytes = chunks.reduce((acc, c) => acc + c.length, 0);

// Combine into single contiguous buffer
const completePayload = Buffer.concat(chunks, totalBytes);

console.log('Total combined bytes:', completePayload.length);
console.log('Combined string payload:\n' + completePayload.toString('utf8'));
```

## Go deeper

Never concatenate binary buffers using standard string concatenation:
```javascript
// DANGEROUS: Corrupts binary data!
let body = '';
stream.on('data', chunk => body += chunk);
```
When you do `body += chunk`, JavaScript implicitly calls `chunk.toString('utf8')`. If a multi-byte Unicode character or binary file byte is split across two chunks, implicit string conversion corrupts the split bytes into the replacement character (``). Always collect chunks in an array and use `Buffer.concat()`.

When assembling streaming binary data (such as collecting incoming HTTP request chunks), collecting chunks into an array and joining them with Buffer.concat(chunks) is the standard high-performance pattern. If you know the total byte length in advance, passing the totalLength parameter to Buffer.concat(list, totalLength) avoids an extra calculation pass over the array, improving performance for high-throughput network services.

## Watch out

- Passing a `totalLength` smaller than the actual combined length will truncate the resulting buffer!
- Passing an empty array to `Buffer.concat([])` returns a zero-length `Buffer`.

## Remember

- Use `Buffer.concat(array, totalLength)` to join multiple buffer chunks into one.
- Supplying the optional `totalLength` parameter skips an extra calculation loop.
- Never use `+= chunk` string concatenation on binary streams to avoid data corruption.
