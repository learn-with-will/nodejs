---
slug: route-params-and-query-strings
title: "Route Params & Query Strings"
topic: web-apis-express
kind: api
summary: "Extract dynamic URL segments with req.params and read parsed search parameters from req.query."
tags: [express, params, query, routing]
related: [express-routing-and-verbs, parsing-json-bodies-in-express, modular-routes-with-express-router]
---
> **In one line:** Extract dynamic path parameters with req.params and URL search parameters with req.query.

## The idea

REST endpoints require two distinct ways to accept client parameters in URLs:

1. **Route Parameters (`req.params`)**:
   - Named URL segments identified by a colon prefix in the route path (e.g. `'/users/:userId/orders/:orderId'`).
   - Used to identify specific individual resources in the hierarchical path.
   - Populated on **`req.params`** as string properties.
2. **Query String Parameters (`req.query`)**:
   - Optional key-value pairs appended after the question mark in the URL (e.g. `'/products?category=books&sort=asc'`).
   - Used for filtering, sorting, searching, and pagination.
   - Automatically parsed by Express into **`req.query`**.

| Parameter Type | Defined in Path As | URL Example | Express Access |
|---|---|---|---|
| **Route Param** | `'/users/:id'` | `'/users/42'` | `req.params.id` (`"42"`) |
| **Query Param** | N/A (Dynamic) | `'/users?role=admin'` | `req.query.role` (`"admin"`) |

## See it

Combining route parameters and query parameters in an endpoint:

```javascript
// params-demo.js
import express from 'express';

const app = express();

// Route with dynamic parameter :category and query strings
app.get('/api/products/:category', (req, res) => {
  // 1. Extract route parameter
  const category = req.params.category;

  // 2. Extract parsed query parameters with defaults
  const limit = parseInt(req.query.limit ?? '10', 10);
  const sortBy = req.query.sort ?? 'name';

  res.json({
    category,
    limit,
    sortBy,
    filters: req.query,
  });
});

app.listen(3000);
```

Testing with curl:

```bash
curl "http://localhost:3000/api/products/electronics?limit=5&sort=price"
# {
#   "category": "electronics",
#   "limit": 5,
#   "sortBy": "price",
#   "filters": { "limit": "5", "sort": "price" }
# }
```

## Go deeper

All properties in `req.params` and `req.query` are strings. If a client requests `/items/42`, `req.params.id` is the string `"42"`, not the integer `42`. Always cast or validate numeric parameters using `parseInt(req.params.id, 10)` or schema validation libraries (like Zod) to avoid subtle bugs when querying databases.

## Watch out

- Remember that missing query parameters evaluate to `undefined`, whereas route parameters that do not match the path will fail to match the route entirely.
- In Express 4, query string parsing uses the `qs` library by default, which can parse nested objects (e.g. `?filter[age]=25`); validate inputs carefully.

## Remember

- Define dynamic route segments using colons: `app.get('/items/:id', ...)`.
- Access path parameters on `req.params` and URL search parameters on `req.query`.
- All extracted parameter values are strings; parse numbers and booleans explicitly.
