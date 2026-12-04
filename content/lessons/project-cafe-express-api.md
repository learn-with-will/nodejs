---
slug: project-cafe-express-api
title: "Project: Corner Café Express 5 and SQLite API"
topic: data-and-crypto
kind: build
summary: "Build a persistent Express 5 REST API backed by node:sqlite and UUID order IDs, then verify GET and POST flows with fetch()."
goal: "Combine Express 5 routing, JSON middleware, node:sqlite prepared statements, and randomUUID() into a tested backend API."
requires: [node-crypto]
aliases: []
tags: [project, express, sqlite, crypto, api]
related: [express-routers-and-errors, node-sqlite, node-crypto]
---
## What you'll build

> **Key idea:** Replace in-memory arrays with **`node:sqlite`** and **`randomUUID()`** inside a clean **Express 5** API.

A self-contained, verified Express 5 service `cafe-api.js`:

- Creates an `orders` table in SQLite with `id`, `drink`, `qty`, and `total_cents`.
- Exposes `GET /orders` to query all saved orders using prepared statements.
- Exposes `POST /orders` to validate `{ drink, qty }`, generate a `randomUUID()`, persist the row in SQLite, and return `201`.
- Runs an automatic self-test with `fetch()` on an ephemeral port (`listen(0)`) and closes cleanly.

**Result:**

```text
POST: 201 {
  id: '323f8bf9-80ac-4710-aabf-4c215b3c5bf7',
  drink: 'Oat Latte',
  qty: 2,
  total_cents: 950
}
GET: 200 [
  {
    id: '323f8bf9-80ac-4710-aabf-4c215b3c5bf7',
    drink: 'Oat Latte',
    qty: 2,
    total_cents: 950
  }
]
```

## Steps

**Step 1. Initialize Express 5 and SQLite.** Create a folder with `"type": "module"` and install `express`. In `cafe-api.js`, open `new DatabaseSync(":memory:")` (or `"cafe.db"` for disk persistence) and run `CREATE TABLE orders (...)`.

**Step 2. Add `GET /orders`.** Mount `app.use(express.json())`. In `app.get("/orders")`, return `db.prepare("SELECT * FROM orders").all()` via `res.json(...)`.

**Step 3. Add `POST /orders` with parameterized insert.** Validate `menu[drink]` and positive integer `qty` (returning `400` on invalid input), build `order` with `randomUUID()`, execute `.run(order.id, order.drink, order.qty, order.total_cents)`, and respond `res.status(201).json(order)`.

**Step 4. Self-test and clean shutdown.** Bind `app.listen(0, "127.0.0.1")`, verify `POST /orders` and `GET /orders` with `fetch()`, then close both the HTTP server and `db.close()`.

## Check your work

1. Run `node cafe-api.js` and confirm `POST` returns `201` with a 36-character UUID and `total_cents: 950`.
2. Confirm `GET /orders` returns the saved SQLite row in a JSON array.
3. Switch `":memory:"` to `"cafe.db"` with `CREATE TABLE IF NOT EXISTS` and run twice to verify orders persist across restarts.

## Solution

```javascript
// server.js
import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";

const menu = { Espresso: 300, "Oat Latte": 475, Mocha: 525 };
export const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE orders (id TEXT PRIMARY KEY, drink TEXT, qty INTEGER, total_cents INTEGER)");

export const app = express();
app.use(express.json());

app.get("/orders", (_req, res) => res.json(db.prepare("SELECT * FROM orders").all()));

app.post("/orders", (req, res) => {
  const { drink, qty } = req.body ?? {};
  if (!menu[drink] || !Number.isInteger(qty) || qty <= 0) return res.status(400).json({ error: "Invalid order" });
  const order = { id: randomUUID(), drink, qty, total_cents: menu[drink] * qty };
  db.prepare("INSERT INTO orders (id, drink, qty, total_cents) VALUES (?, ?, ?, ?)")
    .run(order.id, order.drink, order.qty, order.total_cents);
  res.status(201).json(order);
});
```

```javascript
// verify.js
import { app, db } from "./server.js";

const srv = await new Promise((resolve) => {
  const s = app.listen(0, "127.0.0.1", () => resolve(s));
});
const base = `http://127.0.0.1:${srv.address().port}`;

const r1 = await fetch(`${base}/orders`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ drink: "Oat Latte", qty: 2 }),
});
console.log("POST:", r1.status, await r1.json());

const r2 = await fetch(`${base}/orders`);
console.log("GET:", r2.status, await r2.json());

await new Promise((resolve) => srv.close(resolve));
db.close();
```

## Recap

- `node:sqlite` pairs cleanly with Express 5 routes for fast relational persistence without an external database server.
- `randomUUID()` creates unique primary keys without exposing sequential integer counts.
- Prepared statements with `?` placeholders guarantee safe SQL inserts from JSON request bodies.

**You have finished chapter 12.** Next, chapter 13 covers building polished command-line tools with `util.parseArgs` and executable npm binaries.
