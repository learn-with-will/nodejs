---
slug: npm-init-and-package-json
title: "Initializing Projects with npm init"
topic: modules-packages
kind: tool
summary: "Use npm init to generate package.json, define project metadata, specify author info, and configure license fields."
tags: [npm, package-json, init, tooling]
related: [dependencies-vs-dev-dependencies, package-lock-and-npm-ci, npm-scripts-automation]
---
> **In one line:** The package.json manifest describes your project metadata, dependencies, scripts, and runtime requirements.

## The idea

Every professional Node.js application or library begins with a **`package.json`** file located at the project root. This manifest acts as the central source of truth for:
1. **Metadata**: project name, semantic version, author, description, and open-source license.
2. **Dependencies**: list of production and development packages required by your application.
3. **Execution Scripts**: commands for running tests, build steps, and local dev servers.
4. **Configuration**: module format (`"type": "module"`), entry point (`"main"`), and Node version engine constraints.

You generate this file interactively using the **`npm init`** command, or scaffold a standard template instantly with the `-y` (yes) flag.

| Field | Purpose | Example |
|---|---|---|
| `name` | Unique package name (lowercase, URL-safe) | `"my-api-service"` |
| `version` | Current release following SemVer | `"1.0.0"` |
| `main` | Primary entry point file for library consumers | `"dist/index.js"` |
| `engines` | Specifies compatible Node.js versions | `{ "node": ">=22.0.0" }` |

## See it

Generate a new `package.json` in an empty directory:

```bash
# Initialize with interactive questionnaire
npm init

# Or accept all defaults immediately
npm init -y
```

The resulting generated manifest:

```json
{
  "name": "ecommerce-api",
  "version": "1.0.0",
  "description": "Backend order processing API",
  "main": "server.js",
  "type": "module",
  "scripts": {
    "test": "echo "Error: no test specified" && exit 1"
  },
  "keywords": ["node", "api", "ecommerce"],
  "author": "Will <will@example.com>",
  "license": "MIT"
}
```

## Go deeper

The `engines` field allows you to enforce that all developers and deployment servers run an acceptable Node version:
```json
{
  "engines": {
    "node": ">=20.0.0",
    "npm": ">=10.0.0"
  }
}
```
When combined with an `.npmrc` file containing `engine-strict=true`, npm will refuse to install dependencies on outdated or unsupported Node runtimes.

## Watch out

- Package names must be lowercase, URL-friendly, and cannot contain spaces or special characters.
- If creating a private commercial application, set `"private": true` to prevent accidental publishing to public npm registry.

## Remember

- `npm init -y` generates a standard `package.json` manifest instantly.
- The manifest tracks dependencies, scripts, and project metadata in one place.
- Set `"private": true` for proprietary applications to prevent accidental public publishing.
