---
slug: parsing-url-and-query-strings
title: "Parsing URLs and Query Parameters"
topic: http-networking
kind: technique
summary: "Parse pathname and search parameters from req.url using the modern WHATWG URL API and URLSearchParams."
tags: [http, url, query-strings, whatwg]
related: [reading-request-method-and-url, reading-request-body-chunks, routing-without-frameworks]
---
> **In one line:** Use the standard WHATWG URL and URLSearchParams APIs to parse pathnames and query parameters from req.url.

## The idea

Clients frequently pass configuration, search filters, and pagination parameters inside the URL query string:
> `GET /api/products?category=electronics&sort=desc&limit=20`

Because `req.url` only contains the relative path (e.g. `'/api/products?category=electronics'`), passing it directly to the WHATWG `URL` constructor requires a base URL.

The standard pattern in modern Node:
```javascript
const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
```

| URL Property | What it returns for `/products?sort=price` |
|---|---|
| `parsedUrl.pathname` | `'/products'` (Clean path for routing) |
| `parsedUrl.search` | `'?sort=price'` (Raw query string) |
| `parsedUrl.searchParams` | A `URLSearchParams` instance for easy parameter lookups |

## See it

Extracting route paths and query parameters cleanly:

```javascript
// url-demo.js
import http from 'node:http';

const server = http.createServer((req, res) => {
  // Construct standard WHATWG URL using the Host header
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  const pathname = parsedUrl.pathname;
  const searchParams = parsedUrl.searchParams;

  if (pathname === '/api/search') {
    const query = searchParams.get('q') ?? '';
    const limit = parseInt(searchParams.get('limit') ?? '10', 10);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ search: query, limit, results: [] }));
    return;
  }

  res.writeHead(404).end('Not Found');
});

server.listen(3000);
```

Testing with query strings in curl:

```bash
curl "http://localhost:3000/api/search?q=nodejs&limit=5"
# {"search":"nodejs","limit":5,"results":[]}
```

## Go deeper

Legacy Node code often imported the `url` module's legacy API: `url.parse(req.url, true)`. That legacy API has been formally **deprecated** due to security parsing inconsistencies and performance limitations. Always use the modern, web-standard **WHATWG URL** API.

The modern WHATWG URLSearchParams API makes querying parameters clean and reliable. Methods like searchParams.get('key'), searchParams.getAll('tags'), and searchParams.has('filter') eliminate manual string splitting. In addition, URLSearchParams automatically decodes percent-encoded characters (like spaces and punctuation), protecting applications from malformed query string parsing vulnerabilities.

The WHATWG URL implementation in Node is written in optimized C++ and compiled directly into the binary. It handles edge cases like Punycode domain normalization (converting international domain names), default port stripping, and path segment resolution, guaranteeing standard-compliant URL parsing for mission-critical web applications.

## Watch out

- `searchParams.get(key)` returns the *first* occurrence; if a client passes `?tag=a&tag=b`, use `searchParams.getAll('tag')` to receive an array.
- Missing query parameters return `null`, not `undefined`.

## Remember

- Parse incoming URLs using the standard WHATWG `new URL(req.url, 'http://localhost')`.
- Use `url.pathname` to match routes without query string pollution.
- Read query parameters using `url.searchParams.get(key)`.
