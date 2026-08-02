---
id: lesson-20
slug: building-apis-with-express
title: Building APIs with Express
level: advanced
order: 20
duration: 45
tags:
  - express
  - rest
  - api
  - middleware
  - routing
---

# Learning Objectives

By the end of this lesson you will be able to:

- Explain what **Express** adds on top of the core `http` module.
- Define routes for HTTP methods and read **params**, **query**, and **body**.
- Use and write **middleware**, including error-handling middleware.
- Organize routes with **`Router`** and serve static files.
- Recognize the same patterns in **this portal's** own Express server.

# Why This Concept Exists

In the HTTP lesson you saw that routing and body parsing with the raw `http` module get
tedious fast. **Express** is a minimal, unopinionated web framework that layers a clean
routing API, a powerful **middleware** pipeline, and helpful request/response methods over
`http`. It's the most widely used Node web framework — and, in fact, **the very portal you're
reading is built with Express**, so its concepts are right in front of you.

# Concept Explanation

## Hello, Express

```bash
npm install express
```

```javascript
import express from 'express';

const app = express();

app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

app.listen(3000, () => console.log('http://localhost:3000'));
```

`express()` creates an app. `app.get`, `app.post`, `app.put`, `app.delete` (etc.) register
**route handlers** for a method + path. `app.listen` starts the underlying `http` server.

## The response and request helpers

Express enriches `req` and `res`:

- `res.send(body)` — send text/HTML/Buffer, setting sensible headers.
- `res.json(obj)` — send JSON with the right `Content-Type`.
- `res.status(code)` — set the status (chainable: `res.status(201).json(...)`).
- `req.params` — **route parameters** (`/users/:id` → `req.params.id`).
- `req.query` — the parsed query string (`?active=true` → `req.query.active`).
- `req.body` — the parsed request body (requires a body-parsing middleware).

```javascript
app.get('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const active = req.query.active === 'true';
  res.json({ id, active });
});
```

## Middleware — the heart of Express

**Middleware** are functions with the signature `(req, res, next)` that run **in order** on
the way to a route. Each can inspect or modify `req`/`res`, end the response, or call
`next()` to pass control on:

```javascript
// Built-in: parse JSON request bodies into req.body
app.use(express.json());

// Custom logging middleware, runs for every request
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next(); // hand off to the next middleware/route
});
```

Order matters: register `express.json()` **before** routes that read `req.body`. Common
built-ins include `express.json()`, `express.urlencoded()`, and `express.static()` for
serving files.

## A small REST API

```javascript
const items = [];

app.use(express.json());

app.get('/api/items', (req, res) => res.json(items));

app.post('/api/items', (req, res) => {
  const item = { id: items.length + 1, name: req.body.name };
  items.push(item);
  res.status(201).json(item);
});

app.get('/api/items/:id', (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});
```

## Routers and error handling

Split large apps into **routers**:

```javascript
import { Router } from 'express';
const users = Router();
users.get('/', listUsers);
users.get('/:id', getUser);
app.use('/users', users); // mounts at /users
```

**Error-handling middleware** has **four** parameters (`err, req, res, next`) and is
registered last. Express routes errors to it when you call `next(err)` or throw in an async
handler you've wired up:

```javascript
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Internal Server Error' });
});
```

A **404 handler** is simply a middleware with no path, placed after all routes.

## This portal as a case study

The server rendering these lessons uses exactly these pieces:

- `app.set('view engine', 'ejs')` to render templates.
- `app.use(express.static('public'))` to serve CSS, JS, content, and quiz JSON.
- `app.get('/lesson/:slug', …)` reads a **route param** to look up a lesson.
- A final `app.use((req, res) => res.status(404).render('404'))` handles unknown routes.

Everything you're learning is running under the hood right now.

> **Versions & alternatives:** Express **5** is the current major release (Express 4 remains
> extremely common and shares the same core API). Popular alternatives include **Fastify**
> (performance-focused), **Koa**, **Hapi**, and **NestJS** (a structured, batteries-included
> framework).

# Key Terminology

| Term | Meaning |
| --- | --- |
| **Express** | A minimal web framework built on Node's `http` module. |
| **route handler** | A function tied to a method + path (`app.get('/x', fn)`). |
| **middleware** | A `(req, res, next)` function in the request pipeline. |
| **`req.params` / `req.query` / `req.body`** | Route params, query string, and parsed body. |
| **`Router`** | A mountable group of routes. |
| **error-handling middleware** | A 4-arg `(err, req, res, next)` handler for errors. |

# Common Mistakes

- **Reading `req.body` without `express.json()`** (or the right parser) registered first.
- **Registering middleware in the wrong order** — parsers and auth must come before the
  routes that need them.
- **Forgetting to send a response**, leaving requests hanging.
- **Omitting the 4-argument signature** on error middleware, so Express doesn't treat it as
  such.
- **Not handling errors in `async` route handlers**, so rejections go uncaught.

# Best Practices

- **Add `express.json()`** (and other parsers) before routes that use the body.
- **Group routes with `Router`** and mount them by prefix.
- **Centralize error handling** in one error middleware and return safe messages.
- **Validate input** and set proper status codes (`201`, `400`, `404`, …).
- **Serve static assets** with `express.static` and keep secrets/config in env vars.

# Summary

- **Express** adds clean **routing**, a **middleware** pipeline, and `req`/`res` helpers on
  top of `http`.
- Read input via **`req.params`**, **`req.query`**, and **`req.body`** (with
  `express.json()`), and reply with `res.json`/`res.status`.
- **Middleware** runs in order; **error-handling middleware** takes four arguments.
- Organize with **`Router`** and serve files with **`express.static`**.
- This portal itself is an Express app — the same patterns power what you're reading.

# Flash Cards

- **Q:** What does Express add over the raw `http` module? **A:** A clean routing API, a middleware pipeline, and helpful `req`/`res` methods like `res.json` and `req.params`.
- **Q:** How do you read a `:id` route parameter? **A:** From `req.params.id`.
- **Q:** What must you register before reading `req.body` as JSON? **A:** The `express.json()` middleware.
- **Q:** What signature marks a function as error-handling middleware? **A:** Four parameters: `(err, req, res, next)`.
- **Q:** What is middleware? **A:** A `(req, res, next)` function in the request pipeline that can modify req/res, end the response, or call `next()` to continue.

# Exercises

1. **Easy.** Build an Express app with `GET /` returning text and `GET /health` returning
   `{ status: 'ok' }` as JSON. Run it and test both routes.
2. **Medium.** Add an in-memory items resource: `GET /api/items`, `POST /api/items` (using
   `express.json()`), and `GET /api/items/:id` returning `404` when not found. Use correct
   status codes.
3. **Challenging.** Add logging middleware, split the items routes into a `Router`, and add
   a central error-handling middleware plus a 404 handler. Trigger an error and confirm the
   error middleware formats the response.

# Further Reading

- Express — Getting started / routing: https://expressjs.com/en/starter/basic-routing.html
- Express — Using middleware: https://expressjs.com/en/guide/using-middleware.html
- Express — Error handling: https://expressjs.com/en/guide/error-handling.html
- Node.js Learn — Using Express: https://nodejs.org/en/learn/getting-started/nodejs-with-express
