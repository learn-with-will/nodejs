---
slug: package-json-type-module
title: "Configuring type: module"
topic: modules-packages
kind: technique
summary: "Set \"type\": \"module\" in package.json to treat .js files as ES Modules, or use explicit .mjs and .cjs extensions."
tags: [esm, package-json, configuration, commonjs]
related: [commonjs-modules, es-modules-in-node, commonjs-esm-interop]
---
> **In one line:** Set "type": "module" in package.json to enable modern ES module syntax across all .js files in your project.

## The idea

By default, Node treats all `.js` files as legacy CommonJS. To adopt modern ES module syntax without renaming every file, you configure your project's `package.json`.

Node determines which module loader to use based on two rules:

1. **The file extension**:
   - `.mjs`: Always evaluated as an **ES Module**, regardless of `package.json`.
   - `.cjs`: Always evaluated as a **CommonJS Module**, regardless of `package.json`.
2. **The nearest `package.json`**:
   - `"type": "module"`: All `.js` files in this folder and subfolders are treated as **ES Modules**.
   - `"type": "commonjs"` (or omitted): All `.js` files are treated as **CommonJS**.

| Scenario | File Extension | package.json setting | Resolved Loader |
|---|---|---|---|
| Modern Node project | `server.js` | `"type": "module"` | **ES Module** |
| Legacy codebase | `index.js` | None or `"commonjs"` | **CommonJS** |
| Explicit ESM file | `config.mjs` | Any | **ES Module** |
| Explicit CJS helper | `migration.cjs` | `"type": "module"` | **CommonJS** |

## See it

To configure an entire repository for ES modules, add the `type` field to `package.json`:

```json
{
  "name": "my-modern-service",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js"
  }
}
```

Now, `src/server.js` can use standard `import` and `export` statements without syntax errors:

```javascript
// src/server.js
import { createServer } from 'node:http';

const server = createServer((req, res) => {
  res.end('Hello from ES Module server!');
});

server.listen(8080);
```

## Go deeper

If you set `"type": "module"` but have a build script or legacy configuration file (such as a Webpack or Tailwind config) that requires CommonJS, simply give that specific file the `.cjs` extension. Node will route that file to the CommonJS loader while keeping the rest of your codebase modern.

When adopting "type": "module", modern Node versions also look for an optional "packageManager" field to enforce deterministic tooling across engineering teams (such as Corepack). If subdirectories within your project need different module formats, you can place nested package.json files containing "type": "commonjs" in specific legacy folders. Node always walks upward from the executing file's directory to the nearest package.json to resolve which module loader to activate, giving you granular control during large-scale incremental migrations.

## Watch out

- Changing `"type": "module"` in an existing codebase will break any `.js` files that still rely on `require()` or `module.exports`.
- Relative import specifiers in `"type": "module"` projects must include explicit file extensions (`./file.js`).

## Remember

- Add `"type": "module"` to `package.json` to enable ES modules for all `.js` files.
- Use the explicit `.mjs` extension for ESM and `.cjs` for CommonJS when overrides are needed.
- Relative imports in ES modules require explicit file extensions like `./math.js`.
