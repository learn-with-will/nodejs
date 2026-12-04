---
slug: test-mocking-and-timers
title: "Mocking, fake timers and HTTP testing"
topic: testing
kind: task
summary: "Spy on calls with t.mock.fn(), fast-forward delays using t.mock.timers, and test live HTTP servers on ephemeral ports."
goal: "Isolate unit tests with t.mock.fn() and t.mock.timers, and run fast HTTP integration tests on port 0."
requires: [node-test-and-assert]
aliases: []
api: ["t.mock.fn()", "t.mock.timers", "listen(0)"]
tags: [testing, mocking, timers, http]
related: [node-test-and-assert, project-cafe-http-api]
---
## Why you need it

> **Key idea:** Built-in **`t.mock`** lets you spy on helper calls and jump past multi-second timers instantly—keeping test suites fast and deterministic.

Suppose Corner Café sends a receipt notification 5 seconds after an order finishes, or calls an external payment gateway. Waiting 5 real seconds per test slows CI down, and hitting real payment APIs during unit tests causes flaky failures.

`node:test` includes both function mocking (`t.mock.fn()`) and fake timers (`t.mock.timers`) right on the test context `t`.

> **Mock:** a test double that replaces or wraps a real function or timer so tests run fast and record exact call arguments.

## Spying on functions and fast-forwarding timers

> **Key idea:** Enable **`t.mock.timers.enable({ apis: ["setTimeout"] })`** and call **`t.mock.timers.tick(ms)`** to advance virtual time synchronously.

```javascript
// timers.test.js
import { it } from "node:test";
import assert from "node:assert/strict";

it("supports mock functions and fake timers", async (t) => {
  const notify = t.mock.fn(() => "sent");
  t.mock.timers.enable({ apis: ["setTimeout"] });

  let ready = false;
  setTimeout(() => {
    ready = true;
    notify("Order #1");
  }, 5000);

  assert.equal(ready, false);
  t.mock.timers.tick(5000);
  assert.equal(ready, true);
  assert.equal(notify.mock.callCount(), 1);
  assert.deepEqual(notify.mock.calls[0].arguments, ["Order #1"]);
});
```

Notice the 5,000 ms timer test completes in **under 1 millisecond**! You can also pass `t.mock.method(obj, "methodName", replacement)` to stub an object's method for one test; mocks created on `t.mock` automatically reset after the test finishes.

## Testing HTTP servers on ephemeral port `0`

> **You might think:** HTTP integration tests must hardcode port `3000` in every test file.
>
> **Actually:** Calling `server.listen(0, "127.0.0.1")` lets the OS assign any free port so parallel test files never collide with `EADDRINUSE`.

Combine `listen(0)` with `after(() => server.close())` and built-in `fetch()` using `server.address().port` for reliable, isolated API tests.

## Try it

Save `timers.test.js` and run it with `node --test`:

```bash
node --test timers.test.js
```

Verify the 5-second timeout passes in milliseconds with `pass 1`.

## Common mistakes

- **Using the global `mock` object instead of `t.mock` without resetting:** mocks attached via per-test `t.mock` clean up automatically when that `it()` finishes.
- **Forgetting to close an HTTP test server in `after()`:** an open `http.Server` keeps `node --test` hanging after all assertions pass.
- **Hardcoding port `3000` in tests:** parallel test workers fail randomly with `EADDRINUSE`.

## Recap

- Create spies and stubs with `t.mock.fn()` and `t.mock.method()`, inspecting `.mock.callCount()` and `.mock.calls`.
- Fast-forward `setTimeout`, `setInterval`, or `Date` deterministically with `t.mock.timers.enable()` and `.tick(ms)`.
- Test HTTP APIs by binding to ephemeral port `0` (`listen(0)`) and closing the server in an `after()` hook.

**You have finished Track 2 (Building real backends)!** Next, Track 3 begins with Chapter 15: offloading heavy CPU work to **Worker Threads** and shared memory.
