---
slug: express-async-error-handling
title: "Async Error Handling in Express"
topic: web-apis-express
kind: pitfall
summary: "Handle promise rejections in async route handlers properly, avoiding unhandled crashes in Express 4 and adopting Express 5."
tags: [express, async, errors, promises, pitfalls]
related: [centralized-error-handling-middleware, middleware-pipeline-and-next, express-routing-and-verbs]
---
> **In one line:** In Express 4, unhandled promise rejections inside async route handlers must be passed to next(err) or wrapped in a helper.

## The idea

Express 4 was architected around synchronous functions and error-first callbacks before Promises and `async/await` existed in JavaScript.

In **Express 4**:
- If an exception occurs synchronously inside a route handler (`throw new Error()`), Express catches it automatically.
- But if an error is thrown inside an **`async` route handler** (a rejected Promise), Express 4 does **NOT** catch it!
- The unhandled rejection is ignored by Express and crashes the Node process!

| Express Version | Synchronous Errors Caught? | Async / Await Errors Caught? |
|---|---|---|
| **Express 4** | **Yes** | **No** (Must manually `try/catch` or wrap) |
| **Express 5** | **Yes** | **Yes** (Native Promise rejection catching) |

```tree
Express 4 Async Trap
  app.get('/', async (req, res) => {
    await fetchDatabase() // Throws error!
  })
  In Express 4: Unhandled Promise Rejection -> Process CRASHES! @red
  In Express 5: Automatically caught and passed to error middleware @green
```

## See it

Safe async error handling in Express 4 using a wrapper utility:

```javascript
// async-wrapper-demo.js
import express from 'express';

const app = express();

// A universal wrapper function for Express 4 async routes
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Safe async route handler
app.get('/api/data', asyncHandler(async (req, res) => {
  // If this promise rejects, it is automatically forwarded to next(err)
  const result = await Promise.reject(new Error('Database timeout'));
  res.json(result);
}));

// Centralized error handler receives the forwarded error
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});

app.listen(3000);
```

## Go deeper

In **Express 5+**, native Promise rejection handling was added directly to the routing engine. Any route handler or middleware that returns a rejected Promise is automatically caught and forwarded to `next(err)` without needing `asyncHandler` wrappers. Until your codebase migrates to Express 5, always use an `asyncHandler` wrapper or npm package like `express-async-errors`.

In Express 4, asynchronous errors thrown inside async route handlers resulted in unhandled promise rejections that hung the request unless manually caught and forwarded to next(err). Express 5 and modern best practices handle rejected promises automatically, routing errors directly to the centralized error-handling middleware. This eliminates repetitive try/catch boilerplate across every asynchronous route handler.

## Watch out

- Never leave raw `await` expressions unwrapped inside Express 4 route handlers.
- Using `try/catch` manually in every route works, but wrapping with `asyncHandler` keeps routes clean and DRY.

## Remember

- Express 4 does not automatically catch rejected Promises in `async` route handlers.
- Use an `asyncHandler` wrapper to catch rejections and forward them to `next(err)`.
- Express 5 natively catches rejected Promises in all async routes and middleware.
