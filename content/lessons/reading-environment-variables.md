---
slug: reading-environment-variables
title: "Reading Environment Variables"
topic: globals-process-os
kind: api
summary: "Access system configuration, credentials, and port bindings through process.env and load .env files with --env-file."
tags: [process, env, config, security]
related: [the-globalthis-scope, command-line-arguments-argv, process-exit-codes]
---
> **In one line:** process.env exposes system environment variables as key-value strings for configuring applications across environments.

## The idea

The Twelve-Factor App methodology mandates strict separation of config from code. Passwords, API tokens, database connection strings, and server port numbers should never be hardcoded into source code files; they must be injected via **environment variables**.

Node exposes all active environment variables via the **`process.env`** object. Every property in `process.env` is represented as a string.

| Setting | Variable Example | Default Fallback Pattern |
|---|---|---|
| Server Port | `process.env.PORT` | `parseInt(process.env.PORT ?? '3000', 10)` |
| Environment | `process.env.NODE_ENV` | `process.env.NODE_ENV || 'development'` |
| Database URL | `process.env.DATABASE_URL` | Throw error if missing in production |

> **Tip:** In Node 20+, you can load local development `.env` files natively using the CLI flag `node --env-file=.env app.js` without installing the `dotenv` package.

## See it

Validating and extracting environment variables with sensible defaults:

```javascript
// config.js - Safe environment configuration
const PORT = parseInt(process.env.PORT ?? '8080', 10);
const NODE_ENV = process.env.NODE_ENV ?? 'development';
const DB_HOST = process.env.DB_HOST;

if (!DB_HOST && NODE_ENV === 'production') {
  console.error('FATAL: DB_HOST environment variable is missing.');
  process.exit(1);
}

console.log(`Server configured for ${NODE_ENV} on port ${PORT}`);
```

Testing this script with inline environment variables in bash:

```bash
PORT=4000 NODE_ENV=production DB_HOST=db.internal.net node config.js
# Output: Server configured for production on port 4000
```

## Go deeper

Because all values in `process.env` are strings:
- The boolean string `"false"` evaluates to truthy: `Boolean("false") === true`.
- Number comparisons fail if you don't parse them: `process.env.PORT + 1` results in `"80801"`.
Always coerce environment variables using `parseInt()`, `Number()`, or a schema validation library like **Zod** or **Envalid**.

Because process.env values are always returned as strings, you must explicitly parse numbers, booleans, and arrays before using them in application logic. For example, process.env.PORT || 3000 evaluates to a string if PORT="3000", which should be parsed with parseInt(PORT, 10). In 12-factor application architecture, environment variables store database credentials, API secret keys, log levels, and host URLs, keeping sensitive operational secrets out of source code repositories and version control histories.

In containerized cloud environments like Kubernetes and AWS Fargate, environment variables are injected into containers from ConfigMaps and Secret stores at pod startup. Using process.env allows container images to remain completely stateless and environment-agnostic, transitioning smoothly between local Docker desktop testing, staging clusters, and live production deployments without rebuilding code.

## Watch out

- Never commit `.env` files containing secret credentials to source control; add `.env` to `.gitignore`.
- Remember that `process.env.FLAG === 'true'` must be compared explicitly to handle boolean flags.

## Remember

- `process.env` contains all environment variables provided by the operating system.
- All values in `process.env` are strings; parse numbers and booleans explicitly.
- Use `node --env-file=.env` in modern Node to load local development variables.
