---
slug: dependencies-vs-dev-dependencies
title: "Dependencies vs devDependencies"
topic: modules-packages
kind: technique
summary: "Separate production runtime dependencies from development and build tooling using the --save-dev flag."
tags: [npm, dependencies, production, dev-dependencies]
related: [npm-init-and-package-json, semantic-versioning-rules, package-lock-and-npm-ci]
---
> **In one line:** Put packages needed at runtime in dependencies, and put linters, test runners, and build tools in devDependencies.

## The idea

When you install third-party packages from npm, you must decide where they belong in your `package.json`:

1. **`dependencies`**: Packages that your application executes in production (e.g. `express`, `pg`, `zod`, `redis`). If a package is omitted in production, the server will crash with a missing module error.
2. **`devDependencies`**: Packages required solely for building, testing, linting, or developing your application (e.g. `typescript`, `eslint`, `prettier`, `vitest`). These tools are never executed on production web servers.

| Category | Install Flag | Example Packages | Installed in Production? |
|---|---|---|---|
| **`dependencies`** | `npm install <pkg>` | `express`, `dotenv`, `jsonwebtoken` | **Yes** |
| **`devDependencies`** | `npm install -D <pkg>` | `typescript`, `eslint`, `supertest` | **No** (omitted with `--omit=dev`) |

> **Tip:** Keeping devDependencies separated reduces Docker container image sizes, accelerates deployment speeds, and minimizes production security attack surfaces.

## See it

Install production packages and development utilities using the respective flags:

```bash
# Install runtime dependencies (saved to "dependencies")
npm install express zod

# Install development tooling (saved to "devDependencies")
npm install --save-dev typescript eslint prettier
```

The resulting entries in your `package.json`:

```json
{
  "dependencies": {
    "express": "^4.21.2",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "eslint": "^9.16.0",
    "prettier": "^3.4.2",
    "typescript": "^5.7.2"
  }
}
```

## Go deeper

In production deployment environments (like Docker containers or CI runners), you can skip installing heavy development tooling by passing the `--omit=dev` flag:

```bash
npm ci --omit=dev
```

This command downloads only the essential runtime dependencies, cutting installation time and container size significantly.

Managing the boundary between dependencies and devDependencies is especially critical in containerized Docker workflows and automated CI/CD deployment pipelines. In production environments, running npm ci --omit=dev prevents installing heavyweight test runners, mock libraries, compilers, and development servers into the production image. This reduces Docker container image sizes, minimizes network transfer overhead across Kubernetes clusters, and significantly shrinks the attack surface by eliminating development-time utilities that could contain known security vulnerabilities.

## Watch out

- Never install build tools like TypeScript in `dependencies`; compiled JavaScript does not need the TypeScript compiler in production.
- Never install runtime packages in `devDependencies`; the application will crash when deployed to production.

## Remember

- Install runtime libraries with `npm install <package>`.
- Install build, test, and lint tools with `npm install -D <package>`.
- Use `npm ci --omit=dev` in production to avoid downloading development tooling.
