---
id: lesson-11
slug: buffers-binary-data
title: Buffers & Binary Data
level: intermediate
order: 11
duration: 30
tags:
  - buffer
  - binary
  - encoding
  - bytes
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain what a **Buffer** is and how it relates to `Uint8Array`.
- Create Buffers safely with `Buffer.from` and `Buffer.alloc`.
- Convert between Buffers and strings using **encodings** (utf8, hex, base64).
- Distinguish **byte length** from **string length**.
- Concatenate and slice Buffers, and know when you'll encounter them.

# Why This Concept Exists

JavaScript strings are great for text, but computers ultimately move **bytes**: file
contents, network packets, image data, cryptographic hashes. Before ES2017's TypedArrays
were widespread, Node introduced the **`Buffer`** to give JavaScript a way to handle raw
binary data efficiently. Buffers still sit at the heart of files, sockets, streams, and
crypto, so you need to understand them.

# Concept Explanation

## What a Buffer is

A **`Buffer`** is a fixed-length chunk of memory holding raw bytes. Technically it is a
**subclass of `Uint8Array`**, so it *is* a TypedArray with extra Node conveniences (like
encoding-aware `toString`). Each element is a byte, `0`–`255`.

Buffers are **fixed-size**: you choose the length when you create one, and it doesn't grow.

## Creating Buffers safely

Use these three constructors (never the deprecated `new Buffer()`):

```javascript
// From a string (encoded, default utf8):
const a = Buffer.from('Hello');

// From an array of byte values:
const b = Buffer.from([0x48, 0x69]); // 'Hi'

// Allocate a zero-filled buffer of N bytes (SAFE):
const c = Buffer.alloc(8); // <Buffer 00 00 00 00 00 00 00 00>

// Allocate WITHOUT zeroing — faster but may contain old memory (advanced):
const d = Buffer.allocUnsafe(8); // fill it yourself before reading!
```

> **Security note:** `Buffer.alloc` zero-fills the memory. `Buffer.allocUnsafe` skips that
> for speed, so it can expose leftover data — only use it if you immediately overwrite
> every byte.

## Encodings: bytes ⇄ text

The same bytes can be interpreted as text in different **encodings**. Node supports
`utf8` (default), `ascii`, `latin1`, `utf16le`, `hex`, `base64`, and `base64url`.

```javascript
const buf = Buffer.from('Hello');

buf.toString();          // 'Hello'          (utf8)
buf.toString('hex');     // '48656c6c6f'
buf.toString('base64');  // 'SGVsbG8='

// Decode the other way:
Buffer.from('SGVsbG8=', 'base64').toString('utf8'); // 'Hello'
```

Base64/hex are how you move binary data through text-only channels (JSON, URLs, HTTP
headers).

## Byte length vs string length

A Buffer's **`.length` is in bytes**, which is not the same as a string's character count
for non-ASCII text:

```javascript
'€'.length;                        // 1  (one JS character)
Buffer.byteLength('€', 'utf8');    // 3  (three bytes in UTF-8)
Buffer.from('€').length;           // 3
```

This matters when you set `Content-Length`, slice data, or reason about limits.

## Reading, writing, slicing, concatenating

```javascript
const buf = Buffer.from('Node');
buf[0];                  // 78  (the byte value of 'N')
buf.subarray(0, 2).toString(); // 'No'  (a view, shares memory)

const joined = Buffer.concat([Buffer.from('Hello, '), Buffer.from('world')]);
joined.toString();       // 'Hello, world'
```

`subarray` returns a **view** onto the same memory (cheap), whereas copying makes a new
buffer.

## Where Buffers show up

You get Buffers whenever you read binary or omit an encoding:

- `await readFile('img.png')` → a Buffer of the file's bytes.
- A stream's `data` events deliver Buffer chunks.
- `crypto` hashes/HMACs produce Buffers (`.digest()`), often rendered as `hex`.
- `net`/`http` sockets move Buffers.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **Buffer** | A fixed-length container of raw bytes; a subclass of `Uint8Array`. |
| **encoding** | How bytes map to/from text (`utf8`, `hex`, `base64`, …). |
| **`Buffer.alloc(n)`** | Creates a zero-filled buffer of `n` bytes (safe). |
| **`Buffer.allocUnsafe(n)`** | Faster, un-initialized allocation (must be overwritten). |
| **byte length** | The number of bytes — may exceed a string's character count. |
| **`subarray`** | A view sharing memory with the original buffer. |

# Common Mistakes

- **Using `new Buffer()`** — deprecated and unsafe. Use `Buffer.from` / `Buffer.alloc`.
- **Using `Buffer.allocUnsafe` and reading before filling it**, exposing stale memory.
- **Assuming `.length` equals character count** for multi-byte text.
- **Forgetting the encoding** in `toString`/`Buffer.from`, getting garbled text.
- **Building huge Buffers in memory** for large files instead of **streaming** them.

# Best Practices

- **Create Buffers with `Buffer.from` and `Buffer.alloc`.**
- **Always specify the encoding** when converting to/from strings and it isn't utf8.
- **Use `Buffer.byteLength`** to size things by bytes (e.g. `Content-Length`).
- **Prefer streams** over reading entire large binaries into a single Buffer.
- **Render binary as `hex` or `base64`** to embed it in text formats.

# Summary

- A **Buffer** is a fixed-length sequence of bytes and a subclass of `Uint8Array`.
- Create them with `Buffer.from(...)` or `Buffer.alloc(n)` (zero-filled, safe).
- Convert bytes ⇄ text with **encodings**: `utf8`, `hex`, `base64`, and more.
- A Buffer's length is in **bytes**, which can exceed a string's character count.
- Buffers underpin **files, streams, sockets, and crypto** — you'll meet them constantly.

# Flash Cards

- **Q:** What is a Buffer, in terms of a standard JS type? **A:** A fixed-length container of raw bytes that subclasses `Uint8Array`.
- **Q:** Which allocation is safe (zero-filled) and which is faster but uninitialized? **A:** `Buffer.alloc(n)` is zero-filled/safe; `Buffer.allocUnsafe(n)` is faster but may contain old memory.
- **Q:** How do you turn a Buffer into a base64 string? **A:** `buf.toString('base64')`.
- **Q:** Why can `Buffer.byteLength('€','utf8')` differ from `'€'.length`? **A:** String length counts characters (1), byte length counts UTF-8 bytes (3).
- **Q:** Name two places Buffers appear automatically. **A:** Reading a file without an encoding, and stream `data` chunks (also crypto digests and sockets).

# Exercises

1. **Easy.** Create a Buffer from the string `'Node.js'`, and print it as utf8, hex, and
   base64. Then decode the base64 back to the original string.
2. **Medium.** Compare `'café'.length` with `Buffer.byteLength('café', 'utf8')` and explain
   the difference. Slice the first three bytes with `subarray` and see what text you get.
3. **Challenging.** Read a small binary file with `readFile` (no encoding), print its byte
   length and the first 8 bytes in hex, then write a base64 version of it to a `.txt` file.
   Explain when you'd stream instead.

# Further Reading

- Node.js API — Buffer: https://nodejs.org/api/buffer.html
- Node.js Learn — How to use buffers: https://nodejs.org/en/learn/getting-started/nodejs-buffers
- MDN — `Uint8Array`: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array
