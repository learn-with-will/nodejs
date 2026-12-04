---
slug: package-json-and-npm
title: "package.json and npm dependencies"
topic: modules-and-packages
kind: task
summary: "Initialize package.json with npm init, separate runtime and dev dependencies, and read Semantic Versioning ranges."
goal: "Set up package.json, install runtime and development dependencies with npm, and interpret ^ and ~ version ranges."
requires: [commonjs-and-interop]
aliases: [npm-init-and-package-json, dependencies-vs-dev-dependencies, semantic-versioning-rules]
api: ["npm init -y", "npm install", "dependencies"]
tags: [npm, package-json, semver, dependencies]
related: [es-modules-in-node, npm-scripts-and-lockfiles]
---
## Why you need it

> **Key idea:** **`package.json`** is your project's manifest—it tracks its name, module mode, and every external package it needs.

Corner Café won't write every web framework, linter, or validator from scratch. You will install community packages from the **npm** registry and share your project so teammates get the exact same setup.

Without a `package.json`, nobody knows which packages your app depends on or how Node.js should load its `.js` files.

> **npm:** Node Package Manager, both the public registry of JavaScript packages and the `npm` CLI shipped with Node.js.

## Initializing `package.json`

> **Key idea:** Run `npm init -y` to generate `package.json`, then inspect its key fields.

```bash
mkdir corner-cafe && cd corner-cafe
npm init -y
```

**Result written to `package.json`:**

```json
// package.json
{
  "name": "corner-cafe",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs"
}
```

For a modern project, change `"type": "commonjs"` to `"type": "module"` (or run `npm pkg set type=module`).

## Runtime vs. development dependencies

> **Key idea:** Put libraries your live app runs on in **`dependencies`**, and build or lint tools in **`devDependencies`**.

| Flag | Saved under | Installed in production (`npm ci --omit=dev`)? | Example |
|---|---|---|---|
| `npm install pkg` | `dependencies` | Yes | `express` |
| `npm install -D pkg` | `devDependencies` | No | `eslint`, `typescript` |

Installing a package creates a `node_modules/` folder holding the package code and a `package-lock.json` file. Never commit `node_modules/` to Git—teammates recreate it with `npm install` or `npm ci`.

## Reading Semantic Versioning (SemVer)

> **Key idea:** Version numbers follow **`MAJOR.MINOR.PATCH`**, and `^` lets `npm` safely pull non-breaking updates.

> **SemVer (Semantic Versioning):** a three-part version scheme (`MAJOR.MINOR.PATCH`) signaling breaking changes, new features, or bug fixes.

| Range in `package.json` | Meaning | Example (`5.1.0` installed) |
|---|---|---|
| `"^5.1.0"` (caret, default) | Any `5.x.x` update (`>=5.1.0 <6.0.0`) | Allows `5.2.0`, blocks `6.0.0` |
| `"~5.1.0"` (tilde) | Patch updates only (`>=5.1.0 <5.2.0`) | Allows `5.1.4`, blocks `5.2.0` |
| `"5.1.0"` (exact) | Only that exact version | Blocks both `5.1.1` and `5.2.0` |

> **You might think:** Changing `^5.1.0` to `5.1.0` is the only way to guarantee everyone installs identical bytes.
>
> **Actually:** `package-lock.json` already pins exact resolved versions for every dependency and sub-dependency, even when `package.json` uses `^`.

## Try it

Create a throwaway folder outside your repo, run `npm init -y`, and switch `"type"` to `"module"` via the CLI:

```bash
npm init -y
npm pkg set type=module
node -p "require('./package.json').type"
```

Confirm Node prints `module`.

## Common mistakes

- **Committing `node_modules/` to Git:** `node_modules` can contain thousands of files and OS-specific binaries; put it in `.gitignore`.
- **Installing dev-only linters into `dependencies`:** production containers then download extra packages they never execute.
- **Misreading `^0.x.y` ranges:** before `1.0.0`, `^0.4.2` only allows patch bumps (`<0.5.0`) because minor releases may break APIs.

## Recap

- `npm init -y` creates `package.json`, your project's metadata and dependency manifest.
- Use `npm install pkg` for runtime `dependencies` and `npm install -D pkg` for `devDependencies`.
- SemVer uses `MAJOR.MINOR.PATCH`, where `^` permits compatible minor and patch updates and `~` permits patch updates only.

**Next:** let's lock down reproducible installs with `package-lock.json`, automate commands with `npm` scripts, and run tools via `npx`.
