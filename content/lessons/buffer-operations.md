---
slug: buffer-operations
title: "Decoding, concatenating, slicing and TypedArrays"
topic: buffers
kind: task
summary: "Decode buffers cleanly with StringDecoder, join chunks with Buffer.concat, copy instead of aliasing subarray(), and use Uint8Array."
goal: "Combine Buffer chunks safely, avoid shared-memory mutation bugs with subarray(), and interoperate with standard Uint8Array APIs."
requires: [buffers-and-encodings]
aliases: [buffer-to-string-decoding, combining-buffers-with-concat, slicing-vs-copying-buffers, typedarrays-and-uint8array-interop]
api: ["Buffer.concat", "buf.subarray", "StringDecoder"]
tags: [buffer, uint8array, decoding, binary]
related: [buffers-and-encodings, readable-writable-backpressure]
---
## Why you need it

> **Key idea:** Network streams split binary data across chunks—combining, decoding, and slicing **`Buffer`** chunks safely prevents corrupted text and silent memory overwrites.

When Corner Café receives a binary receipt over a TCP socket or file stream, a multi-byte UTF-8 character like `☕` (3 bytes) can split across two separate chunks. Joining raw `.toString("utf8")` results per chunk turns split characters into garbled `` replacement symbols.

Likewise, mutating a sliced buffer view alters the original buffer unless you copy it explicitly.

## `subarray()` views vs. `Buffer.from()` copies

> **Key idea:** **`buf.subarray()`** creates a **shared memory view**, while **`Buffer.from(slice)`** allocates an independent copy.

```javascript
// buffer-ops.js
const original = Buffer.from("Corner Cafe");
const view = original.subarray(0, 6);
const copy = Buffer.from(original.subarray(0, 6));

view[0] = 0x58; // 'X'
console.log("original:", original.toString("utf8"));
console.log("copy:", copy.toString("utf8"));

const combined = Buffer.concat([Buffer.from("Latte"), Buffer.from(":$4.75")]);
console.log("concat:", combined.toString("utf8"));
console.log("isUint8Array:", combined instanceof Uint8Array);
```

**Result:**

```text
original: Xorner Cafe
copy: Corner
concat: Latte:$4.75
isUint8Array: true
```

> **You might think:** `buf.subarray(0, 6)` behaves like `string.slice(0, 6)` and returns an independent copy of those bytes.
>
> **Actually:** `subarray()` points directly into the same underlying memory slab—writing `view[0] = 0x58` mutates `original` too!

## Combining chunks with `Buffer.concat()` and `StringDecoder`

For streaming binary chunks, collect an array of `Buffer` objects and call `Buffer.concat(chunks)` once at the end instead of calling `+=` on `.toString()`. Calling `chunks.join("")` or `buf1 + buf2` coerces buffers into corrupted string concatenation.

If you need to decode multi-byte UTF-8 text chunk-by-chunk as packets arrive, use `StringDecoder` from `node:string_decoder`. It holds incomplete trailing bytes until the next chunk arrives so characters never tear into ``.

## Working with `Uint8Array`

Every `Buffer` in Node.js is already a subclass of JavaScript's standard `Uint8Array` (`combined instanceof Uint8Array === true`). That means modern Web APIs like `fetch()`, `TextEncoder`, and Web Crypto accept `Buffer` directly, and you can wrap any `Uint8Array` with `Buffer.from(uint8.buffer, uint8.byteOffset, uint8.byteLength)` with zero copying.

## Try it

Run `buffer-ops.js` above and also test `StringDecoder` splitting the 3-byte `☕` emoji (`0xe2 0x98 0x95`) across two `write()` calls:

```bash
node -e "import('node:string_decoder').then(({StringDecoder})=>{const d=new StringDecoder('utf8'); console.log(d.write(Buffer.from([0xe2,0x98])) + d.end(Buffer.from([0x95])))})"
```

Verify Node prints `☕` cleanly instead of broken characters.

## Common mistakes

- **Decoding multi-byte UTF-8 chunks separately with `.toString("utf8")`:** split characters break into ``; concatenate chunks first or use `StringDecoder`.
- **Concatenating buffers with `+` (`bufA + bufB`):** `+` converts both buffers into strings first, losing raw binary fidelity.
- **Mutating a `subarray()` slice:** changes leak back into the parent `Buffer`; wrap in `Buffer.from(...)` when you need isolation.

## Recap

- `buf.subarray()` shares backing memory with the original `Buffer`; use `Buffer.from(slice)` when you need an independent copy.
- Join incoming binary chunks with `Buffer.concat(chunks)` rather than string concatenation.
- Decode streaming UTF-8 text safely with `StringDecoder` from `node:string_decoder`.
- Every `Buffer` is a `Uint8Array` subclass, giving zero-copy compatibility with Web standard APIs.

**You have finished chapter 9.** Next, chapter 10 introduces Node.js streams, backpressure, and `pipeline()`.
