---
slug: centralized-error-handling-middleware
title: "Centralized Error Handling Middleware"
topic: web-apis-express
kind: pattern
summary: "Catch failures across the application with four-argument error middleware: (err, req, res, next)."
tags: [express, errors, middleware, error-handling]
related: [middleware-pipeline-and-next, express-async-error-handling, parsing-json-bodies-in-express]
---
> **In one line:** Express identifies error-handling middleware by its special four-parameter signature: (err, req, res, next).

## The idea

Scattering repetitive error response logic across hundreds of route handlers leads to inconsistent error formats, leaked stack traces, and unhandled crashes.

Express provides a **Centralized Error Handling** mechanism:
- When any route or middleware calls `next(error)` or throws an exception, Express halts the normal middleware chain.
- It skips all remaining standard middleware and routes.
- It routes execution directly to middleware functions that declare **exactly four parameters**: **`(err, req, res, next)`**.

```tree
Error Handling Flow
  Route Handler: next(new Error('User not found'))
    Skips remaining normal middleware
      Centralized Error Handler (err, req, res, next)
        - Logs error internally @blue
        - Sends sanitized JSON { error: 'User not found' } to client @green
```

## See it

Configuring a centralized error handler at the end of the middleware pipeline:

```javascript
// error-handler-demo.js
import express from 'express';

const app = express();

app.get('/api/users/:id', (req, res, next) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    const err = new Error('Invalid user ID');
    err.status = 400;
    return next(err);
  }
  res.json({ id, name: 'Alice' });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  console.error(`[ERROR] ${err.message}`);
  res.status(status).json({ error: err.message, status });
});

app.listen(3000);
```

## Go deeper

Why must the error handler declare all four parameters `(err, req, res, next)` even if `next` is not explicitly invoked?
JavaScript functions have a `length` property that reports the number of declared arguments (`fn.length`). Express checks `fn.length === 4` when registering middleware. If you omit `next` (declaring only `(err, req, res)`), `fn.length` is 3, and Express treats it as normal middleware rather than an error handler!

Centralized error middleware serves as the single source of truth for application error logging and client alerting. In production systems, you can integrate error monitoring tools (like Sentry or Datadog) inside the four-parameter error handler, sanitizing sensitive internal error details before sending a clean JSON response to clients.

## Watch out

- Error middleware must ALWAYS be placed **after** all other `app.use()` and route declarations.
- Never expose raw database error stacks to clients in production; sanitize messages to prevent information disclosure.

## Remember

- Error middleware must declare exactly four parameters: `(err, req, res, next)`.
- Always position error-handling middleware at the very bottom of your application stack.
- Hide internal stack traces when running in production (`NODE_ENV=production`).
