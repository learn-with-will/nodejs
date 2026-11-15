---
slug: express-routing-and-verbs
title: "Express Routing and HTTP Verbs"
topic: web-apis-express
kind: api
summary: "Define clean endpoint handlers for GET, POST, PUT, PATCH, and DELETE using expressive app method functions."
tags: [express, routing, rest, verbs]
related: [express-app-setup, route-params-and-query-strings, modular-routes-with-express-router]
---
> **In one line:** Express provides intuitive app methods corresponding to HTTP verbs for mapping REST endpoints.

## The idea

RESTful architecture relies on standard HTTP verbs to describe actions performed on resources:
- **`GET`**: Retrieve resources (must be safe and idempotent).
- **`POST`**: Create a new resource.
- **`PUT`**: Completely replace an existing resource.
- **`PATCH`**: Partially update specific fields on an existing resource.
- **`DELETE`**: Remove a resource.

Express mirrors these verbs directly with corresponding application routing methods: `app.get()`, `app.post()`, `app.put()`, `app.patch()`, and `app.delete()`.

| HTTP Verb | Express Method | Typical Status Code | Example |
|---|---|---|---|
| **GET** | `app.get('/items', ...)` | 200 OK | Fetching all products |
| **POST** | `app.post('/items', ...)` | 201 Created | Creating a new order |
| **PUT** | `app.put('/items/:id', ...)` | 200 OK | Replacing an existing profile |
| **PATCH** | `app.patch('/items/:id', ...)` | 200 OK | Updating user email address |
| **DELETE** | `app.delete('/items/:id', ...)` | 204 No Content | Deleting a record |

## See it

Implementing a complete CRUD resource endpoint in Express:

```javascript
// crud-routes.js
import express from 'express';

const app = express();
app.use(express.json());

let items = [{ id: 1, name: 'Keyboard' }];

app.get('/api/items', (req, res) => {
  res.json(items);
});

app.post('/api/items', (req, res) => {
  const item = { id: Date.now(), ...req.body };
  items.push(item);
  res.status(201).json(item);
});

app.delete('/api/items/:id', (req, res) => {
  items = items.filter((i) => i.id !== Number(req.params.id));
  res.status(204).end();
});

app.listen(3000);
```

## Go deeper

Express also provides **`app.all(path, handler)`**, which matches incoming requests on that path across *all* HTTP verbs. This is useful for attaching authentication checks or rate limiting to specific resource endpoints before method-specific handlers run.

REST architectural standards recommend returning specific HTTP status codes: 200 OK for successful reads, 201 Created with a Location header for newly created entities, 204 No Content for successful deletions, 400 Bad Request for validation errors, and 404 Not Found when a resource does not exist. Adhering to these conventions ensures consistent client API integration.

## Watch out

- Route registration order matters: Express evaluates routes top-to-bottom. If a generic route (`/items/:id`) is placed above a specific route (`/items/search`), the generic handler will intercept the request!
- Never use `GET` requests to perform state-mutating actions (like deleting records).

## Remember

- Express maps HTTP verbs directly: `app.get()`, `app.post()`, `app.put()`, `app.delete()`.
- Express evaluates routes in the exact order they are declared.
- Return appropriate HTTP status codes (200 OK, 201 Created, 204 No Content).
