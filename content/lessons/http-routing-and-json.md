---
slug: http-routing-and-json
title: "URLs, request bodies and JSON routing"
topic: http-basics
kind: task
summary: "Parse paths and query parameters with URL, stream JSON request bodies safely, send JSON responses, and route HTTP endpoints."
goal: "Route HTTP requests by method and pathname, read query parameters with URL, and parse JSON request bodies."
requires: [creating-an-http-server]
aliases: [parsing-url-and-query-strings, reading-request-body-chunks, serving-json-responses, routing-without-frameworks]
api: ["new URL()", "for await (chunk of req)", "JSON.stringify"]
tags: [http, routing, json, url]
related: [creating-an-http-server, http-client-fetch, project-cafe-http-api]
---
## Why you need it

> **Key idea:** A real HTTP API reads **query parameters**, collects **POST request bodies**, and sends structured **JSON** per route.

Corner Café's first server returned one plain text greeting for every URL. A real menu API must serve `GET /menu?maxCents=480` as JSON, accept `POST /orders` with a JSON body, and return `404` for unknown paths.

Node.js gives you the standard `URL` parser and async iteration over `req` chunks to handle all of that with zero dependencies.

## Parsing URLs and routing endpoints

> **Key idea:** Pass `req.url` into **`new URL()`** to separate `pathname` from query parameters in **`searchParams`**.

```javascript
// route-helper.js
const url = new URL(req.url, `http://${req.headers.host}`);
const maxCents = Number(url.searchParams.get("maxCents") || Infinity);

if (req.method === "GET" && url.pathname === "/menu") {
  // Handle menu filtering by price
}
```

Checking both `req.method` and `url.pathname` keeps `/menu` cleanly separated from `/orders` and prevents query strings like `?maxCents=480` from breaking route matching.

## Reading request body chunks as JSON

> **Key idea:** Incoming request bodies arrive as **async chunks**, so collect them with `for await (const chunk of req)` before calling `JSON.parse()`.

```javascript
// read-json-body.js
async function readJsonBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
  }
  return JSON.parse(raw);
}
```

> **You might think:** `req.body` is built into Node.js `http.createServer()` just like it is in Express.
>
> **Actually:** Raw `node:http` gives you a streaming request; `req.body` is `undefined` until your code (or framework middleware) collects the chunks and parses them.

## Sending JSON responses

Wrap responses in a tiny helper so every route sets `"Content-Type": "application/json"` consistently:

```javascript
// send-json.js
function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}
```

If `JSON.parse(raw)` fails on malformed client JSON, catch the `SyntaxError` and respond with `sendJson(res, 400, { error: "Invalid JSON" })` so one bad client never crashes your server.

## Try it

Test `new URL()` parsing directly from the terminal with `node -e`:

```bash
node -e "const u = new URL('/menu?maxCents=480', 'http://localhost'); console.log(u.pathname, u.searchParams.get('maxCents'))"
```

Verify Node prints `/menu 480`.

## Common mistakes

- **Matching `req.url === "/menu"` directly:** requests with query strings like `"/menu?maxCents=480"` will fail exact string equality; compare `url.pathname` instead.
- **Using the legacy `url.parse()` function:** `new URL()` follows the standard WHATWG spec and avoids deprecation warnings.
- **Calling `JSON.parse(raw)` without `try / catch`:** invalid client JSON throws synchronously/rejects and crashes the request handler.

## Recap

- Parse `req.url` with `new URL(req.url, "http://" + req.headers.host)` to read `pathname` and `searchParams`.
- Collect `POST` or `PUT` JSON bodies using `for await (const chunk of req)` and guard `JSON.parse()` with `try / catch`.
- Return JSON with `"Content-Type": "application/json"` and `JSON.stringify(data)`.

**Next:** let's make outbound HTTP calls to external APIs using Node.js's built-in `fetch()`.
