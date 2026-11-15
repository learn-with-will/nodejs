---
slug: unhandled-promise-rejections
title: "Unhandled Promise Rejections"
topic: async-event-loop
kind: pitfall
summary: "Learn how unhandled rejected promises crash modern Node processes and how to guard async chains."
tags: [promises, errors, rejections, debugging]
related: [promises-and-async-await, concurrent-promises-all-settled, error-first-callbacks]
---
> **In one line:** In modern Node.js, an unhandled rejected Promise terminates the process with exit code 1.

## The idea

When a Promise rejects, the runtime expects your code to handle that failure using a `.catch()` handler or a `try/catch` block around an `await` expression.

In early Node versions, an unhandled rejection only printed a warning (`UnhandledPromiseRejectionWarning`). This allowed failed background operations to be silently ignored, leaving applications in unpredictable, corrupted states.

Starting in **Node.js 15+**, the default behavior changed to **`throw`**:
- Any unhandled Promise rejection is treated as a fatal unhandled exception.
- Node logs the stack trace and immediately terminates the process with **exit code 1**.

```tree
Unhandled Rejection Lifeline
  Promise Rejects
    Is .catch() or try/catch attached?
      [Yes] Handled gracefully | process continues @green
      [No] process.emit('unhandledRejection') | default mode: throw @amber
        [Process Crash] Process exits with code 1 @red
```

## See it

Compare unhandled and properly handled asynchronous promises:

```javascript
// rejections-demo.js
function riskyAsyncOperation() {
  return Promise.reject(new Error('Database connection failed!'));
}

// DANGEROUS: Unhandled rejection crashes the server in Node 15+
// riskyAsyncOperation();

// SAFE: Catching rejections with try/catch
async function runSafe() {
  try {
    await riskyAsyncOperation();
  } catch (error) {
    console.error('Gracefully caught promise failure:', error.message);
  }
}

await runSafe();
```

## Go deeper

You can monitor unhandled rejections globally using the `unhandledRejection` process event:

```javascript
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection detected at:', promise, 'reason:', reason);
  // Log to external monitoring service (e.g. Sentry, Datadog)
  process.exit(1); // Standard best practice: crash and restart cleanly
});
```

While you *can* choose not to exit in this handler, doing so is heavily discouraged in production because an unhandled error means your application state is no longer trustworthy.

In early Node releases, unhandled promise rejections only logged a deprecation warning. Since Node 15, unhandled rejections terminate the process with a non-zero exit code (default mode: --unhandled-rejections=throw). This fail-fast behavior prevents applications from continuing to run in an indeterminate or corrupted state after a critical background operation fails. Always attach catch() handlers to background promises or monitor the unhandledRejection event for telemetry logging.

## Watch out

- Calling an `async` function without `await` (or without chaining `.catch()`) creates an unhandled rejection if that function throws.
- Setting `--unhandled-rejections=warn` masks bugs and allows memory leaks to persist in production.

## Remember

- Modern Node crashes by default on unhandled Promise rejections.
- Always attach `.catch()` or use `try/catch` when executing Promise-returning functions.
- Monitor unhandled rejections globally with `process.on('unhandledRejection', ...)`.
