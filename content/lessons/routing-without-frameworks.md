---
slug: routing-without-frameworks
title: "Building a Router without Frameworks"
topic: http-networking
kind: pattern
summary: "Implement a lightweight route dispatcher mapping HTTP methods and URL paths to dedicated handler functions."
tags: [http, routing, architecture, dispatcher]
related: [reading-request-method-and-url, parsing-url-and-query-strings, serving-json-responses]
---
> **In one line:** A route dispatcher maps HTTP methods and pathnames to specific handler functions without external frameworks.

## The idea

Frameworks like Express, Fastify, and Koa provide powerful routing engines. However, understanding how to construct a lightweight router from scratch in native Node illuminates how those frameworks work and keeps microservices lean and dependency-free.

In high-scale microservices serving millions of requests, avoiding third-party framework overhead saves CPU cycles and reduces dependency vulnerabilities. A native route dispatcher provides complete transparency over every step of request processing.

A router is essentially a **lookup table (or Map)**:
- Keys represent a combination of the **HTTP Method** and the **pathname** (e.g. `"GET /users"`).
- Values are the **handler functions** responsible for processing that specific request.

```tree
Route Dispatching Architecture
  Incoming Request: POST /api/items
    Dispatcher checks Route Map
      Key matches: "POST /api/items"
        -> Invoke handleCreateItem(req, res) @green
      No key matches
        -> Invoke handleNotFound(req, res) @amber
```

## See it

A complete, self-contained router in pure Node:

```javascript
// router-demo.js
import http from 'node:http';

const routes = {
  'GET /': (req, res) => res.end('Home page'),
  'GET /api/users': (req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' })
       .end(JSON.stringify([{ id: 1, name: 'Alice' }]));
  },
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const handler = routes[`${req.method} ${url.pathname}`];
  if (handler) {
    handler(req, res);
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' })
       .end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(3000);
```

## Go deeper

To handle dynamic parameters (like `/users/:id`), professional routing libraries compile path patterns into regular expressions (e.g. using `path-to-regexp`) or use radix trees (like Fastify's `find-my-way`). A radix tree organizes URL segments into hierarchical branches, allowing routing lookups to execute in sub-millisecond `O(k)` time.

Building a custom route dispatcher provides full control over middleware execution, error handling boundaries, and response serialization. It eliminates third-party dependency vulnerabilities, reduces cold-start overhead in serverless AWS Lambda or Google Cloud Functions, and keeps application architecture lightweight and transparent.

## Watch out

- Ensure your router strips trailing slashes (`/users/` vs `/users`) or normalizes them so routes match reliably.
- Always include a fallback 404 handler when no registered route matches.

## Remember

- A router maps pairs of `METHOD + pathname` to dedicated handler functions.
- Strip query parameters using `new URL(req.url, ...).pathname` before matching.
- Native dispatchers keep microservices fast, lightweight, and dependency-free.
