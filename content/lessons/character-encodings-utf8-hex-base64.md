---
slug: character-encodings-utf8-hex-base64
title: "Character Encodings in Node"
topic: buffers-binary-data
kind: technique
summary: "Convert binary data between utf8, hex, base64, and latin1 encodings using Buffer read and write parameters."
tags: [buffer, encodings, utf8, hex, base64]
related: [buffer-alloc-vs-allocunsafe, buffer-from-strings-and-arrays, buffer-to-string-decoding]
---
> **In one line:** Character encodings translate human-readable characters into binary bytes and back.

## The idea

Computers only understand zeros and ones. An **encoding** defines a mathematical dictionary mapping characters to specific byte sequences.

Node natively supports several core character encodings:

| Encoding | Description | Example Output |
|---|---|---|
| **`utf8`** | Multibyte Unicode encoding; the standard for the modern web | `"Hello 🚀"` |
| **`hex`** | Encodes each byte as two hexadecimal characters (0-9, a-f) | `"48656c6c6f"` |
| **`base64`** | Encodes binary data into 64 ASCII characters for URLs/headers | `"SGVsbG8="` |
| **`latin1`** | One-byte-per-character ISO-8859-1 encoding | Fast raw byte translation |
| **`utf16le`** | Two-byte, little-endian Unicode encoding | Windows internal format |

> **Note:** Node does NOT support encodings like UTF-32 or Shift_JIS natively; for those, use libraries like `iconv-lite`.

## See it

Converting strings across multiple encodings using Buffers:

```javascript
// encodings-demo.js
const originalText = 'Secret Token 123';

// 1. Convert string to UTF-8 Buffer
const buf = Buffer.from(originalText, 'utf8');

// 2. Encode buffer to Hexadecimal
const hexRepresentation = buf.toString('hex');
console.log('Hex:', hexRepresentation);

// 3. Encode buffer to Base64 (useful for HTTP Authorization headers)
const base64Representation = buf.toString('base64');
console.log('Base64:', base64Representation);

// 4. Decode Base64 back to human-readable UTF-8
const decodedText = Buffer.from(base64Representation, 'base64').toString('utf8');
console.log('Decoded matches original:', decodedText === originalText); // true
```

## Go deeper

In **UTF-8**, ASCII characters (like `A` or `1`) consume exactly **1 byte**. However, common symbols and accented letters consume **2 bytes**, and emojis (like 🚀 or 🎉) consume **4 bytes**. This is why a string's length in characters does NOT match its byte size on disk.

Node natively supports standard character encodings: 'utf8' (variable 1–4 byte Unicode), 'utf16le' (little-endian 2-byte Unicode), 'latin1' (single-byte ISO-8859-1), 'base64' (binary encoded into 64 ASCII characters for safe web transmission), and 'hex' (two hexadecimal characters per byte). Using built-in Buffer conversions eliminates external encoding libraries when generating authentication tokens or processing binary API payloads.

When transmitting binary data across text-based protocols like JSON, email, or HTTP headers, Base64 encoding expands binary data size by approximately 33% because each set of 3 bytes is represented by 4 ASCII characters. Hexadecimal encoding expands data size by 100% (2 hex chars per byte). Choosing the appropriate encoding balances transport compatibility and network bandwidth.

## Watch out

- Using the wrong encoding when decoding a buffer produces corrupted garbled text (like ``, the Unicode replacement character).
- Hex decoding requires an even number of characters; passing an odd-length hex string truncates the final character.

## Remember

- Node natively supports `utf8`, `hex`, `base64`, `latin1`, and `utf16le`.
- UTF-8 is a variable-length encoding where characters occupy 1 to 4 bytes.
- Use `buf.toString(encoding)` to convert binary buffers into encoded strings.
