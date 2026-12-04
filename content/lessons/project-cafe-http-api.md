---
slug: project-cafe-http-api
title: "Project: Corner Café HTTP order API"
topic: http-basics
kind: build
summary: "Build and self-test a Corner Café HTTP JSON API with GET /menu, POST /orders, and GET /orders using node:http and fetch."
goal: "Build a Corner Café JSON HTTP API using node:http and verify its endpoints automatically with built-in fetch()."
requires: [http-client-fetch]
aliases: []
tags: [project, http, fetch, json, api]
related: [creating-an-http-server, http-routing-and-json, http-client-fetch]
---
## What you'll build

> **Key idea:** Combine **`node:http`**, **`new URL()`**, **async body parsing**, and **`fetch()`** into a complete testable Corner Café backend.

A standalone server module `server.js` plus a self-checking client `verify-http.js`:

- `GET /menu` returns the café menu as JSON, supporting `?maxCents=<limit>` filtering.
- `POST /orders` reads a JSON body `{ drink, qty }`, validates both fields, stores the order, and returns `201 Created`.
- `GET /orders` returns all recorded orders; unknown routes return `404 Not found`.

**Result from `verify-http.js`:**

```text
GET /menu?maxCents=480: 200 { Espresso: 300, 'Oat Latte': 475 }
POST /orders: 201 { id: 1, drink: 'Oat Latte', qty: 2, totalCents: 950 }
GET /orders: 200 [ { id: 1, drink: 'Oat Latte', qty: 2, totalCents: 950 } ]
GET /missing: 404 false { error: 'Not found' }
```

## Steps

**Step 1. Create the JSON helper and menu store.** In `server.js`, define `menu = { Espresso: 300, "Oat Latte": 475, Mocha: 525 }`, an `orders` array, and `sendJson(res, status, data)` setting `"Content-Type": "application/json"`.

**Step 2. Handle `GET /menu` and `GET /orders`.** Parse `req.url` with `new URL()`. On `GET /menu`, filter entries by `Number(url.searchParams.get("maxCents") || Infinity)`. On `GET /orders`, return `orders`.

**Step 3. Handle `POST /orders` and `404` fallback.** Collect chunks with `for await (const chunk of req)`, parse `{ drink, qty }`, validate `menu[drink]` and positive integer `qty` (returning `400` on invalid input), push the new order, and return `201`. Return `404` for everything else.

**Step 4. Verify with built-in `fetch()`.** Bind `server.listen(0, "127.0.0.1")` on a free port, run `fetch()` checks for `GET /menu?maxCents=480`, `POST /orders`, `GET /orders`, and `GET /missing`, then call `server.close()`.

## Check your work

1. Run `node verify-http.js` and confirm all four assertions match the output above.
2. Confirm `GET /menu?maxCents=480` excludes `Mocha` (`525` cents).
3. Confirm `GET /missing` returns status `404` with `res.ok === false`.

## Solution

```javascript
// server.js
import http from "node:http";

const menu = { Espresso: 300, "Oat Latte": 475, Mocha: 525 };
const orders = [];
const json = (res, s, d) => res.writeHead(s, { "Content-Type": "application/json" }).end(JSON.stringify(d));

export const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === "GET" && url.pathname === "/menu") {
    const max = Number(url.searchParams.get("maxCents") || Infinity);
    return json(res, 200, Object.fromEntries(Object.entries(menu).filter(([, p]) => p <= max)));
  }
  if (req.method === "POST" && url.pathname === "/orders") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const { drink, qty } = JSON.parse(raw);
    if (!menu[drink] || !Number.isInteger(qty) || qty <= 0) return json(res, 400, { error: "Invalid order" });
    const order = { id: orders.length + 1, drink, qty, totalCents: menu[drink] * qty };
    orders.push(order);
    return json(res, 201, order);
  }
  if (req.method === "GET" && url.pathname === "/orders") return json(res, 200, orders);
  json(res, 404, { error: "Not found" });
});
```

```javascript
// verify-http.js
import { server } from "./server.js";

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;

const r1 = await fetch(`${base}/menu?maxCents=480`);
console.log("GET /menu?maxCents=480:", r1.status, await r1.json());

const r2 = await fetch(`${base}/orders`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ drink: "Oat Latte", qty: 2 }),
  signal: AbortSignal.timeout(3000),
});
console.log("POST /orders:", r2.status, await r2.json());

const r3 = await fetch(`${base}/orders`);
console.log("GET /orders:", r3.status, await r3.json());

const r4 = await fetch(`${base}/missing`);
console.log("GET /missing:", r4.status, r4.ok, await r4.json());

await new Promise((resolve) => server.close(resolve));
```

## Recap

- Separating `server.js` from the runner script lets you spin up ephemeral test ports (`listen(0)`) cleanly.
- `new URL()` extracts `pathname` and `searchParams` reliably across query filters.
- `for await (const chunk of req)` and `fetch()` let you build and test HTTP JSON APIs using only Node.js built-ins.

**You have finished Track 1 (Foundations)!** In Track 2, Chapter 7 opens the hood on the Node.js event loop, microtasks, and how to diagnose a blocked main thread.
