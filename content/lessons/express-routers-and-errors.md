---
slug: express-routers-and-errors
title: "Modular routers and error handling"
topic: express-apis
kind: task
summary: "Split routes into modular express.Router() files and handle sync and async errors cleanly in Express 5."
goal: "Organize endpoints with express.Router() and catch both synchronous and asynchronous route errors in centralized middleware."
requires: [express-middleware-and-json]
aliases: [modular-routes-with-express-router, centralized-error-handling-middleware, express-async-error-handling]
api: ["express.Router()", "next(err)"]
tags: [express, router, error-handling, async]
related: [express-middleware-and-json, node-sqlite, project-cafe-express-api]
---
## Why you need it

> **Key idea:** **`express.Router()`** splits routes by domain feature, and a **4-parameter error middleware** catches every error in one place.

Putting `/menu`, `/orders`, and `/suppliers` routes inside one giant `app.js` turns into a wall of code. And repeating `try / catch` inside every async database route clutters your business logic.

Express 5 lets you group endpoints into clean router modules and forwards rejected `async` route Promises straight to your central error handler automatically.

## Grouping routes with `express.Router()`

> **Key idea:** Build focused mini-apps with **`express.Router()`**, then mount each one under a path prefix with `app.use("/orders", ordersRouter)`.

```javascript
// routes/orders.js
import express from "express";

export const ordersRouter = express.Router();

ordersRouter.get("/:id", (req, res) => {
  res.json({ id: req.params.id });
});

ordersRouter.get("/boom/async", async (_req, _res) => {
  await Promise.resolve();
  throw new Error("Kitchen printer offline");
});
```

```javascript
// app.js
import express from "express";
import { ordersRouter } from "./routes/orders.js";

const app = express();
app.use(express.json());
app.use("/orders", ordersRouter);

// Centralized 4-parameter error middleware (must come last)
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ error: err.message });
});

app.listen(3000);
```

## Centralized error handling in Express 5

> **Key idea:** Error middleware takes **four arguments** `(err, req, res, next)` and sits **after** all routes; Express 5 routes rejected `async` promises straight into it.

> **You might think:** An `async` route handler in Express crashes Node.js unless you wrap every route in `try / catch` or an `asyncHandler` helper.
>
> **Actually:** That wrapper workaround was only needed in **Express 4**. In **Express 5**, any rejected Promise returned from an `async` route or middleware is caught automatically and forwarded to your `(err, req, res, next)` handler!

To return specific client errors such as `404` or `400`, attach `err.status = 404` (or call `next(err)`) before throwing, and hide raw stack traces from JSON responses when `NODE_ENV === "production"`.

## Try it

Hit the `/orders/boom/async` route on your Express 5 test server with `fetch()`:

```bash
node -e "fetch('http://127.0.0.1:3000/orders/boom/async').then(async r=>console.log(r.status, await r.json()))"
```

Verify Express 5 responds cleanly with `500 { error: 'Kitchen printer offline' }` without crashing the server.

## Common mistakes

- **Omitting the 4th parameter `_next` in `(err, req, res, _next)`:** Express inspects `fn.length === 4` to recognize error middleware; with 3 arguments it becomes normal middleware and never receives errors!
- **Registering error middleware *above* `app.use("/orders", ordersRouter)`:** Express only forwards errors *downward* to handlers registered later.
- **Installing `express-async-errors` unnecessarily on Express 5:** Express 5 already handles async rejections natively.

## Recap

- Group feature endpoints into `express.Router()` modules and mount them with `app.use("/prefix", router)`.
- Define one centralized error handler with **4 parameters** `(err, req, res, next)` after all routes.
- Express 5 automatically forwards errors thrown inside `async` route handlers and middleware directly to your error middleware.

**You have finished chapter 11.** Next, chapter 12 adds persistent storage with `node:sqlite`, security hashing with `node:crypto`, and a full Express 5 + SQLite project.
