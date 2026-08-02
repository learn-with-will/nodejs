---
id: lesson-15
slug: testing-with-node-test
title: "Testing with node:test"
level: advanced
order: 15
duration: 35
tags:
  - testing
  - node-test
  - assert
  - mocks
  - coverage
---

# Learning Objectives

By the end of this lesson you will be able to:

- Write tests with the built-in **`node:test`** runner and **`node:assert`** — no
  dependencies.
- Organize tests with `describe`/`it`, subtests, and lifecycle **hooks**.
- Test **asynchronous** code and assert that it throws or rejects.
- Create **mocks** with the built-in mocking API.
- Run tests and collect **coverage** from the command line.

# Why This Concept Exists

Tests catch regressions, document behavior, and let you refactor with confidence. For
years Node projects needed a third-party runner (Mocha, Jest, Vitest). Since **Node 20**,
Node ships a **stable built-in test runner**, `node:test`, plus the long-standing
`node:assert` — so you can write and run a real test suite with **zero dependencies** and a
single command: `node --test`.

# Concept Explanation

## A first test

```javascript
// math.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { add } from './math.js';

test('add sums two numbers', () => {
  assert.strictEqual(add(2, 3), 5);
});
```

Run it:

```bash
node --test          # runs all test files it discovers
node --test math.test.js
```

`node --test` automatically finds files named like `*.test.js`, files in a `test/`
directory, and similar patterns.

## Assertions with `node:assert`

Import the **strict** variant so equality is `===`-based:

```javascript
import assert from 'node:assert/strict';

assert.strictEqual(actual, expected);          // ===
assert.deepStrictEqual({ a: 1 }, { a: 1 });    // deep structural equality
assert.ok(value);                              // truthy
assert.match('node@24', /node@\d+/);           // string matches regex
assert.throws(() => JSON.parse('{'), SyntaxError); // sync throws
await assert.rejects(loadMissing(), /not found/);  // async rejects
```

## Structuring tests: `describe`, `it`, subtests, hooks

Group related tests and share setup/teardown with hooks:

```javascript
import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

describe('ShoppingCart', () => {
  let cart;
  beforeEach(() => { cart = new ShoppingCart(); });

  it('starts empty', () => {
    assert.strictEqual(cart.total(), 0);
  });

  it('adds items', () => {
    cart.add({ price: 10 });
    assert.strictEqual(cart.total(), 10);
  });
});
```

Hooks: **`before`/`after`** run once around the group; **`beforeEach`/`afterEach`** run
around each test. You can also nest tests as **subtests** using the test context `t`:

```javascript
test('parent', async (t) => {
  await t.test('subtest A', () => { /* ... */ });
  await t.test('subtest B', () => { /* ... */ });
});
```

## Async tests

Return a Promise or use an `async` function — the test passes if it resolves and fails if
it rejects:

```javascript
test('fetches a user', async () => {
  const user = await getUser(1);
  assert.strictEqual(user.id, 1);
});
```

## Mocking

The runner includes a mocking API via the test context (`t.mock`):

```javascript
test('calls the logger once', (t) => {
  const logger = { log: t.mock.fn() };
  doWork(logger);
  assert.strictEqual(logger.log.mock.calls.length, 1);
});
```

`t.mock.fn()` creates a spy; `t.mock.method(obj, 'name')` replaces and records a method;
`t.mock.timers` lets you control time. Mocks are automatically restored after the test.

## Filtering and coverage

```bash
node --test --test-name-pattern="adds"   # run tests whose name matches
node --test --watch                       # re-run on file changes
node --test --experimental-test-coverage  # print a coverage report
```

Use `test.only` (with `--test-only`) to focus, `test.skip` to skip, and `test.todo` to
mark unfinished tests.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`node:test`** | The built-in test runner (stable since Node 20). |
| **`node:assert`** | The built-in assertion library; use the `/strict` variant. |
| **subtest** | A test nested inside another via the test context `t`. |
| **hook** | `before`/`after`/`beforeEach`/`afterEach` setup and teardown functions. |
| **mock / spy** | A stand-in that records calls, created with `t.mock.fn()`. |
| **coverage** | A report of which lines/branches your tests exercised. |

# Common Mistakes

- **Using `assert` (loose) instead of `assert/strict`**, allowing `==` surprises.
- **Forgetting `await`** on `assert.rejects` / async subtests, so failures slip through.
- **Not returning/awaiting async work**, letting a test "pass" before it finishes.
- **Leaving `test.only`** in the suite, silently skipping everything else.
- **Sharing mutable state between tests** instead of resetting it in `beforeEach`.

# Best Practices

- **Prefer the built-in runner** for new projects — no dependency, fast, standard.
- **Import `node:assert/strict`** so equality is strict by default.
- **Reset state in `beforeEach`** to keep tests independent.
- **Test the async path** with `async` tests and `assert.rejects`.
- **Measure coverage** in CI and keep critical paths covered — without chasing 100%.

# Summary

- Node ships a **stable built-in test runner** (`node:test`) and assertions
  (`node:assert`) — run with **`node --test`**.
- Use `describe`/`it`, **subtests**, and **hooks** to structure suites.
- Test async code with `async` functions and `assert.rejects`/`assert.throws`.
- Create **mocks** with `t.mock.fn()`; they auto-restore.
- Filter with `--test-name-pattern`, re-run with `--watch`, and collect **coverage**.

# Flash Cards

- **Q:** How do you run the built-in test runner? **A:** `node --test` (it auto-discovers `*.test.js`, `test/` files, etc.).
- **Q:** Which assert import gives strict, `===`-based equality? **A:** `node:assert/strict`.
- **Q:** How do you assert that an async function rejects? **A:** `await assert.rejects(promiseOrFn, /pattern/)`.
- **Q:** How do you create a spy/mock function in a test? **A:** `t.mock.fn()` from the test context (also `t.mock.method`).
- **Q:** Which flag prints a coverage report? **A:** `node --test --experimental-test-coverage`.

# Exercises

1. **Easy.** Write `math.js` with an `add` function and `math.test.js` that asserts a few
   sums with `node:assert/strict`. Run it with `node --test`.
2. **Medium.** Use `describe`/`it` with a `beforeEach` hook to test a small `Stack` class
   (push, pop, size). Add a test that `assert.throws` when popping an empty stack.
3. **Challenging.** Test a function that takes a logger dependency: use `t.mock.fn()` to
   verify it's called with the right arguments. Then run the suite with
   `--experimental-test-coverage` and interpret the report.

# Further Reading

- Node.js API — Test runner (`node:test`): https://nodejs.org/api/test.html
- Node.js API — Assert (`node:assert`): https://nodejs.org/api/assert.html
- Node.js API — Mocking with the test runner: https://nodejs.org/api/test.html#mocking
- Node.js Learn — Testing: https://nodejs.org/en/learn/test-runner/introduction
