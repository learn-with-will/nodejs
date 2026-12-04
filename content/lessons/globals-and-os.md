---
slug: globals-and-os
title: "globalThis, paths and OS info"
topic: process-and-environment
kind: concept
summary: "Use globalThis safely, read current module paths with import.meta.dirname, and query host CPU, memory, and platform via node:os."
goal: "Distinguish globalThis from module scope, resolve current file paths in ES Modules, and inspect host OS resources."
requires: [npm-scripts-and-lockfiles]
aliases: [the-globalthis-scope, dirname-and-filename-resolution, querying-os-information]
api: ["globalThis", "import.meta.dirname", "node:os"]
tags: [globals, globalthis, os, import-meta]
related: [env-and-cli-args, paths-and-normalization]
---
## Why you need it

> **Key idea:** Node.js gives every module **file location helpers**, **OS metrics**, and a shared **`globalThis`** object without leaking variables between files.

When Corner Café's receipt tool logs errors or reads a nearby `menu.json`, it needs to know where the file lives on disk and which operating system it runs on.

Understanding what is truly global versus local to one module keeps your codebase clean and portable across Windows, macOS, and Linux.

## `globalThis` vs. module scope

> **Key idea:** Top-level `const` and `let` stay **private to their own file**, while **`globalThis`** holds built-in runtime globals.

> **globalThis:** the standard JavaScript global object shared across your entire Node.js process (`console`, `fetch`, `setTimeout`, and `process` live here).

```javascript
// cafe-config.js
const secretPin = "4815"; // Private to cafe-config.js
globalThis.cafeBrand = "Corner Cafe";
```

In older guides you may see `global` instead of `globalThis`. Prefer `globalThis` because it works identically in Node.js, web browsers, and Web Workers. Better yet, share data with `export` and `import` rather than mutating `globalThis`.

## Finding your file's folder with `import.meta`

> **Key idea:** ES Modules expose **`import.meta.dirname`** and **`import.meta.filename`** directly in Node.js 20.11+ and Node.js 24.

> **You might think:** ES Modules have `__dirname` and `__filename` globals, or always require `fileURLToPath(import.meta.url)` to get the folder path.
>
> **Actually:** `__dirname` and `__filename` only exist in CommonJS, while modern Node.js provides `import.meta.dirname` and `import.meta.filename` natively on every ES Module.

```javascript
// host-info.js
import os from "node:os";

console.log("Folder:", import.meta.dirname);
console.log("File:", import.meta.filename);
console.log("Platform:", os.platform(), "Arch:", os.arch());
console.log("CPUs:", os.cpus().length);
console.log("Free GB:", (os.freemem() / 1024 ** 3).toFixed(1));
```

## Inspecting host hardware with `node:os`

| Helper | Returns | Corner Café use case |
|---|---|---|
| `os.platform()` | `"win32"`, `"linux"`, or `"darwin"` | Format OS-specific log hints |
| `os.cpus().length` | Logical CPU core count | Size worker pools later |
| `os.totalmem()` / `os.freemem()` | Total and free RAM in bytes | Monitor server memory health |
| `os.homedir()` / `os.tmpdir()` | User home or OS temp folder | Store temporary receipt exports |

Notice that `os.platform()` returns `"win32"` on both 32-bit and 64-bit Windows, and `os.arch()` tells you `"x64"` or `"arm64"`.

## Common mistakes

- **Using `__dirname` inside an ES Module:** CommonJS provides `__dirname`, while ESM throws `ReferenceError`; use `import.meta.dirname`.
- **Storing request or user state on `globalThis`:** shared globals collide across concurrent requests and make tests flaky.
- **Hardcoding `/tmp` for temporary files:** Windows has no `/tmp` folder; use `os.tmpdir()` instead.

## Recap

- Top-level variables stay scoped to their own module file; `globalThis` holds shared runtime globals.
- In ES Modules, read `import.meta.dirname` and `import.meta.filename` for the current script's location.
- Use `node:os` (`platform`, `cpus`, `freemem`, `tmpdir`) to inspect hardware and OS directories portably.

**Next:** let's read configuration from environment variables and command-line arguments using `process`.
