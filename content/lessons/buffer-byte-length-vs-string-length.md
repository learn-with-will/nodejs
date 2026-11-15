---
slug: buffer-byte-length-vs-string-length
title: "Byte Length vs String Length"
topic: buffers-binary-data
kind: pitfall
summary: "string.length measures UTF-16 code units while Buffer.byteLength() calculates actual raw bytes needed for Content-Length headers."
tags: [buffer, bytelength, http, headers, pitfalls]
related: [character-encodings-utf8-hex-base64, buffer-to-string-decoding, typedarrays-and-uint8array-interop]
---
> **In one line:** Always calculate HTTP Content-Length headers using Buffer.byteLength() because UTF-8 characters can consume multiple bytes.

## The idea

In JavaScript, **`string.length`** counts the number of 16-bit code units in the string. It does **not** tell you how many raw bytes the string will occupy when encoded to UTF-8 on disk or sent across an HTTP connection.

For standard ASCII characters (like `"hello"`), `string.length` equals the byte size (5 characters = 5 bytes). But for emojis, mathematical notation, and international alphabets, characters consume 2, 3, or 4 bytes!

The static utility **`Buffer.byteLength(string, encoding)`** returns the exact number of bytes required to store that string without actually allocating a buffer in memory.

| String | `string.length` | `Buffer.byteLength(str, 'utf8')` | Why it differs |
|---|---|---|---|
| `"hello"` | 5 | 5 bytes | ASCII characters = 1 byte each |
| `"café"` | 4 | 5 bytes | `é` consumes 2 bytes |
| `"你好"` | 2 | 6 bytes | Each Chinese character = 3 bytes |
| `"🚀"` | 2 | 4 bytes | Surrogate pair in JS; 4 UTF-8 bytes |

## See it

Demonstrating the discrepancy and preventing truncated HTTP responses:

```javascript
// bytelength-demo.js
const payload = 'Status: Confirmed! 🚀';

const charCount = payload.length;
const byteCount = Buffer.byteLength(payload, 'utf8');

console.log('Character count (string.length):', charCount); // 21
console.log('Actual byte count (Buffer.byteLength):', byteCount); // 23

// Flawed HTTP Content-Length header:
// res.setHeader('Content-Length', payload.length); 
// Client will receive a TRUNCATED response missing the last 2 bytes!

// Correct HTTP Content-Length header:
const headers = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Content-Length': Buffer.byteLength(payload, 'utf8'),
};
console.log('Accurate HTTP headers:', headers);
```

## Go deeper

If you send an HTTP response with `Content-Length: payload.length` on multi-byte payloads:
1. The client browser expects fewer bytes than the server intends to send.
2. The browser truncates the response, cutting off the last few characters.
3. Keep-Alive socket connections remain out of sync, causing subsequent HTTP requests on that socket to fail.

In JavaScript, string.length returns the number of UTF-16 code units, not the number of physical bytes. For example, the emoji '🚀'.length is 2, but its UTF-8 encoding requires 4 physical bytes. In HTTP servers, setting the 'Content-Length' header requires the exact byte count. Setting Content-Length to string.length truncates multi-byte payloads; always use Buffer.byteLength(str, 'utf8') to ensure accurate network headers.

## Watch out

- Never use `payload.length` to calculate the `Content-Length` HTTP response header.
- `Buffer.byteLength()` calculates size without creating a Buffer, making it far faster than `Buffer.from(payload).length`.

## Remember

- `string.length` measures UTF-16 code units; `Buffer.byteLength()` calculates actual UTF-8 bytes.
- Emojis and international characters occupy 2 to 4 bytes in UTF-8.
- Always calculate HTTP `Content-Length` headers using `Buffer.byteLength()`.
