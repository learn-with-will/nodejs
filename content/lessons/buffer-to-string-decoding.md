---
slug: buffer-to-string-decoding
title: "Decoding Buffers with StringDecoder"
topic: buffers-binary-data
kind: technique
summary: "Avoid splitting multi-byte UTF-8 characters across chunks by decoding stream fragments with node:string_decoder."
tags: [buffer, string-decoder, utf8, decoding, streams]
related: [character-encodings-utf8-hex-base64, combining-buffers-with-concat, buffer-byte-length-vs-string-length]
---
> **In one line:** The StringDecoder module preserves incomplete multi-byte Unicode characters across chunk boundaries when streaming text.

## The idea

In UTF-8 encoding, characters occupy between 1 and 4 bytes:
- The letter `"A"` occupies **1 byte** (`0x41`).
- The euro symbol `"€"` occupies **3 bytes** (`0xE2 0x82 0xAC`).
- The rocket emoji `"🚀"` occupies **4 bytes** (`0xF0 0x9F 0x9A 0x80`).

When reading a stream, a chunk boundary may split a 4-byte emoji right in the middle:
- Chunk 1 receives the first 2 bytes (`0xF0 0x9F`).
- Chunk 2 receives the remaining 2 bytes (`0x9A 0x80`).

If you call `chunk1.toString('utf8')`, V8 encounters incomplete bytes and replaces them with corrupt replacement characters (``).

The **`StringDecoder`** class from **`node:string_decoder`** solves this by buffering incomplete multi-byte sequences until the rest of the bytes arrive in the next chunk.

| Approach | Chunk 1: `[0xF0, 0x9F]` | Chunk 2: `[0x9A, 0x80]` | Final Output |
|---|---|---|---|
| `buf.toString('utf8')` | `""` (Corrupted) | `""` (Corrupted) | `""` (Ruined) |
| `decoder.write(chunk)` | `""` (Buffered internally) | `"🚀"` (Completed) | `"🚀"` (Perfect) |

## See it

Demonstrating how `StringDecoder` prevents character corruption:

```javascript
// decoder-demo.js
import { StringDecoder } from 'node:string_decoder';

// The rocket emoji (🚀) in 4 UTF-8 bytes: F0 9F 9A 80
const fullEmoji = Buffer.from('🚀');

// Split across two arbitrary stream chunks
const chunk1 = fullEmoji.subarray(0, 2); // Incomplete [F0, 9F]
const chunk2 = fullEmoji.subarray(2);    // Incomplete [9A, 80]

// Flawed approach:
console.log('Flawed toString:', chunk1.toString() + chunk2.toString()); 
// Output: "" (Corrupted!)

// Correct approach with StringDecoder:
const decoder = new StringDecoder('utf8');
const part1 = decoder.write(chunk1); // Buffers the incomplete 2 bytes
const part2 = decoder.write(chunk2); // Combines with incoming bytes and outputs
console.log('Clean StringDecoder output:', part1 + part2);
// Output: "🚀" (Flawless!)
```

## Go deeper

At the end of a stream, call **`decoder.end()`**. It flushes any trailing trailing bytes that remained uncompleted, returning them formatted as characters or replacement tokens.

When converting binary buffers back to human-readable strings, calling buf.toString('utf8') works well for complete buffers. However, when decoding streaming chunks where multi-byte UTF-8 characters may be split across chunk boundaries, calling toString() on each chunk corrupts characters. Use Node's built-in string_decoder.StringDecoder, which buffers incomplete multi-byte sequences until the remaining bytes arrive.

Node's string_decoder module maintains an internal byte cache for partial UTF-8 multi-byte sequences. When an incomplete sequence is detected at the end of a chunk, the decoder holds those bytes in memory and stitches them together with the leading bytes of the subsequent chunk, guaranteeing that Chinese, Arabic, Cyrillic, and emoji characters render without question-mark replacement corruption.

## Watch out

- Do not instantiate a new `StringDecoder` on every chunk; maintain a single instance across the entire stream lifecycle.
- When working with binary files (like PNG images or zip files), never use `StringDecoder`; keep chunks as raw `Buffer` objects.

## Remember

- Stream chunk boundaries frequently split multi-byte UTF-8 characters.
- Calling `buf.toString('utf8')` on partial byte sequences corrupts characters.
- Use `StringDecoder` from `node:string_decoder` to buffer partial bytes across chunks.
