---
slug: parsing-json-bodies-in-express
title: "Parsing JSON with express.json()"
topic: web-apis-express
kind: technique
summary: "Enable automatic JSON payload decoding into req.body using Express's built-in express.json() middleware."
tags: [express, json, body-parser, middleware]
related: [middleware-pipeline-and-next, route-params-and-query-strings, centralized-error-handling-middleware]
---
> **In one line:** express.json() automatically parses incoming JSON payloads from clients and populates req.body.

## The idea

In modern web applications, clients send structured data in the request body with `Content-Type: application/json` (e.g. in `POST`, `PUT`, or `PATCH` requests).

In native Node, you had to manually collect chunks on `req.on('data')` and parse the concatenated buffer.

In Express, you add the built-in **`express.json()`** middleware. It:
1. Inspects the incoming `Content-Type` header. If it matches `application/json`, it intercepts the incoming stream.
2. Buffers the chunks and parses the JSON text into a native JavaScript object.
3. Attaches the parsed object directly to **`req.body`**.

| Option | Default | Purpose |
|---|---|---|
| `limit` | `'100kb'` | Maximum allowed payload size; rejects larger payloads with 413 |
| `strict` | `true` | Only accepts valid JSON arrays and objects; rejects raw primitives |

## See it

Configuring `express.json()` with payload size limits:

```javascript
// json-body-demo.js
import express from 'express';

const app = express();

// Mount JSON parser with a 1 MB size limit
app.use(express.json({ limit: '1mb' }));

app.post('/api/users', (req, res) => {
  // req.body is already a fully parsed JavaScript object!
  const { name, email, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required fields.' });
  }

  const createdUser = { id: Date.now(), name, email, role: role || 'user' };
  res.status(201).json(createdUser);
});

app.listen(3000);
```

Testing with curl:

```bash
curl -X POST http://localhost:3000/api/users   -H "Content-Type: application/json"   -d '{"name":"Alice","email":"alice@example.com"}'
# {"id":1731672000000,"name":"Alice","email":"alice@example.com","role":"user"}
```

## Go deeper

If the client sends malformed JSON (e.g. missing quotes or trailing commas), `express.json()` fails during parsing and automatically calls `next(err)` with an `entity.parse.failed` syntax error. If you have a centralized error handler, it will catch this error and return a clean `400 Bad Request` status.

Starting with Express 4.16, body parsing is built into the framework via express.json(). This middleware intercepts incoming requests with Content-Type: application/json, buffers the request stream, parses the raw JSON text, and populates req.body with the parsed JavaScript object. You can configure limits like express.json({ limit: '1mb' }) to protect against Denial of Service attacks from oversized payloads.

## Watch out

- `express.json()` must be mounted *before* your route handlers with `app.use(express.json())`; otherwise, `req.body` will be `undefined`.
- If a client sends a JSON payload without setting the `Content-Type: application/json` header, Express skips parsing and leaves `req.body` empty.

## Remember

- Add `app.use(express.json())` at the top of your application to parse JSON request bodies.
- Access the parsed payload via `req.body`.
- Configure the `limit` option to protect against memory exhaustion attacks.
