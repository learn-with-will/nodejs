---
slug: error-first-callbacks
title: "Error-First Callback Convention"
topic: async-event-loop
kind: pattern
summary: "Understand Node's foundational error-first callback pattern (err, result) and why errors must be checked before values."
tags: [callbacks, async, error-first, patterns]
related: [promises-and-async-await, util-promisify-bridge, event-loop-phases-overview]
---
> **In one line:** In Node callback conventions, the first parameter is reserved for an Error object, and subsequent parameters contain successful results.

## The idea

Before Promises were integrated into JavaScript, Node established a universal contract for asynchronous functions: the **error-first callback** (sometimes called the "Node callback" or "errback").

The contract specifies two strict rules:
1. **The error parameter comes first**: The first argument passed to the callback is reserved for an `Error` object. If the operation succeeded, this parameter is `null` or `undefined`.
2. **Result parameters follow**: If the operation succeeded, subsequent parameters contain the returned data. If an error occurred, result parameters are omitted or `undefined`.

| Operation State | `err` Argument | `result` Argument | Callback Check |
|---|---|---|---|
| **Success** | `null` | `"File contents..."` | `if (err) return; process(result);` |
| **Failure** | `[Error: ENOENT]` | `undefined` | `if (err) handle(err);` |

> **Note:** Forgetting to return after handling an error (`if (err) return callback(err);`) is a classic bug that leads to "double callback" execution.

## See it

Authoring and consuming an error-first callback function:

```javascript
// callback-pattern.js
function parseUserJson(rawJson, callback) {
  // Simulate asynchronous parsing delay
  setTimeout(() => {
    try {
      const parsed = JSON.parse(rawJson);
      // Success: pass null for error, followed by data
      callback(null, parsed);
    } catch (error) {
      // Failure: pass Error object as first parameter
      callback(error);
    }
  }, 50);
}

// Consuming the error-first callback
parseUserJson('{"name": "Alice"}', (err, user) => {
  if (err) {
    console.error('Parsing failed:', err.message);
    return; // Stop execution!
  }
  console.log('Successfully parsed user:', user.name);
});
```

## Go deeper

Nesting multiple error-first callbacks inside each other produces **callback hell** (the pyramid of doom):
```javascript
readUser(id, (err, user) => {
  if (err) return handle(err);
  getOrders(user, (err, orders) => {
    if (err) return handle(err);
    getInvoice(orders[0], (err, invoice) => { ... });
  });
});
```
This readability and error-propagation challenge directly motivated the adoption of Promises and async/await in modern Node.

## Watch out

- Never throw an error inside an asynchronous callback; the calling function has already returned, so the exception becomes uncaught and crashes the process.
- Always check `if (err)` before accessing result variables to avoid accessing properties on `undefined`.

## Remember

- The first parameter of a Node callback is always reserved for an `Error` object.
- Always use `return callback(err)` to prevent executing subsequent success code on failure.
- Modern code converts error-first callbacks to Promises using `node:util` `promisify`.
