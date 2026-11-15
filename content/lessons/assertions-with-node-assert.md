---
slug: assertions-with-node-assert
title: "Assertions with node:assert/strict"
topic: testing-tooling-production
kind: api
summary: "Validate test expectations using strictEqual, deepStrictEqual, throws, and rejects from the strict assert module."
tags: [assert, testing, assertions, strict]
related: [testing-with-node-test-runner, test-mocking-and-timers, debugging-with-node-inspector]
---
> **In one line:** node:assert/strict validates that test values match expected results using strict type and structural equality.

## The idea

A test runner executes test functions, but **assertions** are what verify correctness. If an assertion passes, execution proceeds normally; if an assertion fails, it throws an **`AssertionError`** that marks the test as failed.

Node includes the built-in **`node:assert`** module. In modern applications, always import from the **`node:assert/strict`** subpath:
- Legacy `node:assert` used loose equality (`==`), where `assert.equal('1', 1)` passed!
- **`node:assert/strict`** enforces strict equality (`===`), catching unexpected type coercions.

| Assertion Method | What it checks | Example |
|---|---|---|
| `assert.equal(a, b)` | Strict primitive equality (`===`) | `assert.equal(total, 42)` |
| `assert.deepEqual(a, b)` | Deep structural object & array comparison | `assert.deepEqual(res, { id: 1 })` |
| `assert.throws(fn, re/err)` | Asserts synchronous function throws error | `assert.throws(() => parse(bad), SyntaxError)` |
| `assert.rejects(promise)` | Asserts asynchronous Promise rejects | `await assert.rejects(loadMissing())` |

## See it

Validating objects, values, and errors with strict assertions:

```javascript
// assert-demo.js
import assert from 'node:assert/strict';

// 1. Primitive strict equality
assert.equal(10 + 2, 12);
// assert.equal('12', 12); // FAILS in strict mode! (string !== number)

// 2. Deep object equality
const user1 = { id: 1, roles: ['admin', 'editor'] };
const user2 = { id: 1, roles: ['admin', 'editor'] };
assert.deepEqual(user1, user2); // PASSES: structural match

// 3. Testing synchronous exceptions
assert.throws(
  () => { JSON.parse('{ bad json }'); },
  SyntaxError
);

// 4. Testing asynchronous Promise rejections
await assert.rejects(
  async () => { throw new Error('Network timeout'); },
  { message: 'Network timeout' }
);

console.log('All assertions passed strictly!');
```

## Go deeper

When `assert.deepEqual()` fails, Node prints a colored visual **diff** showing exactly which keys or array indices mismatched:
```text
+ actual - expected
  {
    id: 1,
-   name: 'Bob'
+   name: 'Alice'
  }
```
This diff eliminates guesswork when inspecting large nested API responses.

## Watch out

- Never use legacy `import assert from 'node:assert'`; always use `node:assert/strict` to avoid loose coercion bugs.
- Remember to `await` `assert.rejects()` when testing asynchronous functions.

## Remember

- Import assertions from `node:assert/strict` for strict (`===`) comparison behavior.
- Use `assert.deepEqual()` to compare nested objects and arrays by value.
- Use `assert.throws()` for synchronous errors and `await assert.rejects()` for async errors.
