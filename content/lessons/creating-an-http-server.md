---
slug: creating-an-http-server
title: "Creating an HTTP server with node:http"
topic: http-basics
kind: task
summary: "Start an HTTP server with node:http, inspect request methods and URLs, send status codes and headers, and shut down cleanly."
goal: "Build a lightweight HTTP server with node:http that reads request metadata, sends headers and status codes, and closes gracefully."
requires: [concurrent-promises-and-errors]
aliases: [reading-request-method-and-url, writing-http-headers-and-status, http-server-cleanup-and-close]
api: ["http.createServer", "res.writeHead", "server.close"]
tags: [http, server, headers, status-codes]
related: [http-routing-and-json, project-cafe-http-api]
---
## Why you need it

> **Key idea:** **`node:http`** lets your Node.js app answer real network requests directly without installing a web framework first.

Corner Café wants a cash register screen, a kitchen display, and a mobile app to talk to one central backend. That backend speaks **HTTP**.

Before adding a framework like Express, learning `node:http` shows you how requests enter Node.js, how responses leave, and how servers close cleanly when shutting down.

> **HTTP:** Hypertext Transfer Protocol, the request-and-response protocol browsers and API clients use to talk to web servers.

## Starting a server and inspecting requests

> **Key idea:** `http.createServer()` runs your callback on every request, passing **`req`** (IncomingMessage) and **`res`** (ServerResponse).

```javascript
// server.js
import http from "node:http";

const server = http.createServer((req, res) => {
  console.log(req.method, req.url);
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Corner Cafe is open!");
});

server.listen(3000, "127.0.0.1", () => {
  console.log("Listening on http://127.0.0.1:3000");
});
```

Inside the callback:
- `req.method` holds the HTTP verb such as `"GET"` or `"POST"`.
- `req.url` holds the path and query string such as `"/menu?maxCents=480"`.
- `req.headers` holds lowercased incoming header names such as `req.headers.host`.

## Sending status codes, headers, and closing

> **Key idea:** Call **`res.writeHead(status, headers)`** before ending, and always call **`res.end()`** so clients do not hang waiting.

| Status range | Meaning | Example |
|---|---|---|
| `200` / `201` | Success / Created | Returning menu JSON (`200`) or saving an order (`201`) |
| `400` / `404` | Client error / Not found | Bad order quantity (`400`) or unknown route (`404`) |
| `500` | Server error | Unexpected backend failure |

When your app receives `SIGINT` or `SIGTERM`, call `server.close(() => ...)` so Node.js stops accepting new connections, finishes active requests, and exits cleanly.

> **You might think:** Calling `res.write("Hello")` alone sends a complete HTTP response to the browser.
>
> **Actually:** `res.write()` only sends a chunk; the browser spins forever until you call `res.end()`.

## Try it

Save `server.js`, start it with `node server.js`, and visit `http://127.0.0.1:3000` in your browser or run:

```bash
node -e "fetch('http://127.0.0.1:3000').then(r => r.text()).then(console.log)"
```

Verify you see `Corner Cafe is open!` and then press `Ctrl+C` to stop the server.

## Common mistakes

- **Forgetting `res.end()`:** the client hangs until its connection times out.
- **Calling `res.writeHead()` after `res.write()` or `res.end()`:** HTTP headers must be sent before the body, or Node.js throws `ERR_HTTP_HEADERS_SENT`.
- **Hardcoding `EADDRINUSE` ports without checking:** if port `3000` is busy, listen on another port or stop the existing process first.

## Recap

- `http.createServer((req, res) => ...)` handles incoming HTTP requests in `node:http`.
- Read `req.method`, `req.url`, and `req.headers` to inspect what the client asked for.
- Write status codes and headers with `res.writeHead()`, then finish every response with `res.end()`.
- Call `server.close()` during shutdown so active connections finish cleanly.

**Next:** let's parse URL query parameters, read JSON request bodies, and route endpoints.
