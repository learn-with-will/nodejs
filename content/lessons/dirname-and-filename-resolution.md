---
slug: dirname-and-filename-resolution
title: "__dirname and __filename Resolution"
topic: globals-process-os
kind: api
summary: "Locate executing directories and files in CommonJS using __dirname and replicate them in ESM with import.meta.url."
tags: [filesystem, dirname, filename, esm, commonjs]
related: [the-globalthis-scope, process-exit-codes, standard-io-streams]
---
> **In one line:** Determine the absolute directory and file path of the currently executing module in both CommonJS and ES Modules.

## The idea

When reading configuration files, templates, or assets relative to the current source code file, relying on `process.cwd()` is dangerous because the current working directory changes depending on where the user ran the terminal command.

To guarantee reliable file paths, you must resolve paths relative to the current module's location:
- In **CommonJS**, Node injects `__dirname` (the absolute directory path) and `__filename` (the absolute file path).
- In **ES Modules**, `__dirname` does not exist. Instead, you derive it using the standard **`import.meta.url`** property paired with `fileURLToPath` from `node:url`.

| System | Directory Path | File Path |
|---|---|---|
| **CommonJS** | `__dirname` | `__filename` |
| **ES Modules** | `fileURLToPath(new URL('.', import.meta.url))` | `fileURLToPath(import.meta.url)` |

> **Note:** `import.meta.dirname` and `import.meta.filename` were added natively in **Node.js 20.11+ / 21.2+**, providing direct parity with CommonJS in modern ESM!

## See it

Resolving relative assets reliably across CommonJS and ES modules:

```javascript
// In modern ES Modules (Node 20.11+)
import path from 'node:path';

// Native in modern Node ESM:
const currentDir = import.meta.dirname;
const configPath = path.join(currentDir, 'config.json');

console.log('Config file absolute path:', configPath);
```

For older Node versions in ESM:

```javascript
// Backward-compatible ESM directory resolution
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templatePath = path.join(__dirname, 'templates', 'index.html');
```

## Go deeper

Always understand the difference between `__dirname` and `process.cwd()`:
- `__dirname` points to where the **code file lives on disk**.
- `process.cwd()` points to the **folder where the terminal was located** when running `node`.
If you run `node ../backend/src/server.js` from your desktop, `process.cwd()` is Desktop, while `__dirname` is `/backend/src`.

In CommonJS modules, __dirname and __filename are injected locally by the module wrapper function. In ES Modules, where those variables do not exist, import.meta.url provides the file's absolute file:// URL. Passing import.meta.url to fileURLToPath from node:url produces the absolute file path on disk, while passing that result to dirname from node:path yields the directory path. This standard ESM pattern ensures consistent cross-platform path resolution across Windows, Linux, and macOS environments.

## Watch out

- Using `__dirname` inside an ES Module without defining it throws `ReferenceError: __dirname is not defined in ES module scope`.
- Never use string concatenation to build file paths; always use `path.join()` to handle cross-platform directory slashes.

## Remember

- `__dirname` gives the absolute directory of the current CommonJS file.
- In modern ES Modules (Node 20.11+), use `import.meta.dirname`.
- Use module directory resolution instead of `process.cwd()` to locate bundled project assets.
