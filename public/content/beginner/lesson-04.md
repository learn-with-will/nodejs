---
id: lesson-04
slug: globals-and-process
title: The Global Scope & the process Object
level: beginner
order: 4
duration: 30
tags:
  - process
  - globals
  - env
  - argv
  - cli
---

# Learning Objectives

By the end of this lesson you will be able to:

- List globals Node provides without an import, and explain how they differ from the
  browser.
- Read command-line arguments from **`process.argv`**.
- Read configuration from **`process.env`** and load a `.env` file.
- Control how a program ends with exit codes (`process.exit` / `process.exitCode`).
- Use `__dirname`/`__filename` (CJS) and their ESM equivalents.

# Why This Concept Exists

Every program needs to talk to the world it runs in: *What arguments did the user pass?
What configuration is set? Where am I running? How do I signal success or failure?*

In the browser that world is a web page, exposed through `window`. In Node the world is
the **operating system and the process**, exposed through the global **`process`**
object. Learning `process` is how you make a script configurable, scriptable, and
well-behaved on the command line.

# Concept Explanation

## The global object

Node's global object is **`globalThis`** (the standard name; `global` is a Node-specific
alias). A handful of things are available everywhere without importing:

- **`process`** — information about and control over the current process.
- **`console`** — logging (`console.log`, `console.error`, …).
- **`Buffer`** — raw binary data.
- **Timers** — `setTimeout`, `setInterval`, `setImmediate`, `queueMicrotask`.
- **Web-standard APIs** — `URL`, `TextEncoder`/`TextDecoder`, `structuredClone`,
  `AbortController`, and `fetch` (stable since Node 21).
- **CommonJS-only** — `__dirname`, `__filename`, `require`, `module`, `exports`.

There is **no `window`, `document`, `alert`, or `localStorage`** — those are browser-only.

## `process.argv` — command-line arguments

`process.argv` is an array of the arguments the program was launched with:

- `argv[0]` — the path to the `node` executable
- `argv[1]` — the path to your script
- `argv[2]` onward — the arguments *you* passed

```javascript
// greet.js
const args = process.argv.slice(2); // drop node + script path
const name = args[0] || 'world';
console.log(`Hello, ${name}!`);
```

```bash
node greet.js Ada
# Hello, Ada!
```

For anything beyond the simplest cases, parse flags with the built-in `util.parseArgs`
(covered in the CLI lesson).

## `process.env` — environment variables

`process.env` holds the environment variables visible to the process. It's the standard
way to inject configuration and **secrets** without hard-coding them:

```javascript
const port = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';
console.log(`Starting on port ${port} (production: ${isProd})`);
```

```bash
# set a variable for one run (macOS/Linux)
PORT=8080 NODE_ENV=production node server.js
```

> **Values are always strings.** `process.env.PORT` is `"8080"`, not the number `8080`.
> Convert with `Number(...)` when you need a number.

Modern Node can load a **`.env`** file for you with the `--env-file` flag, so you don't
need a third-party package:

```bash
node --env-file=.env server.js
```

## Ending the program: exit codes

By convention a process exits with code **`0`** for success and a **non-zero** code for
failure. Prefer setting **`process.exitCode`** and letting the program finish naturally,
rather than calling `process.exit()`, which terminates *immediately* and can cut off
pending writes:

```javascript
if (!process.env.API_KEY) {
  console.error('Missing API_KEY');
  process.exitCode = 1; // marks failure; lets buffered output flush
  return;
}
```

## `__dirname`, `__filename`, and paths

In CommonJS, `__dirname` is the directory of the current file and `__filename` is its
full path — handy for building paths to nearby files:

```javascript
const path = require('node:path');
const configPath = path.join(__dirname, 'config.json');
```

`__dirname` is the file's location; **`process.cwd()`** is the directory you launched
`node` from — they are often different. In ES Modules there is no `__dirname`; derive it:

```javascript
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
```

## Reacting to process events

`process` is an event emitter. Useful signals include graceful shutdown on `SIGINT`
(Ctrl+C) and a last-resort `uncaughtException` handler:

```javascript
process.on('SIGINT', () => {
  console.log('\nShutting down…');
  process.exit(0);
});
```

# Key Terminology

| Term | Meaning |
| --- | --- |
| **`globalThis`** | The standard global object (`global` is Node's alias). |
| **`process`** | The global object representing the running Node process. |
| **`process.argv`** | Array of command-line arguments. |
| **`process.env`** | Object of environment variables (all string values). |
| **exit code** | A number the process returns; `0` = success, non-zero = failure. |
| **`process.cwd()`** | The working directory the process was launched from. |
| **`__dirname`** | (CJS) the directory containing the current file. |

# Common Mistakes

- **Forgetting to `slice(2)`** — the first two `argv` entries are the node binary and the
  script, not user input.
- **Treating env values as numbers/booleans.** They are strings; `process.env.DEBUG` is
  `"false"` (which is *truthy*!). Compare explicitly.
- **Hard-coding secrets** in source instead of reading them from `process.env`.
- **Calling `process.exit()` too eagerly**, which can truncate `stdout` writes still in
  flight — set `process.exitCode` instead where possible.
- **Reaching for `window` or `localStorage`** — they don't exist in Node.

# Best Practices

- **Read configuration and secrets from `process.env`**, with sensible fallbacks.
- **Prefer `process.exitCode`** over `process.exit()` unless you truly must stop now.
- **Use `path.join(__dirname, …)`** (or the ESM equivalent) to reference files relative
  to your module, not `cwd`.
- **Handle `SIGINT`/`SIGTERM`** for graceful shutdown in long-running services.
- **Use `--env-file`** for local config instead of adding a dependency.

# Summary

- Node's globals include `process`, `console`, `Buffer`, timers, and web APIs like
  `fetch` — but **no browser globals**.
- **`process.argv`** gives command-line arguments (slice off the first two).
- **`process.env`** exposes environment variables as **strings**; `--env-file` loads a
  `.env`.
- Signal success/failure with **exit codes**; prefer `process.exitCode`.
- Use **`__dirname`** (CJS) or `import.meta.url` (ESM) to locate files near your module;
  `process.cwd()` is where you launched Node.

# Flash Cards

- **Q:** What are `process.argv[0]` and `process.argv[1]`? **A:** The path to the `node` executable and the path to your script; real arguments start at index 2.
- **Q:** What type are all `process.env` values? **A:** Strings — convert to number/boolean explicitly.
- **Q:** Which exit code means success, and how do you set failure gracefully? **A:** `0` means success; set `process.exitCode = 1` (non-zero) to signal failure while letting output flush.
- **Q:** What's the difference between `__dirname` and `process.cwd()`? **A:** `__dirname` is the current file's directory; `process.cwd()` is the directory you launched `node` from.
- **Q:** How do you load a `.env` file without a dependency? **A:** Run Node with `--env-file=.env`.

# Exercises

1. **Easy.** Write `args.js` that prints every user-supplied argument on its own line
   (remember to `slice(2)`). Test it with several words.
2. **Medium.** Write `config.js` that reads `PORT` and `NODE_ENV` from `process.env` with
   defaults, converting `PORT` to a number. Run it with and without the variables set,
   including via `--env-file`.
3. **Challenging.** Write a script that exits with code `1` and a helpful message if a
   required env var is missing, and `0` otherwise, using `process.exitCode`. Verify the
   code afterward with `echo $?` (macOS/Linux) or `echo %ERRORLEVEL%` (Windows).

# Further Reading

- Node.js API — `process`: https://nodejs.org/api/process.html
- Node.js API — `process.argv`: https://nodejs.org/api/process.html#processargv
- Node.js API — `process.env`: https://nodejs.org/api/process.html#processenv
- Node.js Learn — Read environment variables: https://nodejs.org/en/learn/command-line/how-to-read-environment-variables-from-nodejs
- Node.js Global objects: https://nodejs.org/api/globals.html
