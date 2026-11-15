---
slug: concurrent-promises-all-settled
title: "Concurrent Tasks with Promise.allSettled"
topic: async-event-loop
kind: technique
summary: "Coordinate parallel async tasks safely using Promise.all, Promise.allSettled, and Promise.race to avoid fail-fast surprises."
tags: [promises, concurrency, allsettled, async]
related: [promises-and-async-await, unhandled-promise-rejections, util-promisify-bridge]
---
> **In one line:** Promise.all executes operations concurrently with fail-fast behavior, while Promise.allSettled guarantees all tasks finish regardless of failures.

## The idea

When an application needs to fetch data from multiple independent services (e.g. fetching a user profile, recent orders, and notification count), awaiting them sequentially wastes time:

```text
Sequential: [Task A: 200ms] -> [Task B: 300ms] -> [Task C: 150ms] = 650ms total
Concurrent: [Task A (200ms) / Task B (300ms) / Task C (150ms)]   = 300ms total
```

JavaScript provides multiple combinator methods for running Promises concurrently:

| Combinator | Settles When... | Rejection Behavior | Ideal Use Case |
|---|---|---|---|
| **`Promise.all`** | All promises fulfill OR first promise rejects | **Fail-fast**: rejects immediately on first error | Dependent tasks where all data is mandatory |
| **`Promise.allSettled`** | ALL promises settle (fulfill or reject) | **Never rejects**: returns array of `{ status, value/reason }` | Batch jobs, independent status checks |
| **`Promise.race`** | First promise settles (fulfill or reject) | Adopts state of the fastest promise | Implementing request timeouts |

## See it

Using `Promise.allSettled` to query multiple services without failing if one is down:

```javascript
// allsettled-demo.js
async function fetchService(name, shouldFail = false) {
  if (shouldFail) throw new Error(`${name} service unreachable`);
  return { service: name, status: 'healthy' };
}

const results = await Promise.allSettled([
  fetchService('Auth'),
  fetchService('Payments', true), // This one fails!
  fetchService('Notifications'),
]);

for (const result of results) {
  if (result.status === 'fulfilled') {
    console.log('SUCCESS:', result.value.service);
  } else {
    console.error('FAILED:', result.reason.message);
  }
}
```

Running this script inspects every result without throwing an uncaught exception:

```text
SUCCESS: Auth
FAILED: Payments service unreachable
SUCCESS: Notifications
```

## Go deeper

In `Promise.all([p1, p2, p3])`, if `p2` rejects after 10ms, the returned Promise rejects immediately. However, **`p1` and `p3` continue running in the background** to completion! In JavaScript, Promises cannot be cancelled by default; use **`AbortController`** to abort ongoing network or file operations when a peer fails.

## Watch out

- Never use `Promise.all` if one non-critical failure should not abort the entire batch; use `Promise.allSettled`.
- Launching thousands of Promises concurrently in `Promise.all` can exhaust database connection pools; use a concurrency limiter (like `p-limit`).

## Remember

- `Promise.all` runs tasks concurrently and rejects immediately if any promise fails (fail-fast).
- `Promise.allSettled` waits for all promises to finish and returns their individual statuses.
- Use `Promise.race` with a timer promise to implement request timeout cutoffs.
