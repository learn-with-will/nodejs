---
slug: modular-routes-with-express-router
title: "Modular Routing with express.Router"
topic: web-apis-express
kind: pattern
summary: "Break large APIs into modular, isolated controller files using express.Router() mounted on distinct path prefixes."
tags: [express, router, modular, architecture]
related: [express-routing-and-verbs, route-params-and-query-strings, express-app-setup]
---
> **In one line:** express.Router creates mini, modular route dispatchers that can be mounted under distinct path prefixes.

## The idea

Placing all routes in a single `server.js` file quickly creates an unmaintainable, monolithic script.

An **`express.Router`** instance is a complete routing and middleware subsystem (often called a "mini-app"):
- It behaves like an `app` instance (supporting `.get()`, `.post()`, `.use()`).
- It can be exported from its own dedicated file.
- It is mounted into the main application under a shared prefix: `app.use('/api/users', usersRouter)`.

```tree
Modular Router Architecture
  Main Application (app.js)
    User Router (/api/users)
      GET /
      POST /
    Order Router (/api/orders)
      GET /
      GET /:id
```

## See it

Creating a modular router for a user resource:

```javascript
// routes/users.js
import { Router } from 'express';

const router = Router();

// Matches GET /api/users
router.get('/', (req, res) => {
  res.json([{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }]);
});

// Matches GET /api/users/:id
router.get('/:id', (req, res) => {
  res.json({ id: req.params.id, name: 'User Details' });
});

export default router;
```

Mounting the router in the root application:

```javascript
// app.js
import express from 'express';
import usersRouter from './routes/users.js';

const app = express();
app.use(express.json());

// Mount router under '/api/users' prefix
app.use('/api/users', usersRouter);

app.listen(3000);
```

## Go deeper

By default, route parameters defined on parent paths are NOT accessible inside child routers. If you mount a router under `app.use('/organizations/:orgId/users', usersRouter)`, `req.params.orgId` will be `undefined` inside `users.js`!
To inherit parent parameters, pass **`{ mergeParams: true }`** when creating the router:
```javascript
const router = Router({ mergeParams: true });
// Now req.params.orgId is accessible!
```

As applications grow to dozens of endpoints, defining all routes in a single file becomes unmaintainable. Express.Router provides a mini-app router that encapsulates route handlers and middleware for specific domain resources. For example, a usersRouter mounted at app.use('/api/users', usersRouter) manages user-specific endpoints with clean modular separation and isolated middleware guards.

## Watch out

- Paths defined inside the router file are relative to where the router was mounted in `app.use()`.
- Remember to enable `mergeParams: true` if the router needs to access path parameters defined on the parent mount path.

## Remember

- `express.Router()` creates modular, isolated route controllers.
- Mount routers under URL prefixes with `app.use('/prefix', router)`.
- Pass `{ mergeParams: true }` when routers need to access parameters from parent paths.
