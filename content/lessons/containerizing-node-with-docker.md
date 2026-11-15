---
slug: containerizing-node-with-docker
title: "Containerizing Node Apps with Docker"
topic: testing-tooling-production
kind: tool
summary: "Build secure, lean production Docker images using multi-stage builds, non-root users, and dumb-init signal proxies."
tags: [docker, container, deployment, production]
related: [graceful-shutdown-patterns, environment-config-and-node-env, creating-executable-cli-binaries]
---
> **In one line:** Build lean, secure Node containers using multi-stage builds, non-root users, and NODE_ENV=production.

## The idea

Packaging your Node.js application inside a **Docker** container guarantees that code executes in an identical, isolated environment across local development, CI/CD testing, and cloud production servers.

A production-grade Dockerfile follows three core security and performance principles:
1. **Multi-stage builds**: Use a heavy build stage with compilers and development tools to build assets, and copy only production artifacts into a slim runtime image.
2. **Run as non-root user**: Running as `root` inside a container is a severe security vulnerability. Node official Docker images include a pre-configured `node` user.
3. **Handle PID 1 signal forwarding**: When Node runs as PID 1, it does not forward OS signals (`SIGTERM`) properly. Use lightweight init systems like `dumb-init` or `docker run --init`.

| Best Practice | Implementation | Benefit |
|---|---|---|
| **Non-root user** | `USER node` | Prevents container breakout vulnerabilities |
| **Lean runtime** | `FROM node:22-alpine` | Reduces image size from 1 GB to < 150 MB |
| **Deterministic install** | `RUN npm ci --omit=dev` | Fast, reproducible dependency installs |
| **Signal forwarding** | `dumb-init node server.js` | Forwards `SIGTERM` for graceful shutdowns |

## See it

A production-grade multi-stage Dockerfile:

```dockerfile
# Multi-stage Dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

FROM node:22-alpine
RUN apk add --no-cache dumb-init
ENV NODE_ENV=production
WORKDIR /app
COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev
COPY --chown=node:node --from=build /app/src ./src
USER node
EXPOSE 3000
CMD ["dumb-init", "node", "src/server.js"]
```

Building and running the container:

```bash
docker build -t my-api:latest .
docker run -p 3000:3000 my-api:latest
```

## Go deeper

Always create a **`.dockerignore`** file next to your `Dockerfile`:
```text
node_modules
dist
.git
.env
*.log
```
Ignoring `node_modules` prevents your local machine's OS-specific compiled binaries from accidentally being copied into the Linux container.

## Watch out

- Never run Docker containers as the default `root` user in production.
- Always run `npm ci --omit=dev` in the production stage to avoid bundling devDependencies.

## Remember

- Use multi-stage Docker builds to keep production images small and secure.
- Always execute as the non-root `USER node`.
- Use `dumb-init` or `docker --init` to forward `SIGTERM` signals for graceful shutdowns.
