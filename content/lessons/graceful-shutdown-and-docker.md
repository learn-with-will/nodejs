---
slug: graceful-shutdown-and-docker
title: "Graceful shutdown and Docker containers"
topic: security-and-deployment
kind: task
summary: "Drain active HTTP requests and close database connections on SIGTERM, and package Node.js 24 apps into lean non-root Docker images."
goal: "Implement graceful SIGTERM/SIGINT shutdown handlers and write a production Dockerfile for Node.js 24 LTS."
requires: [security-and-permissions]
aliases: [graceful-shutdown-patterns, containerizing-node-with-docker]
api: ["SIGTERM", "server.close()", "Dockerfile"]
tags: [docker, shutdown, production, deployment]
related: [security-and-permissions, stdio-and-exit-codes, project-cafe-production-service]
---
## Why you need it

> **Key idea:** Production servers must **drain in-flight requests** on `SIGTERM` before exiting, and **Docker** images should stay small, deterministic, and non-root.

When Corner Café deploys an update, Kubernetes or Docker sends `SIGTERM` to stop the old container. If your server kills immediately, customers paying at that instant receive connection resets and half-written SQLite rows.

Meanwhile, copying `node_modules/` into Docker or running as `root` bloats image sizes and weakens container security.

## Draining connections on `SIGTERM` / `SIGINT`

> **Key idea:** Stop accepting new requests with **`server.close()`**, close databases and timers inside the callback, and keep a short **force-exit fallback timer** (`unref()`'d).

```javascript
// shutdown.js
function attachShutdown(server, db) {
  let shuttingDown = false;
  const stop = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received, draining connections...`);
    const force = setTimeout(() => process.exit(1), 10_000).unref();
    server.close(() => {
      db.close();
      clearTimeout(force);
      console.log("Clean shutdown complete.");
    });
  };
  process.on("SIGTERM", () => stop("SIGTERM"));
  process.on("SIGINT", () => stop("SIGINT"));
}
```

Calling `.unref()` on the 10-second safety timer ensures the fallback timer itself never prevents Node.js from exiting once `server.close()` finishes cleanly.

## Writing a production Node.js 24 `Dockerfile`

> **Key idea:** Pin `node:24-slim`, copy `package*.json` first for layer caching, install with **`npm ci --omit=dev`**, and run as the non-root **`node`** user.

```dockerfile
# Dockerfile
FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

Notice two crucial choices:
1. Copying `package*.json` and running `npm ci --omit=dev` *before* `COPY . .` reuses Docker's build cache whenever your app code changes without dependency changes.
2. Switching to `USER node` drops root privileges inside the container, and adding a `.dockerignore` file (`node_modules`, `.env`, `.git`) prevents leaking local secrets or OS-compiled packages into the image.

> **You might think:** Running `CMD ["npm", "start"]` inside Docker behaves identically to `CMD ["node", "server.js"]`.
>
> **Actually:** Wrapping Node.js inside `npm` can swallow or delay `SIGTERM` signals in containers; invoke `["node", "server.js"]` directly in Docker `CMD` so `node` receives `SIGTERM` as PID 1 (or with `--init`).

## Try it

Review your own project folder and confirm you have a `.dockerignore` excluding `node_modules` and `.env`, then inspect `Dockerfile` syntax against the example above.

## Common mistakes

- **Using `CMD ["npm", "start"]` in Docker:** `npm` sits between Docker and `node`, which can interfere with clean `SIGTERM` delivery.
- **Running containers as `root`:** `node:24-slim` ships a built-in unprivileged `node` user—always switch with `USER node`.
- **Copying local `node_modules/` into Docker:** always exclude `node_modules` in `.dockerignore` and run `npm ci --omit=dev` inside the image build.

## Recap

- On `SIGTERM` and `SIGINT`, call `server.close()` first and close databases/pools after active requests drain.
- Guard shutdowns with a `.unref()` fallback timeout so stuck sockets never hang exits indefinitely.
- In Docker, base on `node:24-slim`, exclude `node_modules` via `.dockerignore`, run `npm ci --omit=dev`, switch to `USER node`, and invoke `["node", "server.js"]` directly.

**Next:** complete the course with the **Corner Café production order service** capstone project.
