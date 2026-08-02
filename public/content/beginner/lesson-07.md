---
id: lesson-07
slug: first-http-server
title: Your First HTTP Server with http
level: beginner
order: 7
duration: 35
tags:
  - http
  - server
  - web
  - request
  - response
---

# Learning Objectives

By the end of this lesson you will be able to:

- Create a web server with the built-in **`http`** module.
- Read the request **method**, **URL**, and **headers**.
- Send responses with the right **status code** and **headers**, including JSON.
- Do basic **routing** by method and path.
- Read a request **body** from the incoming stream.

# Why This Concept Exists

Node's original purpose was building fast network programs, and the web's language is
**HTTP**. The **`http`** core module lets you create a real web server without installing
anything — it's the foundation every Node web framework (Express, Fastify, Koa) is built
on. Understanding it first means frameworks later feel like conveniences, not magic.

# Concept Explanation

## The smallest server

```javascript
import http from 'node:http';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello, world!\n');
});

server.listen(3000, () => {
  console.log('Listening on http://localhost:3000');
});
```

- **`http.createServer(handler)`** creates a server. The `handler` runs on **every**
  request.
- **`req`** (an `IncomingMessage`) describes the incoming request.
- **`res`** (a `ServerResponse`) is how you reply. You **must** call `res.end()` to finish
  the response, or the client hangs.
- **`server.listen(port, cb)`** starts accepting connections. The server keeps the process
  alive — unlike a plain script, it doesn't exit.

## Reading the request

```javascript
const server = http.createServer((req, res) => {
  console.log(req.method); // 'GET', 'POST', ...
  console.log(req.url);    // '/users?active=true'
  console.log(req.headers);// { host: 'localhost:3000', 'user-agent': ... }
  res.end('ok');
});
```

`req.url` is the raw path + query string. To parse it robustly, use the `URL` class:

```javascript
const url = new URL(req.url, `http://${req.headers.host}`);
url.pathname;               // '/users'
url.searchParams.get('active'); // 'true'
```

## Sending the response

You control the status code and headers, then write the body:

```javascript
res.statusCode = 404;
res.setHeader('Content-Type', 'text/plain');
res.end('Not found');

// or set both at once with writeHead:
res.writeHead(200, { 'Content-Type': 'text/html' });
res.end('<h1>Hello</h1>');
```

Common status codes: **200** OK, **201** Created, **204** No Content, **400** Bad
Request, **404** Not Found, **500** Internal Server Error.

## Responding with JSON

Most APIs speak JSON. Set the content type and stringify your data:

```javascript
const data = { id: 1, name: 'Ada' };
res.writeHead(200, { 'Content-Type': 'application/json' });
res.end(JSON.stringify(data));
```

## Basic routing

The handler runs for every request, so you branch on method and path yourself:

```javascript
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('Home');
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok' }));
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});
```

Doing this by hand gets tedious fast — which is exactly why frameworks like **Express**
(covered later) exist.

## Reading a request body

A request body arrives as a **stream** of chunks. For a POST, collect the chunks, then
parse:

```javascript
if (req.method === 'POST' && url.pathname === '/echo') {
  let body = '';
  req.on('data', (chunk) => (body += chunk)); // chunks arrive over time
  req.on('end', () => {
    const data = JSON.parse(body || '{}');
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ youSent: data }));
  });
  return;
}
```

(In production you'd guard against oversized bodies and invalid JSON — a framework or
body-parser handles that for you.)

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`http`** | Core module for building HTTP servers and clients. |
| **`createServer`** | Creates a server; its callback runs per request. |
| **`req` / IncomingMessage** | The incoming request (method, url, headers, body stream). |
| **`res` / ServerResponse** | The outgoing response; call `res.end()` to finish. |
| **status code** | A number describing the result (200, 404, 500, …). |
| **`server.listen`** | Binds the server to a port and starts accepting connections. |

# Common Mistakes

- **Never calling `res.end()`** — the request hangs until it times out.
- **Forgetting the `Content-Type` header**, so browsers/clients misinterpret the body.
- **Sending JSON without `JSON.stringify`** — you can't `res.end(anObject)`.
- **Trying to read `req.body` directly.** There is no `req.body`; you must read the stream
  (`data`/`end`) yourself with the core module.
- **Assuming the script will exit** — a listening server keeps running by design; stop it
  with Ctrl+C.

# Best Practices

- **Always set an appropriate status code and `Content-Type`.**
- **Parse URLs with the `URL` class**, not string splitting.
- **Return after writing a response** in a routing branch, so you don't accidentally write
  twice.
- **Reach for a framework** (Express, Fastify) once routing and body parsing grow beyond a
  handful of cases.
- **Handle errors** so one bad request can't crash the server.

# Summary

- `http.createServer(handler)` builds a server; the handler runs for every request.
- Read `req.method`, `req.url`, and `req.headers`; parse the URL with the `URL` class.
- Reply with a **status code**, **headers**, and a body; always call `res.end()`.
- Send JSON by setting `Content-Type: application/json` and `JSON.stringify`-ing the data.
- Request bodies arrive as a **stream** — collect `data` chunks and act on `end`.

# Flash Cards

- **Q:** What must every response handler call to finish the response? **A:** `res.end()` (optionally with a body); otherwise the client hangs.
- **Q:** How do you read the request's HTTP method and path? **A:** `req.method` and `req.url` (parse the URL with `new URL(req.url, ...)`).
- **Q:** How do you send a JSON response? **A:** Set `Content-Type: application/json` and `res.end(JSON.stringify(data))`.
- **Q:** Why doesn't a listening server exit like a normal script? **A:** `server.listen` keeps the event loop alive to wait for incoming connections.
- **Q:** How do you get a POST request's body with the core http module? **A:** Collect `req.on('data', …)` chunks and parse them on `req.on('end', …)`.

# Exercises

1. **Easy.** Build a server that responds with plain text `Hello` and status 200 at `/`,
   and 404 for any other path. Test it in a browser and with `curl -i localhost:3000/`.
2. **Medium.** Add a `GET /time` route that returns `{ "now": "<ISO timestamp>" }` as JSON
   with the correct `Content-Type`. Use the `URL` class to read `?tz=` and include it in
   the response.
3. **Challenging.** Add a `POST /echo` route that reads a JSON body from the request
   stream and replies with `201` and the parsed object. Handle invalid JSON by responding
   `400` instead of crashing.

# Further Reading

- Node.js API — HTTP (`http`): https://nodejs.org/api/http.html
- Node.js API — `http.createServer`: https://nodejs.org/api/http.html#httpcreateserveroptions-requestlistener
- Node.js Learn — Build a Node.js HTTP server: https://nodejs.org/en/learn/modules/anatomy-of-an-http-transaction
- MDN — HTTP response status codes: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status
