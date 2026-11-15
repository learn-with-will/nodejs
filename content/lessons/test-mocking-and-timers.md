---
slug: test-mocking-and-timers
title: "Mocking Functions and Timers"
topic: testing-tooling-production
kind: technique
summary: "Spy on functions, stub return values, and fast-forward system clocks using built-in t.mock and mock.timers."
tags: [testing, mocking, spies, timers, stubs]
related: [testing-with-node-test-runner, assertions-with-node-assert, debugging-with-node-inspector]
---
> **In one line:** The node:test mock module provides native function spies, return-value stubs, and simulated timer clocks.

## The idea

When writing unit tests for a specific component, you must isolate it from external side effects (like sending real emails, querying external payment gateways, or waiting 10 minutes for a timer to elapse).

Modern `node:test` includes a built-in **`mock`** utility:
1. **Function Mocks (Spies & Stubs)**: Wrap or replace functions, track how many times they were invoked, inspect the arguments passed, and control return values.
2. **Timer Mocks (Clock Manipulation)**: Fast-forward `setTimeout` and `setInterval` timers instantaneously without waiting real wall-clock seconds.

| Mocking Capability | Method | What it does |
|---|---|---|
| Function Spy | `t.mock.fn(impl)` | Tracks invocation count and argument lists |
| Method Stub | `t.mock.method(obj, 'method', impl)` | Replaces an object method temporarily |
| Fake Timers | `t.mock.timers.enable()` | Takes control of system clocks |
| Advance Clock | `t.mock.timers.tick(ms)` | Fast-forwards timers by `ms` milliseconds |

## See it

Mocking an external service method and fast-forwarding timers:

```javascript
// mock.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('spies and fake timers', (t) => {
  const spy = t.mock.fn((x) => x * 2);
  assert.equal(spy(21), 42);
  assert.equal(spy.mock.callCount(), 1);

  t.mock.timers.enable({ apis: ['setTimeout'] });
  let fired = false;
  setTimeout(() => { fired = true; }, 5000);
  assert.equal(fired, false);
  t.mock.timers.tick(5000);
  assert.equal(fired, true);
});
```

## Go deeper

Because mocks are created through the test context object (`t.mock`), Node automatically restores all mocked methods and resets timer clocks when the test finishes executing. This prevents state contamination and cross-test interference without writing manual cleanup code.

The native node:test mock module provides enterprise-grade test doubles. Calling t.mock.fn() creates function spies that record call counts and argument histories, while t.mock.method() stubs methods on existing objects. With fake timers (t.mock.timers.enable()), long timeouts and intervals can be fast-forwarded instantly, running complex time-dependent tests in milliseconds.

Mocking timers with t.mock.timers enables deterministic unit testing for polling loops, session timeouts, and token refresh intervals. Because time fast-forwards synchronously, tests that would normally require waiting 30 seconds or 5 minutes execute in under 2 milliseconds, maintaining blazingly fast CI test suites.

## Watch out

- Always pass the test context `t` when using mocks (`t.mock.fn`) so automatic post-test cleanup works reliably.
- Remember to specify `apis: ['setTimeout']` when enabling fake timers so other system intervals remain unaffected.

## Remember

- `t.mock.fn()` creates spies that record call counts and argument histories.
- `t.mock.method()` replaces object methods during test execution.
- `t.mock.timers.tick(ms)` fast-forwards asynchronous timers instantly.
