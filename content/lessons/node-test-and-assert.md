---
slug: node-test-and-assert
title: "Writing tests with node:test and node:assert"
topic: testing
kind: task
summary: "Organize unit tests with built-in node:test suites, check strict assertions with node:assert/strict, and run node --test."
goal: "Write and run automated test suites using Node.js's built-in node:test runner and node:assert/strict assertions."
requires: [creating-executable-cli-binaries]
aliases: [testing-with-node-test-runner, assertions-with-node-assert]
api: ["node:test", "node:assert/strict", "node --test"]
tags: [testing, node-test, assert, quality]
related: [test-mocking-and-timers, project-cafe-express-api]
---
## Why you need it

> **Key idea:** Node.js 24 ships a fast, built-in test runner (**`node:test`**) and strict assertions (**`node:assert/strict`**)—no extra framework needed for unit and API tests.

Whenever you adjust Corner Café's tax math or SQLite queries, manual `fetch()` checks take minutes and miss edge cases. Automated tests verify every rule in milliseconds every time you save or push code.

## Writing tests with `describe`, `it`, and `node:assert/strict`

> **Key idea:** Group tests with `describe()` and `it()`, assert exact values with `assert.equal()` or `assert.deepEqual()`, and require the **`node:`** prefix.

```javascript
// pricing.test.js
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

function calcTotal(cents, qty) {
  if (qty <= 0) throw new RangeError("qty must be positive");
  return cents * qty;
}

describe("Corner Cafe pricing", () => {
  let espressoCents;
  beforeEach(() => { espressoCents = 300; });

  it("multiplies integer cents accurately", () => {
    assert.equal(calcTotal(espressoCents, 2), 600);
  });

  it("rejects zero quantity", () => {
    assert.throws(() => calcTotal(espressoCents, 0), { name: "RangeError" });
  });
});
```

Run `node --test` from your project root and Node.js automatically discovers `*.test.js` (and `.test.ts`) files:

```text
▶ Corner Cafe pricing
  ✔ multiplies integer cents accurately (0.6471ms)
  ✔ rejects zero quantity (1.1598ms)
✔ Corner Cafe pricing (3.8978ms)
ℹ tests 2
ℹ suites 1
ℹ pass 2
ℹ fail 0
```

| Assertion (`node:assert/strict`) | Checks |
|---|---|
| `assert.equal(a, b)` | Strict `===` (`Object.is`) equality |
| `assert.deepEqual(objA, objB)` | Deep strict equality of objects and arrays |
| `assert.throws(fn, { name })` | Synchronous function throws matching error |
| `await assert.rejects(asyncFn, { message })` | Async function or Promise rejects cleanly |

> **You might think:** `import assert from "node:assert"` behaves identically to `"node:assert/strict"`.
>
> **Actually:** Default `"node:assert"` uses loose `==` in `equal()` (`"2" == 2` passes!), whereas `"node:assert/strict"` enforces strict `===` everywhere so type bugs never slip past tests.

## Try it

Save `pricing.test.js` and run it in watch mode while editing:

```bash
node --test --watch pricing.test.js
```

Change `600` to `599` temporarily to observe the failure diff, then restore `600`.

## Common mistakes

- **Importing `"test"` without `"node:"`:** `import { describe } from "test"` fails because `node:test` requires the `node:` prefix.
- **Using `assert.throws()` on an `async` function:** async functions return a rejected Promise instead of throwing synchronously; always `await assert.rejects(...)` for async code.
- **Forgetting `"node:assert/strict"`:** legacy `assert.equal(1, "1")` passes silently without strict mode.

## Recap

- Write test suites using `describe`, `it`, `beforeEach`, and `afterEach` from `node:test`, and run them with `node --test`.
- Always import `node:assert/strict` so `equal` and `deepEqual` check strict equality (`===`).
- Use `assert.throws()` for synchronous errors and `await assert.rejects()` for async functions.

**Next:** isolate side effects and fast-forward slow delays using `node:test` mocks and fake timers.
