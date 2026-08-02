---
id: lesson-21
slug: packaging-and-deploying
title: Packaging & Deploying Node.js Apps
level: advanced
order: 21
duration: 40
tags:
  - deployment
  - production
  - docker
  - lts
  - configuration
---

# Learning Objectives

By the end of this lesson you will be able to:

- Pick and pin a **runtime** (an LTS release) and set **`NODE_ENV=production`**.
- Configure an app through the **environment**, not code.
- Implement **graceful shutdown** on `SIGTERM`/`SIGINT`.
- Keep a service alive with a **process manager** or container orchestrator.
- Containerize a Node app with a lean, secure **Dockerfile**.

# Why This Concept Exists

Code that runs on your laptop isn't automatically ready for production. A deployed service
must start reliably, be configured per environment, survive restarts, shut down without
dropping requests, and run on a supported, secure runtime. This lesson covers the practices
that turn "it works locally" into "it runs in production."

# Concept Explanation

## Choose and pin the runtime

Run an **Active LTS** release (Node **24 "Krypton"** as of mid-2026) for stability and
security updates. Pin the version so every environment matches:

- **`engines`** in `package.json` documents supported versions.
- An **`.nvmrc`** file (or Volta config) pins the version for developers.
- A specific **Docker base image tag** (e.g. `node:24-alpine`) pins it in production.

## Set `NODE_ENV=production`

Many libraries — including Express — enable optimizations and disable dev-only overhead when
`NODE_ENV` is `production`. Always set it in production:

```bash
NODE_ENV=production node server.js
```

## Configure through the environment

Don't bake environment-specific values into code. Read ports, database URLs, and feature
flags from **`process.env`** (this is the "config" tenet of the **twelve-factor app**),
supplying them via the platform, a `.env` file (`--env-file`), or a secrets manager:

```javascript
const config = {
  port: Number(process.env.PORT) || 3000,
  dbUrl: process.env.DATABASE_URL,
  logLevel: process.env.LOG_LEVEL || 'info',
};
```

## Install only what production needs

Use the **lockfile** for reproducible installs and skip dev tooling:

```bash
npm ci --omit=dev   # exact, clean install without devDependencies
```

## Graceful shutdown

When a platform stops your app it sends **`SIGTERM`** (and Ctrl+C sends `SIGINT`). Handle
them: stop accepting new connections, finish in-flight requests, close resources, then exit.
Dropping this step means killed requests and corrupted work on every deploy:

```javascript
const server = app.listen(port);

function shutdown(signal) {
  console.log(`${signal} received, shutting down…`);
  server.close(() => {
    // close DB pools, flush logs, etc.
    process.exit(0);
  });
  // Safety net: force-exit if it hangs
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
```

## Keep it running

A Node process can crash. In production something must **restart** it:

- A **process manager** like **`pm2`** or an OS service manager like **systemd**.
- A **container orchestrator** (Kubernetes, ECS) that restarts unhealthy containers.

Expose a **health-check** endpoint (e.g. `GET /health` returning `200`) so the platform
knows whether your app is alive. **Log to stdout/stderr** and let the platform collect the
output, rather than writing your own log files.

## A production Dockerfile

A lean, secure image uses a pinned base, installs only production deps, and runs as a
**non-root** user:

```dockerfile
FROM node:24-alpine

# App directory
WORKDIR /app

# Install production deps first (better layer caching)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the rest of the source
COPY . .

ENV NODE_ENV=production
EXPOSE 3000

# Run as the built-in non-root 'node' user
USER node

CMD ["node", "server.js"]
```

Copying `package*.json` and installing **before** copying the source lets Docker cache the
dependency layer, so code-only changes rebuild fast.

> **Single Executable Applications (SEA):** Node can bundle your app and the runtime into
> one executable file. It's a newer, evolving feature — check the docs for its current
> status before relying on it in production.

# Key Terminology

| Term | Meaning |
| --- | --- |
| **LTS** | Long-Term Support release line — use it in production. |
| **`NODE_ENV`** | Environment flag; `production` enables optimizations. |
| **twelve-factor config** | Storing configuration in the environment, not code. |
| **`npm ci --omit=dev`** | Reproducible install without devDependencies. |
| **graceful shutdown** | Finishing in-flight work before exiting on a signal. |
| **process manager** | A supervisor (pm2/systemd/orchestrator) that restarts the app. |

# Common Mistakes

- **Running an odd-numbered / non-LTS release** in production.
- **Forgetting `NODE_ENV=production`**, leaving dev overhead and slower defaults on.
- **Hard-coding config** instead of reading `process.env`.
- **No graceful shutdown**, so deploys drop live requests.
- **Shipping devDependencies** or running as **root** in the container.
- **Writing log files** instead of logging to stdout/stderr for the platform to collect.

# Best Practices

- **Run an Active LTS** and **pin** it (`engines`, `.nvmrc`, image tag).
- **Set `NODE_ENV=production`** and configure via the **environment**.
- **`npm ci --omit=dev`** for reproducible, lean installs.
- **Handle `SIGTERM`/`SIGINT`** for graceful shutdown; add a **health check**.
- **Supervise** the process and **log to stdout/stderr**.
- **Containerize** with a pinned base, production-only deps, and a **non-root** user.

# Summary

- Deploy on an **Active LTS** runtime, **pinned** across environments.
- Turn on **`NODE_ENV=production`** and read all config from the **environment**.
- Install with **`npm ci --omit=dev`** for reproducible, dev-free builds.
- Implement **graceful shutdown** on `SIGTERM`/`SIGINT` and expose a **health check**.
- Keep the app alive with a **process manager/orchestrator**, log to **stdout/stderr**, and
  ship a lean, **non-root** Docker image.

# Flash Cards

- **Q:** Which runtime line should production use? **A:** An Active LTS release (e.g. Node 24 "Krypton"), pinned across environments.
- **Q:** Why set `NODE_ENV=production`? **A:** Libraries like Express enable optimizations and skip dev-only overhead when it's set.
- **Q:** Which signal do platforms send to stop your app, and what should you do? **A:** `SIGTERM` — stop accepting connections, finish in-flight requests, close resources, then exit (graceful shutdown).
- **Q:** Which install command is reproducible and skips devDependencies? **A:** `npm ci --omit=dev`.
- **Q:** Two Dockerfile habits for a secure, small image? **A:** Pin the base image tag and run as a non-root user (plus install only production deps and leverage layer caching).

# Exercises

1. **Easy.** Add an `engines` field and a `.nvmrc` to a project pinning an LTS version. Start
   the app with `NODE_ENV=production` and confirm via `process.env.NODE_ENV`.
2. **Medium.** Add graceful shutdown to an HTTP/Express server: on `SIGTERM`/`SIGINT`, call
   `server.close()`, log, and exit — with a forced-exit safety timeout. Test it with Ctrl+C.
3. **Challenging.** Write a Dockerfile that installs with `npm ci --omit=dev`, sets
   `NODE_ENV=production`, runs as the non-root `node` user, and exposes a `/health` endpoint.
   Build and run it, and verify the health check responds.

# Further Reading

- Node.js — Deploying Node.js apps / going to production: https://nodejs.org/en/learn/getting-started/nodejs-the-difference-between-development-and-production
- Docker — Dockerize a Node.js web app: https://nodejs.org/en/learn/getting-started/nodejs-docker-webapp
- The Twelve-Factor App — Config: https://12factor.net/config
- Node.js API — Single executable applications: https://nodejs.org/api/single-executable-applications.html
- Node.js — Previous releases & LTS schedule: https://nodejs.org/en/about/previous-releases
