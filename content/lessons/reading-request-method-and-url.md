---
slug: reading-request-method-and-url
title: "Inspecting req.method and req.url"
topic: http-networking
kind: api
summary: "Extract the HTTP verb and raw URL path from req (IncomingMessage) to route incoming client traffic."
tags: [http, request, routing, url, method]
related: [creating-an-http-server, writing-http-headers-and-status, parsing-url-and-query-strings]
---
> **In one line:** req.method and req.url reveal the client's HTTP action (GET, POST) and requested path for routing.

## The idea

When an HTTP client connects to your server, its request line contains:
1. An **HTTP Method** (verb): describes the desired action (e.g. `GET`, `POST`, `PUT`, `DELETE`).
2. A **Request URL**: the resource path and optional query parameters (e.g. `/users?limit=10`).

Node extracts these values onto the **`req`** object:
- **`req.method`**: An uppercase string (e.g. `'GET'`, `'POST'`).
- **`req.url`**: The raw URL string sent by the client, starting after the protocol and host (e.g. `'/api/products?sort=price'`).
- **`req.headers`**: An object containing all HTTP request headers with lowercase keys (e.g. `req.headers['content-type']`).

| Property | Data Type | Example Value |
|---|---|---|
| `req.method` | `string` (Uppercase) | `'GET'`, `'POST'`, `'DELETE'` |
| `req.url` | `string` | `'/items/42?active=true'` |
| `req.headers['authorization']` | `string` | `'Bearer token_abc123'` |
| `req.httpVersion` | `string` | `'1.1'` |

## See it

Inspecting incoming request properties to implement basic routing:

```javascript
// inspect-demo.js
import http from 'node:http';

const server = http.createServer((req, res) => {
  const { method, url } = req;
  const userAgent = req.headers['user-agent'] ?? 'unknown';

  console.log(`[${method}] ${url} from ${userAgent}`);

  if (method === 'GET' && url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'healthy', uptime: process.uptime() }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(3000);
```

## Go deeper

Notice that Node automatically lowercases all header keys in `req.headers` (e.g. `Host` becomes `req.headers.host`). In the HTTP specification (RFC 7230), header names are case-insensitive. Lowercasing them in Node prevents subtle bugs where `req.headers['Content-Type']` and `req.headers['content-type']` might fail to match.

In native Node HTTP servers, req.method provides the uppercase HTTP verb (GET, POST, PUT, DELETE), while req.url contains the URL string requested by the client. Because req.url includes the path and query string but lacks the protocol and host header, applications construct a standard WHATWG URL object via new URL(req.url, 'http://' + req.headers.host) to cleanly inspect pathname and query parameters.

When deploying behind reverse proxies like Nginx, Envoy, or AWS Application Load Balancers, the client's actual remote IP address and original requested protocol are passed via headers like X-Forwarded-For and X-Forwarded-Proto. Always inspect and validate proxy trust headers when determining client geolocation or enforcing HTTPS redirection.

## Watch out

- `req.url` contains the *entire* raw path including search parameters (e.g. `'/search?q=node'`); matching against `url === '/search'` will fail if a query string is present.
- Never trust header values like `req.headers['x-forwarded-for']` unless your server sits behind a trusted reverse proxy (like Nginx or Cloudflare).

## Remember

- `req.method` gives the uppercase HTTP verb (`GET`, `POST`, etc.).
- `req.url` holds the raw requested path and query string.
- All keys in `req.headers` are automatically normalized to lowercase.
