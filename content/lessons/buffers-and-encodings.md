---
slug: buffers-and-encodings
title: "Creating buffers and character encodings"
topic: buffers
kind: concept
summary: "Allocate zero-filled Buffers safely, convert UTF-8/hex/base64 text, and distinguish string character length from byte length."
goal: "Create Buffer instances safely with alloc and from, convert character encodings, and measure exact UTF-8 byte lengths."
requires: [eventemitter-errors-and-cleanup]
aliases: [buffer-alloc-vs-allocunsafe, buffer-from-strings-and-arrays, character-encodings-utf8-hex-base64, buffer-byte-length-vs-string-length]
api: ["Buffer.alloc", "Buffer.from", "Buffer.byteLength"]
tags: [buffer, binary, utf8, encodings]
related: [buffer-operations, readable-writable-backpressure]
---
## Why you need it

> **Key idea:** **`Buffer`** lets Node.js store and inspect raw binary bytes—essential for files, TCP sockets, images, and cryptographic hashes.

JavaScript strings work in UTF-16 code units, whereas network protocols, disk files, and HTTP `Content-Length` headers operate on raw **bytes**. When Corner Café's receipt printer expects binary ESC/POS commands or an API verifies a webhook signature, you need exact control over every byte.

> **Buffer:** Node.js's fixed-length array of raw binary bytes (backed by a `Uint8Array`), allocated outside V8's string heap.

## `Buffer.alloc()` vs. `Buffer.allocUnsafe()`

> **Key idea:** Use **`Buffer.alloc(size)`** to get clean zero-filled bytes; **`Buffer.allocUnsafe(size)`** is faster yet may expose leftover memory.

| Factory method | Memory contents | Safe for untrusted output? |
|---|---|---|
| `Buffer.alloc(16)` | Guaranteed `0x00` bytes | Yes (default choice) |
| `Buffer.allocUnsafe(16)` | Uninitialized pooled memory | Only if you overwrite every byte immediately |
| `Buffer.from("Café")` | Copies UTF-8 bytes from input | Yes |

> **You might think:** `Buffer.allocUnsafe(16)` is safe as long as you never write secrets into your own program.
>
> **Actually:** `allocUnsafe` returns recycled memory slabs inside the Node.js process that could still hold old request tokens, passwords, or customer JSON from earlier turns.

## Character encodings and `Buffer.byteLength()`

> **Key idea:** One accented character or emoji takes **multiple UTF-8 bytes**, so `text.length` often undercounts true byte size.

```javascript
// buffers-intro.js
const text = "Café ☕";
const buf = Buffer.from(text, "utf8");

console.log("string length:", text.length);
console.log("byte length:", Buffer.byteLength(text, "utf8"));
console.log("hex:", buf.toString("hex"));
console.log("base64:", buf.toString("base64"));

const zeroed = Buffer.alloc(4);
console.log("alloc(4):", zeroed);
```

**Result:**

```text
string length: 6
byte length: 9
hex: 436166c3a920e29895
base64: Q2Fmw6kg4piV
alloc(4): <Buffer 00 00 00 00>
```

Notice `"Café ☕"` has `6` JavaScript characters (`text.length === 6`), yet takes **`9` bytes** in UTF-8 (`é` takes 2 bytes, `☕` takes 3 bytes). Use `Buffer.byteLength(str, "utf8")` whenever setting HTTP `Content-Length` or checking payload size limits.

| Encoding | Typical use | Example from `"Café ☕"` |
|---|---|---|
| `"utf8"` | Standard text, JSON, files, HTTP bodies | `"Café ☕"` |
| `"hex"` | Readable byte dumps and cryptographic digests | `"436166c3a920e29895"` |
| `"base64"` | Text-safe binary transport (emails, data URLs) | `"Q2Fmw6kg4piV"` |
| `"base64url"` | URL- and filename-safe tokens (JWTs) | Replaces `+`/`/` with `-`/`_` |

## Common mistakes

- **Using `text.length` for `Content-Length` headers:** non-ASCII characters (`é`, `☕`) make the header smaller than the actual UTF-8 body, truncating the response.
- **Calling `Buffer.allocUnsafe()` and sending unused trailing bytes:** stale memory leaks private data across requests.
- **Passing `new Buffer(...)`:** the legacy `new Buffer()` constructor is deprecated and unsafe; always use `Buffer.from()`, `Buffer.alloc()`, or `Buffer.allocUnsafe()`.

## Recap

- `Buffer.alloc(n)` creates a safe zero-filled buffer; `Buffer.from()` encodes strings, byte arrays, or existing buffers.
- Always measure UTF-8 byte sizes with `Buffer.byteLength(str, "utf8")` rather than `str.length`.
- Convert between binary and text formats with `utf8`, `hex`, `base64`, and `base64url`.

**Next:** let's decode, concatenate, copy, and slice buffers without corrupting shared memory.
