---
slug: util-promisify-bridge
title: "Bridging Callbacks with util.promisify"
topic: async-event-loop
kind: api
summary: "Convert legacy error-first callback APIs into native Promise-returning functions with node:util promisify."
tags: [promisify, util, callbacks, promises]
related: [error-first-callbacks, promises-and-async-await, unhandled-promise-rejections]
---
> **In one line:** util.promisify automatically wraps standard error-first callback functions into Promise-returning functions.

## The idea

Thousands of npm libraries and older Node standard library methods (such as `child_process.exec` or `crypto.scrypt`) were written using the classic `(err, result) => {}` callback convention.

Rewriting these functions into Promises by hand with `new Promise((resolve, reject) => ...)` is repetitive and prone to error.

To solve this, Node provides **`util.promisify()`** in the built-in **`node:util`** module. It inspects a function adhering to the standard `(arg1, arg2, ..., callback)` signature and returns a new function that returns a native Promise.

| Original API | Promisified Equivalent |
|---|---|
| `crypto.randomBytes(32, (err, buf) => ...)` | `const randomBytesAsync = promisify(crypto.randomBytes)` |
| `exec('ls -la', (err, stdout, stderr) => ...)` | `const execAsync = promisify(exec)` |
| `setTimeout(cb, delay)` | `import { setTimeout } from 'node:timers/promises'` |

## See it

Promisifying a legacy hashing function from `node:crypto`:

```javascript
// promisify-demo.js
import { promisify } from 'node:util';
import crypto from 'node:crypto';

// Convert callback API to Promise-returning function
const scryptAsync = promisify(crypto.scrypt);

async function hashPassword(password, salt) {
  // Now we can use standard await!
  const derivedKey = await scryptAsync(password, salt, 64);
  return derivedKey.toString('hex');
}

const hash = await hashPassword('super-secret-pass', 'random-salt-123');
console.log('Derived Password Hash:', hash);
```

## Go deeper

How does `promisify` know how to handle functions with custom return shapes? Node allows library authors to define a custom symbol: **`util.promisify.custom`**. When `util.promisify(fn)` is called, it checks if `fn[util.promisify.custom]` exists. If present, it returns that custom implementation. For example, `child_process.exec` uses this custom symbol to resolve a multi-value object: `{ stdout, stderr }`.

The util.promisify() helper inspects traditional Node callback functions following the error-first pattern (err, result). It wraps the callback in a native Promise, resolving when err is null and rejecting when err is truthy. In modern Node, most standard library modules (node:fs, node:dns, node:stream, node:crypto) provide native Promise-based subpaths directly (such as node:fs/promises and node:stream/promises), making manual promisification unnecessary for core APIs.

You can also define custom promisification behavior for non-standard functions using the util.promisify.custom Symbol. When util.promisify encounters a function with this symbol defined on it, it invokes the custom promise generator instead of default callback wrapping, providing full backward compatibility for legacy libraries with complex callback signatures.

## Watch out

- `util.promisify` only works on functions where the callback is the **last parameter** and expects `(err, value)`.
- Functions that do not follow the error-first signature (or pass multiple success arguments without a custom symbol) cannot be promisified directly.

## Remember

- `util.promisify` converts error-first callback APIs into Promise-returning functions.
- Promisified functions can be awaited cleanly with modern `async/await`.
- Check if the module already provides a native `/promises` entry point (like `node:fs/promises`) before promisifying.
