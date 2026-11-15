---
slug: serving-json-responses
title: "Serving JSON APIs"
topic: http-networking
kind: pattern
summary: "Serialize JavaScript objects to JSON, set the application/json Content-Type header, and finalize the response with res.end()."
tags: [http, json, api, rest]
related: [creating-an-http-server, writing-http-headers-and-status, reading-request-body-chunks]
---
> **In one line:** Return REST API responses by setting the application/json Content-Type header and passing stringified JSON to res.end().

## The idea

The overwhelming majority of modern backend Node services act as REST or GraphQL APIs communicating through **JSON (JavaScript Object Notation)**.

Serving a JSON response in pure Node requires three steps:
1. **Set Content-Type**: Set the `'Content-Type': 'application/json; charset=utf-8'` header so client parsers understand the payload format.
2. **Serialize Data**: Convert your JavaScript object into a JSON string using `JSON.stringify(data)`.
3. **Send Payload**: Pass the stringified JSON into **`res.end()`**.

| Step | Native Code | Purpose |
|---|---|---|
| 1. Header | `res.setHeader('Content-Type', 'application/json')` | Tells client to parse response as JSON |
| 2. Status | `res.statusCode = 200` | Sets HTTP status (200, 201, 400, etc.) |
| 3. Send | `res.end(JSON.stringify(payload))` | Sends payload bytes and closes connection |

## See it

A reusable helper function for sending JSON responses:

```javascript
// json-api-demo.js
import http from 'node:http';

function sendJson(res, statusCode, data) {
  const jsonString = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(jsonString, 'utf8'),
  });
  res.end(jsonString);
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/api/stats') {
    return sendJson(res, 200, {
      uptimeSeconds: Math.floor(process.uptime()),
      memoryUsageMB: (process.memoryUsage().rss / 1024 / 1024).toFixed(1),
      healthy: true,
    });
  }

  sendJson(res, 404, { error: 'Endpoint not found' });
});

server.listen(3000);
```

## Go deeper

Notice how the `sendJson` helper automatically calculates **`Buffer.byteLength(jsonString)`** for the `Content-Length` header. Providing an explicit `Content-Length` header informs the client exactly how many bytes to expect, enabling HTTP Keep-Alive connection reuse without chunked transfer overhead.

When building RESTful APIs with Node's native HTTP module, always set the 'Content-Type': 'application/json' header. Serialize JavaScript objects with JSON.stringify() and transmit them using res.end(). If JSON serialization fails (e.g. due to circular object references), catch the exception and return an HTTP 500 status code with an appropriate error payload to prevent hanging client connections.

## Watch out

- Attempting to pass a raw JavaScript object directly into `res.end({ hello: 'world' })` throws a `TypeError`; `res.end()` only accepts strings, Buffers, or Uint8Arrays.
- If the object contains circular references, `JSON.stringify()` will throw a `TypeError: Converting circular structure to JSON`.

## Remember

- Set the `'Content-Type': 'application/json'` header on all API responses.
- Always stringify JavaScript objects with `JSON.stringify()` before sending.
- Compute `Content-Length` using `Buffer.byteLength(jsonString)` for optimal HTTP performance.
