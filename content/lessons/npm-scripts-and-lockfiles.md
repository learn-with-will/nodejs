---
slug: npm-scripts-and-lockfiles
title: "Lockfiles, scripts and npx"
topic: modules-and-packages
kind: task
summary: "Keep installs identical with package-lock.json and npm ci, automate tasks with npm scripts, and run tools using npx."
goal: "Use package-lock.json with npm ci in CI, configure npm scripts, and invoke local or one-off CLI binaries with npx."
requires: [package-json-and-npm]
aliases: [package-lock-and-npm-ci, npm-scripts-automation, running-tools-with-npx]
api: ["npm ci", "npm run", "npx"]
tags: [npm, lockfile, scripts, npx]
related: [package-json-and-npm, globals-and-os]
---
## Why you need it

> **Key idea:** A **lockfile** freezes your exact dependency tree, while **`npm` scripts** and **`npx`** standardize every command your team runs.

A script works on your laptop, then fails on a teammate's machine because a sub-dependency released a bug last night. And remembering long flags like `node --watch --env-file=.env server.js` slows everyone down.

`package-lock.json`, `npm run`, and `npx` turn your project folder into a repeatable workspace for both humans and CI servers.

> **Lockfile:** `package-lock.json`, an auto-generated snapshot pinning the exact version and integrity hash of every installed package.

## `npm install` vs. `npm ci`

> **Key idea:** Use **`npm install`** while adding or updating packages, and **`npm ci`** in CI or deployments for a clean, locked install.

| Command | Reads | Updates `package-lock.json`? | Deletes existing `node_modules`? |
|---|---|---|---|
| `npm install` | `package.json` & lockfile | Yes, when versions change | No |
| `npm ci` | `package-lock.json` strictly | Never (fails if out of sync) | Yes, clean install every time |

Commit `package-lock.json` to Git alongside `package.json`. If someone edits `package.json` without updating the lockfile, `npm ci` catches the mismatch immediately instead of silently installing different versions.

## Automating commands with `npm` scripts

> **Key idea:** Define short aliases in `"scripts"` and run them anywhere with `npm run <name>`.

```json
// package.json
{
  "name": "corner-cafe",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "test": "node --test"
  }
}
```

Built-in lifecycle names like `start` and `test` have shortcuts (`npm start`, `npm test`), while custom names like `dev` use `npm run dev`. Inside `"scripts"`, `npm` automatically adds `node_modules/.bin` to `PATH`, so local tools run without a global install.

Need to pass extra flags to the underlying command? Add `--` before your flags:

```bash
npm test -- --watch
```

## Running tools on demand with `npx`

> **Key idea:** **`npx`** runs a package's CLI binary from local `node_modules/.bin` first, or fetches it temporarily if missing.

> **npx:** an npm command runner that executes local project binaries or one-off packages without polluting global installs.

```text
npx searches for a tool
  Found in ./node_modules/.bin?
    Yes -> Runs your project's exact pinned version @green
    No -> Found in global npm?
      Yes -> Runs global binary @blue
      No -> Prompts to download and run temporarily @amber
```

For example, `npx cowsay "Corner Cafe"` runs a quick one-off generator without adding `cowsay` to your project's `package.json`.

> **You might think:** You must install tools like TypeScript or ESLint globally (`npm install -g`) to run them from the command line.
>
> **Actually:** Install them locally as `devDependencies` and invoke them via `"scripts"` or `npx`, so every developer runs the exact same tool version.

## Try it

In your scratch folder, add a `"greet"` script to `package.json` and run it with `npm run`:

```bash
npm pkg set scripts.greet="node -e \"console.log('Welcome to Corner Cafe')\""
npm run greet
```

Check that `node` prints `Welcome to Corner Cafe`.

## Common mistakes

- **Adding `package-lock.json` to `.gitignore`:** ignoring the lockfile defeats reproducible builds across machines and CI.
- **Using `npm install` in CI pipelines:** `npm ci` is faster, wipes stale `node_modules`, and fails if the lockfile is out of date.
- **Forgetting `--` when passing flags through `npm run`:** `npm run dev --port 4000` sends `--port` to `npm` instead of your script; write `npm run dev -- --port 4000`.

## Recap

- Commit `package-lock.json` and use `npm ci` in CI and deployments for identical clean installs.
- Put common project commands in `package.json` `"scripts"` and run them with `npm run <name>` (or `npm start` / `npm test`).
- Use `npx` to execute local `node_modules/.bin` binaries or one-off CLI packages without global installs.

**You have finished chapter 2.** Next, chapter 3 explores Node.js globals, environment files, CLI arguments, and your first Corner Café CLI project.
