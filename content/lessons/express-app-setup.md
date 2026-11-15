---
slug: express-app-setup
title: "Setting Up an Express Application"
topic: web-apis-express
kind: tool
summary: "Initialize an Express app, configure port listening, and understand how Express wraps Node's native HTTP server."
tags: [express, setup, web, framework]
related: [express-routing-and-verbs, middleware-pipeline-and-next, parsing-json-bodies-in-express]
---
> **In one line:** Express provides a fast, minimalist routing and middleware framework built directly on top of Node's native HTTP module.

## The idea

While Node's built-in `node:http` module provides everything needed to build web servers, authoring production applications in pure Node requires writing boilerplate for route matching, query string parsing, body decoding, and cookie handling.

**Express** is the most widely adopted web framework in the Node.js ecosystem. It provides:
1. **Convenience abstractions**: Wraps Node's `req` and `res` with helpful helper methods like `res.json()`, `res.status()`, and `res.send()`.
2. **Middleware pipeline**: A linear chain of preprocessing functions executed in sequence.
3. **Robust routing**: Pattern matching, dynamic URL parameters, and modular routers.

| Feature | Native `node:http` | Express Framework |
|---|---|---|
| **JSON Response** | `res.writeHead(200, headers); res.end(JSON.stringify(d));` | `res.json(d)` |
| **Status Code** | `res.statusCode = 404` | `res.status(404)` |
| **Request Body** | Collect stream chunks by hand on `req.on('data')` | Automatic via `express.json()` middleware |
| **Routing** | Manual path parsing and `switch` statements | `app.get('/path', handler)` |

## See it

Installing Express and launching a modern API server:

```bash
npm install express
```

Application source code:

```javascript
// app.js
import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

// Root endpoint handler
app.get('/', (req, res) => {
  res.send('Welcome to Express API!');
});

// JSON health-check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Express listening on http://localhost:${PORT}`);
});
```

## Go deeper

Under the hood, an Express application (`const app = express()`) is actually a JavaScript function designed to be passed directly into Node's native `http.createServer(app)`. Calling `app.listen(3000)` is simply a convenience shorthand that creates a native `http.Server` and calls `server.listen(3000)`.

Express is a minimalist, flexible web framework built on top of Node's native HTTP module. When you instantiate const app = express(), you create a routing and middleware pipeline. Express provides clean abstractions for routing, parameter extraction, cookie parsing, and template rendering while preserving direct access to Node's underlying req and res streams for high-performance streaming.

## Watch out

- Express does NOT parse JSON request bodies by default; you must explicitly enable the `express.json()` middleware.
- Do not call `res.json()` or `res.send()` multiple times in the same route handler; this triggers `ERR_HTTP_HEADERS_SENT`.

## Remember

- Express is a minimalist web framework wrapping Node's native HTTP module.
- Use `res.json()` and `res.status()` for clean REST API responses.
- An Express `app` instance acts as the request handler for Node's underlying HTTP server.
