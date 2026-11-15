---
slug: promises-and-async-await
title: "Promises and async/await in Node"
topic: async-event-loop
kind: technique
summary: "Write clean, sequential-looking asynchronous code using Promises and async/await with robust try/catch error handling."
tags: [promises, async-await, control-flow, es6]
related: [error-first-callbacks, util-promisify-bridge, concurrent-promises-all-settled]
---
> **In one line:** Promises and async/await let you write non-blocking asynchronous operations using clean, sequential try/catch control flow.

## The idea

A **Promise** is a JavaScript object representing the eventual completion (or failure) of an asynchronous operation and its resulting value. A Promise exists in one of three states:
- **Pending**: Initial state; operation is ongoing.
- **Fulfilled**: Operation completed successfully (`resolve(value)`).
- **Rejected**: Operation failed with an error (`reject(error)`).

The **`async/await`** syntax (introduced in ES2017) is syntactic sugar built on top of native Promises:
- Placing `async` in front of a function ensures it always returns a Promise.
- The `await` keyword pauses function execution until the Promise settles, unwrapping its fulfilled value or throwing an exception if rejected.

| Feature | Error-First Callbacks | Promises & async/await |
|---|---|---|
| **Control Flow** | Nested indentation pyramids | Clean linear top-to-bottom lines |
| **Error Handling** | Manual `if (err)` checks in every step | Standard `try / catch` blocks |
| **Composition** | Difficult; requires third-party libraries | Native (`Promise.all`, `Promise.race`) |

## See it

Linear asynchronous code with `try/catch` error handling:

```javascript
// async-await-demo.js
import { readFile, writeFile } from 'node:fs/promises';

async function copyAndUpperCase(sourcePath, destPath) {
  try {
    // Await pauses this function without blocking the main event loop
    const content = await readFile(sourcePath, 'utf8');
    const transformed = content.toUpperCase();
    await writeFile(destPath, transformed, 'utf8');
    console.log('File successfully transformed and saved.');
  } catch (error) {
    console.error('File operation failed:', error.message);
    throw error; // Re-throw to caller
  }
}

await copyAndUpperCase('./input.txt', './output.txt');
```

## Go deeper

When an `await` expression executes, the JavaScript engine suspends the execution context of that specific `async` function and yields control back to the event loop. The single thread is completely free to handle other requests, process timers, and accept new socket connections. When the awaited Promise settles, the remaining lines of the async function are queued as a microtask.

Behind the scenes, async functions always return a Promise, even if the return statement returns a primitive value. When an await expression executes, the JavaScript engine suspends the execution of the async function, schedules the remainder of the function on the microtask queue, and yields control back to the event loop. This non-blocking suspension ensures that other events, timers, and I/O callbacks can run freely on the main thread while the awaited asynchronous operation completes.

## Watch out

- Forgetting the `await` keyword causes the function to proceed with an unresolved Promise object instead of the actual data.
- Running independent async operations with sequential `await` calls causes unnecessary slowdowns; run independent tasks in parallel with `Promise.all`.

## Remember

- An `async` function always returns a Promise.
- `await` pauses execution within the function until the Promise settles, unwrapping values or throwing errors.
- Wrap `await` calls in standard `try/catch` blocks for clean error propagation.
