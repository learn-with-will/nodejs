---
slug: concurrent-promises-and-errors
title: "Concurrent promises, timeouts and rejections"
topic: async-fundamentals
kind: task
summary: "Run async tasks in parallel with Promise.all and Promise.allSettled, add timeouts with AbortSignal, and prevent unhandled rejections."
goal: "Choose between Promise.all and Promise.allSettled for parallel tasks and prevent unhandled promise rejections."
requires: [async-and-promises]
aliases: [concurrent-promises-all-settled, unhandled-promise-rejections]
api: ["Promise.all", "Promise.allSettled", "AbortSignal.timeout"]
tags: [promises, concurrency, errors, timeout]
related: [async-and-promises, http-client-fetch]
---
## Why you need it

> **Key idea:** Running independent async tasks **sequentially** wastes time; run them **concurrently** and decide whether one failure should cancel the batch.

Suppose Corner Café checks bean stock from two suppliers, each taking 100 ms. Calling `await` twice in a row takes 200 ms. Running both at the same time takes 100 ms.

At the same time, leaving even one rejected Promise unhandled crashes Node.js 24 with exit code `1`.

## `Promise.all()` vs. `Promise.allSettled()`

> **Key idea:** **`Promise.all()`** fails fast on the first error, while **`Promise.allSettled()`** waits for every task and reports each outcome.

| Combinator | Resolves when | Rejects when | Best for |
|---|---|---|---|
| `Promise.all(list)` | Every promise fulfills | **Any** promise rejects (fast fail) | Dependent steps where one error aborts all |
| `Promise.allSettled(list)` | Every promise settles | Never rejects | Dashboards or batch syncs needing partial results |
| `Promise.race(list)` | First promise settles | First settled promise rejects | Racing work against a deadline |

```javascript
// settled-demo.js
import { setTimeout as delay } from "node:timers/promises";

async function fetchSupplier(name, ms, shouldFail = false) {
  await delay(ms);
  if (shouldFail) throw new Error(`${name} offline`);
  return { supplier: name, beansKg: 10 };
}

const results = await Promise.allSettled([
  fetchSupplier("Roastery A", 10),
  fetchSupplier("Roastery B", 15, true),
]);

for (const res of results) {
  if (res.status === "fulfilled") console.log("OK:", res.value.supplier);
  else console.log("ERR:", res.reason.message);
}
```

**Result:**

```text
OK: Roastery A
ERR: Roastery B offline
```

## Timeouts with `AbortSignal.timeout()`

Many modern Node.js async APIs (`setTimeout` from `node:timers/promises`, `watch`, `fetch`) accept a `signal`. Passing `AbortSignal.timeout(ms)` cancels slow work automatically when a deadline expires.

## Preventing unhandled promise rejections

> **Key idea:** Every Promise you create needs a **`.catch()`** handler or an **`await`** inside a `try / catch`.

> **You might think:** Forgetting to catch a background Promise only prints a harmless console warning.
>
> **Actually:** Modern Node.js terminates the process with exit code `1` on an unhandled Promise rejection so silent failures do not corrupt state.

```javascript
// unhandled-fail.js
Promise.reject(new Error("Dropped supplier update"));
```

**Result (exits with code `1`):**

```text
Error: Dropped supplier update
```

You can attach a last-resort `process.on("unhandledRejection", ...)` hook to flush critical logs before shutting down, yet the real fix is always awaiting or returning every Promise.

## Try it

Run `settled-demo.js` in your terminal and switch `Promise.allSettled` to `Promise.all` inside a `try / catch` block:

```bash
node settled-demo.js
```

Notice how `Promise.all` discards Roastery A's result and jumps straight to `catch` when Roastery B fails.

## Common mistakes

- **Awaiting independent calls inside a `for` loop:** sequential `await` turns parallel I/O into slow serial waiting; batch with `Promise.all` or `Promise.allSettled`.
- **Creating a fire-and-forget Promise without `.catch()`:** any rejection crashes the Node.js process immediately.
- **Using `Promise.all` when partial success is valuable:** one failing supplier endpoint hides all healthy responses.

## Recap

- Run independent async operations concurrently with `Promise.all()` (fail-fast) or `Promise.allSettled()` (collect all outcomes).
- Pass `AbortSignal.timeout(ms)` to cancel slow async operations cleanly.
- Always `await` or attach `.catch()` to every Promise so unhandled rejections never crash your server.

**Next:** put async Node.js to work building real HTTP servers and calling external APIs in Chapter 6.
