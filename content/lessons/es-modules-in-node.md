---
slug: es-modules-in-node
title: "ES Modules in Node.js"
topic: modules-and-packages
kind: task
summary: "Split code into ES Modules using import and export, enable ESM with type module, and import built-ins with node:."
goal: "Organize a multi-file Node.js project using ES Modules, explicit file extensions, and node: built-in imports."
requires: [running-scripts]
aliases: [package-json-type-module]
api: ["import / export", "type: module", "node:"]
tags: [esm, modules, imports, exports]
related: [running-scripts, commonjs-and-interop, package-json-and-npm]
---
## Why you need it

> **Key idea:** **ES Modules** let you split growing programs into focused files with standard `import` and `export` syntax.

Putting every Corner Café menu item, tax helper, and formatter in one file gets messy fast. You want small files that each handle one job and share functions cleanly.

Node.js supports two module systems: **ES Modules (ESM)** and **CommonJS**. Modern Node.js projects pick ES Modules because browsers, TypeScript, and Node.js all understand the same `import` and `export` standard.

> **ES Module (ESM):** JavaScript's standard module format that uses static `import` and `export` statements.

## Turning on ES Modules in a project

> **Key idea:** Add `"type": "module"` to `package.json`, or end individual module files with `.mjs`.

By default, Node.js treats `.js` files without `"type": "module"` as CommonJS (unless it detects module syntax in Node 22.7+). Setting `"type": "module"` in `package.json` tells Node.js to treat every `.js` file in that folder as an ES Module.

```json
// package.json
{
  "name": "corner-cafe",
  "type": "module"
}
```

```javascript
// money.js
export const taxRate = 0.08;

export function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
```

```javascript
// app.js
import { formatCents, taxRate } from "./money.js";

console.log(formatCents(475), taxRate);
```

Run `node app.js` and Node.js prints `$4.75 0.08`. Notice the explicit `.js` extension in `import ... from "./money.js"`. Unlike some bundlers, Node.js requires the exact file extension on relative ESM imports.

> **You might think:** Importing `./money` without `.js` works in ES Modules the same way it did in older Node.js guides.
>
> **Actually:** Node.js ESM requires the full extension (`./money.js`). Omitting it throws `Error [ERR_MODULE_NOT_FOUND]`.

## Importing built-in modules with `node:`

> **Key idea:** Always prefix built-in Node.js modules with **`node:`** so they never collide with third-party packages.

```javascript
// info.js
import os from "node:os";

console.log("Host CPUs:", os.cpus().length);
```

Why add `node:`? First, anyone reading your file sees right away that `node:os` comes from Node.js, not npm. Second, newer built-in modules such as `node:test` and `node:sqlite` **require** the `node:` prefix and fail without it.

| File extension | How Node.js treats it |
|---|---|
| `.mjs` | Always ES Module (regardless of `package.json`) |
| `.cjs` | Always CommonJS (regardless of `package.json`) |
| `.js` | ES Module when `package.json` has `"type": "module"` |

## Try it

Create a folder with `package.json` (`"type": "module"`), `money.js`, and `app.js` above, then test what happens when you forget the `.js` extension:

```bash
node app.js
```

Change `"./money.js"` to `"./money"` temporarily and run `node app.js` again to confirm you see `ERR_MODULE_NOT_FOUND`. Change it back when done.

## Common mistakes

- **Omitting `.js` on relative imports:** writing `import "./money"` instead of `import "./money.js"` fails with `ERR_MODULE_NOT_FOUND`.
- **Forgetting `"type": "module"` in `package.json`:** without it (or `.mjs`), older tools and configs treat `.js` files as CommonJS.
- **Dropping the `node:` prefix:** writing `import test from "test"` looks for an npm package instead of the built-in module.

## Recap

- **ES Modules** use standard `import` and `export` syntax across Node.js, TypeScript, and browsers.
- Add `"type": "module"` in `package.json` (or use `.mjs`) so `.js` files load as ES Modules.
- Include full file extensions (`./money.js`) on relative imports and prefix core modules with `node:`.

**Next:** let's look at Node.js's older CommonJS format and how ESM and CommonJS work together today.
