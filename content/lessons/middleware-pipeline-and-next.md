---
slug: middleware-pipeline-and-next
title: "The Middleware Pipeline and next()"
topic: web-apis-express
kind: pattern
summary: "Chain request preprocessing, authentication, and logging functions sequentially using app.use() and next()."
tags: [express, middleware, pipeline, next, patterns]
related: [express-app-setup, parsing-json-bodies-in-express, centralized-error-handling-middleware]
---
> **In one line:** Express middleware functions execute sequentially in a pipeline, each receiving (req, res, next) to process or forward requests.

## The idea

The core design pattern of Express is the **Middleware Pipeline**. Middleware functions are functions that have access to the request object (`req`), the response object (`res`), and the **`next()`** function in the application's request-response cycle.

```flow
client: Incoming Request | HTTP GET /api/data @primary
m1: Logger Middleware | logs request & timestamp @blue
m2: Auth Middleware | validates JWT token @blue
route: Route Handler | queries DB & sends response @green
client -> m1: request arrives
m1 -> m2: next()
m2 -> route: next()
```

A middleware function can:
1. Execute any code (e.g. logging, metrics, timing).
2. Modify the `req` and `res` objects (e.g. attaching `req.user` after verifying a session token).
3. End the request-response cycle by sending a response (`res.status(401).json(...)`).
4. Call **`next()`** to pass control to the next middleware function in the stack.

> **Watch out:** If a middleware neither finishes the request (e.g. `res.send()`) nor calls `next()`, the client request will hang indefinitely!

## See it

Authoring custom logging and authentication middleware:

```javascript
// middleware-demo.js
import express from 'express';

const app = express();

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.url} -> ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

function requireApiKey(req, res, next) {
  if (req.headers['x-api-key'] !== 'secret-key-123') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

app.get('/api/secret', requireApiKey, (req, res) => {
  res.json({ secretData: 'Confidential report' });
});

app.listen(3000);
```

## Go deeper

If you pass an argument to `next(err)` (e.g. `next(new Error('Database unavailable'))`), Express skips all remaining standard middleware and route handlers, jumping straight to the **Centralized Error Handling Middleware**!

Middleware functions can also be mounted conditionally or applied to specific URL prefixes using app.use('/api', apiMiddleware). This modularity allows developers to attach cross-origin resource sharing (CORS), rate limiting, and request ID tracking globally while isolating authentication checks to protected resource branches.

## Watch out

- Never call `next()` after sending a response; this causes multiple execution bugs.
- Always use `return res.status(...)` when terminating a request early inside middleware to prevent falling through to `next()`.

## Remember

- Middleware functions accept three arguments: `(req, res, next)`.
- Always call `next()` to pass control to the next handler, or finish the request with `res.send()`.
- Passing an argument to `next(error)` triggers Express's error handling pipeline.
