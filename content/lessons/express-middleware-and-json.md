---
slug: express-middleware-and-json
title: "Middleware pipelines and JSON bodies"
topic: express-apis
kind: task
summary: "Build an Express middleware chain using next(), parse incoming JSON payloads with express.json(), and guard routes cleanly."
goal: "Compose custom Express middleware with next() and enable JSON body parsing via express.json()."
requires: [express-setup-and-routing]
aliases: [middleware-pipeline-and-next, parsing-json-bodies-in-express]
api: ["app.use()", "express.json()", "next()"]
tags: [express, middleware, json, pipeline]
related: [express-setup-and-routing, express-routers-and-errors]
---
## Why you need it

> **Key idea:** **Middleware** lets shared steps—logging, JSON body parsing, and auth checks—run before your route handlers without duplicating code.

Every `POST` endpoint in Corner Café needs parsed `req.body` JSON, and every request benefits from a request ID or timestamp log. Copying that logic into twenty route functions quickly becomes unmaintainable.

In Express, `app.use()` arranges middleware functions into an ordered pipeline where each step either finishes the response or calls `next()` to pass control onward.

## How the middleware pipeline flows

```sequence
@steps
actor client: Client | HTTP POST /orders @primary
actor json: express.json() | parses body @blue
actor logger: Request logger | attaches requestId @green
actor route: Route handler | creates order @amber
client -> json: sends JSON request
= Incoming bytes enter the first middleware registered with app.use().
json -> logger: calls next() with req.body
= express.json() populates req.body and passes control to the next middleware.
logger -> route: calls next() with req.requestId
= Custom middleware attaches requestId and forwards to the matching route.
route --> client: res.status(201).json(order)
= The route sends the final JSON response and ends the pipeline.
```

## Parsing JSON bodies with `express.json()`

> **Key idea:** Register **`app.use(express.json())`** near the top of your app so `req.body` is populated for `POST`, `PUT`, and `PATCH` routes.

```javascript
// middleware-demo.js
import express from "express";

const app = express();
app.use(express.json({ limit: "100kb" }));

app.use((req, _res, next) => {
  req.requestId = `req-${Date.now()}`;
  next();
});

app.post("/orders", (req, res) => {
  const { drink, qty } = req.body ?? {};
  if (!drink || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ error: "Invalid order", requestId: req.requestId });
  }
  res.status(201).json({ drink, qty, requestId: req.requestId });
});
```

Passing `{ limit: "100kb" }` rejects oversized JSON payloads early with HTTP `413 Payload Too Large`, protecting server memory.

> **You might think:** Mounting `app.use(express.json())` *after* your `app.post("/orders")` route still parses `req.body` for that route.
>
> **Actually:** Express runs middleware in exact registration order—any route registered above `app.use(express.json())` sees `req.body === undefined`.

## Try it

Send a `POST` request with `Content-Type: application/json` to a running Express 5 app using `fetch()`:

```bash
node -e "fetch('http://127.0.0.1:3000/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({drink:'Latte',qty:2})}).then(r=>r.json()).then(console.log)"
```

Verify the response echoes both `{ drink: 'Latte', qty: 2 }` and `requestId`.

## Common mistakes

- **Forgetting `next()` in custom middleware:** if a middleware neither calls `res.json()`/`res.end()` nor calls `next()`, the browser hangs forever.
- **Calling `express.json()` without parentheses (`app.use(express.json)`):** you must *call* `express.json()` to return the middleware function.
- **Placing `app.use(express.json())` below routes:** routes defined earlier receive `req.body === undefined`.

## Recap

- Express executes `app.use()` middleware and routes strictly in top-to-bottom registration order.
- Every non-terminal middleware must call `next()` to advance the request pipeline.
- Call `app.use(express.json({ limit: "100kb" }))` before your routes so JSON payloads populate `req.body` safely.

**Next:** organize large Express 5 apps with modular `express.Router()` groups and centralized async error handling.
