---
slug: npm-scripts-automation
title: "Automating Tasks with npm Scripts"
topic: modules-packages
kind: technique
summary: "Define lifecycle and custom runner scripts in package.json to automate builds, testing, linting, and starting servers."
tags: [npm, scripts, automation, cli]
related: [npm-init-and-package-json, running-tools-with-npx, package-lock-and-npm-ci]
---
> **In one line:** Define reusable task automation commands in package.json scripts to run tests, builds, and servers without global tools.

## The idea

Modern applications require numerous repetitive command-line workflows: running test suites, compiling TypeScript, formatting code, and launching production servers.

The **`scripts`** block in `package.json` provides a built-in task runner. When an npm script runs, npm automatically adds `./node_modules/.bin` to the operating system's `PATH`. This means you can invoke locally installed CLI tools (like `eslint`, `tsc`, or `prettier`) directly by name without installing them globally on your system.

| Script Type | Command | Invocation Syntax |
|---|---|---|
| **Standard shortcut** | `test`, `start` | `npm test` or `npm start` (no `run` needed) |
| **Custom script** | `build`, `lint`, `dev` | `npm run build`, `npm run lint` |
| **Pre-hook** | `prebuild` | Runs automatically immediately *before* `build` |
| **Post-hook** | `postbuild` | Runs automatically immediately *after* `build` |

> **Tip:** You can pass additional arguments into an npm script by separating them with a double-dash: `npm run test -- --grep="auth"`.

## See it

Here is a typical `scripts` configuration in a professional project:

```json
{
  "scripts": {
    "dev": "node --watch --env-file=.env src/server.js",
    "start": "node src/server.js",
    "prebuild": "npm run clean",
    "clean": "node -e "fs.rmSync('dist', { recursive: true, force: true })"",
    "build": "tsc --project tsconfig.json",
    "test": "node --test src/**/*.test.js",
    "lint": "eslint src/"
  }
}
```

To execute any custom script from the terminal:

```bash
npm run dev
npm run build
npm test
```

When `npm run build` executes, npm runs `prebuild` (which triggers `clean`) first, ensuring a fresh destination folder before the compiler runs.

## Go deeper

npm scripts execute in a subshell:
- On Unix/Linux/macOS, they run in `/bin/sh`.
- On Windows, they execute in `cmd.exe` (unless configured to use PowerShell).

To maintain cross-platform compatibility across operating systems, avoid shell-specific primitives like `rm -rf` or `export PORT=3000`. Instead, use Node's built-in APIs via `node -e` or cross-platform utilities like `rimraf` and `cross-env`.

## Watch out

- Running shell commands that contain unescaped user input can lead to command injection security risks.
- Remember to use `npm run <name>` for custom scripts; only `start`, `test`, and `restart` can omit the `run` keyword.

## Remember

- Locally installed CLI binaries in `node_modules/.bin` are accessible directly by name in npm scripts.
- Scripts named with `pre` and `post` prefixes run automatically before and after the main target.
- Use `npm test` and `npm start` as shorthand commands without typing `run`.
