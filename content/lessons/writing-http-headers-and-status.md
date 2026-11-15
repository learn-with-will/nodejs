---
slug: writing-http-headers-and-status
title: "Writing Headers and Status Codes"
topic: http-networking
kind: api
summary: "Send response status codes and MIME types using res.writeHead() and res.setHeader() before sending body data."
tags: [http, headers, status-codes, response]
related: [creating-an-http-server, reading-request-method-and-url, serving-json-responses]
---
> **In one line:** Set response status codes and HTTP headers with res.writeHead() or res.setHeader() before sending body data.

## The idea

An HTTP response consists of two parts:
1. **The Header Block**: The HTTP status code (e.g. 200 OK, 404 Not Found) and metadata headers (e.g. `Content-Type`, `Set-Cookie`).
2. **The Body Payload**: The raw HTML, JSON, or binary data sent to the client.

Node provides two complementary methods for configuring response headers:

| Method | When to use | Can modify later? |
|---|---|---|
| **`res.setHeader(name, value)`** | Setting individual headers incrementally | **Yes**: headers are queued in memory until sent |
| **`res.writeHead(statusCode, headers)`** | Sending status code and flushing headers immediately | **No**: locks and commits headers directly to the wire |

```tree
HTTP Response Phases
  1. Header Configuration (res.setHeader / res.writeHead)
    Set Status: 200, 201, 400, 404, 500
    Set Headers: Content-Type, Cache-Control
  2. Body Streaming (res.write / res.end)
    Headers locked! Calling setHeader() now throws ERR_HTTP_HEADERS_SENT @red
```

## See it

Setting headers individually versus sending them atomically with `writeHead()`:

```javascript
// headers-demo.js
import http from 'node:http';

const server = http.createServer((req, res) => {
  // Method 1: Set headers individually
  res.setHeader('X-Powered-By', 'Node.js Core');
  res.setHeader('Cache-Control', 'no-store');

  if (req.url === '/created') {
    // Method 2: writeHead sends status code and flushes headers
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ created: true }));
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html');
  res.end('<h1>Welcome to our home page!</h1>');
});

server.listen(3000);
```

## Go deeper

Once any part of the body is written via `res.write()` or `res.end()`, Node flushes the headers to the network socket. At that moment, **`res.headersSent`** becomes `true`. Attempting to set or modify headers after `res.headersSent === true` throws a fatal runtime error:
```text
ERR_HTTP_HEADERS_SENT: Cannot set headers after they are sent to the client
```

HTTP response headers must be sent before any response body bytes are transmitted. You can set individual headers using res.setHeader(name, value) or send the HTTP status code and headers together using res.writeHead(statusCode, headers). Calling res.setHeader() after the response body has started streaming throws an ERR_HTTP_HEADERS_SENT error, a common bug when error handlers attempt to send 500 responses after partial writes.

## Watch out

- Never call `res.setHeader()` or `res.writeHead()` after writing body chunks or calling `res.end()`.
- Always check `if (!res.headersSent)` before sending error responses in asynchronous catch blocks.

## Remember

- `res.statusCode` or `res.writeHead()` sets the HTTP response status code.
- Always configure headers before sending body data with `res.write()` or `res.end()`.
- Setting headers after they have been flushed throws `ERR_HTTP_HEADERS_SENT`.
