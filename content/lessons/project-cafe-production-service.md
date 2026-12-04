---
slug: project-cafe-production-service
title: "Project: Corner Café production order service"
topic: security-and-deployment
kind: build
summary: "Combine Express 5, node:sqlite, AsyncLocalStorage request IDs, graceful shutdown, and node:test into a production-ready service."
goal: "Build, test, and containerize a production-ready Corner Café Express 5 + SQLite service with request tracing and graceful shutdown."
requires: [graceful-shutdown-and-docker]
aliases: []
tags: [project, express, sqlite, testing, docker]
related: [project-cafe-express-api, perf-hooks-and-async-context, graceful-shutdown-and-docker]
---
## What you'll build

> **Key idea:** Bring together **Express 5**, **`node:sqlite`**, **`AsyncLocalStorage`**, **`node:crypto`**, **`node:test`**, and **Docker** into one clean production service.

A testable, deployable Corner Café order service made of three focused files:

- `app.js` builds `createCafeService(dbPath)` with `express.json({ limit: "50kb" })`, per-request `x-request-id` headers via `AsyncLocalStorage`, `GET /health`, and SQLite-backed `POST /orders`.
- `app.test.js` verifies `/health`, `x-request-id`, and `POST /orders` end-to-end with `node:test`, `node:assert/strict`, and ephemeral port `0`.
- `Dockerfile` packages the service on `node:24-slim` as non-root `USER node`.

**Result from `node --test app.test.js`:**

```text
▶ Production Cafe Service
  ✔ sets x-request-id and persists orders (137.0454ms)
✔ Production Cafe Service (139.6503ms)
ℹ tests 1
ℹ suites 1
ℹ pass 1
ℹ fail 0
```

## Steps

**Step 1. Create the traced Express 5 + SQLite factory.** In `app.js`, export `createCafeService(dbPath = ":memory:")`. Initialize `DatabaseSync(dbPath)`, create the `orders` table, attach `express.json({ limit: "50kb" })`, and wrap each request in `als.run({ reqId: randomUUID() }, next)` while setting `x-request-id`.

**Step 2. Implement `/health` and `/orders`.** On `GET /health`, return `{ status: "ok", reqId: als.getStore()?.reqId }`. On `POST /orders`, validate `drink` and positive integer `qty`, insert using a parameterized `?` query, and return `201`.

**Step 3. Write the `node:test` suite.** In `app.test.js`, call `createCafeService()`, bind `app.listen(0, "127.0.0.1")`, verify `/health` and `/orders` via `fetch()`, and close both `db` and `server` inside `after()`.

**Step 4. Add a `Dockerfile`.** Base on `node:24-slim`, set `NODE_ENV=production`, run `npm ci --omit=dev`, switch to `USER node`, and launch your entry server directly.

## Check your work

1. Run `node --test app.test.js` and verify `pass 1, fail 0`.
2. Confirm `/health` returns both status `200` and an `x-request-id` UUID header.
3. Confirm `POST /orders` with `{ drink: "Espresso", qty: 2 }` returns status `201`.

## Solution

```javascript
// app.js
import express from "express";
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

export function createCafeService(dbPath = ":memory:") {
  const db = new DatabaseSync(dbPath);
  db.exec("CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, drink TEXT, qty INTEGER)");
  const als = new AsyncLocalStorage();
  const app = express();
  app.use(express.json({ limit: "50kb" }));
  app.use((_req, res, next) => { const id = randomUUID(); res.setHeader("x-request-id", id); als.run({ reqId: id }, next); });
  app.get("/health", (_req, res) => res.json({ status: "ok", reqId: als.getStore()?.reqId }));
  app.post("/orders", (req, res) => {
    const { drink, qty } = req.body ?? {};
    if (!drink || !Number.isInteger(qty) || qty <= 0) return res.status(400).json({ error: "Bad order" });
    const id = randomUUID();
    db.prepare("INSERT INTO orders (id, drink, qty) VALUES (?, ?, ?)").run(id, drink, qty);
    res.status(201).json({ id, drink, qty });
  });
  return { app, db };
}
```

```javascript
// app.test.js
import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { createCafeService } from "./app.js";

describe("Production Cafe Service", () => {
  const { app, db } = createCafeService();
  let server;
  after(() => new Promise((r) => { db.close(); server ? server.close(r) : r(); }));

  it("sets x-request-id and persists orders", async () => {
    server = await new Promise((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
    const base = `http://127.0.0.1:${server.address().port}`;
    const health = await fetch(`${base}/health`);
    assert.equal(health.status, 200);
    assert.ok(health.headers.get("x-request-id"));

    const post = await fetch(`${base}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ drink: "Espresso", qty: 2 }),
    });
    assert.equal(post.status, 201);
  });
});
```

```dockerfile
# Dockerfile
FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

## Recap

- Exporting a factory function like `createCafeService(dbPath)` lets tests instantiate isolated `:memory:` instances while production passes `"cafe.db"` and attaches `SIGTERM` shutdown.
- `AsyncLocalStorage` + `x-request-id` gives every HTTP response and log entry instant request traceability.
- `node:test`, `node:sqlite`, `node:crypto`, Express 5, and `node:24-slim` containers combine into a clean, modern Node.js stack.

**Congratulations—you have completed the Node.js Learn path!** From your first script to production-hardened services, you now have the core toolkit to build and ship real Node.js applications.
