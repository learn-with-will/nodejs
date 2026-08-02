---
id: lesson-03
slug: npm-and-package-json
title: npm & package.json
level: beginner
order: 3
duration: 35
tags:
  - npm
  - package.json
  - semver
  - dependencies
  - scripts
---

# Learning Objectives

By the end of this lesson you will be able to:

- Create a project with `npm init` and read the key fields of **`package.json`**.
- Install, update, and remove packages, and tell **dependencies** from **devDependencies**.
- Read **semver** ranges like `^` and `~` and explain what `package-lock.json` guarantees.
- Automate tasks with **npm scripts** and run package binaries with **npx**.
- Understand the difference between `npm install` and `npm ci`.

# Why This Concept Exists

Almost no real project is built entirely from scratch. You lean on libraries — a web
framework, a date parser, a test runner. You need a way to **declare** which libraries
your project needs, **install** the exact versions, and **share** that setup with your
team and your servers so everyone gets the same result.

**npm** (Node Package Manager) is the tool for that, and **`package.json`** is the file
that records it. Together they turn "works on my machine" into a reproducible, shareable
project. npm ships with Node, so you already have it.

# Concept Explanation

## Creating a project

Run `npm init` to answer a few questions, or `npm init -y` to accept the defaults and
generate a `package.json` immediately:

```bash
npm init -y
```

A minimal `package.json` looks like:

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "type": "module",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "test": "node --test"
  },
  "dependencies": {},
  "devDependencies": {}
}
```

Important fields:

- **`name`** and **`version`** identify the package (version follows semver).
- **`type`** — `"module"` for ESM or `"commonjs"` (default) — see the previous lesson.
- **`main`** — the entry point when someone imports your package.
- **`scripts`** — named commands you can run with `npm run`.
- **`dependencies`** / **`devDependencies`** — the packages you use.
- **`bin`** — maps command names to executable files (for CLI tools).
- **`engines`** — the Node versions your package supports.

## Installing packages

```bash
npm install express          # add a runtime dependency
npm install --save-dev vitest  # add a dev-only dependency (or: -D)
npm install                  # install everything listed in package.json
npm uninstall express        # remove a dependency
npm update                   # update within the allowed semver ranges
```

- **`dependencies`** are needed to *run* the app (e.g. a web framework).
- **`devDependencies`** are needed only during *development* (test runners, linters,
  bundlers) and are skipped when installing with `--omit=dev`.

Installing writes files into **`node_modules/`** (never commit this folder) and records
the package under the right section of `package.json`.

## Semantic Versioning (semver)

Versions have three parts: **`MAJOR.MINOR.PATCH`**, e.g. `4.21.2`.

- **MAJOR** — breaking changes.
- **MINOR** — new, backward-compatible features.
- **PATCH** — backward-compatible bug fixes.

Ranges in `package.json` control which updates are allowed:

| Range | Example | Allows |
| --- | --- | --- |
| Caret `^` | `^4.21.2` | Patches **and** minors: `>=4.21.2 <5.0.0` |
| Tilde `~` | `~4.21.2` | Patches only: `>=4.21.2 <4.22.0` |
| Exact | `4.21.2` | That exact version |
| `*` / `latest` | `*` | Any version (avoid) |

`^` is npm's default and works because minor/patch releases shouldn't break your code.

## The lockfile

`package.json` records **ranges**; **`package-lock.json`** records the **exact** version
of every package (and its dependencies) that was actually installed. Commit the lockfile
— it guarantees that you, your teammates, and your production server install byte-for-byte
the same tree.

For clean, reproducible installs (CI, deploys), use **`npm ci`**, which installs strictly
from the lockfile and errors if it's out of sync — faster and safer than `npm install`.

## npm scripts

Scripts let you name common commands:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "test": "node --test",
    "lint": "eslint ."
  }
}
```

```bash
npm start        # shorthand for `npm run start`
npm test         # shorthand for `npm run test`
npm run dev      # any custom script needs `run`
npm run lint
```

`start` and `test` have shortcuts; every other script uses `npm run <name>`. npm also
supports `pre`/`post` hooks — a `pretest` script runs automatically before `test`.

## npx — run without installing

**`npx`** runs a package's binary, downloading it temporarily if needed. It's how you run
one-off tools without a global install:

```bash
npx cowsay "Hello"          # runs the cowsay CLI once
npx create-react-app my-app # scaffolds a project with the latest generator
```

# Key Terminology

| Term | Meaning |
| --- | --- |
| **npm** | The package manager bundled with Node. |
| **`package.json`** | The manifest declaring your project's metadata, scripts, and dependencies. |
| **dependency** | A package required to run the app. |
| **devDependency** | A package required only during development. |
| **semver** | Semantic Versioning: `MAJOR.MINOR.PATCH`. |
| **`package-lock.json`** | Records the exact installed versions for reproducible installs. |
| **`node_modules`** | Where npm installs packages; never committed to version control. |
| **npx** | Runs a package binary, fetching it on demand if necessary. |

# Common Mistakes

- **Committing `node_modules`.** It's large and reproducible from the lockfile. Add it to
  `.gitignore`.
- **Not committing `package-lock.json`.** Without it, installs can drift to different
  versions across machines.
- **Putting build/test tools in `dependencies`.** Test runners and linters belong in
  **devDependencies**.
- **Misreading `^` vs `~`.** `^1.2.3` allows new minors; `~1.2.3` allows only patches.
- **Using `npm install` in CI.** Prefer `npm ci` for deterministic, lockfile-exact
  installs.

# Best Practices

- **Commit `package.json` and `package-lock.json`; ignore `node_modules`.**
- **Use `npm ci` in CI/CD** for reproducible builds.
- **Keep runtime vs dev dependencies honest** so production installs stay lean.
- **Run `npm audit`** periodically to surface known vulnerabilities, and update
  deliberately.
- **Pin an `engines` field** so consumers know which Node versions you support.

# Summary

- **npm** manages packages; **`package.json`** declares your project.
- `npm install` adds packages to `node_modules` and records them; `--save-dev` marks dev
  tools.
- **semver** (`MAJOR.MINOR.PATCH`) plus ranges (`^`, `~`) control allowed updates.
- **`package-lock.json`** pins exact versions; **`npm ci`** installs strictly from it.
- **npm scripts** name your commands; **npx** runs binaries without a global install.

# Flash Cards

- **Q:** What do the three numbers in `4.21.2` mean? **A:** MAJOR.MINOR.PATCH — breaking changes, backward-compatible features, and bug fixes respectively.
- **Q:** What does `^1.4.0` allow? **A:** Updates up to but not including the next major: `>=1.4.0 <2.0.0` (minors and patches).
- **Q:** dependencies vs devDependencies? **A:** dependencies are needed to run the app; devDependencies are only needed during development (tests, linters, bundlers).
- **Q:** Why commit `package-lock.json`? **A:** It records exact installed versions so every machine installs an identical dependency tree.
- **Q:** What does `npx` do? **A:** Runs a package's binary, downloading it on demand if it isn't installed.

# Exercises

1. **Easy.** Run `npm init -y`, then `npm install` a small package (e.g. `chalk` or
   `dayjs`). Inspect how it appears in `package.json` and that `package-lock.json` was
   created.
2. **Medium.** Add `start` and `dev` scripts to `package.json` and run them with
   `npm start` and `npm run dev`. Add a `predev` script that logs a message and confirm it
   runs first.
3. **Challenging.** Explain the difference between `^2.3.4` and `~2.3.4` by listing which
   of `2.3.9`, `2.4.0`, and `3.0.0` each range permits. Then delete `node_modules` and
   reinstall with `npm ci`; describe what it used and why it's reproducible.

# Further Reading

- npm Docs — About `package.json`: https://docs.npmjs.com/cli/v10/configuring-npm/package-json
- npm Docs — `npm install`: https://docs.npmjs.com/cli/v10/commands/npm-install
- npm Docs — `npm ci`: https://docs.npmjs.com/cli/v10/commands/npm-ci
- npm Docs — About semantic versioning: https://docs.npmjs.com/about-semantic-versioning
- Node.js Learn — An introduction to the npm package manager: https://nodejs.org/en/learn/getting-started/an-introduction-to-the-npm-package-manager
