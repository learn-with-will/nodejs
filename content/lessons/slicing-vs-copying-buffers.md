---
slug: slicing-vs-copying-buffers
title: "Buffer Slicing vs Buffer Copying"
topic: buffers-binary-data
kind: pitfall
summary: "Buffer.subarray() and slice() share underlying memory; use Buffer.copy() or Uint8Array.prototype.slice() to clone independently."
tags: [buffer, subarray, copy, memory, pitfalls]
related: [buffer-alloc-vs-allocunsafe, combining-buffers-with-concat, buffer-to-string-decoding]
---
> **In one line:** Buffer.subarray() creates a view over shared memory, while Buffer.copy() clones bytes into independent memory.

## The idea

In JavaScript arrays, calling `array.slice()` creates a shallow, independent copy of the array elements.

In Node Buffers, **`buf.subarray()`** (and the legacy `buf.slice()`) behaves fundamentally differently:
- It does **NOT** allocate new memory.
- It returns a new `Buffer` object that points directly to the **exact same memory address** of the parent buffer.
- Mutating the sub-buffer **mutates the parent buffer**!

| Operation | Allocates New Memory? | Modifying slice affects parent? |
|---|---|---|
| **`buf.subarray(start, end)`** | **No** (Creates shared view) | **Yes! Mutates parent memory** |
| **`buf.copy(target, ...)`** | **No** (Copies into pre-allocated buffer) | **No** (Independent memory) |
| **`Uint8Array.prototype.slice.call(buf)`** | **Yes** (Clones full buffer) | **No** (Independent memory) |

```tree
Shared Memory Buffer View
  Parent Buffer (0x41 0x42 0x43 0x44)
    Sub Buffer View (0x41 0x42)
      mutates parent memory directly @red
  Independent Clone (Buffer.copy or Buffer.from)
    Cloned Buffer (isolated memory allocation) @green
```

## See it

Demonstrating shared memory mutation versus safe copying:

```javascript
// slice-copy-demo.js
// 1. Shared view mutation hazard
const original = Buffer.from('HELLO');
const view = original.subarray(0, 2);

view[0] = 0x58; // 'X' in ASCII
console.log('Original after sub-buffer mutation:', original.toString());
// Output: "XELLO" - The parent buffer was mutated!

// 2. Safe independent copy
const source = Buffer.from('WORLD');
const clone = Buffer.alloc(source.length);
source.copy(clone);

clone[0] = 0x58; // 'X'
console.log('Source stays intact:', source.toString()); // "WORLD"
console.log('Clone is independent:', clone.toString()); // "XORLD"
```

## Go deeper

Another danger of `subarray()` is **memory leak retention**. If you receive a 50 megabyte file buffer, call `smallSlice = bigBuf.subarray(0, 16)`, and retain `smallSlice` in a global cache, the V8 garbage collector cannot free the entire 50 megabyte parent buffer from memory!

A critical characteristic of Buffer.subarray() (formerly Buffer.slice()) is that it creates a new Buffer view sharing the same underlying memory allocation as the original buffer. Modifying bytes in the subarray mutates the original buffer! If you need an isolated, independent copy of binary data that can be safely modified without side effects, always use Buffer.from(buf) or allocate a new buffer and call buf.copy(dest).

Because Buffer.subarray() shares underlying memory, holding a small 10-byte slice of a 100-megabyte buffer prevents the entire 100-megabyte allocation from being garbage collected by V8. To avoid holding large allocations in RAM, always create an explicit copy using Buffer.from(slice) when you only need to retain a small fragment of a larger buffer.

## Watch out

- Never assume `buf.slice()` or `buf.subarray()` creates an independent copy; modifying one modifies the other.
- Use `Buffer.copy()` or `Buffer.from(buf.subarray(...))` when you need an isolated clone that allows the parent buffer to be garbage-collected.

## Remember

- `buf.subarray()` returns a view referencing the parent buffer's underlying memory.
- Mutating a subarray directly mutates the original parent buffer.
- Use `Buffer.copy()` when you need an isolated, independent memory allocation.
