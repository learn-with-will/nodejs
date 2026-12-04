---
slug: express-setup-and-routing
title: "Express 5 setup and routing"
topic: express-apis
kind: task
summary: "Install Express 5, define HTTP method routes, read route params and query strings, and send JSON responses cleanly."
goal: "Set up an Express 5 app, define GET and POST routes, and extract req.params and req.query values."
requires: [transform-streams]
aliases: [express-app-setup, express-routing-and-verbs, route-params-and-query-strings]
api: ["express()", "req.params", "req.query"]
tags: [express, routing, rest, api]
related: [creating-an-http-server, express-middleware-and-json, express-routers-and-errors]
---
## Why you need it

> **Key idea:** **Express 5** removes raw `node:http` boilerplate—giving you clean route matching, path parameters, and JSON helpers out of the box.

In Chapter 6, you parsed `new URL()` and checked `if (req.method === ...)` manually for every endpoint. As Corner Café grows from two routes to twenty, manual `if` chains become hard to read and maintain.

Installing `express` gives you declarative route handlers (`app.get`, `app.post`), automatic URL parameter extraction (`req.params`), and one-call JSON responses (`res.json()`).

> **Middleware:** a function in Express with access to `(req, res, next)` that inspects, modifies, or responds to incoming HTTP requests.

## Setting up Express 5 and defining routes

> **Key idea:** `npm install express` installs **Express 5**, where `app.get()` and `app.post()` match HTTP methods and paths directly.

```bash
npm install express
```

```javascript
// app.js
import express from "express";

const app = express();
const menu = [
  { id: "1", name: "Espresso", priceCents: 300 },
  { id: "2", name: "Oat Latte", priceCents: 475 },
];

app.get("/menu", (req, res) => {
  const max = Number(req.query.maxCents || Infinity);
  res.json(menu.filter((item) => item.priceCents <= max));
});

app.get("/menu/:id", (req, res) => {
  const drink = menu.find((item) => item.id === req.params.id);
  if (!drink) return res.status(404).json({ error: "Drink not found" });
  res.json(drink);
});

app.listen(3000, () => console.log("Express 5 listening on :3000"));
```

## Route parameters vs. query strings

| URL example | Express property | Value | Typical use |
|---|---|---|---|
| `GET /menu/2` (`"/menu/:id"`) | `req.params.id` | `"2"` | Identifying a specific resource |
| `GET /menu?maxCents=480` | `req.query.maxCents` | `"480"` | Filtering, sorting, or pagination |

Notice that every value in `req.params` and `req.query` arrives as a string (`"2"`, `"480"`), so convert numeric values explicitly before comparing prices or IDs.

Also watch route declaration order: register static paths like `/menu/featured` *before* `/menu/:id`, otherwise Express matches `"featured"` as `:id`.

## Try it

Start an Express 5 server in a throwaway folder where `npm install express` ran, then request `/menu?maxCents=400` and `/menu/2` with `fetch()`:

```bash
node app.js
```

Verify `/menu/2` returns `{ "id": "2", "name": "Oat Latte", "priceCents": 475 }` and `/menu/99` returns `404`.

## Common mistakes

- **Calling `res.json()` twice on one request:** forgetting `return` before `res.status(404).json(...)` lets execution fall through and throws `ERR_HTTP_HEADERS_SENT`.
- **Registering `/menu/:id` before `/menu/specials`:** Express matches the first matching route in declaration order, capturing `"specials"` as `id`.
- **Expecting `req.query.maxCents` to be a number:** query values arrive as strings (`"480"`) or `undefined`.

## Recap

- Express 5 (`npm install express`) simplifies HTTP routing with `app.get()`, `app.post()`, and `res.status().json()`.
- Use `req.params` for required path segments (`:id`) and `req.query` for optional filters (`?maxCents=400`).
- Always `return` after sending an early error response so the handler does not send a second response.

**Next:** let's chain middleware functions with `next()` and parse JSON request bodies with `express.json()`.
