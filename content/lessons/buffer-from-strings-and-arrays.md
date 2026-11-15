---
slug: buffer-from-strings-and-arrays
title: "Creating Buffers with Buffer.from"
topic: buffers-binary-data
kind: api
summary: "Convert UTF-8 strings, byte arrays, and ArrayBuffers into Node Buffers using the factory method Buffer.from()."
tags: [buffer, factory, binary, conversion]
related: [buffer-alloc-vs-allocunsafe, character-encodings-utf8-hex-base64, typedarrays-and-uint8array-interop]
---
> **In one line:** Buffer.from converts existing strings, arrays of octets, or ArrayBuffers into a new Node Buffer.

## The idea

When working with files, network requests, and cryptography, you often need to wrap existing data structures into a Buffer.

The modern standard factory method is **`Buffer.from()`**. It accepts several different input types:

1. **Strings**: `Buffer.from(string, encoding)` converts a human-readable string into bytes using a specified character encoding (default: `'utf8'`).
2. **Arrays of numbers**: `Buffer.from([0x48, 0x69])` constructs a buffer directly from an array of 8-bit integers (values 0–255).
3. **ArrayBuffers / TypedArrays**: `Buffer.from(arrayBuffer)` shares or copies underlying binary memory from web standard typed arrays.
4. **Existing Buffers**: `Buffer.from(existingBuffer)` copies the binary bytes into a new Buffer instance.

| Input Type | Invocation Example | Result Byte Representation |
|---|---|---|
| String (UTF-8) | `Buffer.from('Hi')` | `<Buffer 48 69>` |
| Array of Numbers | `Buffer.from([72, 105])` | `<Buffer 48 69>` |
| Hex String | `Buffer.from('4869', 'hex')` | `<Buffer 48 69>` |
| Base64 String | `Buffer.from('SGk=', 'base64')` | `<Buffer 48 69>` |

## See it

Creating buffers from different data sources and inspecting their contents:

```javascript
// from-demo.js
// 1. From a UTF-8 string
const strBuf = Buffer.from('Node.js');
console.log('From string:', strBuf);
// <Buffer 4e 6f 64 65 2e 6a 73>

// 2. From an array of integer byte values (0-255)
const arrayBuf = Buffer.from([1, 2, 3, 255]);
console.log('From array:', arrayBuf);
// <Buffer 01 02 03 ff>

// 3. From a Base64 string
const base64Buf = Buffer.from('SGVsbG8gV29ybGQ=', 'base64');
console.log('Decoded Base64:', base64Buf.toString('utf8'));
// "Hello World"
```

## Go deeper

When you pass an array of numbers to `Buffer.from([n1, n2])`, each number is masked to an 8-bit unsigned integer (`n & 255`). If you pass a number greater than 255 (e.g. `256`), it overflows to `0`. Floating-point numbers are truncated to integers.

Buffer.from() creates new Buffer instances from various data sources, including strings, arrays of integers (0–255), ArrayBuffers, and other Buffers. When creating a buffer from a string, specifying the encoding is critical: Buffer.from('hello', 'utf8') uses 5 bytes, whereas Buffer.from('48656c6c6f', 'hex') decodes hexadecimal pairs into the exact same 5 raw ASCII bytes in memory.

When converting an existing TypedArray (such as a Uint8Array or Int32Array) to a Buffer, Buffer.from(array.buffer, array.byteOffset, array.byteLength) creates a lightweight Buffer wrapper sharing the same underlying ArrayBuffer without copying any memory bytes. This zero-copy conversion makes interop with WebAssembly and WebGL buffers virtually instantaneous.

## Watch out

- Never pass untrusted user input directly as the first argument to `Buffer.from()` without verifying its type; if an unexpected number is passed to legacy constructors, it allocates memory rather than converting.
- Remember that `Buffer.from(str)` defaults to UTF-8 encoding.

## Remember

- Use `Buffer.from(data, encoding)` to convert strings, arrays, or ArrayBuffers into Buffers.
- Passing an array masks numbers to 8-bit unsigned integers (0–255).
- UTF-8 is the default encoding when converting strings.
