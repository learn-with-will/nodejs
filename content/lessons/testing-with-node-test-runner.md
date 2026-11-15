---
slug: testing-with-node-test-runner
title: "The Built-In node:test Runner"
topic: testing-tooling-production
kind: tool
summary: "Write and execute unit tests natively with node --test using test(), describe(), it(), and lifecycle hooks without external dependencies."
tags: [testing, node-test, test-runner, unit-tests]
related: [assertions-with-node-assert, test-mocking-and-timers, debugging-with-node-inspector]
---
> **In one line:** Node.js includes a native, fast test runner in node:test, eliminating the need for Jest, Mocha, or Vitest for basic suites.

## The idea

For over a decade, testing in Node required third-party frameworks like Mocha, Jest, or Vitest.

Introduced in Node 18 and fully stable in modern LTS releases, the **`node:test`** module provides a native, zero-dependency test runner. It supports:
- BDD-style `describe()` and `it()` suites, or standard `test()` blocks.
- Synchronous and asynchronous tests (Promise-returning functions).
- Lifecycle hooks: `before()`, `after()`, `beforeEach()`, `afterEach()`.
- Test discovery: running `node --test` automatically finds `*.test.js` and `*.spec.js` files.

| Feature | Syntax in `node:test` |
|---|---|
| Single test block | `test('description', async (t) => { ... })` |
| BDD suite grouping | `describe('Suite', () => { it('spec', () => { ... }) })` |
| Lifecycle hook | `before(() => { setupDatabase(); })` |
| Filtering tests | `node --test --test-name-pattern="auth"` |

## See it

Authoring a unit test suite using `node:test` and `node:assert/strict`:

```javascript
// math.test.js
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

function calculateTax(subtotal, rate) {
  if (subtotal < 0) throw new RangeError('Subtotal must be positive');
  return subtotal * rate;
}

describe('Tax Suite', () => {
  it('calculates tax correctly', () => {
    assert.equal(calculateTax(100, 0.08), 8);
  });
  it('throws for negative values', () => {
    assert.throws(() => calculateTax(-50, 0.08), {
      name: 'RangeError',
    });
  });
});
```

Run the test suite directly from your terminal:

```bash
node --test math.test.js
# Output:
# ▶ Tax Calculation Suite
#   Initialising tax rates database...
#   ✔ calculates standard tax correctly (1.2ms)
#   ✔ throws RangeError for negative values (0.4ms)
# ℹ tests 2
# ℹ suites 1
# ℹ pass 2
# ℹ fail 0
```

## Go deeper

The test runner can output results in standard **TAP (Test Anything Protocol)** format or as **spec** output. Furthermore, modern Node includes native code coverage reporting:
```bash
node --test --experimental-test-coverage
```
This outputs complete line, function, and branch coverage tables without requiring tools like Istanbul or NYC.

## Watch out

- Remember to return a Promise or use `async (t) => ...` when testing asynchronous functions; synchronous test blocks finish as soon as the function returns.
- Always import assertions from `node:assert/strict` to enforce strict type equality.

## Remember

- Run native test suites anytime using the CLI command `node --test`.
- `node:test` supports both `test()` and BDD `describe()` / `it()` hierarchies.
- Generate coverage reports natively using `--experimental-test-coverage`.
